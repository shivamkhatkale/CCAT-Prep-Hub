// Compiles and runs every `code` block that has `out` and compares stdout.
// Usage: node tools/verify-code.mjs [topicId ...]
// C/C++ detection: topics c*, cpp*, ds*, os* (cpp* -> C++). A block without `main` is wrapped:
//   headers are added (stdio/stdlib/string/math, or iostream for C++) and the body is put inside main().
// Blocks with noRun:true are skipped. Any block with `lang:'text'` is skipped (pseudo-code / non-C).
import { readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('content/notes').filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const tmp = process.env.CLAUDE_JOB_DIR ? process.env.CLAUDE_JOB_DIR + '/tmp/vc' : 'build/tmp/vc';
mkdirSync(tmp, { recursive: true });
let bad = 0, ran = 0;
for (const id of ids) {
  const file = resolve('content/notes/' + id + '.js');
  if (!existsSync(file)) continue;
  const n = (await import(pathToFileURL(file).href + '?t=' + Date.now())).default;
  const cpp = id.startsWith('cpp');
  let k = 0;
  for (const b of n.blocks) {
    if (b.t !== 'code') continue; k++;
    if (b.out == null || b.noRun || b.lang === 'text') continue;
    let src = b.code;
    const hasMain = /\bmain\s*\(/.test(src);
    const pre = cpp ? '#include <iostream>\n#include <string>\n#include <cstring>\n#include <cstdio>\n#include <cstdlib>\nusing namespace std;\n' : '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <math.h>\n#include <stdint.h>\n#include <ctype.h>\n#include <limits.h>\n';
    if (!/#include/.test(src)) src = pre + (hasMain ? src : `int main(){\n${src}\nreturn 0;}`);
    else if (!hasMain) src = src + '\nint main(){return 0;}';
    const f = `${tmp}/${id}_${k}.${cpp ? 'cpp' : 'c'}`, exe = `${tmp}/${id}_${k}.exe`;
    writeFileSync(f, src);
    const cc = spawnSync('python', ['-m', 'ziglang', cpp ? 'c++' : 'cc', f, '-o', exe, '-w', '-fno-sanitize=undefined', '-O0'], { encoding: 'utf8' });
    ran++;
    if (cc.status !== 0) { bad++; console.log(`✗ ${id} code#${k} COMPILE ERROR\n${(cc.stderr || '').split('\n').slice(0, 6).join('\n')}`); continue; }
    // A freshly written .exe can fail to launch the first time on Windows (antivirus scan), so retry on spawn errors.
    let r;
    for (let a = 0; a < 4; a++) { r = spawnSync(exe, [], { encoding: 'utf8', timeout: 5000 }); if (!r.error) break; spawnSync('python', ['-c', 'import time;time.sleep(0.6)']); }
    if (r.error || r.status === null) { bad++; console.log(`✗ ${id} code#${k} COULD NOT RUN: ${r.error?.message || 'signal ' + r.signal}`); continue; }
    const got = (r.stdout || '').replace(/\r/g, '').trimEnd(), want = String(b.out).replace(/\r/g, '').trimEnd();
    if (got !== want) { bad++; console.log(`✗ ${id} code#${k} OUTPUT MISMATCH\n  want: ${JSON.stringify(want)}\n  got : ${JSON.stringify(got)}`); }
  }
}
console.log(`\nverified ${ran} code blocks, ${bad} problems`);
process.exit(bad ? 1 : 0);
