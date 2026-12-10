import { useLayoutEffect, useRef, useState } from "react";
import type { Check, GraphData, WorkPackage } from "./types";
import { cableDraft, cableScenario, type CableDraft } from "./cable-inspection";
import { resourceLabel } from "./presentation";
import "./cable-inspection.css";

export default function CableInspection({
  graph,
  workPackage: p,
  check,
  onActiveChange,
  onDraft,
}: {
  graph: GraphData;
  workPackage: WorkPackage;
  check: Check;
  onActiveChange: (active: boolean) => void;
  onDraft: (draft: CableDraft) => boolean;
}) {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [feedback, setFeedback] = useState("");
  const [drafted, setDrafted] = useState(false);
  const [dragEnd, setDragEnd] = useState<{ x: number; y: number } | null>(null);
  const remoteSockets = useRef(new Map<string, HTMLButtonElement>());
  const [angle, setAngle] = useState<"perspective" | "straight">("perspective");
  const panel = useRef<HTMLElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const sourceSocket = useRef<HTMLSpanElement>(null);
  const destinationSocket = useRef<HTMLSpanElement>(null);
  const [wire, setWire] = useState({
    width: 800,
    height: 340,
    x1: 235,
    y1: 145,
    x2: 605,
    y2: 145,
  });
  useLayoutEffect(() => {
    if (!active || !table.current) return;
    const measure = () => {
      const bounds = table.current?.getBoundingClientRect();
      const source = sourceSocket.current?.getBoundingClientRect();
      const destination = destinationSocket.current?.getBoundingClientRect();
      if (!bounds || !source || !destination || !bounds.width) return;
      setWire({
        width: bounds.width,
        height: bounds.height,
        x1: source.left + source.width / 2 - bounds.left,
        y1: source.top + source.height / 2 - bounds.top,
        x2: destination.left + destination.width / 2 - bounds.left,
        y2: destination.top + destination.height / 2 - bounds.top,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(table.current);
    // A hidden inspection tab remeasures when made visible again.
    return () => observer.disconnect();
  }, [active, angle, graph]);
  const scene = cableScenario(graph, p, check);
  if (!scene) return null;
  const { fixture, recorded } = scene;
  const mismatch = fixture.label !== recorded.cable.label;
  const rack = recorded.location.find((n) => n.kind === "Rack");
  const parent = recorded.location.at(-2);
  const localPorts = graph.nodes.filter(
    (n) =>
      n.kind === "Port" &&
      graph.edges.some(
        (e) =>
          e.source === n.id && e.relation === "partOf" && e.target === p.target,
      ),
  );
  const remotePorts = parent
    ? graph.nodes.filter(
        (n) =>
          n.kind === "Port" &&
          graph.edges.some(
            (e) =>
              e.source === n.id &&
              e.relation === "partOf" &&
              e.target === parent.id,
          ),
      )
    : [recorded.destination];
  const start = () => {
    setActive(true);
    onActiveChange(true);
    window.requestAnimationFrame(() =>
      panel.current?.scrollIntoView({ behavior: "auto", block: "start" }),
    );
  };
  const reset = () => {
    setStep(0);
    setOrigin("");
    setDestination("");
    setFeedback("");
    setDrafted(false);
    setDragEnd(null);
  };
  const selectOrigin = (id: string) => {
    if (step !== 0) return;
    if (id !== fixture.origin) {
      setFeedback(
        `This check is for ${fixture.nic}. Read the port label and select ${fixture.nic}.`,
      );
      return;
    }
    setOrigin(id);
    setStep(1);
    setFeedback("");
  };
  const selectDestination = (id: string) => {
    if (step !== 2) return;
    if (id !== fixture.destination) {
      setFeedback(
        `That reference does not match this demo cable. Follow the highlighted end to ${fixture.port}.`,
      );
      return;
    }
    setDestination(id);
    setStep(3);
    setFeedback("");
  };
  if (!active)
    return (
      <div className="cable-invite">
        <div>
          <span className="scene-kicker">
            HANDS-ON DEMO · FICTIONAL EQUIPMENT
          </span>
          <h4>Follow the cable. Verify the connection.</h4>
          <p>
            Read a label, join the endpoint references, and compare with your
            local graph.
          </p>
        </div>
        <button type="button" className="cable-primary" onClick={start}>
          Start cable check <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  const steps = [
    `Select ${fixture.nic}`,
    "Read cable tag",
    "Join endpoint references",
    "Compare & record",
  ];
  const endX = dragEnd?.x ?? wire.x2 + (step === 3 ? 0 : -24);
  const endY = dragEnd?.y ?? wire.y2 + (step === 3 ? 0 : 48);
  const bend = Math.min(wire.height - 25, Math.max(wire.y1, endY) + 155);
  const curve = `M${wire.x1} ${wire.y1 + 24} C${wire.x1} ${bend} ${endX} ${bend} ${endX} ${endY + 24}`;
  const instructions = [
    `Find ${fixture.nic} on the server rear and select its socket.`,
    "Select the hanging cable tag to read the label at the assigned server.",
    `Drag the loose connector onto ${fixture.port}, or select ${fixture.port}. You are recording endpoint references.`,
    "The endpoint references match. Compare the cable label against the saved inventory.",
  ];
  return (
    <section
      className={`cable-workbench ${check.id}`}
      aria-label="Interactive cable inspection demo"
      ref={panel}
    >
      <header className="cable-workbench-header">
        <div>
          <span className="scene-kicker">
            HANDS-ON DEMO · FICTIONAL EQUIPMENT
          </span>
          <h3>{check.label}</h3>
        </div>
        <button
          type="button"
          className="cable-quiet"
          onClick={() => {
            setActive(false);
            onActiveChange(false);
          }}
        >
          Back to rack
        </button>
      </header>
      <ol className="cable-steps" aria-label="Cable check progress">
        {steps.map((label, i) => (
          <li
            key={label}
            className={i === step ? "current" : i < step ? "complete" : ""}
            aria-current={i === step ? "step" : undefined}
          >
            <span>{i < step ? "✓" : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="cable-instruction" aria-live="polite">
        <strong>{String(step + 1).padStart(2, "0")}</strong>
        <p>{instructions[step]}</p>
      </div>
      <div className={`cable-table ${angle} step-${step}`} ref={table}>
        <div className="cable-table-grid" />
        <div className="cable-equipment cable-host">
          <div className="cable-equipment-top" />
          <div className="cable-equipment-face">
            <div className="cable-hardware-title">
              <strong>{p.target}</strong>
              <span>SERVER · REAR</span>
            </div>
            <div className="cable-vents" aria-hidden="true" />
            <div className="cable-host-ports">
              {localPorts.map((port) => (
                <button
                  type="button"
                  key={port.id}
                  aria-label={`Select ${port.id} socket`}
                  aria-pressed={origin === port.id}
                  disabled={step !== 0}
                  onClick={() => selectOrigin(port.id)}
                  className={`cable-socket ${origin === port.id ? "connected" : ""}`}
                >
                  <span
                    className="cable-port-hole"
                    ref={port.id === fixture.origin ? sourceSocket : undefined}
                  >
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{port.label}</span>
                </button>
              ))}
            </div>
            <div className="cable-hardware-screws" aria-hidden="true">
              ⊕ <span>⊕</span>
            </div>
          </div>
          <span className="cable-equipment-caption">
            Assigned inspection target · Rack R12
          </span>
        </div>
        <svg
          className="cable-wire"
          viewBox={`0 0 ${wire.width} ${wire.height}`}
          aria-hidden="true"
        >
          <path className="cable-wire-shadow" d={curve} />
          <path className="cable-wire-jacket" d={curve} />
          <path className="cable-wire-shine" d={curve} />
          {step === 3 && (
            <g className="cable-trace-particles">
              {[0, 0.22, 0.44].map((delay) => (
                <circle key={delay} r="4" fill="#fff9db">
                  <animateMotion
                    path={curve}
                    dur="1.25s"
                    begin={`${delay}s`}
                    repeatCount="2"
                    fill="freeze"
                  />
                </circle>
              ))}
            </g>
          )}
          <g
            className="cable-plug"
            transform={`translate(${wire.x1},${wire.y1})`}
          >
            <rect x="-9" width="18" height="29" rx="3" />
            <path d="M-4 0 v-7 h8 v7" />
          </g>
          <g className="cable-plug" transform={`translate(${endX},${endY})`}>
            <rect x="-9" width="18" height="29" rx="3" />
            <path d="M-4 0 v-7 h8 v7" />
          </g>
        </svg>
        {step === 2 && (
          <button
            type="button"
            className="cable-loose-handle"
            aria-label={`Drag cable end to ${fixture.port}, or select the ${fixture.port} reference`}
            style={{ left: endX, top: endY }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              const bounds = table.current!.getBoundingClientRect();
              setDragEnd({
                x: event.clientX - bounds.left,
                y: event.clientY - bounds.top,
              });
              setFeedback(`Join this cable end to the ${fixture.port} reference.`);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId))
                return;
              const bounds = table.current!.getBoundingClientRect();
              setDragEnd({
                x: Math.max(
                  12,
                  Math.min(bounds.width - 12, event.clientX - bounds.left),
                ),
                y: Math.max(
                  12,
                  Math.min(bounds.height - 35, event.clientY - bounds.top),
                ),
              });
            }}
            onPointerUp={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId))
                return;
              event.currentTarget.releasePointerCapture(event.pointerId);
              setDragEnd(null);
              const hit = [...remoteSockets.current].find(([, button]) => {
                const bounds = button.getBoundingClientRect();
                return (
                  event.clientX >= bounds.left &&
                  event.clientX <= bounds.right &&
                  event.clientY >= bounds.top &&
                  event.clientY <= bounds.bottom
                );
              });
              if (hit) selectDestination(hit[0]);
              else
                setFeedback(
                  `Drop onto ${fixture.port}, or tap its socket to join the reference.`,
                );
            }}
            onPointerCancel={() => setDragEnd(null)}
          >
            <span aria-hidden="true">↗</span>
            <small>DRAG TO {fixture.port.toUpperCase()}</small>
          </button>
        )}
        {step === 3 && (
          <div className="cable-trace-complete" role="status">
            <span>✓</span>
            <div>
              <strong>CONNECTION TRACED</strong>
              <small>Endpoint references match</small>
            </div>
          </div>
        )}
        {step >= 1 && (
          <button
            type="button"
            className={`cable-tag ${step >= 2 ? "read" : ""}`}
            aria-label="Read cable label"
            disabled={step !== 1}
            onClick={() => {
              setStep(2);
              setFeedback("");
            }}
          >
            <span>CABLE TAG</span>
            <strong>{step >= 2 ? fixture.label : "Read label"}</strong>
            <small>
              {step >= 2 ? "Observed in demo" : "Tap to turn over ↻"}
            </small>
          </button>
        )}
        <div className="cable-equipment cable-panel">
          <div className="cable-equipment-top" />
          <div className="cable-equipment-face">
            <div className="cable-hardware-title">
              <strong>
                {parent ? resourceLabel(parent) : "Endpoint context"}
              </strong>
              <span>REFERENCE ONLY</span>
            </div>
            <div className="cable-panel-ports">
              {remotePorts.map((port) => (
                <button
                  type="button"
                  key={port.id}
                  ref={(button) => {
                    if (button) remoteSockets.current.set(port.id, button);
                    else remoteSockets.current.delete(port.id);
                  }}
                  className={`cable-socket ${destination === port.id ? "connected" : ""} ${step === 2 && port.id === fixture.destination ? "suggested" : ""}`}
                  aria-label={`Join endpoint reference ${port.id}`}
                  aria-pressed={destination === port.id}
                  disabled={step !== 2}
                  onClick={() => selectDestination(port.id)}
                >
                  <span
                    className="cable-port-hole"
                    ref={
                      port.id === fixture.destination
                        ? destinationSocket
                        : undefined
                    }
                  >
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{port.label}</span>
                </button>
              ))}
            </div>
            <div className="cable-hardware-screws" aria-hidden="true">
              ⊕ <span>⊕</span>
            </div>
          </div>
          <span className="cable-equipment-caption">
            {rack ? resourceLabel(rack) : "Separate equipment"} · Context only ·
            No physical inspection
          </span>
        </div>
        <div className="cable-camera">
          <button
            type="button"
            aria-pressed={angle === "straight"}
            onClick={() =>
              setAngle(angle === "straight" ? "perspective" : "straight")
            }
          >
            {angle === "straight" ? "Perspective view" : "Straight-on view"}
          </button>
        </div>
      </div>
      <div className="cable-status" role="status">
        {feedback ||
          (step === 3
            ? `${origin} → ${destination} · Endpoint references joined`
            : "Fictional label and equipment · No physical recabling")}
      </div>
      {step === 3 && (
        <div className={`cable-comparison ${mismatch ? "mismatch" : "match"}`}>
          <div className="cable-evidence-strip">
            <span>RELATE · SAVED CONNECTION EVIDENCE</span>
            <ol>
              {[
                recorded.port.id,
                recorded.cable.id,
                recorded.destination.id,
              ].map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ol>
          </div>
          <div className="cable-comparison-heading">
            <span className="cable-mismatch-badge">
              {mismatch ? "Label mismatch" : "Label matches"}
            </span>
            <strong>
              {mismatch
                ? "Same connection. Different label."
                : "Connection verified. Label matches."}
            </strong>
          </div>
          <div className="cable-comparison-values">
            <div>
              <span>SAVED INVENTORY · RELATE</span>
              <strong>{recorded.cable.label}</strong>
              <small>
                {recorded.port.id} → {recorded.destination.id}
              </small>
            </div>
            <span
              className="cable-comparison-not-equal"
              aria-label={mismatch ? "differs from" : "matches"}
            >
              {mismatch ? "≠" : "="}
            </span>
            <div>
              <span>OBSERVED · DEMO SCENE</span>
              <strong>{fixture.label}</strong>
              <small>Label read at {p.target} / {fixture.nic}</small>
            </div>
          </div>
          <p>
            {mismatch
              ? "Record the discrepancy for Morgan."
              : "Record the successful check for Morgan."}{" "}
            Keep the inventory baseline intact.
          </p>
          <div className="cable-result-actions">
            <button
              type="button"
              className="cable-primary"
              disabled={drafted}
              onClick={() => {
                const draft = cableDraft(graph, p, check, origin, destination);
                if (draft && onDraft(draft)) setDrafted(true);
              }}
            >
              {drafted
                ? "Added to observation form ✓"
                : "Use in observation form"}
            </button>
            <button type="button" className="cable-quiet" onClick={reset}>
              Replay cable check
            </button>
          </div>
          <small>
            {drafted
              ? "Draft ready below. Select Save observation to keep it on this device."
              : "Nothing is saved until you save the observation. Demo evidence is explicitly labeled."}
          </small>
        </div>
      )}
      <footer className="cable-demo-boundary">
        Schematic equipment and cable route. Only the server-side label is
        inspected in this demo; the remote port is carried connection context.
      </footer>
    </section>
  );
}
