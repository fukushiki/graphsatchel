import type { GraphData } from "./types.ts";

export type Plan = {
  tool: "locate" | "connections" | "details" | "unavailable";
  resource: string;
};
export type Evidence = GraphData & {
  tool: Plan["tool"];
  resource: string;
  limited: boolean;
};

/** Make physical cable endpoints explicit for the small summarization model. */
export function summaryFacts(evidence: Evidence) {
  const byId = new Map(evidence.nodes.map((n) => [n.id, n]));
  const relationships = evidence.edges.filter((e) => byId.has(e.source) && byId.has(e.target));
  const cables = evidence.nodes.filter((n) => n.kind === "Cable").map((cable) => ({
    cable: cable.id,
    ports: [...new Set(relationships
      .filter((e) => e.source === cable.id && e.relation === "endpoint" && byId.get(e.target)?.kind === "Port")
      .map((e) => e.target))],
  }));
  return {
    resource: evidence.resource,
    tool: evidence.tool,
    partial: evidence.limited,
    cables,
    relationships: relationships.map((e) => ({from: e.source, relation: e.relation, to: e.target})),
    resources: evidence.nodes.map((n) => ({id: n.id, type: n.kind, name: n.label,
      ...(evidence.tool === "details" ? {properties: n.properties} : {})})),
  };
}
export const edgeKey = (e: GraphData["edges"][number]) =>
  JSON.stringify([e.source, e.relation, e.target]);

// Model output is data, never executable Cypher. Unknown keys never reach Relate.
export function validatePlan(
  value: unknown,
  graph: GraphData,
  question = "",
): Plan {
  if (!value || typeof value !== "object")
    throw new Error(
      "Please rephrase with a resource name and ask about its location, connections or details.",
    );
  const p = value as Record<string, unknown>;
  if (
    !["locate", "connections", "details", "unavailable"].includes(
      String(p.tool),
    ) ||
    typeof p.resource !== "string"
  )
    throw new Error(
      "The model could not select a supported read-only graph tool. Please rephrase.",
    );
  if (p.tool === "unavailable" || !graph.nodes.some((n) => n.id === p.resource))
    return { tool: "unavailable", resource: "" };
  // Guard explicit facility IDs independently of model compliance. A missing S-20
  // must not become an answer about the selected S-12, even if the model proposes it.
  const normalize = (id: string) => id.replaceAll("-", "").toUpperCase();
  const mentioned =
    question.match(
      /\b(?:S-?\d+(?:-?NIC\d+)?|P-?\d+(?:-?Port\d+)?|C-?\d+|R\d+|F\d+|DC-?\d+)\b/gi,
    ) || [];
  const known = new Set(graph.nodes.map((n) => normalize(n.id)));
  if (
    mentioned.some((id) => !known.has(normalize(id))) ||
    (mentioned.length > 0 &&
      !mentioned.some((id) => normalize(id) === normalize(String(p.resource))))
  )
    return { tool: "unavailable", resource: "" };
  return { tool: p.tool as Plan["tool"], resource: p.resource };
}

export async function collectEvidence(
  plan: Plan,
  graph: GraphData,
  query: (id: string) => Promise<GraphData["edges"]>,
): Promise<Evidence> {
  const checked = validatePlan(plan, graph);
  const result: Evidence = { ...checked, nodes: [], edges: [], limited: false };
  if (checked.tool === "unavailable") return result;
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const ids = new Set([checked.resource]);
  const edges = new Map<string, GraphData["edges"][number]>();
  const queue = [{ id: checked.resource, depth: 0 }];
  const visited = new Set<string>();
  while (queue.length) {
    const { id, depth } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    if (checked.tool === "details") break;
    const kind = byId.get(id)!.kind;
    // Connections stop at equipment; do not fan out across every port on that equipment.
    if (
      checked.tool === "connections" &&
      depth > 0 &&
      !["Port", "Cable"].includes(kind)
    )
      continue;
    if (depth >= 8) {
      result.limited = true;
      continue;
    }
    for (const e of await query(id)) {
      if (!byId.has(e.source) || !byId.has(e.target)) continue;
      let next: string | undefined;
      if (checked.tool === "locate") {
        if (e.source === id && ["locatedIn", "partOf"].includes(e.relation))
          next = e.target;
      } else if (
        e.relation === "endpoint" &&
        (e.source === id || e.target === id)
      ) {
        next = e.source === id ? e.target : e.source;
      } else if (e.relation === "partOf") {
        if (e.source === id) next = e.target;
        else if (e.target === id && depth === 0) next = e.source;
      }
      if (!next) continue;
      if (!ids.has(next) && ids.size >= 32) {
        result.limited = true;
        continue;
      }
      ids.add(next);
      edges.set(edgeKey(e), e);
      if (!visited.has(next)) queue.push({ id: next, depth: depth + 1 });
    }
  }
  result.nodes = [...ids].map((id) => byId.get(id)!);
  result.edges = [...edges.values()];
  return result;
}
