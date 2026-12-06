import { memo, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type NodeProps,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import GraphFocusControl from "./GraphFocusControl";
import ResourceIcon from "./ResourceIcon";
import type { GraphData } from "./types";
import { edgeKey } from "./assistant-tools";
import { resourceLabel, relationshipLabel } from "./presentation";
const colors: Record<string, string> = {
  Building: "#67758d",
  Floor: "#67758d",
  Area: "#7e6bb5",
  Rack: "#2969bb",
  Server: "#175bc5",
  PatchPanel: "#168777",
  Port: "#638db9",
  Cable: "#d18c29",
};
const columns: Record<string, number> = {
  Building: 0,
  Floor: 1,
  Area: 2,
  Rack: 3,
  Server: 4,
  PatchPanel: 4,
  Port: 5,
  Cable: 6,
};
type Anchor = {
  id: string;
  type: "source" | "target";
  side: Position;
  offset: number;
};
const ResourceCard = memo(({ data }: NodeProps) => {
  const d = data as { label: string; kind: string; anchors: Anchor[] };
  return (
    <>
      {d.anchors.map((a) => (
        <Handle
          key={a.id}
          id={a.id}
          type={a.type}
          position={a.side}
          style={{
            top: a.offset + "%",
            background: colors[d.kind] || "#67758d",
          }}
        />
      ))}
      <span className="graph-kind">
        <ResourceIcon kind={d.kind} />
        {d.kind === "PatchPanel" ? "Patch panel" : d.kind}
      </span>
      <strong>{d.label}</strong>
    </>
  );
});
const nodeTypes = { hierarchyResource: ResourceCard };

/** Align each containment branch, leaving cross-links in the adjacent cable column. */
function positionsFor(graph: GraphData) {
  const positions = new Map<string, { x: number; y: number }>();
  const parent = new Map(
    graph.edges
      .filter((e) => ["locatedIn", "partOf"].includes(e.relation))
      .map((e) => [e.source, e.target]),
  );
  const ancestry = (id: string) => {
    const result: string[] = [],
      seen = new Set<string>();
    let current: string | undefined = id;
    while (current && !seen.has(current)) {
      seen.add(current);
      result.unshift(current);
      current = parent.get(current);
    }
    return result.join("/");
  };
  const grouped = Array.from({ length: 7 }, (_, col) =>
    graph.nodes
      .filter((n) => (columns[n.kind] ?? 4) === col)
      .sort((a, b) =>
        ancestry(a.id).localeCompare(ancestry(b.id), "en", { numeric: true }),
      ),
  );
  // Deepest containment leaves establish separated lanes. Parents follow their children.
  for (let col = 5; col >= 0; col--) {
    let previous = -Infinity;
    for (const [index, n] of grouped[col].entries()) {
      const childYs = graph.edges
        .filter(
          (e) =>
            e.target === n.id && ["locatedIn", "partOf"].includes(e.relation),
        )
        .map((e) => positions.get(e.source)?.y)
        .filter((y): y is number => y !== undefined);
      const preferred = childYs.length
        ? childYs.reduce((a, b) => a + b, 0) / childYs.length
        : index * 150;
      const y = Math.max(preferred, previous + 150);
      positions.set(n.id, { x: col * 255, y });
      previous = y;
    }
  }
  const cableYs = grouped[6]
    .map((n) => {
      const ys = graph.edges
        .filter((e) => e.source === n.id)
        .map((e) => positions.get(e.target)?.y)
        .filter((y): y is number => y !== undefined);
      return {
        id: n.id,
        y: ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0,
      };
    })
    .sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));
  let previous = -Infinity;
  for (const cable of cableYs) {
    const y = Math.max(cable.y, previous + 150);
    positions.set(cable.id, { x: 6 * 255, y });
    previous = y;
  }
  return positions;
}

