import { useState, useEffect, useCallback } from "react";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Tooltip,
} from "@mui/material";
import {
  DashboardOutlined,
  AssignmentOutlined,
  AdminPanelSettingsOutlined,
  FactCheckOutlined,
  LogoutRounded,
  WifiRounded,
  WifiOffRounded,
  CloudDownloadOutlined,
  SyncRounded,
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  HubOutlined,
  ApartmentRounded,
  StorageRounded,
  ArrowBackRounded,
  RefreshRounded,
  CloseRounded,
  DownloadRounded,
  ShieldOutlined,
} from "@mui/icons-material";
import { useRegisterSW } from "virtual:pwa-register/react";
import { api } from "./api";
import { storage } from "./storage";
import { relate } from "./relate";
import GraphView from "./GraphView";
import GraphExplorer from "./GraphExplorer";
import FieldGraph from "./FieldGraph";
import InspectionScene from "./InspectionScene";
import ManagerOrientation from "./ManagerOrientation";
import LocalAssistantPanel from "./LocalAssistantPanel";
import KnowledgeWorkspace from "./KnowledgeWorkspace";
import type { Evidence } from "./assistant-tools";
import {
  resourceLabel,
  connectionLabel,
  identifierLabel,
  graphLabel,
  resourcePath,
  propertyLabel,
  relationshipLabel,
  kindDescription,
} from "./presentation";
import type {
  User,
  Task,
  WorkPackage,
  Observation,
  GraphData,
  Person,
} from "./types";
const emptyGraph: GraphData = { nodes: [], edges: [] };
const demoUsers = [
  {
    id: "morgan",
    name: "Morgan Chen",
    title: "Facility manager",
    initials: "MC",
    description: "The whole building. Every customer. One operational view.",
  },
  {
    id: "alex",
    name: "Alex Rivera",
    title: "Server technician",
    initials: "AR",
    description:
      "Verify S-12 before the refresh. Carry only the context you need.",
  },
  {
    id: "sam",
    name: "Sam Okafor",
    title: "Interconnect technician",
    initials: "SO",
    description: "Reconcile P-3 cabling and verify Boreal’s S-31.",
  },
];
function download(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function time(value: number) {
  return new Date(value * 1000).toLocaleString("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function Mark() {
  return (
    <div className="brand-mark">
      <img src="/graphsatchel-icon.png" alt="" />
    </div>
  );
}
function Empty({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty">
      <FactCheckOutlined />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null),
    [boot, setBoot] = useState(true),
    [online, setOnline] = useState(navigator.onLine),
    [simulated, setSimulated] = useState(
      sessionStorage.getItem("fieldscope-offline") === "1",
    );
  const [tab, setTab] = useState("overview"),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [chosen, setChosen] = useState("morgan");
  const [tasks, setTasks] = useState<Task[]>([]),
    [packages, setPackages] = useState<WorkPackage[]>([]),
    [observations, setObservations] = useState<Observation[]>([]);
  const [inventory, setInventory] = useState<GraphData>(emptyGraph),
    [people, setPeople] = useState<Person[]>([]),
    [results, setResults] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState(""),
    [inspectionView, setInspectionView] = useState("checks"),
    [preview, setPreview] = useState<WorkPackage | null>(null),
    [confirm, setConfirm] = useState(false);
  const {
    offlineReady: [justCached],
    needRefresh: [updateAvailable],
    updateServiceWorker,
  } = useRegisterSW();
  const [shellReady, setShellReady] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.ready
        .then((r) => setShellReady(!!r.active))
        .catch(() => setShellReady(false));
  }, []);
  const appCached = justCached || shellReady;
  const disconnected = !online || simulated;
  const request = useCallback(
    async <T,>(path: string, body?: unknown): Promise<T> => {
      if (disconnected)
        throw new Error("You are offline. Reconnect to contact the server.");
      return api<T>(path, body, path === "/login" ? undefined : user?.id);
    },
    [disconnected, user?.id],
  );
  useEffect(() => {
    const yes = () => setOnline(true),
      no = () => setOnline(false);
    window.addEventListener("online", yes);
    window.addEventListener("offline", no);
    return () => {
      window.removeEventListener("online", yes);
      window.removeEventListener("offline", no);
    };
  }, []);
  const local = useCallback(async (u: User) => {
    setPackages(await storage.packages(u.id));
    setObservations(await storage.observations(u.id));
  }, []);
  const refresh = useCallback(
    async (u: User) => {
      await local(u);
      setTasks(await storage.tasks(u.id));
      if (disconnected) return;
      const t = await request<Task[]>("/tasks");
      setTasks(t);
      await storage.setTasks(u.id, t);
      if (u.role === "manager") {
        const [g, p, r] = await Promise.all([
          request<GraphData>("/admin/inventory"),
          request<Person[]>("/admin/people"),
          request<any[]>("/admin/results"),
        ]);
        setInventory(g);
        setPeople(p);
        setResults(r);
      }
    },
    [disconnected, request, local],
  );
  useEffect(() => {
    let active = true;
    (async () => {
      let u = await storage.user();
      if (
        navigator.onLine &&
        sessionStorage.getItem("fieldscope-offline") !== "1"
      ) {
        try {
          u = await api<User>("/me");
        } catch {
          /* Locally prepared work can still be opened without a server session. */
        }
      }
      if (active) {
        if (u) {
          setUser(u);
          setTab(u.role === "manager" ? "overview" : "tasks");
        }
        setBoot(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (user) refresh(user).catch((e) => setError(e.message));
  }, [user, refresh]);
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  async function login() {
    await act(async () => {
      const u = await request<User>("/login", {
        username: chosen,
        password: "fieldscope-demo",
      });
      await storage.setUser(u);
      setUser(u);
      setTab(u.role === "manager" ? "overview" : "tasks");
      setSelectedTask("");
    });
  }
  async function logout() {
    await act(async () => {
      await request("/logout", {});
      await relate.close();
      await storage.setUser(null);
      setUser(null);
      setInventory(emptyGraph);
      setTasks([]);
      setPackages([]);
      setObservations([]);
      setPreview(null);
      setConfirm(false);
    });
  }
  async function prepare(t: Task) {
    await act(async () => {
      if (!appCached)
        throw new Error(
          "The application is still being saved for offline use. Wait a moment and try again.",
        );
      const pending = observations.some(
        (o) => o.task_id === t.id && !o.receipt,
      );
      if (pending)
        throw new Error(
          "Sync pending observations before replacing this work package.",
        );
      const p = await request<WorkPackage>("/tasks/" + t.id + "/package", {});
      const saved = await relate.prepare(p);
      await storage.savePackage({ ...p, store: saved.store });
      await navigator.storage?.persist?.().catch(() => false);
      let confirmed = false;
      try {
        const receipt = await request<{ received_at: number }>(
          "/packages/" + p.id + "/confirm",
          { sha256: p.sha256 },
        );
        await storage.savePackage({
          ...p,
          store: saved.store,
          device_confirmed_at: receipt.received_at,
        });
        confirmed = true;
      } catch {
        /* Local readiness is independent of the server acknowledgement. Retry at sync. */
      }
      await local(user!);
      setSelectedTask(t.id);
      setNotice(
        confirmed
          ? "Ready offline. Device-save confirmation received by operations."
          : "Ready offline. Device-save confirmation is pending; reconnect and sync to notify operations.",
      );
    });
  }
  async function sync() {
    await act(async () => {
      for (const p of packages.filter(
        (p) => p.store && !p.device_confirmed_at,
      )) {
        // Confirm only after reopening the store; a failed first acknowledgement can be retried.
        await relate.read(p.store!);
        const receipt = await request<{ received_at: number }>(
          "/packages/" + p.id + "/confirm",
          { sha256: p.sha256 },
        );
        await storage.savePackage({
          ...p,
          device_confirmed_at: receipt.received_at,
        });
      }
      const pending = observations.filter((o) => !o.receipt);
      for (const packageId of new Set(pending.map((o) => o.package_id))) {
        const items = pending.filter((o) => o.package_id === packageId);
        const r = await request<{
          receipts: { id: string; status: string; received_at: number }[];
        }>("/submissions", {
          package_id: packageId,
          observations: items.map(
            ({ id, check_id, verdict, actual, note, observed_at }) => ({
              id,
              check_id,
              verdict,
              actual,
              note,
              observed_at,
            }),
          ),
        });
        for (const receipt of r.receipts) {
          const o = items.find((x) => x.id === receipt.id);
          if (o) await storage.saveObservation({ ...o, receipt });
        }
      }
      await local(user!);
      setNotice(
        "Server receipts saved. Check each observation’s submission or review status.",
      );
    });
  }
  const activeTask = tasks.find((t) => t.id === selectedTask);
  const workPackage = packages
    .filter((p) => p.task_id === selectedTask)
    .sort((a, b) => b.issued_at - a.issued_at)[0];
  const pending = observations.filter((o) => !o.receipt).length;
  const nav =
    user?.role === "manager"
      ? [
          ["overview", "Facility overview", <DashboardOutlined />],
          ["knowledge", "Ask & carried context", <HubOutlined />],
          ["orders", "Work orders", <AssignmentOutlined />],
          ["access", "Access & scope", <AdminPanelSettingsOutlined />],
          ["results", "Inspection results", <FactCheckOutlined />],
        ]
      : [
          ["tasks", "My work orders", <AssignmentOutlined />],
          ["outbox", "Sync center", <SyncRounded />],
        ];
  if (boot)
    return (
      <div className="boot">
        <Mark />
        <CircularProgress size={26} />
      </div>
    );
  return (
    <>
      {!user ? (
        <div className="login-page">
          <div className="login-brand">
            <Mark />
            <strong>GraphSatchel</strong>
            <Chip label="INTERACTIVE DEMO" size="small" />
            <Button
              component="a"
              href="/story.html"
              target="_blank"
              rel="noopener noreferrer"
              size="small"
            >
              About GraphSatchel →
            </Button>
          </div>
          <div className="login-copy">
            <span className="eyebrow">CONTEXT WITHOUT CONNECTIVITY</span>
            <h1>
              The right knowledge.
              <br />
              On the other side of offline.
            </h1>
            <p>
              Prepare a permitted slice of your facility’s graph. Inspect with
              confidence.
              <br />
              Bring the evidence back when you reconnect.
            </p>
          </div>
          <div className="account-grid">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                className={"account-card " + (chosen === u.id ? "chosen" : "")}
                onClick={() => setChosen(u.id)}
              >
                <Avatar>{u.initials}</Avatar>
                <h3>{u.name}</h3>
                <span>{u.title}</span>
                <p>{u.description}</p>
                <span className="account-choice">
                  {chosen === u.id ? "Selected" : "Explore this role"}{" "}
                  <ArrowForwardRounded fontSize="small" />
                </span>
              </button>
            ))}
          </div>
          <div className="login-action">
            <Button
              size="large"
              variant="contained"
              onClick={login}
              disabled={busy || disconnected}
              endIcon={
                busy ? <CircularProgress size={18} /> : <ArrowForwardRounded />
              }
            >
              Enter as{" "}
              {demoUsers.find((u) => u.id === chosen)?.name.split(" ")[0]}
            </Button>
            <p>
              Fictional data · Real server authorization · Persistent local
              graph
            </p>
            <small>
              Demo password: fieldscope-demo · Use separate browser profiles to
              compare roles simultaneously.
            </small>
          </div>
        </div>
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <div className="brand">
              <Mark />
              <div>
                <strong>GraphSatchel</strong>
                <span>FIELD INTELLIGENCE</span>
              </div>
            </div>
            <div className="workspace-label">
              {user.role === "manager"
                ? "OPERATIONS CONSOLE"
                : "FIELD WORKSPACE"}
            </div>
            <nav>
              {nav.map(([key, label, icon]) => (
                <button
                  key={String(key)}
                  className={tab === key ? "active" : ""}
                  onClick={() => {
                    setTab(String(key));
                    setSelectedTask("");
                  }}
                >
                  {icon}
                  <span>{label}</span>
                  {key === "outbox" && pending > 0 && <b>{pending}</b>}
                </button>
              ))}
            </nav>
            <a
              className="project-story-link"
              href="/story.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              About GraphSatchel <span aria-hidden="true">→</span>
            </a>
            <div className="sidebar-bottom">
              <div className="local-note">
                <ShieldOutlined />
                <span>
                  {user.role === "manager"
                    ? "Full facility visibility"
                    : "Only your permitted context"}
                  <small>
                    {user.role === "manager"
                      ? "Harbor Data Center"
                      : "Stored on this device"}
                  </small>
                </span>
              </div>
              <div className="profile">
                <Avatar>
                  {user.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")}
                </Avatar>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.title}</span>
                </div>
                <Tooltip title="Switch role">
                  <IconButton
                    onClick={() => setConfirm(true)}
                    size="small"
                    aria-label="Switch role"
                  >
                    <LogoutRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          </aside>
          <div className="app-body">
            <header className="topbar">
              <div className="breadcrumb">
                Harbor DC <span>/</span>{" "}
                {user.role === "manager" ? "Operations" : "Field work"}{" "}
                <span>/</span>{" "}
                <strong>
                  {String(nav.find((x) => x[0] === tab)?.[1] || "")}
                </strong>
              </div>
              <div className="topbar-actions">
                <Chip
                  icon={disconnected ? <WifiOffRounded /> : <WifiRounded />}
                  label={
                    simulated
                      ? "Demo offline"
                      : online
                        ? "Connected"
                        : "Offline"
                  }
                  color={disconnected ? "warning" : "success"}
                  variant="outlined"
                  size="small"
                />
                {user.role === "technician" && (
                  <Button
                    size="small"
                    onClick={() => {
                      const next = !simulated;
                      setSimulated(next);
                      sessionStorage.setItem(
                        "fieldscope-offline",
                        next ? "1" : "0",
                      );
                    }}
                  >
                    {simulated ? "Reconnect demo" : "Simulate offline"}
                  </Button>
                )}
                <Tooltip title="Refresh from server">
                  <span>
                    <IconButton
                      disabled={busy || disconnected}
                      onClick={() => act(() => refresh(user))}
                      aria-label="Refresh"
                    >
                      <RefreshRounded />
                    </IconButton>
                  </span>
                </Tooltip>
              </div>
            </header>
            {busy && <LinearProgress className="busy-line" />}
            <main>
              {error && (
                <Alert
                  severity="error"
                  onClose={() => setError("")}
                  sx={{ mb: 2 }}
                >
                  {error}
                </Alert>
              )}
              {disconnected && (
                <Alert
                  severity="warning"
                  icon={<WifiOffRounded />}
                  sx={{ mb: 2 }}
                >
                  {simulated
                    ? "Offline simulation: server requests are blocked by this app."
                    : "Offline: server requests are unavailable."}{" "}
                  Prepared work and observations stay on this device.
                  {user.role === "manager"
                    ? " Facility data shown is the last loaded view."
                    : ""}
                </Alert>
              )}
              {updateAvailable && (
                <Alert
                  severity="info"
                  action={
                    <Button
                      disabled={pending > 0}
                      onClick={() => updateServiceWorker(true)}
                    >
                      Update app
                    </Button>
                  }
                  sx={{ mb: 2 }}
                >
                  An update is available. Finish and sync your work before
                  updating.
                </Alert>
              )}
              {user.role === "manager" && tab === "overview" && (
                <Overview
                  graph={inventory}
                  people={people}
                  getScope={(id) =>
                    request<WorkPackage>("/admin/tasks/" + id + "/preview")
                  }
                  tasks={tasks}
                  results={results}
                  onOrders={() => setTab("orders")}
                />
              )}
              {user.role === "manager" && tab === "knowledge" && (
                <KnowledgeWorkspace
                  graph={inventory}
                  request={request}
                  disconnected={disconnected}
                />
              )}
              {user.role === "manager" && tab === "orders" && (
                <>
                  <PageHeading
                    kicker="PREPARE THE FIELD"
                    title="Work orders"
                    description="Turn tomorrow’s work into precisely scoped, portable context."
                  />
                  <div className="orders-list">
                    {tasks.map((t) => (
                      <section className="panel order-card" key={t.id}>
                        <div className="order-top">
                          <div className="asset-icon">
                            <AssignmentOutlined />
                          </div>
                          <div>
                            <span className="eyebrow">
                              {t.id} · {t.day.toUpperCase()}
                            </span>
                            <h3>{t.title}</h3>
                          </div>
                          <Chip
                            label={
                              t.eligible ? "Ready to prepare" : "Access blocked"
                            }
                            color={t.eligible ? "success" : "error"}
                            variant="outlined"
                            size="small"
                          />
                        </div>
                        <p>{t.description}</p>
                        <div className="order-meta">
                          <span>
                            <b>Target</b>
                            {identifierLabel(t.target)}
                          </span>
                          <span>
                            <b>Assignee</b>
                            {t.owner_name}
                          </span>
                          <span>
                            <b>Inspection</b>
                            {t.checks.length} checks
                          </span>
                          <span>
                            <b>Server receipts</b>
                            {t.submitted_checks} checks
                          </span>
                        </div>
                        <div className="order-footer">
                          <span className="subtle">
                            v{t.version} · Physical access and data scope
                            checked on the server
                          </span>
                          <Button
                            variant="outlined"
                            startIcon={<ShieldOutlined />}
                            disabled={busy || disconnected || !t.eligible}
                            onClick={() =>
                              act(async () =>
                                setPreview(
                                  await request(
                                    "/admin/tasks/" + t.id + "/preview",
                                  ),
                                ),
                              )
                            }
                          >
                            Preview portable scope
                          </Button>
                        </div>
                      </section>
                    ))}
                  </div>
                </>
              )}
              {user.role === "manager" && tab === "access" && (
                <>
                  <PageHeading
                    kicker="LEAST PRIVILEGE, BY DESIGN"
                    title="Access & scope"
                    description="Physical access, readable context and inspection rights are separate grants."
                  />
                  <Alert severity="info" sx={{ mb: 3 }}>
                    Changing a rack grant blocks new packages immediately.
                    Existing offline copies cannot be remotely recalled; later
                    submissions are routed for review.
                  </Alert>
                  <div className="people-grid">
                    {people.map((p) => (
                      <section className="panel person-card" key={p.id}>
                        <div className="person-title">
                          <Avatar>
                            {p.name
                              .split(" ")
                              .map((x) => x[0])
                              .join("")}
                          </Avatar>
                          <div>
                            <h3>{p.name}</h3>
                            <span className="subtle">{p.title}</span>
                          </div>
                        </div>
                        <h4>Physical access</h4>
                        <div className="grant-list">
                          {p.grants.physical.map((g) => (
                            <div key={g}>
                              <Chip
                                size="small"
                                label={identifierLabel(g)}
                                variant="outlined"
                              />
                              <span>
                                {p.revoked.includes(g)
                                  ? "Revoked"
                                  : "Permitted"}
                              </span>
                              {g.startsWith("R") && (
                                <Button
                                  size="small"
                                  color={
                                    p.revoked.includes(g) ? "primary" : "error"
                                  }
                                  disabled={busy || disconnected}
                                  onClick={() =>
                                    act(async () => {
                                      await request("/admin/policy", {
                                        username: p.id,
                                        rack: g,
                                        revoked: !p.revoked.includes(g),
                                      });
                                      await refresh(user);
                                    })
                                  }
                                >
                                  {p.revoked.includes(g) ? "Restore" : "Revoke"}
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                        <h4>May inspect</h4>
                        <div className="chips">
                          {p.grants.inspect.map((x) => (
                            <Chip
                              size="small"
                              key={x}
                              label={identifierLabel(x)}
                              color="primary"
                              variant="outlined"
                            />
                          ))}
                        </div>
                        <h4>Context-only references</h4>
                        <p className="subtle">
                          Location and connection labels are allowed here.
                          Sensitive device properties are omitted.
                        </p>
                        <div className="chips">
                          {p.grants.context
                            .filter(
                              (x) =>
                                x.includes("S-") ||
                                x.includes("P-") ||
                                x.startsWith("R"),
                            )
                            .map((x) => (
                              <Chip
                                key={x}
                                size="small"
                                label={identifierLabel(x)}
                              />
                            ))}
                        </div>
                      </section>
                    ))}
                  </div>
                  <section className="panel principle">
                    <ShieldOutlined />
                    <div>
                      <h3>
                        A readable device does not automatically become a task.
                      </h3>
                      <p>
                        Alex may inspect S-14, but tomorrow’s S-12 package
                        excludes it. S-20 and restricted rack R14 are also
                        absent, including their connection identifiers.
                      </p>
                    </div>
                  </section>
                </>
              )}
              {user.role === "manager" && tab === "results" && (
                <>
                  <PageHeading
                    kicker="EVIDENCE, NOT SILENT OVERWRITES"
                    title="Inspection results"
                    description="Received observations remain separate from the authoritative inventory."
                  />
                  {!results.length ? (
                    <section className="panel">
                      <Empty
                        title="Waiting for the field"
                        description="Prepare a package as Alex or Sam, record an inspection, then sync. Server receipts will appear here."
                      />
                    </section>
                  ) : (
                    <div className="results-list">
                      {results.map((r) => (
                        <section className="panel result-card" key={r.id}>
                          <div
                            className={"verdict-dot " + r.observation.verdict}
                          >
                            <FactCheckOutlined />
                          </div>
                          <div>
                            <span className="eyebrow">
                              {r.task} · {r.owner} · {r.check_id}
                            </span>
                            <h3>
                              {r.observation.verdict === "match"
                                ? "Matches inventory"
                                : r.observation.verdict === "mismatch"
                                  ? "Mismatch reported"
                                  : "Unable to verify"}
                            </h3>
                            <p>
                              {r.observation.actual ||
                                "No actual value recorded"}
                              {r.observation.note
                                ? " · " + r.observation.note
                                : ""}
                            </p>
                            <span className="subtle">
                              Received {time(r.received)} · Observation{" "}
                              {r.id.slice(0, 8)}
                            </span>
                          </div>
                          <Chip
                            label={
                              r.status === "review_pending"
                                ? "Review required"
                                : "Received"
                            }
                            color={
                              r.status === "review_pending"
                                ? "warning"
                                : "success"
                            }
                            variant="outlined"
                            size="small"
                          />
                        </section>
                      ))}
                    </div>
                  )}
                </>
              )}
              {user.role === "technician" && tab === "tasks" && (
                <>
                  {activeTask ? (
                    <>
                      <div className="back-row">
                        <Button
                          startIcon={<ArrowBackRounded />}
                          onClick={() => setSelectedTask("")}
                        >
                          All work orders
                        </Button>
                        <span>{activeTask.id}</span>
                      </div>
                      <PageHeading
                        kicker="PRE-REFRESH SURVEY"
                        title={activeTask.title}
                        description={activeTask.description}
                      />
                      {!workPackage ? (
                        <section className="panel prepare-panel">
                          <CloudDownloadOutlined />
                          <h2>Bring the right context with you.</h2>
                          <p>
                            The server will extract this task’s permitted graph,
                            inspection checks and inventory baseline.
                          </p>
                          <div className="prepare-facts">
                            <span>
                              <b>{identifierLabel(activeTask.target)}</b>Task
                              target
                            </span>
                            <span>
                              <b>{activeTask.checks.length}</b>Inspection checks
                            </span>
                            <span>
                              <b>TTL → Relate</b>Persistent local graph
                            </span>
                          </div>
                          <Button
                            variant="contained"
                            disabled={
                              busy || disconnected || !activeTask.eligible
                            }
                            startIcon={<CloudDownloadOutlined />}
                            onClick={() => prepare(activeTask)}
                          >
                            Prepare for offline use
                          </Button>
                          {!activeTask.eligible && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                              This task is blocked by current access rights.
                            </Alert>
                          )}
                          <small>
                            {appCached
                              ? "Application cached and ready."
                              : "Saving application files for offline use…"}
                          </small>
                        </section>
                      ) : (
                        <Inspection
                          key={workPackage.id}
                          workPackage={workPackage}
                          initialView={inspectionView}
                          observations={observations.filter(
                            (o) => o.package_id === workPackage.id,
                          )}
                          onSave={async (o) => {
                            await storage.saveObservation(o);
                            await local(user);
                            setNotice("Observation saved on this device.");
                          }}
                          onSync={sync}
                          onPrepare={() => prepare(activeTask)}
                          busy={busy}
                          disconnected={disconnected}
                          onError={setError}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <PageHeading
                        kicker="YOUR DAY, PREPARED"
                        title={`Good morning, ${user.name.split(" ")[0]}.`}
                        description="Take only what you need. Keep working when the network stops."
                      />
                      <div className="field-summary">
                        <div>
                          <CloudDownloadOutlined />
                          <span>
                            <b>
                              {
                                packages.filter(
                                  (p, i, a) =>
                                    a.findIndex(
                                      (x) => x.task_id === p.task_id,
                                    ) === i,
                                ).length
                              }
                            </b>{" "}
                            packages on this device
                          </span>
                        </div>
                        <div>
                          <FactCheckOutlined />
                          <span>
                            <b>{pending}</b> observations awaiting sync
                          </span>
                        </div>
                        <Chip
                          size="small"
                          label={
                            appCached
                              ? "App available offline"
                              : "Caching application…"
                          }
                          color={appCached ? "success" : "default"}
                          variant="outlined"
                        />
                      </div>
                      <div className="task-cards">
                        {tasks.map((t) => {
                          const p = packages
                            .filter((p) => p.task_id === t.id)
                            .sort((a, b) => b.issued_at - a.issued_at)[0];
                          const obs = observations.filter(
                            (o) => o.package_id === p?.id,
                          );
                          const count = new Set(obs.map((o) => o.check_id))
                            .size;
                          const status = !p
                            ? "Download required"
                            : count === 0
                              ? "Ready offline"
                              : obs.some((o) => !o.receipt)
                                ? "Pending sync"
                                : obs.some(
                                      (o) =>
                                        o.receipt?.status === "review_pending",
                                    )
                                  ? "Review required"
                                  : count === t.checks.length
                                    ? "Submitted"
                                    : "In progress";
                          return (
                            <section className="panel task-card" key={t.id}>
                              <div className="task-card-head">
                                <span className="eyebrow">
                                  {t.id} · {t.day.toUpperCase()}
                                </span>
                                <Chip
                                  label={status}
                                  size="small"
                                  color={
                                    status === "Download required"
                                      ? "default"
                                      : [
                                            "Pending sync",
                                            "Review required",
                                          ].includes(status)
                                        ? "warning"
                                        : "success"
                                  }
                                  variant="outlined"
                                />
                              </div>
                              <div className="task-target">
                                <div className="asset-icon">
                                  <StorageRounded />
                                </div>
                                <div>
                                  <h2>{identifierLabel(t.target)}</h2>
                                  <span>{t.title}</span>
                                </div>
                              </div>
                              <p>{t.description}</p>
                              <div className="task-progress">
                                <LinearProgress
                                  variant="determinate"
                                  value={(count / t.checks.length) * 100}
                                />
                                <span>
                                  {count} / {t.checks.length} checks
                                </span>
                              </div>
                              <div className="task-card-footer">
                                <span>
                                  {!t.eligible
                                    ? "Access review required"
                                    : p
                                      ? "Saved " + time(p.issued_at)
                                      : "Prepare before entering the secure area"}
                                </span>
                              </div>
                              <div className="task-card-actions">
                                {p && (
                                  <Button
                                    variant="outlined"
                                    startIcon={<HubOutlined />}
                                    onClick={() => {
                                      setInspectionView("graph");
                                      setSelectedTask(t.id);
                                    }}
                                  >
                                    View local graph
                                  </Button>
                                )}
                                <Button
                                  variant="contained"
                                  endIcon={<ArrowForwardRounded />}
                                  onClick={() => {
                                    setInspectionView("checks");
                                    setSelectedTask(t.id);
                                  }}
                                >
                                  {p ? "Open inspection" : "Prepare work"}
                                </Button>
                              </div>
                            </section>
                          );
                        })}
                      </div>
                      <div className="field-tip">
                        <WifiOffRounded />
                        <div>
                          <strong>Heading into a restricted area?</strong>
                          <p>
                            Prepare your work online, then reopen the app once
                            offline. You can inspect, explore connections and
                            save evidence without a server connection.
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
              {user.role === "technician" && tab === "outbox" && (
                <>
                  <PageHeading
                    kicker="LOCAL FIRST. RECEIPT CONFIRMED."
                    title="Sync center"
                    description="An observation stays pending until the server returns its receipt."
                  />
                  <section className="panel sync-summary">
                    <div>
                      <h2>{pending} pending observations</h2>
                      <p>
                        {disconnected
                          ? "Continue working. Submit when you reconnect."
                          : "Ready to send your recorded evidence to operations."}
                      </p>
                    </div>
                    <Button
                      variant="contained"
                      startIcon={<SyncRounded />}
                      disabled={
                        busy ||
                        disconnected ||
                        (pending === 0 &&
                          !packages.some(
                            (p) => p.store && !p.device_confirmed_at,
                          ))
                      }
                      onClick={sync}
                    >
                      Sync results
                    </Button>
                  </section>
                  {observations.length === 0 ? (
                    <section className="panel">
                      <Empty
                        title="Nothing waiting here"
                        description="Your saved inspection observations will appear here, including server receipts after sync."
                      />
                    </section>
                  ) : (
                    <div className="results-list">
                      {observations
                        .slice()
                        .reverse()
                        .map((o) => (
                          <section className="panel outbox-row" key={o.id}>
                            <FactCheckOutlined />
                            <div>
                              <strong>
                                {o.task_id} · {o.check_id}
                              </strong>
                              <p>
                                {o.verdict} {o.actual && "· " + o.actual}
                              </p>
                            </div>
                            <Chip
                              label={
                                o.receipt
                                  ? o.receipt.status === "review_pending"
                                    ? "Review required"
                                    : "Submitted"
                                  : "Pending sync"
                              }
                              color={
                                o.receipt &&
                                o.receipt.status !== "review_pending"
                                  ? "success"
                                  : "warning"
                              }
                              variant="outlined"
                              size="small"
                            />
                          </section>
                        ))}
                    </div>
                  )}
                </>
              )}
            </main>
            <footer className="app-footer">
              <span>GraphSatchel · Fictional facility / working prototype</span>
              <span>
                {user.role === "manager"
                  ? "Central RDF inventory"
                  : "Relate WASM · On-device context"}
              </span>
            </footer>
          </div>
        </div>
      )}
      <Dialog
        open={!!preview}
        onClose={() => setPreview(null)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          <div className="dialog-title">
            <span>Portable scope · {preview?.task_id}</span>
            <IconButton
              onClick={() => setPreview(null)}
              aria-label="Close preview"
            >
              <CloseRounded />
            </IconButton>
          </div>
        </DialogTitle>
        <DialogContent>
          {preview && (
            <>
              <Alert severity="info">
                This is exactly the graph projection prepared for{" "}
                {preview.user_id}. {preview.graph.nodes.length} resources ·{" "}
                {preview.graph.edges.length} relationships · policy v
                {preview.policy_version}.
              </Alert>
              <div className="preview-graph">
                <GraphView graph={preview.graph} selected={preview.target} />
              </div>
              <div className="chips">
                {preview.graph.nodes.map((n) => (
                  <Chip
                    key={n.id}
                    label={resourceLabel(n)}
                    size="small"
                    variant="outlined"
                  />
                ))}
              </div>
              <details className="ttl-details">
                <summary>Inspect extracted Turtle</summary>
                <pre>{preview.ttl}</pre>
              </details>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            startIcon={<DownloadRounded />}
            onClick={() =>
              preview &&
              download(preview.task_id + ".ttl", preview.ttl, "text/turtle")
            }
          >
            Download TTL
          </Button>
          <Button onClick={() => setPreview(null)}>Close</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle>Switch demo role?</DialogTitle>
        <DialogContent>
          <p>
            Local packages and {pending} pending observations stay in this
            browser under {user?.name}’s account. Sign back in to resume.
          </p>
          <Alert severity="info">
            For real deployments, use managed devices and separate OS or browser
            profiles. This demo’s account namespaces are not a security boundary
            against someone with device access.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(false)}>Cancel</Button>
          <Button onClick={logout} disabled={busy || disconnected}>
            Sign out
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={!!notice}
        autoHideDuration={6000}
        onClose={() => setNotice("")}
        message={notice}
      />
      {!user && error && (
        <Snackbar open message={error} onClose={() => setError("")} />
      )}
    </>
  );
}
function PageHeading({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{kicker}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
function Overview({
  graph,
  people,
  getScope,
  tasks,
  results,
  onOrders,
}: {
  graph: GraphData;
  people: Person[];
  getScope: (id: string) => Promise<WorkPackage>;
  tasks: Task[];
  results: any[];
  onOrders: () => void;
}) {
  const [view, setView] = useState("graph");
  const [floor, setFloor] = useState("F02"),
    [customer, setCustomer] = useState("All customers"),
    [rack, setRack] = useState("R12");
  const parent = (id: string) =>
    graph.edges.find((e) => e.source === id && e.relation === "locatedIn")
      ?.target;
  const areas = graph.nodes.filter(
    (n) =>
      n.kind === "Area" &&
      parent(n.id) === floor &&
      (customer === "All customers" || n.properties.tenant === customer),
  );
  const racks = graph.nodes.filter(
    (n) => n.kind === "Rack" && areas.some((a) => a.id === parent(n.id)),
  );
  const selected = graph.nodes.find((n) => n.id === rack),
    assets = graph.nodes.filter((n) => parent(n.id) === rack);
  const mismatches = results.filter(
    (r) => r.observation.verdict !== "match",
  ).length;
  return (
    <>
      <div className="overview-heading">
        <PageHeading
          kicker="HARBOR DATA CENTER"
          title="One graph. Every perspective."
          description="Explore every relationship. See precisely which context each person carries."
        />
        <Button
          variant="contained"
          endIcon={<ArrowForwardRounded />}
          onClick={onOrders}
        >
          Prepare field work
        </Button>
      </div>
      <ManagerOrientation graph={graph} tasks={tasks} />
      <div className="stats-grid">
        <div className="stat-card">
          <ApartmentRounded />
          <div>
            <span>FACILITY COVERAGE</span>
            <strong>
              4 <small>floors</small>
            </strong>
            <p>3 customers + shared infrastructure</p>
          </div>
        </div>
        <div className="stat-card">
          <AssignmentOutlined />
          <div>
            <span>ACTIVE WORK ORDERS</span>
            <strong>
              {tasks.length} <small>assigned</small>
            </strong>
            <p>
              {tasks.filter((t) => t.day === "tomorrow").length} scheduled for
              tomorrow
            </p>
          </div>
        </div>
        <div className="stat-card">
          <FactCheckOutlined />
          <div>
            <span>FIELD EXCEPTIONS</span>
            <strong>
              {mismatches} <small>reported</small>
            </strong>
            <p>Based on received observations</p>
          </div>
        </div>
      </div>
      <div className="overview-view-switch">
        <button
          className={view === "graph" ? "active" : ""}
          onClick={() => setView("graph")}
        >
          <HubOutlined />
          Knowledge graph
        </button>
        <button
          className={view === "floor" ? "active" : ""}
          onClick={() => setView("floor")}
        >
          <ApartmentRounded />
          Floor layout
        </button>
      </div>
      {view === "graph" && (
        <GraphExplorer
          graph={graph}
          tasks={tasks}
          people={people}
          getScope={getScope}
        />
      )}
      {view === "floor" && (
        <div className="facility-layout">
          <section className="panel facility-map">
            <div className="panel-header">
              <div>
                <h3>Facility explorer</h3>
                <span className="subtle">
                  Physical layout · synthetic inventory
                </span>
              </div>
              <Select
                size="small"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
              >
                {["All customers", "Aster", "Boreal", "Cobalt", "Shared"].map(
                  (c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ),
                )}
              </Select>
            </div>
            <div className="floor-tabs">
              {["F04", "F03", "F02", "F01"].map((f) => (
                <button
                  className={floor === f ? "selected" : ""}
                  key={f}
                  onClick={() => {
                    setFloor(f);
                    setRack("");
                  }}
                >
                  <ApartmentRounded fontSize="small" /> Level {f.slice(1)}
                  <span>
                    {f === "F01"
                      ? "Operations"
                      : f === "F02"
                        ? "Compute"
                        : f === "F03"
                          ? "Suites"
                          : "Expansion"}
                  </span>
                </button>
              ))}
            </div>
            <div className="floor-plan">
              <div className="floor-label">
                <span>LEVEL {floor.slice(1)}</span>
                <small>SECURE FLOOR · WIRELESS RESTRICTED</small>
              </div>
              {areas.length === 0 ? (
                <Empty
                  title="No matching suites"
                  description="Choose another customer or floor."
                />
              ) : (
                <div className="zones">
                  {areas.map((area) => (
                    <div
                      className={
                        "zone zone-" + area.properties.tenant.toLowerCase()
                      }
                      key={area.id}
                    >
                      <div className="zone-title">
                        <span className="tenant-dot" />
                        <strong>{area.label}</strong>
                        <small>{area.id}</small>
                      </div>
                      <div className="rack-row">
                        {racks
                          .filter((r) => parent(r.id) === area.id)
                          .map((r) => (
                            <button
                              className={
                                "rack " + (rack === r.id ? "selected" : "")
                              }
                              key={r.id}
                              onClick={() => setRack(r.id)}
                              aria-label={"View rack " + r.id}
                            >
                              <div className="rack-slots">
                                {[1, 2, 3, 4, 5, 6].map((s) => (
                                  <span key={s}>
                                    <i />
                                    <i />
                                  </span>
                                ))}
                              </div>
                              <strong>{resourceLabel(r)}</strong>
                              <small>
                                {
                                  graph.nodes.filter(
                                    (n) => parent(n.id) === r.id,
                                  ).length
                                }{" "}
                                assets
                              </small>
                            </button>
                          ))}
                      </div>
                      <div className="secure-line">
                        <ShieldOutlined fontSize="small" /> Controlled access
                        boundary
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="floor-corridor">
                <span>COMMON ACCESS CORRIDOR</span>
                <ArrowForwardRounded />
              </div>
            </div>
            <div className="map-legend">
              {["Aster", "Boreal", "Cobalt", "Shared"].map((c) => (
                <span key={c}>
                  <i className={"dot-" + c.toLowerCase()} />
                  {c}
                </span>
              ))}
              <span className="map-legend-note">
                Illustrative layout · not a navigation plan
              </span>
            </div>
          </section>
          <section className="panel rack-detail">
            <div className="panel-header">
              <h3>{selected ? resourceLabel(selected) : "Select a rack"}</h3>
              <StorageRounded />
            </div>
            {selected ? (
              <>
                <div className="rack-info">
                  <span className="eyebrow">
                    {selected.properties.tenant} ·{" "}
                    {selected.properties.capacity}
                  </span>
                  <h2>Inside {identifierLabel(rack)}</h2>
                  <p>Facility-wide visibility</p>
                </div>
                <Divider />
                {assets.map((n) => (
                  <div className="asset-row" key={n.id}>
                    <StorageRounded />
                    <div>
                      <strong>{resourceLabel(n)}</strong>
                      <span>{n.properties.rackUnit || n.kind}</span>
                    </div>
                    <Chip
                      size="small"
                      label={
                        tasks.some((t) => t.target === n.id)
                          ? "Assigned"
                          : "Inventory"
                      }
                      variant="outlined"
                    />
                  </div>
                ))}
                <div className="scope-note">
                  <ShieldOutlined />
                  <p>
                    The facility view includes all assets. A field package
                    includes only authorized resources needed for its task.
                  </p>
                </div>
              </>
            ) : (
              <Empty
                title="Explore the floor"
                description="Select a rack to inspect its assets and work assignments."
              />
            )}
          </section>
        </div>
      )}
      <section className="panel workflow-strip">
        <div>
          <span>01</span>
          <strong>Scope the work</strong>
          <small>Task ∩ permissions ∩ required context</small>
        </div>
        <ArrowForwardRounded />
        <div>
          <span>02</span>
          <strong>Carry the graph</strong>
          <small>TTL → Relate → offline inspection</small>
        </div>
        <ArrowForwardRounded />
        <div>
          <span>03</span>
          <strong>Return the evidence</strong>
          <small>Receipt-confirmed, reviewable observations</small>
        </div>
      </section>
    </>
  );
}
function Inspection({
  workPackage: p,
  initialView,
  observations,
  onSave,
  onSync,
  onPrepare,
  busy,
  disconnected,
  onError,
}: {
  workPackage: WorkPackage;
  initialView: string;
  observations: Observation[];
  onSave: (o: Observation) => Promise<void>;
  onSync: () => void;
  onPrepare: () => void;
  busy: boolean;
  disconnected: boolean;
  onError: (s: string) => void;
}) {
  const [graph, setGraph] = useState<GraphData>(emptyGraph),
    [selected, setSelected] = useState(p.target),
    [links, setLinks] = useState<GraphData["edges"]>([]),
    [view, setView] = useState(initialView),
    [checkId, setCheckId] = useState(p.checks[0].id),
    [verdict, setVerdict] = useState<Observation["verdict"] | "incomplete">(
      "incomplete",
    ),
    [actual, setActual] = useState(""),
    [note, setNote] = useState(""),
    [saving, setSaving] = useState(false),
    [graphReady, setGraphReady] = useState(false),
    [dirty, setDirty] = useState(false);
  const [aiEvidence, setAiEvidence] = useState<Evidence | null>(null);
  const check = p.checks.find((c) => c.id === checkId)!;
  const latest = (id: string) =>
    observations
      .filter((o) => o.check_id === id)
      .sort((a, b) => b.observed_at.localeCompare(a.observed_at))[0];
  const current = latest(checkId);
  useEffect(() => {
    let cancelled = false;
    setGraphReady(false);
    if (p.store)
      relate
        .read(p.store)
        .then((g) => {
          if (!cancelled) {
            setGraph(g);
            setGraphReady(true);
          }
        })
        .catch((e) => onError("Local graph could not open: " + e.message));
    return () => {
      cancelled = true;
    };
  }, [p.id]);
  useEffect(() => {
    if (p.store && graphReady)
      relate
        .query(p.store, selected)
        .then(setLinks)
        .catch((e) => onError(e.message));
  }, [selected, graphReady, p.store]);
  useEffect(() => {
    const o = latest(checkId);
    setVerdict(o?.verdict || "incomplete");
    setActual(o?.actual || "");
    setNote(o?.note || "");
    setDirty(false);
  }, [checkId, observations.length]);
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  const done = new Set(observations.map((o) => o.check_id)).size,
    pending = observations.filter((o) => !o.receipt).length;
  const node = graph.nodes.find((n) => n.id === selected);
  async function save() {
    if (verdict === "incomplete") return;
    setSaving(true);
    try {
      await onSave({
        id: crypto.randomUUID(),
        check_id: checkId,
        verdict,
        actual,
        note,
        observed_at: new Date().toISOString(),
        package_id: p.id,
        task_id: p.task_id,
        user_id: p.user_id,
      });
      setDirty(false);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }
  function selectCheck(id: string) {
    if (dirty && !window.confirm("Discard unsaved changes to this check?"))
      return;
    setCheckId(id);
  }
  return (
    <>
      <div className="package-bar">
        <div>
          <Chip
            icon={graphReady ? <CheckCircleOutlineRounded /> : <HubOutlined />}
            label={graphReady ? "Local graph verified" : "Opening local graph…"}
            size="small"
            color={graphReady ? "success" : "default"}
            variant="outlined"
          />
          <span>
            Inventory v{p.inventory_version} · Policy v{p.policy_version} ·
            Saved {time(p.issued_at)}
          </span>
        </div>
        <Button
          startIcon={<SyncRounded />}
          variant="contained"
          disabled={
            busy || disconnected || (pending === 0 && !!p.device_confirmed_at)
          }
          onClick={onSync}
        >
          Sync {pending ? `(${pending})` : "results"}
        </Button>
      </div>
      <div
        className={
          "inspection-layout " +
          (["graph", "ask"].includes(view) ? "graph-mode" : "")
        }
      >
        <section className="panel checks-panel">
          <div className="panel-header">
            <h3>Inspection checklist</h3>
            <span>
              {done}/{p.checks.length}
            </span>
          </div>
          <LinearProgress
            variant="determinate"
            value={(done / p.checks.length) * 100}
          />
          <div className="check-list">
            {p.checks.map((c, i) => {
              const o = latest(c.id);
              return (
                <button
                  key={c.id}
                  className={checkId === c.id ? "selected" : ""}
                  onClick={() => selectCheck(c.id)}
                >
                  <span className={"check-number " + (o?.verdict || "")}>
                    {o ? (
                      <CheckCircleOutlineRounded fontSize="small" />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span>
                    <strong>{c.label}</strong>
                    <small>
                      {o
                        ? o.receipt
                          ? o.receipt.status === "review_pending"
                            ? "Review required"
                            : "Submitted"
                          : "Saved on device"
                        : "Not inspected"}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="check-bottom">
            <ShieldOutlined />
            <p>
              Inspect only the assigned target. Connected assets may be visible
              as context.
            </p>
          </div>
        </section>
        <section className="panel inspection-main">
          <div className="view-tabs">
            {[
              ["checks", "Inspection"],
              ["graph", "Local graph"],
              ["ask", "Ask & evidence"],
              ["details", "Package details"],
            ].map(([id, label]) => (
              <button
                className={view === id ? "selected" : ""}
                key={id}
                onClick={() => setView(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div hidden={view !== "checks"}>
            <InspectionScene graph={graph} ready={graphReady} workPackage={p} check={check} onExplore={() => setView("graph")} />
          </div>
          {view === "checks" ? (
            <div className="inspection-form">
              <span className="eyebrow">
                {check.resource} · {checkId.toUpperCase()}
              </span>
              <h2>{check.label}</h2>
              <div className="expected">
                <span>INVENTORY EXPECTATION</span>
                <strong>{check.expected}</strong>
                <small>
                  Snapshot from central inventory v{p.inventory_version}
                </small>
              </div>
              <h4>What did you find?</h4>
              <div className="verdict-options">
                {[
                  ["match", "Matches", "As recorded"],
                  ["mismatch", "Mismatch", "Different on site"],
                  ["unable", "Unable to verify", "Missing or unreadable"],
                ].map(([v, label, sub]) => (
                  <button
                    className={(verdict === v ? "selected " : "") + v}
                    key={v}
                    onClick={() => {
                      setVerdict(v as Observation["verdict"]);
                      setDirty(true);
                    }}
                  >
                    <CheckCircleOutlineRounded />
                    <strong>{label}</strong>
                    <small>{sub}</small>
                  </button>
                ))}
              </div>
              <TextField
                label="Observed value"
                fullWidth
                value={actual}
                onChange={(e) => {
                  setActual(e.target.value);
                  setDirty(true);
                }}
                placeholder="What is physically present?"
                inputProps={{ maxLength: 1000 }}
              />
              <TextField
                label="Field notes"
                fullWidth
                multiline
                minRows={3}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setDirty(true);
                }}
                placeholder="Add the evidence or reason this could not be verified."
                inputProps={{ maxLength: 2000 }}
              />
              <div className="save-row">
                <span>
                  {current
                    ? `Last saved ${new Date(current.observed_at).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}`
                    : "No observation saved yet"}
                  {dirty ? " · Unsaved changes" : ""}
                </span>
                <Button
                  variant="contained"
                  disabled={
                    saving || verdict === "incomplete" || (!dirty && !!current)
                  }
                  onClick={save}
                  startIcon={
                    saving ? (
                      <CircularProgress size={16} />
                    ) : (
                      <CheckCircleOutlineRounded />
                    )
                  }
                >
                  Save observation
                </Button>
              </div>
              <div className="local-hint">
                <ShieldOutlined fontSize="small" /> Saved locally first. The
                inventory baseline stays unchanged.
              </div>
            </div>
          ) : view === "graph" ? (
            <FieldGraph
              graph={graph}
              ready={graphReady}
              selected={selected}
              target={p.target}
              taskId={p.task_id}
              evidence={aiEvidence}
              onSelect={setSelected}
            />
          ) : view === "ask" ? null : (
            <div className="package-details">
              <h3>Portable work package</h3>
              <dl>
                <dt>Package ID</dt>
                <dd>{p.id}</dd>
                <dt>Prepared for</dt>
                <dd>{p.user_id}</dd>
                <dt>Work order</dt>
                <dd>
                  {p.task_id} · v{p.task_version}
                </dd>
                <dt>Graph storage</dt>
                <dd>Relate WASM / OPFS</dd>
                <dt>Inspection storage</dt>
                <dd>IndexedDB / receipt-confirmed outbox</dd>
                <dt>Scope</dt>
                <dd>Task-specific permitted resources only</dd>
                <dt>Integrity</dt>
                <dd className="hash">SHA-256 {p.sha256}</dd>
              </dl>
              <Alert severity="info">
                This snapshot reflects rights at preparation time. Offline
                revocation is not possible; the server rechecks permissions when
                results arrive.
              </Alert>
              <div className="details-actions">
                <Button
                  startIcon={<DownloadRounded />}
                  onClick={() =>
                    download(p.task_id + ".ttl", p.ttl, "text/turtle")
                  }
                >
                  Export TTL
                </Button>
                <Button
                  disabled={busy || disconnected || pending > 0}
                  onClick={onPrepare}
                >
                  Prepare fresh snapshot
                </Button>
              </div>
            </div>
          )}
          <div hidden={view !== "ask"}>
            <LocalAssistantPanel
              key={p.id}
              workPackage={p}
              selected={selected}
              graphReady={graphReady}
              disconnected={disconnected}
              onSelect={setSelected}
              onEvidence={setAiEvidence}
            />
          </div>
        </section>
        <section className="panel context-panel">
          <div className="panel-header">
            <h3>Asset context</h3>
            <HubOutlined fontSize="small" />
          </div>
          <Select
            size="small"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            fullWidth
          >
            {(graph.nodes.length ? graph.nodes : p.graph.nodes).map((n) => (
              <MenuItem key={n.id} value={n.id}>
                {resourceLabel(n)}
              </MenuItem>
            ))}
          </Select>
          <div className="context-asset">
            <div className="asset-icon">
              <StorageRounded />
            </div>
            <h2>{node ? resourceLabel(node) : identifierLabel(selected)}</h2>
            <span>{node?.kind || "Resource"}</span>
            {node && (
              <div className="field-resource-description">
                <p>{kindDescription[node.kind]}</p>
                <small>{resourcePath(graph, node.id).join(" → ")}</small>
              </div>
            )}
          </div>
          <dl>
            {Object.entries(node?.properties || {}).map(([k, v]) => (
              <div key={k}>
                <dt>{propertyLabel(k)}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Divider />
          <h4>Connected context</h4>
          <div className="context-links">
            {links.map((e, i) => (
              <button
                key={i}
                onClick={() =>
                  setSelected(e.source === selected ? e.target : e.source)
                }
              >
                <span>
                  {connectionLabel(e.relation, e.source === selected)}
                </span>
                <strong>
                  {graphLabel(
                    graph,
                    e.source === selected ? e.target : e.source,
                  )}
                </strong>
                <ArrowForwardRounded fontSize="small" />
              </button>
            ))}
          </div>
          <span className="query-label">
            <i /> Live query · local Relate graph
          </span>
        </section>
      </div>
    </>
  );
}
