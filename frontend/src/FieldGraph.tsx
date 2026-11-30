import ResourceIcon from "./ResourceIcon";
import { useMemo, useState } from "react";
import { Button, Checkbox, FormControlLabel, Dialog } from "@mui/material";
import GraphView from "./GraphView";
import NetworkGraph, { graphColors } from "./NetworkGraph";
import { identifierLabel } from "./presentation";
import type { GraphData } from "./types";
import { edgeKey, type Evidence } from "./assistant-tools";

/** Both layouts consume only the graph reopened from this package's local Relate store. */
export default function FieldGraph({
  graph,
  ready,
  selected,
  target,
  taskId,
  evidence,
  onSelect,
}: {
  graph: GraphData;
  ready: boolean;
  selected: string;
  target: string;
  taskId: string;
  evidence?: Evidence | null;
  onSelect: (id: string) => void;
}) {
  const evidenceEdges = useMemo(
    () => (evidence ? new Set(evidence.edges.map(edgeKey)) : undefined),
    [evidence],
  );
  const evidenceNodes = useMemo(
    () => (evidence ? new Set(evidence.nodes.map((n) => n.id)) : undefined),
    [evidence],
  );
  const [layout, setLayout] = useState("hierarchy");
  const [labels, setLabels] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const content = (
    <div className={"field-graph " + (expanded ? "expanded" : "")}>
      <div className="graph-intro">
        <h3>Your portable context</h3>
        <p>
          {taskId} · {identifierLabel(target)} · Authorized task scope
        </p>
        <span>
          {graph.nodes.length} resources · {graph.edges.length} relationships ·
          Read from local Relate
        </span>
      </div>
      <div className="field-graph-toolbar">
        <div className="view-tabs" role="group" aria-label="Local graph layout">
          <button
            aria-pressed={layout === "hierarchy"}
            className={layout === "hierarchy" ? "selected" : ""}
            onClick={() => setLayout("hierarchy")}
          >
            Hierarchy
          </button>
          <button
            aria-pressed={layout === "network"}
            className={layout === "network" ? "selected" : ""}
            onClick={() => setLayout("network")}
          >
            Network
          </button>
        </div>
        {
          <FormControlLabel
            control={
              <Checkbox
                checked={labels}
                onChange={(_, value) => setLabels(value)}
                size="small"
              />
            }
            label="All relationship labels"
          />
        }
        <Button
          size="small"
          variant="outlined"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Close expanded view" : "Expand graph"}
        </Button>
        <Button size="small" onClick={() => onSelect(target)} disabled={!ready}>
          Select task target
        </Button>
      </div>
      {evidence?.nodes.length ? (
        <p className="field-graph-note">
          Highlighted: evidence retrieved by the {evidence.tool} tool. Select a
          resource to inspect it.
        </p>
      ) : null}
      {!ready ? (
        <div className="field-graph-loading" role="status">
          Opening your saved graph…
        </div>
      ) : layout === "hierarchy" ? (
        <GraphView
          graph={graph}
          selected={selected}
          onSelect={onSelect}
          labels={labels}
          evidenceEdges={evidenceEdges}
        />
      ) : (
        <NetworkGraph
          highlight={evidenceNodes}
          graph={graph}
          selected={selected}
          onSelect={onSelect}
          labels={labels}
          evidenceEdges={evidenceEdges}
        />
      )}
      <div className="field-graph-legend" aria-label="Resource types">
        {[...new Set(graph.nodes.map((n) => n.kind))].map((kind) => (
          <span key={kind}>
            <ResourceIcon kind={kind} />
            {kind === "PatchPanel" ? "Patch panel" : kind}
          </span>
        ))}
      </div>
      <p className="field-graph-note">
        Select a resource to highlight its connections and see its location and
        details. Other lines stay muted. Use the focus control to zoom to the
        selected resource and its connections; Fit View restores the whole
        graph. Connected resources may be context only; inspection rights apply
        to the assigned target. Both views work offline after preparation.
      </p>
    </div>
  );
  return expanded ? (
    <Dialog
      fullScreen
      open
      onClose={() => setExpanded(false)}
      aria-label="Expanded local graph"
    >
      {content}
    </Dialog>
  ) : (
    content
  );
}
