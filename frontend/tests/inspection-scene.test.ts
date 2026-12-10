import { test } from "node:test";
import assert from "node:assert/strict";
import {
  locationNodes,
  rackRange,
  portConnections,
} from "../src/inspection-scene.ts";
import type { GraphData } from "../src/types.ts";
import type { WorkPackage } from "../src/types.ts";
import { cableScenario, cableDraft } from "../src/cable-inspection.ts";

// Deliberately different IDs ensure the renderer has no demo-specific equipment map.
const graph: GraphData = {
  nodes: [
    ["host", "Server"],
    ["rack", "Rack"],
    ["suite", "Area"],
    ["level", "Floor"],
    ["building", "Building"],
    ["nic-a", "Port"],
    ["nic-b", "Port"],
    ["wire-a", "Cable"],
    ["wire-b", "Cable"],
    ["remote-a", "Port"],
    ["remote-b", "Port"],
    ["panel", "PatchPanel"],
  ].map(([id, kind]) => ({ id, kind, uri: id, label: id, properties: {} })),
  edges: [
    ["host", "locatedIn", "rack"],
    ["rack", "locatedIn", "suite"],
    ["suite", "locatedIn", "level"],
    ["level", "locatedIn", "building"],
    ["nic-a", "partOf", "host"],
    ["nic-b", "partOf", "host"],
    ["wire-a", "endpoint", "nic-a"],
    ["wire-a", "endpoint", "remote-a"],
    ["wire-b", "endpoint", "nic-b"],
    ["wire-b", "endpoint", "remote-b"],
    ["remote-a", "partOf", "panel"],
    ["remote-b", "partOf", "panel"],
  ].map(([source, relation, target]) => ({ source, relation, target })),
};
test("scene follows containment, including missing parents and cycles safely", () => {
  assert.deepEqual(
    locationNodes(graph, "host").map((n) => n.id),
    ["building", "level", "suite", "rack", "host"],
  );
  const cyclic = {
    ...graph,
    edges: [
      ...graph.edges,
      { source: "building", relation: "partOf", target: "host" },
    ],
  };
  assert.equal(locationNodes(cyclic, "host").length, 5);
  assert.equal(
    locationNodes(
      { ...graph, nodes: graph.nodes.filter((n) => n.id !== "suite") },
      "host",
    ).length,
    2,
  );
});
test("rack ranges preserve ascending U coordinates without inventing capacity", () => {
  assert.deepEqual(rackRange("12–13U"), [12, 13]);
  assert.deepEqual(rackRange("7U"), [7, 7]);
  for (const bad of [undefined, "42", "13–12U", "0U", "999U", "1–99U"])
    assert.equal(rackRange(bad), undefined);
});
test("origin reference selects each actual cable endpoint independently", () => {
  assert.deepEqual(
    portConnections(graph, "host", "nic-a").map((c) => [
      c.cable.id,
      c.destination.id,
    ]),
    [["wire-a", "remote-a"]],
  );
  assert.deepEqual(
    portConnections(graph, "host", "nic-b").map((c) => [
      c.cable.id,
      c.destination.id,
    ]),
    [["wire-b", "remote-b"]],
  );
  assert.equal(
    portConnections(graph, "host", "nic-a")[0].location[0].id,
    "panel",
  );
});
test("legacy packages and absent or unrelated ports never guess a connection", () => {
  for (const origin of [undefined, "missing", "remote-a", "host"])
    assert.deepEqual(portConnections(graph, "host", origin), []);
  assert.deepEqual(
    portConnections(
      { ...graph, nodes: graph.nodes.filter((n) => n.id !== "remote-a") },
      "host",
      "nic-a",
    ),
    [],
  );
});

