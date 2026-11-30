import { openDB } from "idb";
import type { User, Task, WorkPackage, Observation } from "./types";
const database = openDB("fieldscope-v1", 1, {
  upgrade(db) {
    db.createObjectStore("meta");
    db.createObjectStore("packages", { keyPath: "id" });
    db.createObjectStore("observations", { keyPath: "id" });
  },
});
export const storage = {
  async user() {
    return (await database).get("meta", "user") as Promise<User | undefined>;
  },
  async setUser(u: User | null) {
    const db = await database;
    if (u) await db.put("meta", u, "user");
    else await db.delete("meta", "user");
  },
  async tasks(user: string) {
    return ((await (await database).get("meta", "tasks:" + user)) ||
      []) as Task[];
  },
  async setTasks(user: string, tasks: Task[]) {
    await (await database).put("meta", tasks, "tasks:" + user);
  },
  async packages(user: string) {
    return (
      (await (await database).getAll("packages")) as WorkPackage[]
    ).filter((p) => p.user_id === user);
  },
  async savePackage(p: WorkPackage) {
    await (await database).put("packages", p);
  },
  async observations(user: string) {
    return (
      (await (await database).getAll("observations")) as Observation[]
    ).filter((o) => o.user_id === user);
  },
  async saveObservation(o: Observation) {
    await (await database).put("observations", o);
  },
  async forget(user: string) {
    const db = await database;
    const tx = db.transaction(
      ["packages", "observations", "meta"],
      "readwrite",
    );
    for (const p of await tx.objectStore("packages").getAll())
      if (p.user_id === user) await tx.objectStore("packages").delete(p.id);
    for (const o of await tx.objectStore("observations").getAll())
      if (o.user_id === user) await tx.objectStore("observations").delete(o.id);
    await tx.objectStore("meta").delete("tasks:" + user);
    await tx.done;
  },
};
