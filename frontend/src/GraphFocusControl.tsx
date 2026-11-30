import { ControlButton, useReactFlow } from "@xyflow/react";
import CenterFocusStrongRounded from "@mui/icons-material/CenterFocusStrongRounded";
import type { GraphData } from "./types";

export default function GraphFocusControl({
  graph,
  selected,
}: {
  graph: GraphData;
  selected?: string;
}) {
  const { fitView } = useReactFlow();
  return (
    <ControlButton
      title="Focus selected resource and its connections"
      aria-label="Focus selected resource"
      disabled={!selected}
      onClick={() => {
        if (!selected) return;
        const ids = new Set([selected]);
        for (const e of graph.edges)
          if (e.source === selected || e.target === selected) {
            ids.add(e.source);
            ids.add(e.target);
          }
        void fitView({
          nodes: [...ids].map((id) => ({ id })),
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
