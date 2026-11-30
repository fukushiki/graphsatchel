import type { GraphData, GraphNode } from "./types";
/** Presentation labels never change RDF identifiers or authorization keys. */
export function identifierLabel(id: string): string {
  if (/^R\d+$/.test(id)) return "Rack " + id;
  if (/^F\d+$/.test(id)) return "Level " + id.slice(1);
  if (/^S-\d+$/.test(id)) return "Server " + id;
  if (/^S-\d+-NIC\d+$/.test(id)) return id.replace("-NIC", " / NIC ");
  if (/^P-\d+-Port\d+$/.test(id)) return id.replace("-Port", " / Port ");
  if (/^P-\d+$/.test(id)) return "Patch panel " + id;
  if (/^C-\d+$/.test(id)) return "Cable " + id;
  if (/^[ABC]\d+$/.test(id)) return "Area " + id;
  if (id === "DC-01") return "Harbor Data Center";
  return id;
}
export function resourceLabel(n: GraphNode): string {
  if (n.kind === "Customer") return n.label + " · Customer";
  if (n.kind === "Operator") return n.label;
  if (n.kind === "Area") return n.label + " (" + n.id + ")";
  if (n.kind === "Floor") return "Level " + n.id.slice(1);
  return identifierLabel(n.id);
}
export function graphLabel(graph: GraphData, id: string): string {
  const n = graph.nodes.find((n) => n.id === id);
  return n ? resourceLabel(n) : identifierLabel(id);
}
export function resourcePath(graph: GraphData, id: string): string[] {
  const seen = new Set<string>(),
    path: string[] = [];
  let current: string | undefined = id;
  while (current && !seen.has(current)) {
    seen.add(current);
    path.unshift(graphLabel(graph, current));
    current = graph.edges.find(
      (e) =>
        e.source === current && ["locatedIn", "partOf"].includes(e.relation),
    )?.target;
  }
  return path;
}
export const kindDescription: Record<string, string> = {
  Building: "The complete data-center building.",
  Floor: "A physical level within the building.",
  Area: "A customer suite or shared operational area on a floor.",
  Rack: "A cabinet that holds servers and network equipment.",
  Server: "A physical computer installed in a rack.",
  PatchPanel: "A panel where cables terminate and connections are organized.",
  Port: "A connection point on a server or patch panel.",
  Cable: "A physical connection between two ports.",
  Customer: "An organization served by the listed equipment and suites.",
  Operator: "The organization responsible for shared facility operations.",
};
export function propertyLabel(key: string): string {
  return (
    (
      {
        assetTag: "Asset tag",
        rackUnit: "Rack position",
        tenant: "Customer / operator",
        serial: "Serial number",
        model: "Model",
        capacity: "Rack capacity",
        speed: "Link speed",
        cableType: "Cable type",
        networkPolicy: "Network policy",
        number: "Floor number",
        address: "Location",
      } as Record<string, string>
    )[key] || key
  );
}
export function relationshipLabel(key: string): string {
  return (
    (
      {
        locatedIn: "Located in",
        partOf: "Component of",
        endpoint: "Connected to",
        servesCustomer: "Serves customer",
        operatedBy: "Operated by",
      } as Record<string, string>
    )[key] || key
  );
}
export function connectionLabel(relation: string, outgoing: boolean): string {
  if (outgoing) return relationshipLabel(relation);
  return (
    (
      {
        locatedIn: "Contains",
        partOf: "Has component",
        endpoint: "Connected by cable",
        servesCustomer: "Served by",
        operatedBy: "Operates",
      } as Record<string, string>
    )[relation] || relationshipLabel(relation)
  );
}
