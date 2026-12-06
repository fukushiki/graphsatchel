import { ControlButton, useReactFlow } from "@xyflow/react";
import { useEffect, useMemo } from "react";
import CenterFocusStrongRounded from "@mui/icons-material/CenterFocusStrongRounded";
import type { GraphData } from "./types";

export default function GraphFocusControl({
  graph,
  selected,
  autoFocus = false,
}: {
  graph: GraphData;
  selected?: string;
  autoFocus?: boolean;
}) {
  const { fitView } = useReactFlow();
  const nodes = useMemo(() => {
    if (!selected || !graph.nodes.some((n) => n.id === selected)) return [];
    const ids = new Set([selected]);
    for (const e of graph.edges)
      if (e.source === selected || e.target === selected) {
        ids.add(e.source);
        ids.add(e.target);
      }
    return [...ids].map((id) => ({ id }));
  }, [graph, selected]);
  useEffect(() => {
    if (!autoFocus || !nodes.length) return;
    // Wait for React Flow's initial whole-graph fit, then frame the selection.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        void fitView({
          nodes,
          padding: 0.3,
          maxZoom: 1.4,
          duration: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? 0
            : 250,
        });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [autoFocus, nodes, fitView]);
  return (
    <ControlButton
      title="Focus selected resource and its connections"
      aria-label="Focus selected resource"
      disabled={!selected}
      onClick={() => {
        if (!nodes.length) return;
        void fitView({
          nodes,
          padding: 0.3,
          maxZoom: 1.4,
          duration: 250,
        });
      }}
    >
      <CenterFocusStrongRounded />
    </ControlButton>
  );
}
