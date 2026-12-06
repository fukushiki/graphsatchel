import { useState } from "react";
import BuildingOrientation, { ScopePerspective } from "./BuildingOrientation";
import type { GraphData, Task } from "./types";

export default function ManagerOrientation({
  graph,
  tasks,
}: {
  graph: GraphData;
  tasks: Task[];
}) {
  const [taskId, setTaskId] = useState("");
  const task = tasks.find((t) => t.id === taskId) || tasks[0];
  if (!task || !graph.nodes.length) return null;
  return (
    <section className="panel manager-orientation">
      <header className="scene-header">
        <div>
          <span className="scene-kicker">
            OPERATIONS PERSPECTIVE · FACILITY INVENTORY
          </span>
          <h3>The whole building. One assigned destination.</h3>
        </div>
        <label>
          Show assignment
          <select value={task.id} onChange={(e) => setTaskId(e.target.value)}>
            {tasks.map((t) => (
              <option value={t.id} key={t.id}>
                {t.id} · {t.owner_name}
              </option>
            ))}
          </select>
        </label>
      </header>
      <ScopePerspective manager />
      <div className="scene-relate-proof">
        <div>
          <strong>FROM FACILITY KNOWLEDGE TO LOCAL RELATE</strong>
          <span>
            Task + permissions → scoped Turtle → Relate WASM / OPFS → offline
            graph queries
          </span>
        </div>
      </div>
      <BuildingOrientation
        graph={graph}
        target={task.target}
        manager
        stage={2}
      />
      <p className="scene-footer">
        Schematic · Full inventory is visible to operations. A field package is
        filtered by task and permissions before download. Destination
        highlighting is not a package preview.
      </p>
    </section>
  );
}
