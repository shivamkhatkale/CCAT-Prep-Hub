// Usage: node tools/verify-questions.mjs content/questions/<file>.json
// Compiles + runs every question that has `code` and `expect`, checks stdout === expect and options[answer] matches expect.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const tmp = (process.env.CLAUDE_JOB_DIR ? process.env.CLAUDE_JOB_DIR + '/tmp' : 'build/tmp') + '/vq';
mkdirSync(tmp, { recursive: true });
const ws = s => String(s).replace(/\s+/g, ' ').trim();
let bad = 0, ran = 0;
for (const f of process.argv.slice(2)) {
  const arr = JSON.parse(readFileSync(f, 'utf8'));
  for (const q of arr) {
    if (!q.code || q.expect == null || q.noRun) continue;
    const cpp = q.lang === 'cpp' || q.topic.startsWith('cpp');
    let src = q.code;
    const hasMain = /\bmain\s*\(/.test(src);
    const pre = cpp ? '#include <iostream>\n#include <string>\n#include <cstring>\n#include <cstdio>\n#include <cstdlib>\nusing namespace std;\n' : '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <math.h>\n#include <stdint.h>\n#include <ctype.h>\n#include <limits.h>\n';
    if (!/#include/.test(src)) src = pre + (hasMain ? src : `int main(){\n${src}\nreturn 0;}`);
    else if (!hasMain) src += '\nint main(){return 0;}';
    const base = `${tmp}/${q.id.replace(/[^\w-]/g, '_')}`;
    writeFileSync(base + (cpp ? '.cpp' : '.c'), src);
    const cc = spawnSync('python', ['-m', 'ziglang', cpp ? 'c++' : 'cc', base + (cpp ? '.cpp' : '.c'), '-o', base + '.exe', '-w', '-O0', '-fno-sanitize=undefined'], { encoding: 'utf8' });
    ran++;
    if (cc.status !== 0) { bad++; console.log(`✗ ${q.id} COMPILE ERROR\n${(cc.stderr || '').split('\n').slice(0, 5).join('\n')}`); continue; }
    let r;
    for (let a = 0; a < 4; a++) { r = spawnSync(base + '.exe', [], { encoding: 'utf8', timeout: 5000 }); if (!r.error) break; spawnSync('python', ['-c', 'import time;time.sleep(0.6)']); }
    if (r.error || r.status === null) { bad++; console.log(`✗ ${q.id} COULD NOT RUN: ${r.error?.message || r.signal}`); continue; }
    const got = ws(r.stdout);
    if (got !== ws(q.expect)) { bad++; console.log(`✗ ${q.id} actual output differs from "expect"\n  expect: ${JSON.stringify(q.expect)}\n  actual: ${JSON.stringify(got)}`); continue; }
    if (ws(q.options[q.answer]) !== got) { bad++; console.log(`✗ ${q.id} options[answer]="${q.options[q.answer]}" does not match real output "${got}"`); }
  }
}
console.log(`\nverified ${ran} runnable questions, ${bad} problems`);
process.exit(bad ? 1 : 0);
