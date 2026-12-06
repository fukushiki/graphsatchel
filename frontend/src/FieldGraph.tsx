import ResourceIcon from "./ResourceIcon";
import { useMemo, useState } from "react";
import { Button, Checkbox, FormControlLabel, Dialog } from "@mui/material";
import GraphView from "./GraphView";
import NetworkGraph from "./NetworkGraph";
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
  const [layout, setLayout] = useState("both");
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
            aria-pressed={layout === "both"}
            className={layout === "both" ? "selected" : ""}
            onClick={() => setLayout("both")}
          >
            Both views
          </button>
          <button
            aria-pressed={layout === "hierarchy"}
            className={layout === "hierarchy" ? "selected" : ""}
            onClick={() => setLayout("hierarchy")}
          >
            Hierarchy only
          </button>
          <button
            aria-pressed={layout === "network"}
            className={layout === "network" ? "selected" : ""}
            onClick={() => setLayout("network")}
          >
            Network only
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
      ) : (
        <div
          className={`field-graph-panes ${layout === "both" ? "split" : "single"}`}
        >
          {layout !== "network" && (
            <section className="field-graph-pane" aria-label="Hierarchy graph">
              <header>
                <h4>Hierarchy</h4>
                <span>Where each resource belongs</span>
              </header>
              <GraphView
                key={layout}
                focusSelected
                graph={graph}
                selected={selected}
                onSelect={onSelect}
                labels={labels}
                evidenceEdges={evidenceEdges}
              />
            </section>
          )}
          {layout !== "hierarchy" && (
            <section className="field-graph-pane" aria-label="Network graph">
              <header>
                <h4>Network</h4>
                <span>How resources connect</span>
              </header>
              <NetworkGraph
                key={layout}
                highlight={evidenceNodes}
                graph={graph}
                selected={selected}
                onSelect={onSelect}
                labels={labels}
                evidenceEdges={evidenceEdges}
              />
            </section>
          )}
        </div>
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
        selected resource and its connections. Hierarchy follows your selection
        automatically; Fit View restores the whole graph. Connected resources
        may be context only; inspection rights apply to the assigned target.
        Selection is shared between both views. Both views work offline after
        preparation.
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