const ids: Record<string, string> = {
  host: "S-12",
  "nic-a": "S-12-NIC1",
  "nic-b": "S-12-NIC2",
  "wire-a": "C-8",
  "wire-b": "C-10",
  "remote-b": "P-3-Port8",
  "remote-a": "P-3-Port7",
};
const demoGraph: GraphData = {
  nodes: graph.nodes.map((n) => ({
    ...n,
    id: ids[n.id] || n.id,
    label: ids[n.id] || n.label,
  })),
  edges: graph.edges.map((e) => ({
    ...e,
    source: ids[e.source] || e.source,
    target: ids[e.target] || e.target,
  })),
};
const demoCheck = {
  id: "uplink-a",
  resource: "S-12",
  origin_port: "S-12-NIC1",
  label: "Trace uplink A",
  expected: "test baseline",
};
const demoPackage: WorkPackage = {
  id: "test",
  user_id: "alex",
  task_id: "WO-1042",
  target: "S-12",
  title: "Test",
  description: "Test",
  checks: [demoCheck],
  inventory_version: 1,
  policy_version: 1,
  schema_version: 1,
  task_version: 1,
  issued_at: 0,
  ttl: "",
  sha256: "",
  graph: { nodes: [], edges: [] },
  scope_manifest: {
    "S-12": {
      visibility: "full",
      physical_access: true,
      inspection_target: true,
      reason: "test",
    },
  },
};
test("demo physical fixture is independent of the Relate baseline and drafts explicit simulation evidence", () => {
  const before = JSON.stringify(demoGraph);
  const draft = cableDraft(
    demoGraph,
    demoPackage,
    demoCheck,
    "S-12-NIC1",
    "P-3-Port7",
  )!;
  assert.equal(draft.verdict, "match");
  assert.match(draft.actual, /C-8/);
  assert.match(draft.note, /DEMO SIMULATION/);
  assert.match(draft.note, /no remote physical inspection or recabling/);
  assert.equal(JSON.stringify(demoGraph), before);
  // A changed inventory label changes the comparison, never the physical scene.
  const relabeled = {
    ...demoGraph,
    nodes: demoGraph.nodes.map((n) =>
      n.id === "C-8" ? { ...n, label: "C-18" } : n,
    ),
  };
  assert.equal(
    cableDraft(relabeled, demoPackage, demoCheck, "S-12-NIC1", "P-3-Port7")
      ?.verdict,
    "mismatch",
  );
});
test("hands-on demo requires the assigned target rights and complete unambiguous local endpoints", () => {
  const scope = demoPackage.scope_manifest!["S-12"];
  for (const change of [
    { physical_access: false },
    { inspection_target: false },
    { visibility: "context" as const },
  ]) {
    assert.equal(
      cableScenario(
        demoGraph,
        { ...demoPackage, scope_manifest: { "S-12": { ...scope, ...change } } },
        demoCheck,
      ),
      undefined,
    );
  }
  assert.equal(
    cableScenario(demoGraph, { ...demoPackage, user_id: "sam" }, demoCheck),
    undefined,
  );
  assert.equal(
    cableScenario(
      demoGraph,
      { ...demoPackage, scope_manifest: undefined },
      demoCheck,
    ),
    undefined,
  );
  assert.equal(
    cableScenario(demoGraph, demoPackage, {
      ...demoCheck,
      origin_port: undefined,
    }),
    undefined,
  );
  assert.equal(
    cableScenario(
      {
        ...demoGraph,
        nodes: demoGraph.nodes.filter((n) => n.id !== "P-3-Port7"),
      },
      demoPackage,
      demoCheck,
    ),
    undefined,
  );
  const ambiguous = {
    ...demoGraph,
    edges: [
      ...demoGraph.edges,
      { source: "C-8", relation: "endpoint", target: "P-3-Port8" },
    ],
  };
  assert.equal(cableScenario(ambiguous, demoPackage, demoCheck), undefined);
  assert.equal(
    cableDraft(demoGraph, demoPackage, demoCheck, "S-12-NIC2", "P-3-Port7"),
    undefined,
  );
  assert.equal(
    cableDraft(demoGraph, demoPackage, demoCheck, "S-12-NIC1", "remote-b"),
    undefined,
  );
});


test("uplink B uses its own label and endpoint references without borrowing uplink A", () => {
  const b = { ...demoCheck, id: "uplink-b", label: "Trace uplink B", origin_port: "S-12-NIC2" };
  const before = JSON.stringify(demoGraph);
  const draft = cableDraft(demoGraph, demoPackage, b, "S-12-NIC2", "P-3-Port8")!;
  assert.equal(draft.verdict, "match");
  assert.match(draft.actual, /C-10/);
  assert.match(draft.note, /alex-uplink-b-label-v1/);
  assert.equal(JSON.stringify(demoGraph), before);
  assert.equal(cableDraft(demoGraph, demoPackage, b, "S-12-NIC1", "P-3-Port8"), undefined);
  assert.equal(cableDraft(demoGraph, demoPackage, b, "S-12-NIC2", "P-3-Port7"), undefined);
  assert.equal(cableScenario({ ...demoGraph, nodes: demoGraph.nodes.filter(n => n.id !== "P-3-Port8") }, demoPackage, b), undefined);
  assert.equal(cableScenario(demoGraph, { ...demoPackage, scope_manifest: undefined }, b), undefined);
  const changed = { ...demoGraph, nodes: demoGraph.nodes.map(n => n.id === "C-10" ? { ...n, label: "C-18" } : n) };
  assert.equal(cableDraft(changed, demoPackage, b, "S-12-NIC2", "P-3-Port8")?.verdict, "mismatch");
});