export default function GraphView({
  graph,
  selected,
  onSelect,
  evidenceEdges,
  labels = false,
  focusSelected = false,
}: {
  graph: GraphData;
  selected?: string;
  onSelect?: (id: string) => void;
  labels?: boolean;
  evidenceEdges?: Set<string>;
  focusSelected?: boolean;
}) {
  const positions = useMemo(() => positionsFor(graph), [graph]);
  const { nodes, edges } = useMemo(() => {
    // One anchor per relationship avoids shared orthogonal trunks and stacked arrows.
    const anchors = new Map<string, (Anchor & { otherY: number })[]>();
    graph.nodes.forEach((n) => anchors.set(n.id, []));
    graph.edges.forEach((e, i) => {
      const source = positions.get(e.source),
        target = positions.get(e.target);
      if (!source || !target) return;
      const backwards = source.x > target.x;
      anchors.get(e.source)!.push({
        id: "source-" + i,
        type: "source",
        side: backwards ? Position.Left : Position.Right,
        offset: 0,
        otherY: target.y,
      });
      anchors.get(e.target)!.push({
        id: "target-" + i,
        type: "target",
        side: backwards ? Position.Right : Position.Left,
        offset: 0,
        otherY: source.y,
      });
    });
    for (const list of anchors.values())
      for (const side of [Position.Left, Position.Right]) {
        const group = list
          .filter((a) => a.side === side)
          .sort((a, b) => a.otherY - b.otherY || a.id.localeCompare(b.id));
        group.forEach((a, i) => {
          a.offset = (100 * (i + 1)) / (group.length + 1);
        });
      }
    const neighbors = new Set([selected]);
    for (const e of graph.edges)
      if (e.source === selected || e.target === selected) {
        neighbors.add(e.source);
        neighbors.add(e.target);
      }
    if (evidenceEdges) {
      neighbors.clear();
      graph.edges
        .filter((e) => evidenceEdges.has(edgeKey(e)))
        .forEach((e) => {
          neighbors.add(e.source);
          neighbors.add(e.target);
        });
    }
    const nodes: Node[] = graph.nodes.map((n) => ({
      id: n.id,
      type: "hierarchyResource",
      position: positions.get(n.id)!,
      data: {
        label: resourceLabel(n),
        kind: n.kind,
        anchors: anchors.get(n.id),
      },
      style: {
        background: selected === n.id ? "#eaf2ff" : "#fff",
        border: `${selected === n.id ? 2 : 1}px solid ${selected === n.id ? "#1558d6" : "#cbd7e6"}`,
        borderTop: `3px solid ${colors[n.kind] || "#67758d"}`,
        borderRadius: 8,
        width: 180,
        height: 72,
        padding: "12px 14px",
        textAlign: "left",
        fontSize: 13,
        color: "#253449",
        opacity: !selected || neighbors.has(n.id) ? 1 : 0.7,
      },
    }));
    const edges: Edge[] = graph.edges.map((e, i) => {
      const focused = evidenceEdges
        ? evidenceEdges.has(edgeKey(e))
        : e.source === selected || e.target === selected;
      const color = focused
        ? e.relation === "endpoint"
          ? "#b56b20"
          : "#2563b8"
        : "#99aabd";
      return {
        id: "e" + i,
        source: e.source,
        target: e.target,
        sourceHandle: "source-" + i,
        targetHandle: "target-" + i,
        label: labels || focused ? relationshipLabel(e.relation) : undefined,
        type: "default",
        pathOptions: { curvature: 0.35 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 12,
          height: 12,
          color,
        },
        style: {
          stroke: color,
          strokeWidth: focused ? 2.5 : 1.4,
          opacity: focused || !selected ? 1 : 0.4,
        },
        labelStyle: {
          fill: focused ? "#244d80" : "#60718b",
          fontSize: 10,
          fontWeight: 600,
        },
        labelBgStyle: { fill: "#f7f9fc", fillOpacity: 0.95 },
        labelBgPadding: [5, 3] as [number, number],
        zIndex: focused ? 2 : 0,
      };
    });
    return { nodes, edges };
  }, [graph, positions, selected, labels, evidenceEdges]);
  return (
    <div className="graph-canvas">
      <ReactFlow
        key={graph.nodes.map((n) => n.id).join("|")}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={
          focusSelected && selected
            ? {
                padding: 0.3,
                maxZoom: 1.4,
                nodes: nodes.filter(
                  (n) =>
                    n.id === selected ||
                    graph.edges.some(
                      (e) =>
                        (e.source === selected && e.target === n.id) ||
                        (e.target === selected && e.source === n.id),
                    ),
                ),
              }
            : { padding: 0.12 }
        }
        zoomOnScroll={false}
        preventScrolling={false}
        minZoom={0.2}
        maxZoom={2.5}
        nodesDraggable={false}
        nodesConnectable={false}
        onNodeClick={(_, n) => onSelect?.(n.id)}
      >
        <Background color="#dbe3ef" gap={20} />
        <Controls showInteractive={false}>
          <GraphFocusControl
            graph={graph}
            selected={selected}
            autoFocus={focusSelected}
          />
        </Controls>
      </ReactFlow>
    </div>
  );
}
