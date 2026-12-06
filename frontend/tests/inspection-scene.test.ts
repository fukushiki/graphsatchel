import { test } from "node:test";
import assert from "node:assert/strict";
import {
  locationNodes,
  rackRange,
  portConnections,
} from "../src/inspection-scene.ts";
import type { GraphData } from "../src/types.ts";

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
