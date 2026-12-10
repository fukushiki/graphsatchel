import {spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
const windows=process.platform==="win32";
const venv=windows?".venv/Scripts/python.exe":".venv/bin/python";
const python=existsSync(venv)?venv:(process.env.PYTHON || (windows?"python":"python3"));
const result=spawnSync(python,process.argv.slice(2),{stdio:"inherit"});
if(result.error)console.error(`Unable to run ${python}: ${result.error.message}. Run npm run setup or set PYTHON.`);
process.exit(result.status ?? 1);
