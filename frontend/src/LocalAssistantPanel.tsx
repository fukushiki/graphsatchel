import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  LinearProgress,
  TextField,
} from "@mui/material";
import { LocalAssistant, MODEL_NAME, type Progress } from "./assistant";
import {
  collectEvidence,
  validatePlan,
  type Evidence,
} from "./assistant-tools";
import { relate } from "./relate";
import NetworkGraph from "./NetworkGraph";
import { resourceLabel, relationshipLabel } from "./presentation";
import type { WorkPackage } from "./types";

type Turn = {
  question: string;
  answer: string;
  evidence: Evidence;
  error?: string;
  structured?: boolean;
};
export default function LocalAssistantPanel({
  workPackage: p,
  selected,
  graphReady,
  disconnected,
  onSelect,
  onEvidence,
  audience = "field",
}: {
  workPackage: WorkPackage;
  audience?: "manager" | "field";
  selected: string;
  graphReady: boolean;
  disconnected: boolean;
  onSelect: (id: string) => void;
  onEvidence: (evidence: Evidence | null) => void;
}) {
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress>({ progress: 0, text: "" });
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const answerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (turns.length)
      answerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [turns]);
  const client = useRef<LocalAssistant | null>(null);
  const run = useRef(0);
  useEffect(() => {
    const ai = new LocalAssistant(setProgress);
    client.current = ai;
    return () => {
      run.current++;
      ai.stop();
      client.current = null;
    };
  }, []);
  function stop() {
    run.current++;
    client.current?.stop();
    setBusy(false);
    setReady(false);
    setProgress({ progress: 0, text: "Stopped. Cached model files are kept." });
  }
  async function load(download: boolean) {
    const token = ++run.current;
    setBusy(true);
    setError("");
    setReady(false);
    try {
      await client.current!.load(download);
      if (token !== run.current) return;
      setReady(true);
      setProgress({
        progress: 1,
        text: "Cache-only reload and generation passed. Questions run on this device.",
      });
    } catch (e) {
      if (token === run.current) {
        client.current?.stop();
        setProgress({
          progress: 0,
          text: "AI preparation did not complete. Your graph and inspections remain available.",
        });
        setError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      if (token === run.current) setBusy(false);
    }
  }
  async function ask() {
    if (!ready || busy || !p.store || !question.trim()) return;
    const token = ++run.current,
      q = question.trim();
    setBusy(true);
    setError("");
    onEvidence(null);
    let evidence: Evidence | undefined;
    try {
      setProgress({
        progress: 1,
        text: "Gemma is choosing a read-only graph tool…",
      });
      const graph = await relate.read(p.store);
      if (graph.nodes.length > 64)
        throw new Error(
          "This package exceeds the small-model catalogue limit (64 resources). Use the graph explorer.",
        );
      const previous = turns.at(-1);
      const raw = await client.current!.plan(
        q,
        graph,
        selected,
        previous
          ? { question: previous.question, evidence: previous.evidence }
          : null,
      );
      if (token !== run.current) return;
      const plan = validatePlan(JSON.parse(raw), graph, q);
      setProgress({
        progress: 1,
        text: "Querying relationships in the local Relate store…",
      });
      evidence = await collectEvidence(plan, graph, (id) =>
        relate.query(p.store!, id),
      );
      if (token !== run.current) return;
      onEvidence(evidence);
      if (evidence.resource) onSelect(evidence.resource);
      let answer =
        "I could not resolve this request within your current package. Name one resource and ask about its location, connections or details. This does not establish whether another resource exists or whether you have access to it.";
      if (evidence.nodes.length) {
        setProgress({
          progress: 1,
          text: "Gemma is summarizing the retrieved evidence…",
        });
        answer = await client.current!.answer(q, evidence);
        if (!answer.trim())
          throw new Error(
            "Gemma returned an empty answer. The retrieved graph evidence is shown below.",
          );
      }
      if (token !== run.current) return;
      setTurns((t) => [
        ...t.slice(-3),
        { question: q, answer, evidence: evidence! },
      ]);
      setQuestion("");
      setProgress({
        progress: 1,
        text: "Complete · local inference + local Relate queries",
      });
    } catch (e) {
      if (token !== run.current) return;
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
      if (evidence?.nodes.length) {
        setTurns((t) => [
          ...t.slice(-3),
          {
            question: q,
            answer:
              "AI summary unavailable. Review the retrieved Relate evidence below.",
            evidence: evidence!,
            error: message,
          },
        ]);
      }
      // Reopen a fresh worker after a generation/parse failure rather than reuse uncertain GPU state.
      client.current?.stop();
      setReady(false);
      setProgress({
        progress: 0,
        text: "AI request did not complete. Load cached Gemma to retry.",
      });
    } finally {
      if (token === run.current) setBusy(false);
    }
  }
  async function trace(tool: "locate" | "connections" | "details") {
    if (busy || !graphReady || !p.store) return;
    const token = ++run.current;
    setBusy(true);
    setError("");
    onEvidence(null);
    try {
      const graph = await relate.read(p.store);
      const evidence = await collectEvidence(
        { tool, resource: selected },
        graph,
        (id) => relate.query(p.store!, id),
      );
      if (token !== run.current) return;
      onEvidence(evidence);
      const name = resourceLabel(graph.nodes.find((n) => n.id === selected)!);
      setTurns((t) => [
        ...t.slice(-3),
        {
          question:
            tool === "locate"
              ? `Where is ${name}?`
              : tool === "connections"
                ? `What connects to ${name}?`
                : `What is recorded about ${name}?`,
          answer: evidence.nodes.length
            ? tool === "locate"
              ? evidence.nodes.length > 1
                ? `${name}: ${evidence.nodes.slice(1).map(resourceLabel).join(" → ")}.`
                : `No location is recorded for ${name} in this snapshot.`
              : tool === "connections"
                ? `Connected equipment: ${
                    evidence.nodes
                      .filter(
                        (n) =>
                          n.id !== selected &&
                          ["Server", "PatchPanel"].includes(n.kind),
                      )
                      .map(resourceLabel)
                      .join(", ") || "none recorded"
                  }. Follow the recorded ports and cables below.`
                : `Recorded properties for ${name} are shown below.`
            : "No evidence is available in this snapshot.",
          evidence,
          structured: true,
        },
      ]);
      setProgress({
        progress: 1,
        text: "Direct Relate query complete · no AI inference used",
      });
    } catch (e) {
      if (token === run.current)
        setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (token === run.current) setBusy(false);
    }
  }
  const latest = turns.at(-1);
  return (
    <div className="local-assistant">
      <div className="assistant-heading">
        <div>
          <span className="assistant-eyebrow">ON-DEVICE ASSISTANT</span>
          <h3>
            {audience === "manager"
              ? "Ask this knowledge graph"
              : "Ask your portable graph"}
          </h3>
          <p>{MODEL_NAME}</p>
        </div>
        <Chip
          size="small"
          label={ready ? "Cache-only AI ready" : "AI not loaded"}
          color={ready ? "success" : "default"}
        />
      </div>
      <p className="assistant-description">
        Ask where equipment is or trace its connections. Gemma interprets your
        question; Relate supplies evidence from the selected snapshot.
        Visibility does not grant physical access.
      </p>
      <section
        className="direct-graph-questions"
        aria-label="Direct Relate questions"
      >
        <strong>Start with a graph question</strong>
        <p>
          Selected:{" "}
          <b>
            {resourceLabel(
              p.graph.nodes.find((n) => n.id === selected) || {
                id: selected,
                kind: "Resource",
                label: selected,
                uri: "",
                properties: {},
              },
            )}
          </b>
        </p>
        <div>
          <Button
            variant="outlined"
            disabled={
              busy ||
              !graphReady ||
              !p.graph.nodes.some((n) => n.id === selected)
            }
            onClick={() => trace("locate")}
          >
            Where is it?
          </Button>
          <Button
            variant="outlined"
            disabled={
              busy ||
              !graphReady ||
              !p.graph.nodes.some((n) => n.id === selected)
            }
            onClick={() => trace("connections")}
          >
            What connects to it?
          </Button>
          <Button
            variant="outlined"
            disabled={
              busy ||
              !graphReady ||
              !p.graph.nodes.some((n) => n.id === selected)
            }
            onClick={() => trace("details")}
          >
            Show recorded details
          </Button>
        </div>
        <small>Direct graph queries work without loading Gemma.</small>
      </section>
      {!ready && (
        <details className="assistant-setup">
          <summary>Enable free-text questions with Gemma 3 1B</summary>
          <p>
            Prepare the model online before entering the field. The first
            download is several hundred MB and may take a few minutes.{" "}
            <a
              href="https://ai.google.dev/gemma/terms"
              target="_blank"
              rel="noreferrer"
            >
              Gemma terms
            </a>{" "}
            ·{" "}
            <a
              href="https://huggingface.co/mlc-ai/gemma3-1b-it-q4f16_1-MLC"
              target="_blank"
              rel="noreferrer"
            >
              Model source
            </a>
          </p>
          <Button
            variant="contained"
            disabled={busy || disconnected}
            onClick={() => load(true)}
          >
            Prepare Gemma for offline use
          </Button>
          <Button disabled={busy} onClick={() => load(false)}>
            Load cached Gemma
          </Button>
          {disconnected && (
            <small>
              Offline mode: cached assets only. Reconnect to prepare missing
              files.
            </small>
          )}
        </details>
      )}
      {busy && (
        <LinearProgress
          variant="indeterminate"
          aria-label="Local AI is working"
        />
      )}
      <div className="assistant-status" role="status">
        {progress.text}
        {busy && (
          <Button size="small" onClick={stop}>
            Stop
          </Button>
        )}
      </div>
      {error && <Alert severity="warning">{error}</Alert>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Ask a free-text question"
          placeholder="Where does cable C-10 go?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          disabled={busy}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={!ready || busy || !graphReady || !question.trim()}
        >
          Ask locally
        </Button>
      </form>
      <div className="assistant-examples">
        {[
          "Where does cable C-10 go?",
          "Where is that server?",
          "Where is S-20?",
        ].map((q) => (
          <button key={q} disabled={busy} onClick={() => setQuestion(q)}>
            {q}
          </button>
        ))}
      </div>
      {latest && (
        <div ref={answerRef} className="assistant-answer" aria-live="polite">
          <strong>{latest.question}</strong>
          <p>{latest.answer}</p>
          {latest.evidence.nodes.length > 0 && (
            <>
              <small>
                {latest.structured
                  ? "Direct Relate result · no generated summary."
                  : "AI-generated summary — verify against the Relate evidence."}{" "}
                Snapshot issued {new Date(p.issued_at * 1000).toLocaleString()}.
              </small>
              <div className="assistant-evidence-header">
                <b>Relate evidence · {latest.evidence.tool}</b>
                <Button size="small" onClick={() => setExpanded(true)}>
                  Expand evidence
                </Button>
                <Button
                  size="small"
                  onClick={() => onEvidence(latest.evidence)}
                >
                  Highlight evidence
                </Button>
              </div>
              <div
                className="answer-evidence-map"
                aria-label="Answer evidence graph"
              >
                <NetworkGraph
                  graph={latest.evidence}
                  evidenceLayout
                  selected={selected}
                  onSelect={onSelect}
                  labels
                />
              </div>
              <div className="assistant-resources">
                {latest.evidence.nodes.map((n) => (
                  <Chip
                    key={n.id}
                    size="small"
                    label={resourceLabel(n)}
                    onClick={() => onSelect(n.id)}
                  />
                ))}
              </div>
              <ul>
                {latest.evidence.edges.map((e, i) => (
                  <li key={i}>
                    <button
                      className="evidence-relation"
                      onClick={() => {
                        onEvidence(latest.evidence);
                        onSelect(e.source);
                      }}
                    >
                      <strong>{e.source}</strong>
                      <span>{relationshipLabel(e.relation)}</span>
                      <strong>{e.target}</strong>
                    </button>
                  </li>
                ))}
              </ul>
              {latest.evidence.tool === "details" && (
                <dl>
                  {Object.entries(latest.evidence.nodes[0].properties).map(
                    ([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ),
                  )}
                </dl>
              )}
              {latest.evidence.limited && (
                <Alert severity="info">
                  Traversal limit reached. Evidence is partial.
                </Alert>
              )}
            </>
          )}
          <Button
            size="small"
            disabled={busy}
            onClick={() => {
              setTurns([]);
              onEvidence(null);
            }}
          >
            Clear conversation
          </Button>
        </div>
      )}
      <Dialog
        fullScreen
        open={expanded && !!latest}
        onClose={() => setExpanded(false)}
        aria-label="Expanded answer evidence"
      >
        {latest && (
          <div className="expanded-investigation">
            <div className="panel-header">
              <div>
                <h2>{latest.question}</h2>
                <p>
                  Evidence retrieved from Relate ·{" "}
                  {latest.evidence.nodes.length} resources /{" "}
                  {latest.evidence.edges.length} relationships
                </p>
              </div>
              <Button variant="contained" onClick={() => setExpanded(false)}>
                Close evidence graph
              </Button>
            </div>
            <NetworkGraph
              graph={latest.evidence}
              evidenceLayout
              selected={selected}
              onSelect={onSelect}
              labels
            />
          </div>
        )}
      </Dialog>
      <small className="assistant-footnote">
        No cloud inference. Model assets are separate from work packages.
        Browser storage may be evicted; test a real offline restart before field
        use.
      </small>
    </div>
  );
}
