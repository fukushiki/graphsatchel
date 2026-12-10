import type { Check, GraphData, Observation, WorkPackage } from "./types.ts";
import { portConnections } from "./inspection-scene.ts";

// A fictional physical scene, deliberately independent of the inventory graph.
// These values are never imported into Relate or presented as sensor readings.
const physicalFixtures = Object.freeze({
  "uplink-a": Object.freeze({
    id: "alex-uplink-a-label-v2", task: "WO-1042", target: "S-12",
    origin: "S-12-NIC1", destination: "P-3-Port7", label: "C-8",
    nic: "NIC 1", port: "Port 7",
  }),
  "uplink-b": Object.freeze({
    id: "alex-uplink-b-label-v1", task: "WO-1042", target: "S-12",
    origin: "S-12-NIC2", destination: "P-3-Port8", label: "C-10",
    nic: "NIC 2", port: "Port 8",
  }),
});

export type CableDraft = Pick<Observation, "verdict" | "actual" | "note">;

export function cableScenario(graph: GraphData, p: WorkPackage, check: Check) {
  const f = physicalFixtures[check.id as keyof typeof physicalFixtures];
  if (!f) return;
  const grant = p.scope_manifest?.[p.target];
  if (
    p.user_id !== "alex" ||
    p.task_id !== f.task ||
    p.target !== f.target ||
    check.resource !== f.target ||
    check.origin_port !== f.origin ||
    !grant?.inspection_target ||
    !grant.physical_access ||
    grant.visibility !== "full"
  )
    return;
  const connections = portConnections(graph, p.target, check.origin_port);
  // Do not guess through missing, ambiguous, or out-of-package relationships.
  if (
    connections.length !== 1 ||
    connections[0].destination.id !== f.destination
  )
    return;
  return { fixture: f, recorded: connections[0] };
}

export function cableDraft(
  graph: GraphData,
  p: WorkPackage,
  check: Check,
  origin: string,
  destination: string,
): CableDraft | undefined {
  const scene = cableScenario(graph, p, check);
  if (
    !scene ||
    origin !== scene.fixture.origin ||
    destination !== scene.fixture.destination
  )
    return;
  const { fixture: f, recorded: r } = scene;
  const mismatch = r.cable.label !== f.label;
  return {
    verdict: mismatch ? "mismatch" : "match",
    actual: `Label ${f.label}; ${origin} → ${destination}`,
    note:
      `DEMO SIMULATION (${f.id}). Fictional cable label read at assigned target ${f.target}: ${f.label}. ` +
      `Recorded local Relate cable: ${r.cable.id} (${r.cable.label}); endpoints ${r.port.id} and ${r.destination.id}. ` +
      `Endpoint references match; ${mismatch ? "cable label differs" : "cable label matches"}. ` +
      "Remote endpoint is context only; no remote physical inspection or recabling was performed. Inventory remains unchanged.",
  };
}
