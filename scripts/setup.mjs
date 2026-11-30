import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const windows = process.platform === "win32";
const python = windows ? ".venv/Scripts/python.exe" : ".venv/bin/python";
function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: windows });
  if (r.status !== 0) process.exit(r.status || 1);
}
if (!existsSync(python))
  run(process.env.PYTHON || "python", ["-m", "venv", ".venv"]);
run(python, ["-m", "pip", "install", "-r", "backend/requirements.txt"]);
run("npm", ["--prefix", "frontend", "ci"]);
