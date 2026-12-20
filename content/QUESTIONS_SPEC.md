# CCAT question bank: how to write questions

You write ONE JSON file: `content/questions/<yourBank>.json` - an array of question objects.

```json
{
  "id": "B-c-014",
  "section": "B",
  "topic": "c11",
  "q": "What is the output of the program?",
  "code": "int a[] = {10,20,30};\nint *p = a;\nprintf(\"%d \", *p++);\nprintf(\"%d\", *p);",
  "expect": "10 20",
  "options": ["10 10", "10 20", "11 20", "20 20"],
  "answer": 1,
  "why": "`*p++` reads 10 then moves p; so the next `*p` is 20. A careless reader picks 11 20 by incrementing the value.",
  "level": 2,
  "src": "original"
}
```
Fields: `id` unique (prefix = section letter - group - number), `section` "A" or "B", `topic` one of the topic ids in `src/courses.js`
(this is how a wrong answer links to the right notes/video/PPT, so tag the **main** concept being tested, not the subject),
`q` question text, optional `code` (shown in a code box; C/C++ programs or fragments), `expect` (see below),
`options` exactly 4 distinct strings, `answer` index 0-3, `why` (>= 40 chars: why the right answer is right AND the trap behind the most tempting wrong one),
`level` 1 easy / 2 medium / 3 hard, `src`: `"cdac-sample"` (from the official C-DAC sample paper, `build/ppt-text/C-CAT_Sample_Questions.txt`),
`"institute"` (taken from the institute PDFs in `build/ppt-text/` - fix any wrong key you find and say so in `why`), or `"original"`.

## Rules
1. **Match the real CCAT.** 4 options, one correct, +3/-1 marking, ~1 minute per question. Section A = English, quantitative aptitude,
   logical reasoning, basic computer fundamentals. Section B = C, C++/OOP, data structures, operating systems, networking, big data / AI.
   Mix levels about 25% easy / 50% medium / 25% hard. Questions must be answerable in 30-90 seconds by a prepared student.
2. **Every answer must be provably right.** Aptitude: recompute with a script (python) - never trust mental arithmetic.
   C/C++ output questions: put the program in `code`, the exact stdout in `expect`, and the build will compile+run it
   (`node tools/verify-questions.mjs <file>`) and require `options[answer]` to match `expect` (whitespace-insensitive).
   Avoid undefined behaviour / implementation-defined output unless the question is *about* that (then set `"noRun": true`, give no `expect`,
   and make the correct option "Undefined behaviour"/"Compiler-dependent" - do not ask for a specific garbage value).
3. Distractors must be the **mistakes real students make** (off-by-one, wrong operator precedence, forgetting the null terminator, using `%`
   instead of `/`...), not random numbers. Randomise the position of the right answer: ~25% each of A/B/C/D.
4. No duplicates, no near-duplicates (same question with a different number counts as a duplicate unless the idea differs).
   Do not copy text from commercial mock sites or books; write your own in the same style. Items marked `institute` / `cdac-sample`
   may be taken from the provided PDFs (they are the student's own course material and the official sample).
5. Plain text only (no HTML). Use real newlines `\n` inside `code`. Keep `q` under ~350 characters; put code in `code`.
6. Spread questions over your topics roughly in proportion to how often CCAT asks them (pointers/arrays/strings/loops/operators dominate C;
   scheduling/paging/deadlock/synchronisation dominate OS; subnetting/OSI dominate networking; percentages/ratios/time-speed/work/probability/
   series/coding-decoding/blood relations/directions/seating dominate A).

## Verify before you finish
```
node tools/validate-questions.mjs content/questions/<yourBank>.json
node tools/verify-questions.mjs   content/questions/<yourBank>.json
```
Both must report 0 problems. Aptitude arithmetic must be double-checked with a script (put your scripts in `build/tmp/<yourBank>/`, not in `content/`).
