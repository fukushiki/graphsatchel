import { useEffect, useMemo, useState } from "react";
import type { Check, GraphData, WorkPackage } from "./types";
import { resourceLabel, resourcePath } from "./presentation";
import { locationNodes, portConnections, rackRange } from "./inspection-scene";
import BuildingOrientation, { ScopePerspective } from "./BuildingOrientation";
import CableInspection from "./CableInspection";
import IdentityInspection from "./IdentityInspection";
import type { CableDraft } from "./cable-inspection";

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function InspectionScene({
  graph,
  ready,
  workPackage: p,
  check,
  onExplore,
  onCableDraft,
}: {
  graph: GraphData;
  ready: boolean;
  workPackage: WorkPackage;
  check: Check;
  onExplore: () => void;
  onCableDraft: (draft: CableDraft) => boolean;
}) {
  const path = useMemo(() => locationNodes(graph, p.target), [graph, p.target]);
  const target = path.at(-1),
    rack = path.find((n) => n.kind === "Rack");
  const floor = path.find((n) => n.kind === "Floor"),
    area = path.find((n) => n.kind === "Area");
  const building = path.find((n) => n.kind === "Building");
  const range = rackRange(target?.properties.rackUnit);
  const connections = useMemo(
    () => portConnections(graph, p.target, check.origin_port),
    [graph, p.target, check.origin_port],
  );
  const rear = connections.length > 0;
  const reduced = useReducedMotion();
  const [handsOn, setHandsOn] = useState(false);
  const [stage, setStage] = useState(0),
    [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!ready || !playing) return;
    if (reduced || stage >= 2) {
      setStage(2);
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStage((s) => s + 1), 1500);
    return () => window.clearTimeout(timer);
  }, [ready, playing, stage, reduced]);
  useEffect(() => {
    setHandsOn(false);
    // Checklist selection interrupts the tour, never touches an observation.
    setStage(3);
    setPlaying(false);
  }, [check.id]);
  useEffect(() => {
    if (ready) {
      setHandsOn(false);
      setStage(reduced ? 2 : 0);
      setPlaying(!reduced);
    }
  }, [ready]);
  if (!ready)
    return (
      <div className="inspection-scene scene-loading" role="status">
        Opening the saved local graph…
      </div>
    );
  if (target?.kind !== "Server" || !rack) return null;
  const identityMode = ["asset-tag", "serial", "position"].includes(check.id);
  const title = [building, floor, area, rack][stage];
  const low = range ? Math.max(1, range[0] - 2) : 1,
    high = range ? range[1] + 2 : 6;
  const units = Array.from({ length: high - low + 1 }, (_, i) => high - i);
  const stop = () => {
    setStage(2);
    setPlaying(false);
    setHandsOn(false);
  };
  return (
    <section
      className="inspection-scene"
      aria-label="3D inspection schematic"
      data-stage={stage}
      data-side={rear ? "rear" : "front"}
    >
      <header className="scene-header">
        <div>
          <span className="scene-kicker">{identityMode && stage === 3 ? "EQUIPMENT DETAIL · SAVED REFERENCE" : "YOUR WORK LOCATION · SCHEMATIC"}</span>
          <h3 aria-live="polite">
            {stage < 3 && title
              ? resourceLabel(title)
              : `${resourceLabel(rack)} · ${rear ? "Rear" : "Front"}`}
          </h3>
        </div>
        <div className="scene-controls">
          {playing && (
            <button type="button" onClick={stop}>
              Skip intro
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setHandsOn(false);
              setStage(reduced ? 2 : 0);
              setPlaying(!reduced);
            }}
          >
            Replay tour
          </button>
        </div>
      </header>
      {!(identityMode && stage === 3) && <ScopePerspective />}
      <div className="scene-relate-proof">
        <div>
          <strong>RELATE · YOUR OFFLINE KNOWLEDGE GRAPH</strong>
          <span>
            {graph.nodes.length} resources · {graph.edges.length} relationships
            · Reopened from Relate WASM / OPFS
          </span>
        </div>
        <button type="button" onClick={onExplore}>
          Explore local graph
        </button>
      </div>
      <nav className="scene-breadcrumb" aria-label="Work location">
        {resourcePath(graph, p.target).join(" › ")}
      </nav>
      {stage === 3 && !identityMode && (
        <div className="scene-location-return">
          <BuildingOrientation
            graph={graph}
            target={p.target}
            compact
            stage={2}
          />
          <button type="button" onClick={stop}>
            Back to building
          </button>
        </div>
      )}
      <div className={`scene-stage stage-${stage}`} hidden={handsOn}>
        <div className="scene-building-view" aria-hidden={stage === 3}>
          <BuildingOrientation graph={graph} target={p.target} stage={stage} />
          <button
            className="scene-enter"
            type="button"
            onClick={() => {
              setStage(3);
              setPlaying(false);
            }}
          >
            Inspect {resourceLabel(target)}
          </button>
        </div>
        <div className={`scene-rack-view ${identityMode ? "identity-mode" : ""}`} aria-hidden={stage !== 3}>
          {identityMode ? (stage === 3 && <IdentityInspection key={check.id} target={target} rack={rack} check={check}/>) : <>
          <div className={`scene-rack-box ${rear ? "rear" : ""}`}>
            {[false, true].map((back) => (
              <div
                key={String(back)}
                className={`scene-rack-face ${back ? "back" : "front"}`}
                aria-hidden={rear !== back}
              >
                <div className="scene-rack-heading">
                  {resourceLabel(rack)} <span>{back ? "REAR" : "FRONT"}</span>
                </div>
                <div className="scene-rack-units">
                  {units.map((u) => (
                    <div
                      key={u}
                      className="scene-unit"
                      style={{ gridRow: high - u + 1 }}
                    >
                      <span>{u}U</span>
                      <i />
                    </div>
                  ))}
                  {range ? (
                    <div
                      className="scene-server"
                      style={{
                        gridRow: `${high - range[1] + 1} / span ${range[1] - range[0] + 1}`,
                      }}
                    >
                      <strong>{target.label}</strong>
                      <span>{target.properties.rackUnit}</span>
                      {back ? (
                        <div className="scene-ports">
                          {graph.nodes
                            .filter(
                              (n) =>
                                n.kind === "Port" &&
                                graph.edges.some(
                                  (e) =>
                                    e.source === n.id &&
                                    e.relation === "partOf" &&
                                    e.target === target.id,
                                ),
                            )
                            .map((port) => (
                              <span
                                key={port.id}
                                className={
                                  connections.some((c) => c.port.id === port.id)
                                    ? "active"
                                    : ""
                                }
                              >
                                {resourceLabel(port)}
                              </span>
                            ))}
                        </div>
                      ) : (
                        <div className="scene-server-grille" />
                      )}
                    </div>
                  ) : (
                    <div className="scene-no-position">
                      {target.label} · Rack position unavailable
                    </div>
                  )}
                </div>
                <small className="scene-rack-foot">
                  Partial rack · Other occupancy not shown
                </small>
              </div>
            ))}
            <div className="scene-rack-side left" />
            <div className="scene-rack-side right" />
          </div>
          <aside
            className="scene-connection"
            aria-label={rear ? "Connection destination" : "Inspection focus"}
          >
            {rear ? (
              connections.map((c) => {
                const remoteRack = c.location.find((n) => n.kind === "Rack");
                const access =
                  p.scope_manifest?.[c.destination.id]?.physical_access;
                return (
                  <div key={`${c.cable.id}-${c.destination.id}`}>
                    <span className="scene-kicker">
                      FROM {resourceLabel(c.port)}
                    </span>
                    <div className="scene-cable">
                      <span>{c.cable.label}</span>
                      <svg viewBox="0 0 200 28" aria-hidden="true">
                        <path d="M0 14 H190 M180 5 L190 14 L180 23" />
                      </svg>
                    </div>
                    <span className="scene-kicker">
                      CONNECTED TO · SEPARATE EQUIPMENT
                    </span>
                    <strong className="scene-destination">
                      {resourceLabel(c.destination)}
                    </strong>
                    <p>
                      {remoteRack
                        ? resourceLabel(remoteRack)
                        : "Rack not included"}
                    </p>
                    <small>
                      {c.location
                        .filter((n) => ["Floor", "Area"].includes(n.kind))
                        .map(resourceLabel)
                        .join(" › ")}
                    </small>
                    <div className="scene-context">
                      Context only
                      {access === false
                        ? " · No physical access"
                        : " · Not an inspection target"}
                    </div>
                  </div>
                );
              })
            ) : (
              <>
                <span className="scene-kicker">ASSIGNED TARGET</span>
                <strong className="scene-destination">
                  {resourceLabel(target)}
                </strong>
                <p>
                  {target.properties.rackUnit || "Rack position unavailable"}
                </p>
                <small>
                  {range
                    ? "Verify the highlighted position against the physical label."
                    : check.expected}
                </small>
              </>
            )}
          </aside>
          </>}
        </div>
      </div>
      {stage === 3 && rear && (
        <CableInspection key={`${p.id}-${check.id}`} graph={graph} workPackage={p} check={check}
          onActiveChange={setHandsOn} onDraft={onCableDraft} />
      )}
      <footer className="scene-footer">
        Schematic ·{" "}
        {stage === 3 && identityMode ? "Saved equipment reference" : stage === 3 && rear
          ? "Port positions illustrative · Physical cable route unknown"
          : "Layout illustrative · Not a navigation route"}{" "}
        · Read from local Relate
      </footer>
      {!check.origin_port && /uplink/i.test(check.label) && (
        <p className="scene-fallback">
          {check.expected} · This saved package has no origin-port reference;
          connection highlighting is unavailable.
        </p>
      )}
      {check.origin_port && !rear && (
        <p className="scene-fallback">
          {check.expected} · Connection is not available in this saved graph.
        </p>
      )}
    </section>
  );
}
