import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const venv =
  process.platform === "win32"
    ? ".venv/Scripts/python.exe"
    : ".venv/bin/python";
const r = spawnSync(
  existsSync(venv) ? venv : "python",
  ["-m", "pytest", "backend/tests", "-q"],
  { stdio: "inherit" },
);
if (r.status !== 0) process.exit(r.status ?? 1);
const frontend = spawnSync(process.execPath, ["--experimental-strip-types", "--test", "frontend/tests/assistant-tools.test.ts", "frontend/tests/inspection-scene.test.ts"], { stdio: "inherit" });
process.exit(frontend.status ?? 1);
