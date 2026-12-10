import type { CSSProperties } from "react";
import {
  ArrowForwardRounded,
  AssignmentOutlined,
  FactCheckOutlined,
  HubOutlined,
  ShieldOutlined,
} from "@mui/icons-material";
import type { GraphData, Observation, Task } from "./types";
import { identifierLabel } from "./presentation";
import "./operations-desk.css";

type ReceivedEvidence = {
  id: string;
  owner: string;
  task: string;
  check_id: string;
  received: number;
  status: string;
  observation: Observation;
};

export default function OperationsDesk({
  graph,
  tasks,
  results,
  disabled,
  onOrders,
  onResults,
  onKnowledge,
  onPreview,
}: {
  graph: GraphData;
  tasks: Task[];
  results: ReceivedEvidence[];
  disabled: boolean;
  onOrders: () => void;
  onResults: () => void;
  onKnowledge: () => void;
  onPreview: (id: string) => void;
}) {
  const suggested = tasks.find(t => t.owner === "alex" && t.eligible) || tasks.find(t => t.eligible);
  const exceptions = results.filter((r) => r.observation.verdict !== "match");
  const reviews = results.filter((r) => r.status === "review_pending");
  const floors = graph.nodes.filter((n) => n.kind === "Floor");
  const racks = graph.nodes.filter((n) => n.kind === "Rack");
  const latest = [...results]
    .sort((a, b) => b.received - a.received)
    .slice(0, 3);
  return (
    <div className="operations-desk">
      <section className="ops-hero">
        <div className="ops-hero-copy">
          <div className="ops-overline">
            <span /> HARBOR DATA CENTER <b>/</b> PRE-REFRESH OPERATIONS
          </div>
          <h1>
            Prepare the field work.
            <br />
            <em>Follow the results.</em>
          </h1>
          <p>
            As Morgan, check what each technician can take,
            confirm their saved copy, and read the evidence they return.
          </p>
          <div className="ops-hero-actions">
            <button
              type="button"
              className="ops-button-primary"
              onClick={onOrders}
            >
              Choose a work order <ArrowForwardRounded />
            </button>
            <button
              type="button"
              className="ops-button-ghost"
              onClick={onResults}
            >
              Read returned results
            </button>
          </div>
          <div className="ops-hero-footer">
            <ShieldOutlined /> TASK-SCOPED CONTEXT <span>·</span>{" "}
            RECEIPT-CONFIRMED EVIDENCE
          </div>
        </div>
        <div
          className="ops-facility-model"
          aria-label={`${floors.length} inventory floors, ${racks.length} racks`}
        >
          <span className="ops-model-caption">
            FACILITY KNOWLEDGE / INVENTORY SNAPSHOT
          </span>
          <div className="ops-building-stack" aria-hidden="true">
            {floors
              .slice()
              .reverse()
              .map((floor, i) => {
                const areas = graph.nodes.filter(
                  (n) =>
                    n.kind === "Area" &&
                    graph.edges.some(
                      (e) =>
                        e.source === n.id &&
                        e.target === floor.id &&
                        e.relation === "locatedIn",
                    ),
                );
                const count = racks.filter((n) =>
                  graph.edges.some(
                    (e) =>
                      e.source === n.id &&
                      e.relation === "locatedIn" &&
                      areas.some((a) => a.id === e.target),
                  ),
                ).length;
                return (
                  <div
                    className="ops-building-level"
                    key={floor.id}
                    style={{ "--level": floors.length - i } as CSSProperties}
                  >
                    <div className="ops-level-plate">
                      <span>{floor.label}</span>
                      <div>
                        {Array.from({ length: count }, (_, j) => (
                          <i key={j}>
                            <b />
                            <b />
                            <b />
                          </i>
                        ))}
                      </div>
                    </div>
                    <small>
                      {areas.length} areas · {count} racks
                    </small>
                  </div>
                );
              })}
          </div>
          <div className="ops-model-foot">
            <HubOutlined />
            <span>
              <strong>{graph.nodes.length}</strong> resources <b>·</b>{" "}
              <strong>{graph.edges.length}</strong> relationships
            </span>
          </div>
          <small className="ops-model-note">
            Illustrative arrangement · Counts from inventory
          </small>
        </div>
      </section>

      <section className="ops-next-steps" aria-label="Manager workflow">
        <article>
          <span>01 / BEFORE THE VISIT</span>
          <h2>Check what the technician can take</h2>
          <p>{suggested ? `${suggested.owner_name} will inspect ${identifierLabel(suggested.target)}. Open the preview to check the target and its permitted connections.` : "Choose an eligible work order to inspect its portable scope."}</p>
          <button type="button" disabled={disabled || !suggested} onClick={() => suggested && onPreview(suggested.id)}>Check {suggested?.owner_name.split(" ")[0] || "work"}'s scope <ArrowForwardRounded /></button>
        </article>
        <article>
          <span>02 / BEFORE GOING OFFLINE</span>
          <h2>Confirm the copy was saved</h2>
          <p>The technician selects Prepare for offline use on their device. Then check for Device save confirmed in the issued copy.</p>
          <button type="button" onClick={onKnowledge}>Check saved copies <ArrowForwardRounded /></button>
        </article>
        <article>
          <span>03 / AFTER THE VISIT</span>
          <h2>Read the inspection results</h2>
          <p>{results.length ? `${results.length} observations received. Read the reported values and notes, starting with mismatches and checks that could not be verified.` : "After the technician saves observations and selects Sync results, their findings appear here for you to read."}</p>
          <button type="button" onClick={onResults}>Read returned results <ArrowForwardRounded /></button>
        </article>
      </section>
      <div className="ops-metrics" aria-label="Operations summary">
        <div>
          <span>ASSIGNED WORK</span>
          <strong>{tasks.length.toString().padStart(2, "0")}</strong>
          <small>
            {tasks.filter((t) => t.eligible).length} eligible for preparation
          </small>
        </div>
        <div>
          <span>RECEIVED EVIDENCE</span>
          <strong>{results.length.toString().padStart(2, "0")}</strong>
          <small>Server-acknowledged observation events</small>
        </div>
        <div className={exceptions.length ? "ops-metric-attention" : ""}>
          <span>FIELD EXCEPTIONS</span>
          <strong>{exceptions.length.toString().padStart(2, "0")}</strong>
          <small>Mismatches or unable to verify</small>
        </div>
        <div className={reviews.length ? "ops-metric-attention" : ""}>
          <span>AUTHORITY REVIEW</span>
          <strong>{reviews.length.toString().padStart(2, "0")}</strong>
          <small>Evidence routed to review</small>
        </div>
      </div>

      <div className="ops-work-grid">
        <section className="ops-work-panel">
          <header>
            <div>
              <span className="ops-section-kicker">01 / PREPARE</span>
              <h2>Choose whose scope to check</h2>
            </div>
            <AssignmentOutlined />
          </header>
          <div className="ops-assignment-list">
            {tasks.length ? (
              tasks.map((task) => (
                <article key={task.id}>
                  <div className="ops-task-initial">
                    {task.owner_name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")}
                  </div>
                  <div className="ops-task-description">
                    <span>
                      {task.id} <b>·</b> {task.owner_name}
                    </span>
                    <h3>{task.title}</h3>
                    <small>
                      {identifierLabel(task.target)} <b>·</b>{" "}
                      {task.checks.length} checks <b>·</b>{" "}
                      {task.submitted_checks} with receipts
                    </small>
                  </div>
                  <div className="ops-task-action">
                    <span
                      className={
                        task.eligible
                          ? "ops-status eligible"
                          : "ops-status blocked"
                      }
                    >
                      {task.eligible ? "Eligible to prepare" : "Access blocked"}
                    </span>
                    <button
                      type="button"
                      disabled={disabled || !task.eligible}
                      onClick={() => onPreview(task.id)}
                    >
                      Check scope <ArrowForwardRounded />
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="ops-empty">
                No assigned work in the current server view.
              </p>
            )}
          </div>
          <footer>
            <ShieldOutlined />
            <span>
              A scope preview is not an issued copy or a confirmed device save.
            </span>
          </footer>
        </section>
        <section className="ops-work-panel ops-evidence-panel">
          <header>
            <div>
              <span className="ops-section-kicker">02 / RECEIVE</span>
              <h2>Evidence coming back</h2>
            </div>
            <FactCheckOutlined />
          </header>
          {!latest.length ? (
            <div className="ops-waiting">
              <div>
                <FactCheckOutlined />
              </div>
              <h3>Ready for the first field report.</h3>
              <p>
                Alex and Sam record on their devices.
                <br />
                Their evidence appears here after sync.
              </p>
              <span>NO SERVER RECEIPTS YET</span>
            </div>
          ) : (
            <div className="ops-receipt-list">
              {latest.map((r) => (
                <article key={r.id}>
                  <span
                    className={`ops-receipt-marker ${r.observation.verdict}`}
                  />
                  <div>
                    <span>
                      {r.task} <b>·</b> {r.owner}
                    </span>
                    <h3>
                      {r.observation.verdict === "mismatch"
                        ? "Inventory mismatch reported"
                        : r.observation.verdict === "match"
                          ? "Field check matches"
                          : "Unable to verify"}
                    </h3>
                    <p>{r.observation.actual || "No actual value recorded"}</p>
                    <small>
                      {r.status === "review_pending"
                        ? "Authority review required"
                        : "Server receipt confirmed"}{" "}
                      <b>·</b>{" "}
                      {new Date(r.received * 1000).toLocaleString("en", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}
          <button type="button" className="ops-panel-link" onClick={onResults}>
            Open inspection results <ArrowForwardRounded />
          </button>
        </section>
      </div>
      <button type="button" className="ops-context-link" onClick={onKnowledge}>
        <HubOutlined />
        <span>
          <strong>What context did each technician carry?</strong>
          <small>
            Explore issued copies and their saved-device confirmations.
          </small>
        </span>
        <ArrowForwardRounded />
      </button>
    </div>
  );
}
