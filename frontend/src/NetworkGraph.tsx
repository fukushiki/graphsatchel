import { memo, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";
import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCollide,
  forceCenter,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from "d3-force";
import GraphFocusControl from "./GraphFocusControl";
import ResourceIcon from "./ResourceIcon";
import type { GraphData } from "./types";
import { edgeKey } from "./assistant-tools";
import { resourceLabel, relationshipLabel } from "./presentation";
export const graphColors: Record<string, string> = {
  Building: "#f0c36a",
  Floor: "#db9cea",
  Area: "#ab96ed",
  Rack: "#69a7f6",
  Server: "#62d6c3",
  PatchPanel: "#4dc3dd",
  Port: "#90a4bd",
  Cable: "#f29c73",
  Customer: "#ffcc83",
  Operator: "#e0d0a8",
};
const ResourceNode = memo(({ data }: NodeProps) => {
  const d = data as {
    label: string;
    kind: string;
    active: boolean;
    focused: boolean;
    dim: boolean;
    compact: boolean;
  };
  return (
    <div
      className={
        "network-resource " +
        (d.dim ? "dim " : "") +
        (d.focused ? "focused " : "") +
        (d.active ? "in-scope" : "")
      }
      title={`${d.kind === "PatchPanel" ? "Patch panel" : d.kind} · ${d.label}`}
      style={
        {
          "--node-color": graphColors[d.kind] || "#9aacbf",
        } as React.CSSProperties
      }
    >
      {(
        [Position.Left, Position.Right, Position.Top, Position.Bottom] as const
      ).flatMap((side) =>
        (["source", "target"] as const).map((type) => (
          <Handle
            key={type + side}
            id={type + side}
            type={type}
            position={side}
            style={{
              left:
                side === Position.Left ? 26 : side === Position.Right ? 84 : 55,
              top:
                side === Position.Top ? 0 : side === Position.Bottom ? 54 : 27,
              right: "auto",
              bottom: "auto",
            }}
          />
        )),
      )}
      <div className="network-orb">
        <ResourceIcon kind={d.kind} />
      </div>
      <span className="network-label">{d.label}</span>
    </div>
  );
});
const nodeTypes = { resource: ResourceNode };
type Point = SimulationNodeDatum & { id: string; kind: string };
function layout(graph: GraphData) {
  const points: Point[] = graph.nodes
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((n) => ({ id: n.id, kind: n.kind }));
  const links = graph.edges.map((e) => ({ ...e }));
  const simulation = forceSimulation(points)
    .force("charge", forceManyBody().strength(-700))
    .force(
      "link",
      forceLink<Point, any>(links)
        .id((d) => d.id)
        .distance((d) => (d.relation === "servesCustomer" ? 210 : 105))
        .strength(0.4),
    )
    .force("collide", forceCollide(67))
    .force("center", forceCenter(0, 0))
    .force(
      "x",
      forceX<Point>((n) =>
        n.kind === "Building" ? 0 : n.kind === "Customer" ? -180 : 0,
      ).strength(0.025),
    )
    .force(
      "y",
      forceY<Point>((n) => (n.kind === "Building" ? -180 : 0)).strength(0.025),
    )
    .stop();
  simulation.tick(240);
  if (!points.length) return new Map<string, { x: number; y: number }>();
  const minX = Math.min(...points.map((p) => p.x || 0)),
    maxX = Math.max(...points.map((p) => p.x || 0));
  const minY = Math.min(...points.map((p) => p.y || 0)),
    maxY = Math.max(...points.map((p) => p.y || 0));
  const width = Math.max(340, Math.sqrt(points.length) * 155),
    height = width * 0.72;
  for (const p of points) {
    p.x = (((p.x || 0) - minX) / Math.max(1, maxX - minX)) * width;
    p.y = (((p.y || 0) - minY) / Math.max(1, maxY - minY)) * height;
    p.vx = 0;
    p.vy = 0;
  }
  // Re-separate nodes after fitting the layout to a landscape canvas.
  forceSimulation(points)
    .force("collision", forceCollide(68).iterations(5))
    .stop()
    .tick(100);
  return new Map(points.map((p) => [p.id, { x: p.x || 0, y: p.y || 0 }]));
}
// Small evidence paths follow their topology, so endpoint labels never cross the cable.
function evidenceLayout(graph: GraphData) {
  const adjacent = new Map(graph.nodes.map((n) => [n.id, new Set<string>()]));
  for (const e of graph.edges) {
    adjacent.get(e.source)?.add(e.target);
    adjacent.get(e.target)?.add(e.source);
  }
  if (!graph.nodes.length || [...adjacent.values()].some((a) => a.size > 2))
    return layout(graph);
  const endpoints = [...adjacent]
    .filter(([, a]) => a.size <= 1)
    .map(([id]) => id)
    .sort();
  const ordered: string[] = [];
  let next: string | undefined = endpoints[0] || graph.nodes[0].id;
  while (next && !ordered.includes(next)) {
    ordered.push(next);
    next = [...adjacent.get(next)!].find((id) => !ordered.includes(id));
  }
  if (ordered.length !== graph.nodes.length) return layout(graph);
  const cycle = endpoints.length === 0;
  const radius = Math.max(180, ordered.length * 32);
  return new Map(
    ordered.map((id, i) => [
      id,
      cycle
        ? {
            x: radius * Math.cos((i / ordered.length) * 2 * Math.PI),
            y: radius * Math.sin((i / ordered.length) * 2 * Math.PI),
          }
        : { x: i * 200, y: 0 },
    ]),
  );
}
export default function NetworkGraph({
  graph,
  highlight,
  selected,
  onSelect,
  evidenceEdges,
  scopeEdges,
  evidenceLayout: useEvidenceLayout = false,
  labels = false,
  compact = false,
}: {
  graph: GraphData;
  highlight?: Set<string>;
  selected?: string;
  onSelect?: (id: string) => void;
  labels?: boolean;
  evidenceEdges?: Set<string>;
  scopeEdges?: Set<string>;
  evidenceLayout?: boolean;
  compact?: boolean;
}) {
  const positions = useMemo(
    () => (useEvidenceLayout ? evidenceLayout(graph) : layout(graph)),
    [graph, useEvidenceLayout],
  );
  const { nodes, edges } = useMemo(() => {
    const ns: Node[] = graph.nodes.map((n) => ({
      id: n.id,
      type: "resource",
      position: positions.get(n.id)!,
      data: {
        label: resourceLabel(n),
        kind: n.kind,
        active: !!highlight?.has(n.id),
        focused: n.id === selected,
        dim: !!highlight && !highlight.has(n.id),
        compact,
      },
      style: { width: 110, height: 102 },
      ariaLabel: `${n.kind}: ${n.id}`,
    }));
    const es: Edge[] = graph.edges.map((e, i) => {
      const active =
        (!highlight || (highlight.has(e.source) && highlight.has(e.target))) &&
        (!scopeEdges || scopeEdges.has(edgeKey(e)));
      const focused = evidenceEdges
        ? evidenceEdges.has(edgeKey(e))
        : selected === e.source || selected === e.target;
      const a = positions.get(e.source)!,
        b = positions.get(e.target)!;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const from =
        Math.abs(dx) >= Math.abs(dy)
          ? dx >= 0
            ? Position.Right
            : Position.Left
          : dy >= 0
            ? Position.Bottom
            : Position.Top;
      const to =
        from === Position.Right
          ? Position.Left
          : from === Position.Left
            ? Position.Right
            : from === Position.Top
              ? Position.Bottom
              : Position.Top;
      return {
        id: "network-edge-" + i,
        sourceHandle: "source" + from,
        targetHandle: "target" + to,
        source: e.source,
        target: e.target,
        type: "straight",
        label:
          (labels || focused) && active
            ? relationshipLabel(e.relation)
            : undefined,
        style: {
          stroke: active
            ? focused
              ? "#c5f7e9"
              : highlight
                ? "#59cdb2"
                : "#7898b8"
            : "#253247",
          strokeWidth: focused ? 2.4 : active ? 1.6 : 0.7,
          opacity: active ? 0.85 : 0.3,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: active ? "#688fac" : "#253247",
          width: 9,
          height: 9,
        },
        labelStyle: { fill: "#d9e6f5", fontSize: 11 },
        labelBgStyle: { fill: "#152137", fillOpacity: 0.95 },
        labelBgPadding: [4, 2] as [number, number],
        zIndex: focused ? 2 : 0,
      };
    });
    return { nodes: ns, edges: es };
  }, [
    graph,
    positions,
    highlight,
    selected,
    labels,
    compact,
    evidenceEdges,
    scopeEdges,
  ]);
  if (!graph.nodes.length)
    return <div className="network-empty">No graph resources to display.</div>;
  return (
    <div className={"network-canvas " + (compact ? "compact" : "")}>
      <ReactFlow
        key={graph.nodes.map((n) => n.id).join("|")}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: compact ? 0.12 : 0.08 }}
        minZoom={0.15}
        maxZoom={2.5}
        zoomOnScroll={false}
        preventScrolling={false}
        panOnDrag={!compact}
        zoomOnPinch={!compact}
        zoomOnDoubleClick={!compact}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={!compact}
        onNodeClick={(_, n) => onSelect?.(n.id)}
        proOptions={{ hideAttribution: false }}
      >
        <Background color="#2d3e54" gap={25} size={0.7} />
        {!compact && (
          <>
            <Controls showInteractive={false}>
              <GraphFocusControl graph={graph} selected={selected} />
            </Controls>
            <MiniMap
              nodeColor={(n) => graphColors[String(n.data.kind)] || "#8596aa"}
              maskColor="#07101eb0"
              style={{ background: "#17243a", width: 130, height: 90 }}
            />
          </>
        )}
      </ReactFlow>
    </div>
  );
}
