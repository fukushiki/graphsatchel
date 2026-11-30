export async function api<T>(
  path: string,
  body?: unknown,
  actor?: string,
): Promise<T> {
  const r = await fetch("/api" + path, {
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "X-FieldScope": "1",
      ...(actor ? { "X-FieldScope-User": actor } : {}),
    },
    ...(body !== undefined
      ? { method: "POST", body: JSON.stringify(body) }
      : {}),
  });
  if (!r.ok) {
    let m = "Request failed (" + r.status + ")";
    try {
      const j = await r.json();
      m = typeof j.detail === "string" ? j.detail : m;
    } catch {}
    throw new Error(m);
  }
  return r.json();
}
