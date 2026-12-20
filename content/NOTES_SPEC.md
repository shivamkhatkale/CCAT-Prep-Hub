# CCAT notes: how to write one topic

You write ONE file per topic: `content/notes/<topicId>.js`

```js
export default {
  id: 'c11',                       // must equal the file name and the topic id in src/courses.js
  title: 'Addresses and pointers',
  kicker: 'C Programming · Day 11',
  tagline: 'One sentence that makes a beginner want to read on.',
  minutes: 18,                     // honest reading time
  blocks: [ ... ]                  // see below
};
```

## Source material
Read the topic's PPT text in `build/ppt-text/*.txt` (see the mapping given in your task). That is what the student's
institute taught, so **cover everything in it, in the same order of ideas, then go deeper**. Where the slides are thin or
cryptic, explain the full concept from your own knowledge. Never contradict the slides; if a slide is wrong, teach the
correct fact and add a `trap` block saying so.

## Who you are writing for
A student who is weak at this topic, 21-24 years old, preparing for the C-DAC CCAT (MCQ, +3 / -1 marking, ~50 min/section of
speed pressure). Explain like an excellent teacher at a whiteboard: start from "why does this exist", use plain words,
introduce each term the first time it appears, and build up step by step. Never write "obviously" or "simply".

## Required shape of every topic (the validator checks most of this)
1. A first `h` section that answers **"What is it and why do we need it?"** with a real-life `analogy` block.
2. Then 4 to 9 more `h` sections that teach the syllabus in a sensible order (basics -> mechanism -> variations -> edge cases).
3. At least **4 `diagram` blocks** for programming/CS topics (at least 2 for aptitude/English). A diagram must show the
   actual mechanism (memory cells, pointer arrows, pipeline stages, stack frames, tree, timeline...), not decoration.
4. At least **3 worked `example` or `code` blocks** with traced output / step-by-step maths.
5. At least **2 `trap` blocks** - the mistakes CCAT questions are built to exploit.
6. One `exam` block: how CCAT asks this, and a speed method.
7. One `quiz` block with **5 or more** CCAT-style questions (each has `why`), spread near the end.
8. Final block is a `recap` with 6-10 points.
Length target: 2,500-5,000 words of teaching in total. Depth over padding. No filler.

## Blocks (all text supports `**bold**` and `` `code` ``; nothing else - no HTML)
```js
{ t:'h',  text:'What is a pointer?' }                    // numbered section heading (appears in the table of contents)
{ t:'h3', text:'Sub-heading' }
{ t:'p',  text:'Paragraph.' }
{ t:'list',  items:['a','b'] }                           // bullets
{ t:'steps', items:['first','second'] }                  // numbered
{ t:'analogy', title:'Think of a house number', text:'...', map:[['int x','the house'],['&x','its address']] }
{ t:'trap',  title:'...', text:'...' }                   // red warning
{ t:'tip',   title:'...', text:'...' }                   // green shortcut
{ t:'exam',  text:'...' }                                // how CCAT asks it
{ t:'remember', items:['..','..'] }                      // yellow box of must-know facts
{ t:'code', title:'optional', code:'int x = 5;\nprintf("%d", x);', out:'5', explain:['line-by-line point','another'] }
{ t:'table', title:'optional', head:['A','B'], rows:[['1','2']] }
{ t:'example', title:'optional', q:'question', steps:['..','..'], answer:'final answer' }
{ t:'compare', cols:[{title:'Array', tone:'b', items:['..']},{title:'Pointer', tone:'g', items:['..']}] }   // side-by-side, 2-3 columns
{ t:'diagram', kind:'...', title:'...', caption:'optional', ...kind data }
{ t:'quiz', items:[{ q:'...', options:['a','b','c','d'], answer:2, why:'explanation incl. why others are wrong' }] }
{ t:'recap', items:['..'] }
```
Tones: `p` purple, `b` blue, `g` green, `y` yellow, `r` red, `n` grey.
Code lines in `code` blocks: keep each line under ~60 characters. Use `\n` in normal strings or template literals.
**Every C/C++ snippet whose `out` you give MUST be verified** - the build runs a C compiler on them (see "Verification").

