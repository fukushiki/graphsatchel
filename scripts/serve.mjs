import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
const args = process.argv.slice(2);
const option = (key, fallback) => {
  const i = args.lastIndexOf(key);
  return i >= 0 ? args[i + 1] : fallback;
};
const venv =
  process.platform === "win32"
    ? ".venv/Scripts/python.exe"
    : ".venv/bin/python";
const python = process.env.PYTHON || (existsSync(venv) ? venv : "python");
const child = spawn(
  python,
  [
    "-m",
    "uvicorn",
    "backend.app:app",
    "--host",
    option("--host", "127.0.0.1"),
    "--port",
    option("--port", process.env.PORT || "3000"),
  ],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code || 0));
