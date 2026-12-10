import {spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
const windows=process.platform==="win32";
const python=windows?".venv/Scripts/python.exe":".venv/bin/python";
const probe="import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)";
function run(command,args){
  const result=spawnSync(command,args,{stdio:"inherit",shell:windows && command==="npm"});
  if(result.error)console.error(result.error.message);
  if(result.status!==0)process.exit(result.status ?? 1);
}
if(!existsSync(python)){
  const candidates=process.env.PYTHON?[process.env.PYTHON]:["python3","python","python3.12","python3.13","python3.11"];
  const systemPython=candidates.find(command=>spawnSync(command,["-c",probe],{stdio:"ignore"}).status===0);
  if(!systemPython){
    console.error("Python 3.11+ was not found. Install it and set PYTHON to its executable, then rerun npm run setup.");
    process.exit(1);
  }
  run(systemPython,["-m","venv",".venv"]);
}
if(spawnSync(python,["-c",probe],{stdio:"ignore"}).status!==0){
  console.error("The existing .venv needs Python 3.11+. Move it aside and rerun setup with PYTHON set to a supported executable.");
  process.exit(1);
}
run(python,["-m","pip","install","-r","backend/requirements.lock.txt"]);
run("npm",["--prefix","frontend","ci"]);
