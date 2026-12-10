import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Chip, Dialog, MenuItem, Select } from "@mui/material";
import NetworkGraph from "./NetworkGraph";
import LocalAssistantPanel from "./LocalAssistantPanel";
import { relate } from "./relate";
import { edgeKey, type Evidence } from "./assistant-tools";
import { resourceLabel, relationshipLabel } from "./presentation";
import type { GraphData, WorkPackage } from "./types";

type Request = <T>(path: string, body?: unknown) => Promise<T>;
const timestamp = (n?: number) =>
  n ? new Date(n * 1000).toLocaleString("en") : "Not confirmed";
export default function KnowledgeWorkspace({
  graph,
  request,
  disconnected,
}: {
  graph: GraphData;
  request: Request;
  disconnected: boolean;
}) {
  const [issued, setIssued] = useState<WorkPackage[]>([]);
  const [mode, setMode] = useState("facility");
  const [selected, setSelected] = useState("S-12");
  const [snapshot, setSnapshot] = useState<WorkPackage | null>(null);
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isolate, setIsolate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let live = true;
    request<WorkPackage[]>("/admin/packages")
      .then((p) => {
        if (live) {
          setIssued(p);
          setError("");
        }
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [request, revision]);
  const carried = issued.find((p) => p.id === mode);
  useEffect(() => {
    let live = true;
    setSnapshot(null);
    setEvidence(null);
    setLoading(true);
    (async () => {
      try {
        const p =
          mode === "facility"
            ? await request<WorkPackage>("/admin/graph-snapshot")
            : carried;
        if (!p) return;
        // A manager reads an independent verified Relate copy, never the technician's OPFS store.
        const saved = await relate.prepare({
          ...p,
          id: crypto.randomUUID(),
          user_id: "morgan",
        });
        if (live) {
          setSnapshot({ ...p, graph: saved.graph, store: saved.store });
          setSelected(p.target);
        }
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [mode, carried, request]);
  const scopeIds = useMemo(
    () => (carried ? new Set(carried.graph.nodes.map((n) => n.id)) : undefined),
    [carried],
  );
  const scopeEdges = useMemo(
    () => (carried ? new Set(carried.graph.edges.map(edgeKey)) : undefined),
    [carried],
  );
  const evidenceIds = useMemo(
    () => (evidence ? new Set(evidence.nodes.map((n) => n.id)) : undefined),
    [evidence],
  );
  const evidenceEdges = useMemo(
    () => (evidence ? new Set(evidence.edges.map(edgeKey)) : undefined),
    [evidence],
  );
  // Keep historical nodes/edges visible even if the current inventory has since removed them.
  const whole = useMemo(
    () => ({
      nodes: [
        ...new Map(
          [...graph.nodes, ...(carried?.graph.nodes || [])].map((n) => [
            n.id,
            n,
          ]),
        ).values(),
      ],
      edges: [
        ...new Map(
          [...graph.edges, ...(carried?.graph.edges || [])].map((e) => [
            edgeKey(e),
            e,
          ]),
        ).values(),
      ],
    }),
    [graph, carried],
  );
  const display = isolate && carried ? carried.graph : whole;
  const node = (carried?.graph || graph).nodes.find((n) => n.id === selected);
  const reason = carried?.scope_manifest?.[selected];
  function selectMode(value: string) {
    setMode(value);
    setEvidence(null);
    setIsolate(false);
    setError("");
  }
  return (
    <div className="knowledge-workspace">
      <div className="page-heading">
        <span className="eyebrow">GRAPH INTELLIGENCE</span>
        <h1>Check the technician’s saved copy.</h1>
        <p>
          Select a technician's issued copy below and look for Device save confirmed.
          You can then explore exactly which equipment and relationships they carried.
        </p>
      </div>
      <div className="knowledge-selector panel">
        <div>
          <h2>Select the copy to check</h2>
          <p>
            Issued copies are historical records, separate from task previews.
          </p>
        </div>
        <Select
          value={mode}
          inputProps={{ "aria-label": "Investigation graph" }}
          onChange={(e) => selectMode(e.target.value)}
        >
          <MenuItem value="facility">Morgan · whole facility</MenuItem>
          {issued.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.owner_name} · {p.task_id} · {timestamp(p.issued_at)} ·{" "}
              {p.id.slice(0, 6)}
            </MenuItem>
          ))}
        </Select>
        <Button
          disabled={disconnected}
          onClick={() => setRevision((r) => r + 1)}
        >
          Refresh issued copies
        </Button>
      </div>
      {error && <Alert severity="error">{error}</Alert>}
      {issued.length === 0 && !error && (
        <Alert severity="info">
          No copies have been issued yet. The technician must sign in on their device,
          open the assigned work order and select Prepare for offline use. Then return
          here and select Refresh issued copies. A scope preview does not create a copy.
        </Alert>
      )}
      {carried && (
        <section className="carried-summary" aria-label="Issued package record">
          <div>
            <span>PREPARED FOR</span>
            <strong>{carried.owner_name}</strong>
            <small>
              {carried.task_id} · {carried.title}
            </small>
          </div>
          <div>
            <span>EXACT SNAPSHOT</span>
            <strong>
              {carried.graph.nodes.length} resources /{" "}
              {carried.graph.edges.length} links
            </strong>
            <small>
              Inventory v{carried.inventory_version} · policy v
              {carried.policy_version}
            </small>
          </div>
          <div>
            <span>DEVICE REPORT</span>
            <Chip
              color={carried.device_confirmed_at ? "success" : "warning"}
              label={
                carried.device_confirmed_at
                  ? "Device save confirmed"
                  : "Issued · save not confirmed"
              }
            />
            <small>{timestamp(carried.device_confirmed_at)}</small>
          </div>
          <p>
            Issued {timestamp(carried.issued_at)} ·{" "}
            {carried.received_observations || 0} observations received. Device
            confirmation reports successful local readback; it is not live
            tracking of offline activity.
          </p>
        </section>
      )}
      <div className="knowledge-split">
        <section className="knowledge-map panel">
          <div className="panel-header">
            <div>
              <h2>
                {carried
                  ? `${carried.owner_name?.split(" ")[0]}’s copy in the facility graph`
                  : "Facility evidence map"}
              </h2>
              <p>
                {evidence
                  ? `${evidence.nodes.length} evidence resources · ${evidence.edges.length} evidence links`
                  : carried
                    ? `${carried.graph.nodes.length} included · ${whole.nodes.length - carried.graph.nodes.length} outside this copy`
                    : `${graph.nodes.length} resources · ${graph.edges.length} relationships`}
              </p>
            </div>
          </div>
          <div className="knowledge-map-controls">
            <Button variant="outlined" onClick={() => setExpanded(true)}>
              Expand graph
            </Button>
            {carried && (
              <Button
                variant={isolate ? "contained" : "outlined"}
                onClick={() => setIsolate(!isolate)}
              >
                {isolate
                  ? "Show in full facility"
                  : "Show only carried context"}
              </Button>
            )}
            {evidence && (
              <Button onClick={() => setEvidence(null)}>
                Restore {carried ? "carried scope" : "whole graph"}
              </Button>
            )}
            <span>
              Bright:{" "}
              {evidence
                ? "answer evidence"
                : carried
                  ? "included in issued copy"
                  : "facility resources"}{" "}
              · Dim: other context
            </span>
          </div>
          <NetworkGraph
            graph={display}
            selected={selected}
            onSelect={setSelected}
            highlight={evidenceIds || scopeIds}
            scopeEdges={scopeEdges}
            evidenceEdges={evidenceEdges}
          />
          <div className="knowledge-selected" aria-live="polite">
            <span className="eyebrow">SELECTED RESOURCE</span>
            <h3>{node ? resourceLabel(node) : selected}</h3>
            {carried ? (
              <>
                <Chip
                  label={
                    scopeIds?.has(selected)
                      ? reason?.inspection_target
                        ? "Task target"
                        : reason?.visibility === "full"
                          ? "Included · full properties"
                          : reason
                            ? "Included · context only"
                            : "Included in historical copy"
                      : "Not included in this copy"
                  }
                  color={scopeIds?.has(selected) ? "success" : "default"}
                />
                <p>
                  {reason?.reason ||
                    (scopeIds?.has(selected)
                      ? "This older package has no recorded extraction reason."
                      : "The technician did not receive this resource in the selected snapshot.")}
                </p>
                {reason && (
                  <p>
                    {node && ["Rack", "Area"].includes(node.kind) && (
                      <>
                        Physical access at issue:{" "}
                        {reason.physical_access ? "granted" : "not granted"}
                        .{" "}
                      </>
                    )}
                    Inspection:{" "}
                    {reason.inspection_target
                      ? "assigned task target"
                      : "not assigned by this work order"}
                    .
                  </p>
                )}
                {node && (
                  <details>
                    <summary>Exact properties in the issued copy</summary>
                    <dl>
                      {Object.entries(node.properties).map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </>
            ) : (
              <p>
                Select a resource, then use a graph question to reveal its
                evidence.
              </p>
            )}
            {carried && (
              <details>
                <summary>Package identity and integrity</summary>
                <p>{carried.id}</p>
                <p>SHA-256 {carried.sha256}</p>
              </details>
            )}
          </div>
        </section>
        <section
          className="knowledge-questions"
          aria-label="Questions and Relate evidence"
        >
          <div className="knowledge-resource-picker">
            <label id="question-resource-label">Resource to investigate</label>
            <Select
              fullWidth
              size="small"
              value={
                (carried?.graph || graph).nodes.some((n) => n.id === selected)
                  ? selected
                  : ""
              }
              labelId="question-resource-label"
              displayEmpty
              onChange={(e) => setSelected(e.target.value)}
            >
              <MenuItem value="" disabled>
                Select an included resource
              </MenuItem>
              {(carried?.graph || graph).nodes.map((n) => (
                <MenuItem key={n.id} value={n.id}>
                  {resourceLabel(n)}
                </MenuItem>
              ))}
            </Select>
          </div>
          {snapshot ? (
            <LocalAssistantPanel
              key={snapshot.id + snapshot.store}
              workPackage={snapshot}
              selected={selected}
              graphReady={!loading}
              disconnected={disconnected}
              audience="manager"
              onSelect={setSelected}
              onEvidence={setEvidence}
            />
          ) : (
            <div className="panel knowledge-loading" role="status">
              {loading
                ? "Opening and verifying this graph in Relate…"
                : "Graph questions are unavailable. Refresh after reconnecting."}
            </div>
          )}
        </section>
      </div>
      <Dialog
        fullScreen
        open={expanded}
        onClose={() => setExpanded(false)}
        aria-label="Expanded investigation graph"
      >
        <div className="expanded-investigation">
          <div className="panel-header">
            <div>
              <h2>
                {carried
                  ? `${carried.owner_name} · issued context`
                  : "Facility knowledge graph"}
              </h2>
              <p>
                Bright resources and links:{" "}
                {evidence
                  ? "answer evidence"
                  : carried
                    ? "issued copy"
                    : "whole facility"}
                . Select a node to inspect it after closing.
              </p>
            </div>
            <Button variant="contained" onClick={() => setExpanded(false)}>
              Close expanded graph
            </Button>
          </div>
          <NetworkGraph
            graph={display}
            selected={selected}
            onSelect={setSelected}
            highlight={evidenceIds || scopeIds}
            scopeEdges={scopeEdges}
            evidenceEdges={evidenceEdges}
          />
        </div>
      </Dialog>
      {carried && (
        <section className="panel carried-ledger">
          <h2>Every resource in this copy</h2>
          <p>
            Select a row to find it in the map. The list records what was
            issued, even if permissions later change.
          </p>
          <div className="ledger-scroll">
            <table>
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Information</th>
                  <th>Why included</th>
                  <th>Connected links</th>
                </tr>
              </thead>
              <tbody>
                {carried.graph.nodes.map((n) => (
                  <tr
                    key={n.id}
                    className={n.id === selected ? "selected" : ""}
                  >
                    <td>
                      <button
                        onClick={() => {
                          setSelected(n.id);
                          document
                            .querySelector(".knowledge-map")
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                        }}
                      >
                        {resourceLabel(n)}
                      </button>
                    </td>
                    <td>
                      {carried.scope_manifest?.[n.id]?.visibility ||
                        "Recorded snapshot"}
                    </td>
                    <td>
                      {carried.scope_manifest?.[n.id]?.reason ||
                        "Reason not recorded"}
                    </td>
                    <td>
                      {
                        carried.graph.edges.filter(
                          (e) => e.source === n.id || e.target === n.id,
                        ).length
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <details>
            <summary>
              Exact relationships ({carried.graph.edges.length})
            </summary>
            {carried.graph.edges.map((e) => (
              <p key={edgeKey(e)}>
                {e.source} · {relationshipLabel(e.relation)} · {e.target}
              </p>
            ))}
          </details>
        </section>
      )}
    </div>
  );
}
