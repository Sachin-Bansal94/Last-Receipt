# Record a real controller loss

Windows PowerShell, Node 24.14+, from the repository root. Keep the controller and supervisor visible in the same terminal. Build first with `npm ci --ignore-scripts` then `npm run build`. This is the production supervisor's child callback, as in [the integration test](../src/supervisor.test.ts), with retained output and a fresh random ID. No model calls here. Paste the whole block; only the child object created for this new drill can be killed.

```powershell
@'
import {supervise} from './dist/supervisor.js';
import {load} from './dist/store.js';
import {randomUUID,createHash} from 'node:crypto';
import {existsSync,readFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const id='film-'+randomUUID(), root='.runs/'+id+'/';
const children=[];
console.log('Offline drill',id,'supervisor',process.pid);
const done=supervise('drill',id,undefined,child=>{
  children.push(child);
  console.log('Controller',child.pid);
});
const paths=['cases/0/result.json','cases/1/job/control.json'];
const hashes=()=>paths.map(p=>createHash('sha256').update(readFileSync(root+p)).digest('hex'));
const until=Date.now()+60000;
while(!existsSync(root+paths[1]) && Date.now()<until) await wait(15);
const before=hashes();
assert.equal(load(root+'state.json').completed,1);
console.log('Case 0 committed; case 1 control saved',before);
assert.equal(children.length,1);
assert.ok(children[0].kill('SIGKILL'));
console.log('Killed controller',children[0].pid);
await done;
const s=load(root+'state.json');
const log=readFileSync(root+'events.jsonl','utf8');
assert.equal(children.length,2);
assert.notEqual(children[0].pid,children[1].pid);
assert.equal(s.resumes,1);
assert.deepEqual(hashes(),before);
assert.match(log,/Supervisor lost controller/);
assert.equal(s.passed,20);
assert.equal(s.expected,s.observed);
assert.equal(s.missing+s.duplicates+s.anomalies+s.inconclusive,0);
const commits=Array.from(log.matchAll(/Committed case (\d+):/g),m=>Number(m[1]));
assert.deepEqual(commits,Array.from({length:20},(_,i)=>i));
console.log('Unchanged',hashes(),'one commit per case',commits.length);
console.log({resumes:s.resumes,expected:s.expected,observed:s.observed,missing:s.missing,duplicates:s.duplicates},root+'report.html');
'@ | node --input-type=module
```

Start capture before paste. Keep the loss, replacement, hashes and verdict in one take. Open the printed report and inspect `events.jsonl` beside it. Stop on any assertion failure; preserve the log. Do not type `resume`, target a PID by name, or use the original overnight folder. Incomplete phases can retry. This is not a reboot test.

Separately record the actual Tirion development session and an authenticated `node dist/cli.js preflight filmcheck01` with an unused ID and available quota. Open its dashboard while running. Show real dispatch and response timestamps. Label any time cuts; never splice different drills together. Hide personal paths, account UI, tokens and notifications. Use 1080p, large terminal type, readable browser zoom and the [shot list](DEMO_SCRIPT.md). Check audio, duration, signed-out playback and the final links before manual submission.
