import type { CSSProperties } from "react";
import type { GraphData } from "./types";
import { locationNodes } from "./inspection-scene";
import { resourceLabel } from "./presentation";

export function ScopePerspective({ manager = false }: { manager?: boolean }) {
  return (
    <div className="scope-perspective" aria-label="Operations and field roles">
      <div className={manager ? "current" : ""}>
        <strong>Operations · Whole facility</strong>
        <span>
          Plan assignments, prepare permitted context and review evidence.
        </span>
      </div>
      <span className="scope-handoff" aria-hidden="true">
        →
      </span>
      <div className={!manager ? "current" : ""}>
        <strong>Field technician · Assigned work</strong>
        <span>
          Carry the task package, inspect the target and return observations.
        </span>
      </div>
    </div>
  );
}

/** Same building vocabulary for both roles; never fetches broader inventory. */
export default function BuildingOrientation({
  graph,
  target,
  manager = false,
  stage = 0,
  compact = false,
}: {
  graph: GraphData;
  target: string;
  manager?: boolean;
  stage?: number;
  compact?: boolean;
}) {
  const path = locationNodes(graph, target);
  const building = path.find((n) => n.kind === "Building");
  const destinationFloor = path.find((n) => n.kind === "Floor");
  const destinationArea = path.find((n) => n.kind === "Area");
  const destinationRack = path.find((n) => n.kind === "Rack");
  const parent = (id: string) =>
    graph.edges.find((e) => e.source === id && e.relation === "locatedIn")
      ?.target;
  const floors = graph.nodes
    .filter((n) => n.kind === "Floor" && parent(n.id) === building?.id)
    .sort((a, b) =>
      resourceLabel(a).localeCompare(resourceLabel(b), "en", { numeric: true }),
    );
  return (
    <div
      className={`building-orientation ${compact ? "compact" : ""} orientation-${stage}`}
      aria-label={
        compact ? "Location overview" : "Building and assigned destination"
      }
    >
      <div className="orientation-viewport">
        <div
          className="orientation-world"
          style={{ "--levels": floors.length } as CSSProperties}
        >
          <div className="orientation-shell" />
          {floors.map((floor, i) => (
            <div
              key={floor.id}
              className={`orientation-floor ${floor.id === destinationFloor?.id ? "assigned" : ""}`}
              style={{ "--level": i } as CSSProperties}
            >
              <span className="orientation-floor-label">
                {resourceLabel(floor)}
                {floor.id === destinationFloor?.id ? " · Destination" : ""}
              </span>
              <div className="orientation-areas">
                {graph.nodes
                  .filter((n) => n.kind === "Area" && parent(n.id) === floor.id)
                  .map((area) => (
                    <div
                      key={area.id}
                      className={`orientation-area ${area.id === destinationArea?.id ? "assigned" : ""}`}
                    >
                      <strong>{resourceLabel(area)}</strong>
                      <div className="orientation-racks">
                        {graph.nodes
                          .filter(
                            (n) =>
                              n.kind === "Rack" && parent(n.id) === area.id,
                          )
                          .map((rack) => (
                            <span
                              key={rack.id}
                              className={
                                rack.id === destinationRack?.id
                                  ? "assigned"
                                  : ""
                              }
                            >
                              {resourceLabel(rack)}
                            </span>
                          ))}
                      </div>
                      {!manager && area.id !== destinationArea?.id && (
                        <small>Connection context only</small>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="orientation-itinerary">
        <span className="scene-kicker">
          {manager
            ? "ASSIGNED DESTINATION IN YOUR INVENTORY"
            : "WHERE YOU ARE GOING"}
        </span>
        <h3>{building?.label || "Building context unavailable"}</h3>
        <ol>
          {path
            .filter((n) => ["Floor", "Area", "Rack"].includes(n.kind))
            .map((n, i) => (
              <li key={n.id} className={i <= stage ? "reached" : ""}>
                <span>{i + 1}</span>
                <div>
                  <small>
                    {n.kind === "Floor"
                      ? "Go to this floor"
                      : n.kind === "Area"
                        ? "Find this area"
                        : "Your work location"}
                  </small>
                  <strong>{resourceLabel(n)}</strong>
                </div>
              </li>
            ))}
        </ol>
        <p>
          <b>Inspect {path.at(-1)?.label || target}</b>
          <br />
          {manager
            ? "The technician receives only the context permitted for this work order."
            : "Only the assigned target is an inspection instruction. Other visible equipment is context."}
        </p>
        <small>
          {manager
            ? `${floors.length} floors in the facility inventory.`
            : "Only floors and areas in your saved package are shown."}{" "}
          Building outline and layout are illustrative.
        </small>
      </div>
    </div>
  );
}
