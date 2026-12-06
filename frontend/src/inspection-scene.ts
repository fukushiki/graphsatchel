import type { GraphData, GraphNode } from "./types.ts";

/** Containment and connections come exclusively from the reopened local graph. */
export function locationNodes(graph: GraphData, target: string): GraphNode[] {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const path: GraphNode[] = [],
    seen = new Set<string>();
  let id: string | undefined = target;
  while (id && byId.has(id) && !seen.has(id)) {
    seen.add(id);
    path.unshift(byId.get(id)!);
    id = graph.edges.find(
      (e) => e.source === id && ["locatedIn", "partOf"].includes(e.relation),
    )?.target;
  }
  return path;
}

export function rackRange(value?: string): [number, number] | undefined {
  const match = value?.match(/^(\d+)\s*(?:[–−-]\s*(\d+))?\s*U$/i);
  if (!match) return;
  const low = Number(match[1]),
    high = Number(match[2] || match[1]);
  if (low < 1 || high < low || high > 100 || high - low > 12) return;
  return [low, high];
}

export function portConnections(
  graph: GraphData,
  target: string,
  origin?: string,
) {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const port = origin ? byId.get(origin) : undefined;
  if (
    !port ||
    port.kind !== "Port" ||
    !graph.edges.some(
      (e) =>
        e.source === port.id && e.relation === "partOf" && e.target === target,
    )
  )
    return [];
  return graph.edges
    .filter((e) => e.relation === "endpoint" && e.target === port.id)
    .flatMap((e) => {
      const cable = byId.get(e.source);
      if (cable?.kind !== "Cable") return [];
      return graph.edges
        .filter(
          (r) =>
            r.source === cable.id &&
            r.relation === "endpoint" &&
            r.target !== port.id,
        )
        .flatMap((r) => {
          const destination = byId.get(r.target);
          return destination?.kind === "Port"
            ? [
                {
                  port,
                  cable,
                  destination,
                  location: locationNodes(graph, destination.id),
                },
              ]
            : [];
        });
    });
}
