/// <reference lib="webworker" />
import init, { RelateDb } from "@relate/relate-wasm";
import wasmUrl from "@relate/relate-wasm/relate_bg.wasm?url";
import { Parser } from "n3";
import type { GraphData, WorkPackage } from "./types";
const FS = "https://fieldscope.example/id/";
const V = "https://fieldscope.example/vocab/";
const TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type";
const LABEL = "http://www.w3.org/2000/01/rdf-schema#label";
const loaded = init({ module_or_path: wasmUrl });
let db: RelateDb | undefined,
  store = "";
function execute(query: string, params: Record<string, unknown> = {}) {
  if (!db) throw new Error("Graph is not open");
  const r = JSON.parse(db.execute(query, JSON.stringify(params)));
  if (r.error)
    throw new Error(
      typeof r.error === "string" ? r.error : JSON.stringify(r.error),
    );
  return r.rows as Record<string, any>[];
}
async function open(name: string) {
  await loaded;
  if (store === name && db) return;
  db?.free();
  db = undefined;
  store = "";
  db = await RelateDb.open("opfs://" + name);
  store = name;
}
function parse(ttl: string): GraphData {
  const quads = new Parser().parse(ttl),
    nodes = new Map<string, GraphData["nodes"][number]>(),
    edges: GraphData["edges"] = [];
  for (const q of quads)
    if (q.predicate.value === TYPE) {
      const uri = q.subject.value;
      nodes.set(uri, {
        uri,
        id: uri.slice(FS.length),
        kind: q.object.value.slice(V.length),
        label: uri.slice(FS.length),
        properties: {},
      });
    }
  for (const q of quads) {
    const n = nodes.get(q.subject.value);
    if (!n) continue;
    if (q.predicate.value === LABEL) n.label = q.object.value;
    else if (q.object.termType === "Literal")
      n.properties[q.predicate.value.slice(V.length)] = q.object.value;
    else if (q.object.value.startsWith(FS) && nodes.has(q.object.value))
      edges.push({
        source: n.id,
        target: q.object.value.slice(FS.length),
        relation: q.predicate.value.slice(V.length),
      });
  }
  return { nodes: [...nodes.values()], edges };
}
function read(): GraphData {
  const ns = execute(
    "MATCH (n:Resource) RETURN n.uri AS uri, n.key AS key, n.kind AS kind, n.name AS name, n.properties AS properties",
  );
  const es = execute(
    "MATCH (a:Resource)-[r:LINK]->(b:Resource) RETURN a.key AS source, b.key AS target, r.relation AS relation",
  );
  return {
    nodes: ns.map((n) => ({
      uri: n.uri,
      id: n.key,
      kind: n.kind,
      label: n.name,
      properties: JSON.parse(n.properties),
    })),
    edges: es.map((e) => ({
      source: e.source,
      target: e.target,
      relation: e.relation,
    })),
  };
}
let queue = Promise.resolve();
self.onmessage = (event: MessageEvent) => {
  queue = queue.then(async () => {
    const { id, action, payload } = event.data;
    try {
      let result: unknown;
      if (action === "prepare") {
        const p = payload as WorkPackage;
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(p.ttl),
        );
        const hash = [...new Uint8Array(digest)]
          .map((x) => x.toString(16).padStart(2, "0"))
          .join("");
        if (hash !== p.sha256)
          throw new Error(
            "Package checksum mismatch. The previous package is unchanged.",
          );
        const graph = parse(p.ttl),
          name = "fs_" + p.user_id + "_" + p.id.replaceAll("-", "");
        if (!graph.nodes.some((n) => n.id === p.target))
          throw new Error("Task target is missing from the package.");
        await open(name);
        // Fresh package store. Persist every Cypher write using Relate OPFS.
        for (const n of graph.nodes)
          execute(
            "CREATE (:Resource {uri: $uri, key: $key, kind: $kind, name: $name, properties: $properties})",
            {
              uri: n.uri,
              key: n.id,
              kind: n.kind,
              name: n.label,
              properties: JSON.stringify(n.properties),
            },
          );
        for (const e of graph.edges)
          execute(
            "MATCH (a:Resource {key: $source}), (b:Resource {key: $target}) CREATE (a)-[:LINK {relation: $relation}]->(b)",
            e,
          );
        db?.free();
        db = undefined;
        store = "";
        await open(name);
        const persisted = read();
        if (
          persisted.nodes.length !== graph.nodes.length ||
          persisted.edges.length !== graph.edges.length
        )
          throw new Error("The saved graph did not pass verification.");
        result = { store: name, graph: persisted };
      } else if (action === "read") {
        await open(payload.store);
        result = read();
      } else if (action === "close") {
        db?.free();
        db = undefined;
        store = "";
        result = true;
      } else if (action === "query") {
        await open(payload.store);
        // A fixed read query; no arbitrary Cypher input from the UI.
        result = execute(
          "MATCH (a:Resource)-[r:LINK]->(b:Resource) WHERE a.key = $key OR b.key = $key RETURN a.key AS source, b.key AS target, r.relation AS relation",
          { key: payload.key },
        );
      } else throw new Error("Unknown graph operation");
      self.postMessage({ id, result });
    } catch (e) {
      self.postMessage({
        id,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  });
};
