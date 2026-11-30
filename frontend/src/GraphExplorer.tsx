import ResourceIcon from "./ResourceIcon";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import {
  ArrowForwardRounded,
  HubOutlined,
  ShieldOutlined,
} from "@mui/icons-material";
import {
  resourceLabel,
  identifierLabel,
  connectionLabel,
  graphLabel,
  resourcePath,
  propertyLabel,
  relationshipLabel,
  kindDescription,
} from "./presentation";
import NetworkGraph, { graphColors } from "./NetworkGraph";
import type { GraphData, Person, Task, WorkPackage } from "./types";

export default function GraphExplorer({
  graph,
  people,
  tasks,
  getScope,
}: {
  graph: GraphData;
  people: Person[];
  tasks: Task[];
  getScope: (id: string) => Promise<WorkPackage>;
}) {
  const [mode, setMode] = useState("whole"),
    [selected, setSelected] = useState("S-12"),
    [edgeLabels, setEdgeLabels] = useState(false),
    [isolate, setIsolate] = useState(false),
    [query, setQuery] = useState("");
  const [packages, setPackages] = useState<Record<string, WorkPackage>>({}),
    [failures, setFailures] = useState<Record<string, string>>({});
  // Preview data comes from the same server-side projection used to issue real packages.
  useEffect(() => {
    let live = true;
    setPackages({});
    setFailures({});
    for (const t of tasks) {
      if (!t.eligible) {
        setFailures((f) => ({
          ...f,
          [t.id]: "Current access rights block this task.",
        }));
        continue;
      }
      getScope(t.id)
        .then((p) => {
          if (live) setPackages((old) => ({ ...old, [t.id]: p }));
        })
        .catch((e) => {
          if (live) setFailures((old) => ({ ...old, [t.id]: e.message }));
        });
    }
    return () => {
      live = false;
    };
  }, [tasks, people]);
  const task = tasks.find((t) => t.id === mode),
    person = people.find((p) => p.id === mode);
  const selectedPackage = packages[mode];
  const allowed = useMemo(
    () =>
      mode === "whole"
        ? undefined
        : person
          ? new Set([...person.grants.full, ...person.grants.context])
          : new Set(selectedPackage?.graph.nodes.map((n) => n.id) || []),
    [mode, person, selectedPackage],
  );
  const restricted = mode !== "whole";
  const subset = useMemo(
    () =>
      selectedPackage?.graph ||
      (allowed
        ? {
            nodes: graph.nodes
              .filter((n) => allowed.has(n.id))
              .map((n) =>
                person && !person.grants.full.includes(n.id)
                  ? { ...n, properties: {} }
                  : n,
              ),
            edges: graph.edges.filter(
              (e) =>
                allowed.has(e.source) &&
                allowed.has(e.target) &&
                (!person ||
                  person.grants.full.includes(e.source) ||
                  ["locatedIn", "partOf"].includes(e.relation)),
            ),
          }
        : graph),
    [graph, allowed, selectedPackage, person],
  );
  const displayGraph = isolate && restricted ? subset : graph;
  const node = displayGraph.nodes.find((n) => n.id === selected);
  const relations = displayGraph.edges.filter(
    (e) => e.source === selected || e.target === selected,
  );
  const title = person
    ? person.name + " · information visibility"
    : task
      ? task.id + " · portable work package"
      : "Whole-facility knowledge graph";
  const activeCount = allowed
    ? [...allowed].filter((id) => graph.nodes.some((n) => n.id === id)).length
    : graph.nodes.length;
  const searchHits = query
    ? graph.nodes
        .filter((n) =>
          (n.id + " " + resourceLabel(n))
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .slice(0, 7)
    : [];
  return (
    <div className="graph-explorer">
      <div className="graph-toolbar">
        <div>
          <span className="eyebrow">ONE GRAPH · DIFFERENT SCOPES</span>
          <h3>{title}</h3>
        </div>
        <Select
          value={mode}
          size="small"
          inputProps={{ "aria-label": "Graph scope" }}
          onChange={(e) => {
            setMode(e.target.value);
            setIsolate(false);
          }}
        >
          <MenuItem value="whole">Whole facility</MenuItem>
          {people.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.name} · visible resources
            </MenuItem>
          ))}
          {tasks.map((t) => (
            <MenuItem key={t.id} value={t.id}>
              {t.id} · {identifierLabel(t.target)} work package
            </MenuItem>
          ))}
        </Select>
      </div>
      <div className="network-workspace">
        <div className="network-stage">
          <div className="network-topline">
            <span>
              <i />
              {activeCount} resources <b>/</b>{" "}
              {isolate
                ? subset.edges.length
                : graph.edges.filter(
                    (e) =>
                      !allowed ||
                      (allowed.has(e.source) && allowed.has(e.target)),
                  ).length}{" "}
              relationships
            </span>
            <div>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={edgeLabels}
                    onChange={(e) => setEdgeLabels(e.target.checked)}
                  />
                }
                label="Edge labels"
              />
              {restricted && (
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={isolate}
                      onChange={(e) => setIsolate(e.target.checked)}
                    />
                  }
                  label="Isolate scope"
                />
              )}
            </div>
          </div>
          <NetworkGraph
            graph={displayGraph}
            highlight={!isolate ? allowed : undefined}
            selected={selected}
            onSelect={setSelected}
            labels={edgeLabels}
          />
          <div className="network-caption">
            {mode === "whole"
              ? "Central inventory · nodes and relationships from RDF"
              : isolate
                ? "Isolated scope · outside resources are removed from this view"
                : "Highlighted scope · dimmed resources remain visible only to the facility manager"}
          </div>
        </div>
        <aside className="network-inspector">
          <div className="inspector-search">
            <TextField
              size="small"
              fullWidth
              label="Find a resource"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {searchHits.length > 0 && (
              <div className="resource-search-results">
                {searchHits.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      setSelected(n.id);
                      setQuery("");
                    }}
                  >
                    <b>{resourceLabel(n)}</b>
                    <span>{n.kind}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="inspector-resource">
            <span className="eyebrow">SELECTED RESOURCE</span>
            <h2>{node ? resourceLabel(node) : "Select a node"}</h2>
            <Chip
              size="small"
              label={node?.kind || "Resource"}
              variant="outlined"
            />
            {restricted && (
              <Chip
                size="small"
                label={
                  allowed?.has(selected)
                    ? "Inside selected scope"
                    : "Outside selected scope"
                }
                color={allowed?.has(selected) ? "success" : "default"}
              />
            )}
          </div>
          {node && (
            <>
              <div className="resource-explanation">
                <p>{kindDescription[node.kind]}</p>
                <span className="eyebrow">LOCATION / OWNERSHIP PATH</span>
                <p className="resource-path">
                  {resourcePath(displayGraph, node.id).join(" → ")}
                </p>
                <small>Resource ID: {node.id}</small>
              </div>
              <dl className="inspector-properties">
                {Object.entries(node.properties)
                  .filter(([k]) => !k.includes("#"))
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt>{propertyLabel(k)}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
              <h4>{relations.length} connected relationships</h4>
              <div className="inspector-connections">
                {relations.map((r, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      setSelected(r.source === selected ? r.target : r.source)
                    }
                  >
                    <span>
                      {connectionLabel(r.relation, r.source === selected)}
                    </span>
                    <strong>
                      {graphLabel(
                        displayGraph,
                        r.source === selected ? r.target : r.source,
                      )}
                    </strong>
                    <ArrowForwardRounded fontSize="small" />
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="inspector-notice">
            <ShieldOutlined />
            <p>
              Manager view. Field devices receive only the extracted package,
              never this full graph.
            </p>
          </div>
        </aside>
      </div>
      <div className="network-legend">
        {Object.entries(graphColors).map(([kind, color]) => (
          <span key={kind}>
            <ResourceIcon kind={kind} />
            {kind}
          </span>
        ))}
      </div>
      {restricted && (
        <Alert severity="info" sx={{ mt: 2 }}>
          {person
            ? "Information visibility is not the same as physical access or inspection permission. An assigned task further reduces the data carried offline."
            : failures[mode] ||
              (!selectedPackage
                ? "Loading the server-extracted scope…"
                : "This work package comes from the server export. Context-only resources have reduced properties; unrelated and unauthorized resources are excluded.")}
        </Alert>
      )}
      <div className="scope-comparison-heading">
        <div>
          <span className="eyebrow">FROM THE SAME INVENTORY</span>
          <h2>Preview each task’s permitted scope</h2>
        </div>
        <p>Preview only · issued copies are in Ask & carried context</p>
      </div>
      <div className="scope-comparison">
        {tasks.map((t) => {
          const p = packages[t.id];
          return (
            <section
              className={
                "scope-comparison-card " + (mode === t.id ? "chosen" : "")
              }
              key={t.id}
            >
              <div className="scope-card-header">
                <div className="scope-avatar">
                  {t.owner_name
                    .split(" ")
                    .map((s) => s[0])
                    .join("")}
                </div>
                <div>
                  <strong>{t.owner_name}</strong>
                  <span>
                    {t.id} · {identifierLabel(t.target)}
                  </span>
                </div>
                <Chip
                  size="small"
                  label={
                    p
                      ? `${p.graph.nodes.length} resources`
                      : failures[t.id]
                        ? "Blocked"
                        : "Loading"
                  }
                />
              </div>
              <div className="scope-mini">
                {p ? (
                  <NetworkGraph graph={p.graph} selected={p.target} compact />
                ) : (
                  <div className="network-empty">
                    {failures[t.id] || "Extracting permitted graph…"}
                  </div>
                )}
              </div>
              <div className="scope-card-footer">
                <p>{t.title}</p>
                <Button
                  size="small"
                  disabled={!p}
                  endIcon={<ArrowForwardRounded />}
                  onClick={() => {
                    setMode(t.id);
                    setIsolate(false);
                  }}
                >
                  Highlight in full graph
                </Button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
