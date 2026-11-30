import type { GraphData, WorkPackage } from "./types";
let worker: Worker | undefined;
let sequence = 0;
const pending = new Map<
  number,
  { resolve: (v: any) => void; reject: (e: Error) => void }
>();
function call<T>(action: string, payload?: unknown): Promise<T> {
  if (!worker) {
    worker = new Worker(new URL("./graph.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }) => {
      const item = pending.get(data.id);
      if (item) {
        pending.delete(data.id);
        data.error
          ? item.reject(new Error(data.error))
          : item.resolve(data.result);
      }
    };
    worker.onerror = (e) => {
      for (const p of pending.values())
        p.reject(new Error(e.message || "Relate worker failed"));
      pending.clear();
      worker?.terminate();
      worker = undefined;
    };
  }
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker!.postMessage({ id, action, payload });
  });
}
export const relate = {
  prepare: (p: WorkPackage) =>
    call<{ store: string; graph: GraphData }>("prepare", p),
  read: (store: string) => call<GraphData>("read", { store }),
  query: (store: string, key: string) =>
    call<GraphData["edges"]>("query", { store, key }),
  close: () => call("close"),
};