## Diagram kinds (all draw into a 640-wide responsive SVG; keep labels short)
- `flow`   `{kind:'flow', dir:'h'|'v', cols:5, nodes:['Source .c', {t:'Compiler', sub:'gcc -c', tone:'b', in:'edge label'}, ...]}`
  nodes are strings or `{t, sub, tone, in}`; `in` labels the arrow coming INTO that node. h = left-to-right, wraps after `cols`.
- `layers` `{kind:'layers', width:420, layers:[{t:'Application', sub:'HTTP, FTP', tone:'g', note:'right-side note'}, ...], arrows:true}`
- `memory` `{kind:'memory', cells:[{name:'x', val:'10', addr:'0x1000', tone:'p'}, ...], arrows:[{from:3,to:0,label:'p points to x'}]}`
  one row of cells (variables, array elements, bytes). Use arrows for pointers (indices into `cells`).
- `stack`  `{kind:'stack', items:[{t:'main()',sub:'a=5'}, ...], topLabel:'TOP'}` first item = top. Stack of frames/values.
- `queue`  `{kind:'queue', items:['10','20','', ''], front:0, rear:1, index:true}`
- `linked` `{kind:'linked', nodes:[{v:10, label:'0x100'}, 20, 30], double:false, circular:false, head:'head', tail:'tail'}`
- `tree`   binary `{kind:'tree', root:{v:50, l:{v:30,l:{v:20},r:{v:40}}, r:{v:70}}}` or general `{root:{v:'A', ch:[{v:'B'},{v:'C'}]}}`; nodes may carry `tone`,`note`
- `graph`  `{kind:'graph', directed:false, h:260, nodes:[{id:'A',x:15,y:50},...], edges:[{a:'A',b:'B',label:'4'}]}` x,y are 0-100 percentages
- `bits`    `{kind:'bits', idx:true, group:8, rows:[{label:'a', bits:'00001100', hl:[4,5], marks:[{i:4,len:2,t:'mask'}]}]}`
- `gantt`   `{kind:'gantt', rows:[{label:'CPU', segs:[{s:0,e:4,t:'P1'},{s:4,e:7,t:'P2'}]}]}` CPU scheduling timelines, pipelines
- `cycle`  `{kind:'cycle', center:'Process states', nodes:['New','Ready','Running','Terminated']}`
- `venn`   `{kind:'venn', sets:['Even','Prime'], labels:{a:'4,6',b:'3,5',ab:'2'}}` (2 or 3 sets: keys a b c ab ac bc abc)
- `seq`    `{kind:'seq', actors:['Client','Server'], msgs:[{from:0,to:1,t:'SYN'},{from:1,to:0,t:'SYN+ACK',dashed:true,note:'..'}]}`
- `grid`   `{kind:'grid', rows:[[1,2],[3,4]], rowLabels:['r0','r1'], colLabels:['c0','c1'], hl:[[0,1,'y']]}` matrices, 2-D arrays, truth tables, calendars
- `plot`   `{kind:'plot', series:['1','log n','n','n log n','n²','2ⁿ']}` growth-rate curves
- `svg`    `{kind:'svg', h:220, body:'<rect .../>'}` last resort for things the others cannot draw. Use CSS classes `dg-box tn-p`, `dg-t b`, `dg-line` only.
Pick the diagram that explains the mechanism. For aptitude, use `grid`, `venn`, `flow`, `svg` (number lines, clock faces, train/boat sketches).

## Verification (the build enforces this)
- `node tools/validate-notes.mjs` checks structure, minimum counts, text lengths, quiz answers in range, diagram data.
- `node tools/verify-code.mjs` compiles/runs every `code` block that has `out` (C blocks need a `main` or are wrapped in one - see the
  tool header) and compares output. Blocks that are intentionally non-compilable (undefined behaviour, errors) must set
  `noRun:true` and say so in the surrounding text.
- Quiz answers about C/C++ output must be checked by actually running the code (use `python -m ziglang cc` / `c++`).
- Aptitude arithmetic: recompute every number with a short script before you write it.

## Style
- Short paragraphs (max 4 sentences). One idea per paragraph.
- Always say what the output/answer is AND why, then name the wrong answer a careless student would pick.
- Use Indian context in aptitude (₹, km/h, local trains) and everyday context in analogies (chai stall, bus queue, apartment society, WhatsApp, UPI, railway).
- Do not write "as per slide" or mention PDFs/slides/instructors by name. Do not copy slide text verbatim.
