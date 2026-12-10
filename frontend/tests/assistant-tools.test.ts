import { test } from "node:test";
import assert from "node:assert/strict";
import { collectEvidence, validatePlan, summaryFacts } from "../src/assistant-tools.ts";
import type { GraphData } from "../src/types.ts";
const nodes = [
  ["C-10", "Cable"],
  ["P-3-Port8", "Port"],
  ["S-12-NIC2", "Port"],
  ["P-3", "PatchPanel"],
  ["S-12", "Server"],
  ["R12", "Rack"],
  ["A2", "Area"],
  ["F02", "Floor"],
  ["DC-01", "Building"],
].map(([id, kind]) => ({ id, kind, uri: id, label: id, properties: {} }));
const edges = [
  ["C-10", "endpoint", "P-3-Port8"],
  ["C-10", "endpoint", "S-12-NIC2"],
  ["P-3-Port8", "partOf", "P-3"],
  ["S-12-NIC2", "partOf", "S-12"],
  ["S-12", "locatedIn", "R12"],
  ["R12", "locatedIn", "A2"],
  ["A2", "locatedIn", "F02"],
  ["F02", "locatedIn", "DC-01"],
].map(([source, relation, target]) => ({ source, relation, target }));
const graph: GraphData = { nodes, edges };
const query = async (id: string) =>
  edges.filter((e) => e.source === id || e.target === id);
test("summary facts distinguish both port endpoints from the cable and equipment", async () => {
  const evidence = await collectEvidence({tool:"connections",resource:"C-10"},graph,query);
  const facts = summaryFacts({...evidence, edges:[...evidence.edges,
    {source:"C-10",relation:"endpoint",target:"S-12"},
    {source:"C-10",relation:"endpoint",target:"outside"},
  ]});
  assert.deepEqual(facts.cables,[{cable:"C-10",ports:["P-3-Port8","S-12-NIC2"]}]);
  assert.ok(!facts.resources.some((n)=>n.id==="outside"));
  assert.ok(!JSON.stringify(facts).includes("outside"));
});
test("unknown/forbidden model IDs never execute graph queries", async () => {
  let calls = 0;
  const p = validatePlan({ tool: "locate", resource: "S-20" }, graph);
  const e = await collectEvidence(p, graph, async () => {
    calls++;
    return [];
  });
  assert.equal(calls, 0);
  assert.equal(e.nodes.length, 0);
  assert.equal(e.tool, "unavailable");
});
test("model cannot submit executable Cypher or write tools", () => {
  assert.throws(() =>
    validatePlan(
      { tool: "MATCH (n) DETACH DELETE n", resource: "S-12" },
      graph,
    ),
  );
  assert.throws(() => validatePlan({ tool: "locate" }, graph));
});
test("explicit unknown ID cannot be silently replaced by a known resource", () => {
  assert.equal(
    validatePlan({ tool: "locate", resource: "S-12" }, graph, "Where is S-20?")
      .tool,
    "unavailable",
  );
  assert.equal(
    validatePlan({ tool: "locate", resource: "S-12" }, graph, "Where is S20?")
      .tool,
    "unavailable",
  );
  assert.equal(
    validatePlan(
      { tool: "connections", resource: "S-12" },
      graph,
      "Trace cable C-10",
    ).tool,
    "unavailable",
  );
  assert.equal(
    validatePlan({ tool: "locate", resource: "S-12" }, graph, "Where is s12?")
      .tool,
    "locate",
  );
});
test("connections trace two cable endpoints and equipment, not location fanout", async () => {
  const e = await collectEvidence(
    { tool: "connections", resource: "C-10" },
    graph,
    query,
  );
  assert.deepEqual(
    new Set(e.nodes.map((n) => n.id)),
    new Set(["C-10", "P-3-Port8", "S-12-NIC2", "P-3", "S-12"]),
  );
  assert.equal(e.edges.length, 4);
});
test("port traversal finds cable and remote equipment", async () => {
  const e = await collectEvidence(
    { tool: "connections", resource: "P-3-Port8" },
    graph,
    query,
  );
  assert.ok(e.nodes.some((n) => n.id === "S-12"));
});
test("location follows complete directed containment path", async () => {
  const e = await collectEvidence(
    { tool: "locate", resource: "S-12" },
    graph,
    query,
  );
  assert.deepEqual(
    e.nodes.map((n) => n.id),
    ["S-12", "R12", "A2", "F02", "DC-01"],
  );
  assert.equal(e.edges.length, 4);
});
test("dangling out-of-package edges are removed", async () => {
  const e = await collectEvidence(
    { tool: "connections", resource: "C-10" },
    graph,
    async (id) => [
      ...(await query(id)),
      { source: id, relation: "endpoint", target: "S-20" },
    ],
  );
  assert.ok(!e.edges.some((e) => e.target === "S-20"));
});
test("cycles terminate; depth limits explicitly mark evidence partial", async () => {
  const cyclic = {
    ...graph,
    edges: [
      ...edges,
      { source: "DC-01", relation: "locatedIn", target: "S-12" },
    ],
  };
  const e = await collectEvidence(
    { tool: "locate", resource: "S-12" },
    cyclic,
    async (id) => cyclic.edges.filter((e) => e.source === id),
  );
  assert.equal(e.nodes.length, 5);
  const long: GraphData = {
    nodes: Array.from({ length: 12 }, (_, i) => ({
      id: String(i),
      kind: "Area",
      uri: String(i),
      label: String(i),
      properties: {},
    })),
    edges: Array.from({ length: 11 }, (_, i) => ({
      source: String(i),
      relation: "locatedIn",
      target: String(i + 1),
    })),
  };
  const limit = await collectEvidence(
    { tool: "locate", resource: "0" },
    long,
    async (id) => long.edges.filter((e) => e.source === id),
  );
  assert.equal(limit.limited, true);
  assert.equal(limit.nodes.length, 9);
});
