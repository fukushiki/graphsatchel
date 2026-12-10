export type User = {
  id: string;
  name: string;
  title: string;
  role: "manager" | "technician";
};
export type GraphNode = {
  id: string;
  uri: string;
  kind: string;
  label: string;
  properties: Record<string, string>;
};
export type GraphData = {
  nodes: GraphNode[];
  edges: { source: string; target: string; relation: string }[];
};
export type Check = {
  id: string;
  label: string;
  expected: string;
  resource: string;
  /** Optional graph reference; older saved packages remain valid. */
  origin_port?: string;
};
export type Task = {
  id: string;
  title: string;
  owner: string;
  owner_name: string;
  target: string;
  day: string;
  description: string;
  version: number;
  checks: Check[];
  eligible: boolean;
  submitted_checks: number;
};
export type WorkPackage = {
  id: string;
  user_id: string;
  task_id: string;
  target: string;
  title: string;
  description: string;
  checks: Check[];
  inventory_version: number;
  policy_version: number;
  schema_version: number;
  task_version: number;
  issued_at: number;
  ttl: string;
  sha256: string;
  graph: GraphData;
  store?: string;
  device_confirmed_at?: number;
  /** Local demo attempt only; never changes the issued package or authority. */
  demo_run_id?: string;
  owner_name?: string;
  received_observations?: number;
  scope_manifest?: Record<
    string,
    {
      visibility: "full" | "context";
      physical_access: boolean;
      inspection_target: boolean;
      reason: string;
    }
  >;
};
export type Observation = {
  id: string;
  check_id: string;
  verdict: "match" | "mismatch" | "unable";
  actual: string;
  note: string;
  observed_at: string;
  package_id: string;
  task_id: string;
  user_id: string;
  /** Local demo attempt; omitted on submission. */
  demo_run_id?: string;
  receipt?: { status: string; received_at: number };
};
export type Person = User & {
  grants: Record<string, string[]>;
  revoked: string[];
};
