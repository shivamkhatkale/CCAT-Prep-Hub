export default {
  id: 'c1',
  title: 'From source to executable',
  kicker: 'C Programming · Day 1',
  tagline: 'You type text, the CPU runs numbers. Between the two sits a four-stage assembly line - preprocessor, compiler, assembler, linker - and knowing what each stage does explains almost every "why did this error appear" question.',
  minutes: 24,
  blocks: [
    { t: 'h', text: 'What is a program, and why do we need a compiler?' },
    { t: 'p', text: 'A **program** is a list of instructions that tells a computer how to do one particular job: add two numbers, print a bill, move a game character. A **computer** is just a machine that follows such lists very fast and without ever getting bored.' },
    { t: 'p', text: 'The catch is that the processor (the CPU) understands only **machine code**: long patterns of 0s and 1s such as `10110000 01100001`. Nobody wants to write that. So humans write in a readable language like C, and a helper program translates it. That helper is called a **compiler**.' },
    { t: 'analogy', title: 'Think of a recipe and a kitchen helper', text: 'You write a recipe in English: "fry onions until golden". The kitchen helper only understands exact motions: "turn knob to 7, wait 180 seconds, stir twice". Someone has to translate the first into the second. In programming that translator is the compiler, and it works **before** the cooking (the running) begins.', map: [['C source file (`.c`)', 'the recipe in English'], ['compiler', 'the translator'], ['executable (`.exe` / `a.out`)', 'the exact step-by-step motions'], ['CPU', 'the helper who follows the motions'], ['running the program', 'actually cooking']] },
    { t: 'diagram', kind: 'layers', title: 'Three levels of language', caption: 'Each level is a translation of the one above it. The CPU can only run the bottom one.', width: 460, arrows: true, layers: [{ t: 'High-level language (C)', sub: 'a = b + c;  - readable by humans', tone: 'g', note: 'you write this' }, { t: 'Assembly language', sub: 'mov eax, b / add eax, c / mov a, eax', tone: 'b', note: 'compiler produces this' }, { t: 'Machine code', sub: '8B 45 FC 03 45 F8 89 45 F4', tone: 'y', note: 'assembler produces this' }, { t: 'CPU hardware', sub: 'transistors that fetch, decode, execute', tone: 'r', note: 'runs only this' }] },
    { t: 'p', text: 'C was created in the early 1970s by **Dennis Ritchie** at Bell Labs to rewrite the UNIX operating system so it could run on different machines. It grew out of the languages **BCPL** and **B**. Today it is still used for operating systems, drivers, embedded devices and game engines, because it is small, fast and close to the hardware.' },
    { t: 'table', title: 'Why C is called a "middle-level" language', head: ['High-level side', 'Low-level side'], rows: [['Readable keywords like `if`, `while`, `return`', 'You can read and write memory addresses directly (pointers)'], ['Functions let you split a big job into small ones', 'You can set single bits inside a byte'], ['Same source can run on many machines (portable)', 'Very little hidden work - what you write is close to what the CPU does'], ['Rich standard library (`printf`, `strlen`, `malloc`)', 'Language itself is tiny: about 32 keywords']] },
    { t: 'remember', title: 'Facts to keep', items: ['C is **procedural** (a program is built from functions), **portable**, and **case-sensitive** (`Main` is not `main`).', 'A compiler translates the whole file **before** running; it does not run the program.', 'GCC (GNU Compiler Collection) is the common free compiler; old Turbo C is another one.'] },

    { t: 'h', text: 'Anatomy of your first C program' },
    { t: 'p', text: 'Let us look at the smallest useful program. Every line of it has a job, and CCAT likes asking about each part.' },
    { t: 'code', title: 'Hello program', code: String.raw`#include <stdio.h>

/* program starts here */
int main(void)
{
    printf("Hello, CCAT\n");   // print a line
    return 0;
}`, out: 'Hello, CCAT', explain: ['`#include <stdio.h>` - pastes the **standard input/output header** so the compiler knows what `printf` looks like.', '`/* ... */` and `// ...` are **comments** - notes for humans, thrown away by the compiler.', '`int main(void)` - the **entry point**: the function the operating system calls first.', '`printf(...)` - a library function that prints text; `\\n` is the new-line character.', '`return 0;` - hands the value 0 back to the operating system. By convention 0 means "everything went fine".', 'Every statement ends with a semicolon `;`. A block is wrapped in `{ }`.'] },
    { t: 'diagram', kind: 'layers', title: 'The parts of a C source file, top to bottom', width: 440, side: true, layers: [{ t: '#include <stdio.h>', sub: 'preprocessor directive (starts with #)', tone: 'y', note: 'handled before compiling' }, { t: 'global declarations', sub: 'int add(int, int);  - optional', tone: 'b', note: 'names known to everyone below' }, { t: 'int main(void) { ... }', sub: 'entry point - exactly one per program', tone: 'g', note: 'execution starts here' }, { t: 'other functions', sub: 'int add(int a, int b) { ... }', tone: 'p', note: 'called from main' }] },
    { t: 'h3', text: 'The header file: a menu card, not the kitchen' },
    { t: 'p', text: 'A **header file** such as `stdio.h` holds only **declarations**: a promise like "there is a function `printf` that takes a string and returns an int". It does not hold the cooking itself. The actual code of `printf` lives in a pre-built **library** that is attached later by the linker.' },
    { t: 'compare', cols: [{ title: '#include <stdio.h>', tone: 'b', items: ['Angle brackets.', 'Look in the **system** folders first.', 'Use for standard headers.'] }, { title: '#include "myfile.h"', tone: 'g', items: ['Double quotes.', 'Look in **your own project** folder first, then the system.', 'Use for headers you wrote.'] }] },
    { t: 'h3', text: 'The function main()' },
    { t: 'p', text: 'When you double-click a program, the operating system loads it into memory and jumps to `main`. When `main` finishes, control goes back to the operating system, carrying the number you returned. That number is the **exit status**; a shell script or a build tool can read it to know whether your program succeeded.' },
    { t: 'diagram', kind: 'seq', title: 'Who calls whom', actors: ['Operating system', 'main()', 'printf()'], step: 46, msgs: [{ from: 0, to: 1, t: 'starts the program' }, { from: 1, to: 2, t: 'printf("Hello")' }, { from: 2, to: 1, t: 'returns 5 (characters printed)', dashed: true }, { from: 1, to: 0, t: 'return 0  (exit status)', dashed: true }] },
    { t: 'code', title: 'main returns a status the system can read', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("done\n");
    return 7;    /* exit status 7 */
}`, out: 'done', explain: ['The text "done" appears as usual.', 'The number 7 is **not printed**. It goes silently to the operating system. In a shell, `echo $?` would show 7 (on Windows `echo %errorlevel%`).'] },
    { t: 'tip', title: 'int main(void) or int main()?', text: 'In C, `int main()` means "main takes an unspecified number of arguments" while `int main(void)` means "takes none". Both work for CCAT-level programs. Never write `void main()` in an exam answer: the standard says `main` returns `int`.' },

    { t: 'h', text: 'The four-stage assembly line: source to executable' },
    { t: 'p', text: 'When you press "Run" in an editor, it feels like one step. Actually a chain of four small programs works one after another, and each hands its output file to the next. Knowing the chain lets you answer "which stage reports this error?"' },
    { t: 'diagram', kind: 'flow', title: 'The compilation pipeline', caption: 'Typical file names are shown under each stage. Windows uses .obj and .exe, Linux uses .o and a.out.', dir: 'h', cols: 3, nodes: [{ t: 'Source code', sub: 'hello.c', tone: 'g' }, { t: 'Preprocessor', sub: 'handles every # line  ->  hello.i', tone: 'y', in: 'text in' }, { t: 'Compiler', sub: 'checks syntax, makes assembly  ->  hello.s', tone: 'b', in: 'pure C' }, { t: 'Assembler', sub: 'assembly to machine code  ->  hello.o', tone: 'p', in: '.s file' }, { t: 'Linker', sub: 'joins .o files + library code', tone: 'r', in: '.o file' }, { t: 'Executable', sub: 'hello.exe  /  a.out', tone: 'g', in: 'link' }] },
    { t: 'table', head: ['Stage', 'Input -> Output', 'What it really does'], rows: [['Preprocessor', '`.c` -> `.i`', 'Text editing only: pastes headers, replaces macros, removes comments, drops `#if` parts that are switched off. It does not check C grammar.'], ['Compiler', '`.i` -> `.s`', 'Checks the C grammar and types, reports errors and warnings, produces assembly language for your CPU, and may optimise.'], ['Assembler', '`.s` -> `.o` / `.obj`', 'Converts each assembly instruction into its binary pattern. The result is **object code**: machine code with gaps where outside addresses will be filled in.'], ['Linker', '`.o` + libraries -> `.exe`', 'Joins all object files, finds the code of `printf` etc. in the library, fixes every gap with the real address, adds start-up code that calls `main`.']] },
    { t: 'p', text: 'With GCC you can stop the chain at any stage and look at the file. These are commands you type in a terminal, so they are shown without output.' },
    { t: 'code', title: 'Running one stage at a time (commands, not C)', noRun: true, code: String.raw`gcc -E hello.c -o hello.i   # preprocess only
gcc -S hello.c -o hello.s   # compile to assembly
gcc -c hello.c -o hello.o   # assemble to object file
gcc hello.o -o hello        # link into executable
gcc hello.c -o hello        # all four in one go`, explain: ['These are shell commands, so there is no C output to verify.', '`-E` stops after the preprocessor, `-S` after the compiler, `-c` after the assembler.'] },
    { t: 'trap', title: 'The compiler does NOT produce the executable alone', text: 'Many students answer "the compiler converts source into an executable". Strictly, the compiler turns C into assembly; the assembler makes object code; the **linker** produces the executable. If a CCAT option says "linker combines object files and libraries into the executable", that is the correct one.' },
    { t: 'p', text: 'One more important idea: every C file is compiled **on its own**. A big project may have fifty `.c` files, each becoming one `.o` file. Only the linker sees them all together. That is why the compiler can be happy with a call to a function whose body is in another file, and the problem (if any) appears later at link time.' },

    { t: 'h', text: 'Stage 1 - the preprocessor and its # directives' },
    { t: 'p', text: 'The preprocessor is a **find-and-replace machine**. It knows nothing about C. It simply reads lines starting with `#` and edits the text accordingly. Think of it as the person who photocopies pages into your notebook and fills blanks before the real reading starts.' },
    { t: 'h3', text: '#include - paste a file here' },
    { t: 'p', text: '`#include <stdio.h>` is replaced by the **entire contents** of the file `stdio.h`. A tiny hello-world file becomes hundreds of lines after this stage, all of it declarations.' },
    { t: 'h3', text: '#define - name a value, or write a text template' },
    { t: 'p', text: '`#define PI 3.14` makes every later `PI` in the code become `3.14` before the compiler looks. This is a **macro**. It is pure text replacement, with no type and no memory used.' },
    { t: 'code', title: 'Macros are replaced in code, but not inside strings', code: String.raw`#include <stdio.h>
#define PI 3.14
#define SIDE 5
int main(void)
{
    printf("PI\n");
    printf("%.2f\n", PI * 2);
    printf("%d\n", SIDE * SIDE);
    return 0;
}`, out: 'PI\n6.28\n25', explain: ['Inside the quotes, `PI` is just the letters P and I: **printed as is**.', 'Outside quotes, `PI * 2` has become `3.14 * 2` = 6.28.', '`SIDE * SIDE` became `5 * 5`.'] },
    { t: 'p', text: 'A **function-like macro** takes arguments. Because it is only text pasting, the arguments are pasted **without being calculated first**. This is the number one preprocessor trap.' },
    { t: 'code', title: 'The famous SQUARE trap', code: String.raw`#include <stdio.h>
#define SQUARE(x) x * x
#define SQ2(x) ((x) * (x))
int main(void)
{
    printf("%d\n", SQUARE(3 + 1));
    printf("%d\n", SQ2(3 + 1));
    printf("%d\n", 100 / SQUARE(5));
    return 0;
}`, out: '7\n16\n100', explain: ['`SQUARE(3 + 1)` becomes `3 + 1 * 3 + 1`. Multiplication happens first: 3 + 3 + 1 = **7**, not 16.', 'Wrapping every `x` and the whole body in brackets fixes it: `((3 + 1) * (3 + 1))` = 16.', '`100 / SQUARE(5)` becomes `100 / 5 * 5`. Left to right: 20 * 5 = **100**, not 4.'] },
    { t: 'diagram', kind: 'flow', title: 'What the preprocessor does with SQUARE(3 + 1)', dir: 'h', cols: 4, nodes: [{ t: 'You write', sub: 'SQUARE(3 + 1)', tone: 'g' }, { t: 'Text pasted', sub: '3 + 1 * 3 + 1', tone: 'y', in: 'x := 3 + 1' }, { t: 'Compiler applies precedence', sub: '3 + (1*3) + 1', tone: 'b', in: '* before +' }, { t: 'Result', sub: '7', tone: 'r', in: 'evaluate' }] },
    { t: 'trap', title: 'Macro arguments with side effects', text: 'A macro like `MAX(a,b) ((a) > (b) ? (a) : (b))` pastes the argument text **every place it appears**. Calling `MAX(a++, 2)` can therefore run `a++` twice. Brackets cure precedence problems but never side-effect problems. A real function evaluates its arguments once.' },
    { t: 'h3', text: 'Conditional compilation' },
    { t: 'p', text: '`#ifdef NAME ... #endif` keeps the lines in between only if `NAME` has been defined. `#if 0 ... #endif` removes a block completely. The removed lines never reach the compiler, so even broken code inside them causes no error. Programmers use this to switch debug messages on and off and to keep one source file working on several systems.' },
    { t: 'code', title: 'Lines removed before the compiler sees them', code: String.raw`#include <stdio.h>
#define DEBUG
int main(void)
{
#ifdef DEBUG
    printf("debug on\n");
#endif
#if 0
    printf("never compiled\n");
#endif
    printf("end\n");
    return 0;
}`, out: 'debug on\nend', explain: ['`DEBUG` is defined (even with no value), so its block stays.', '`#if 0` is always false, so the second block is cut out entirely.'] },
    { t: 'remember', title: 'Preprocessor rules in one box', items: ['Directives start with `#` and do **not** end with a semicolon. `#define PI 3.14;` would paste the semicolon too.', '`#define` creates **no variable**; it uses no memory and has no data type.', 'Macros are replaced by text only: no calculation, no type check.', 'Text inside double quotes is never touched by macro replacement.', 'Predefined helpers: `__LINE__` (current line number), `__FILE__` (file name).'] },

    { t: 'h', text: 'Comments: notes the compiler never sees' },
    { t: 'p', text: 'A comment explains the code to the next reader (often yourself next month). C has two styles. `/* ... */` can span many lines. `// ...` runs to the end of the line and was added in the C99 standard, so very old compilers reject it.' },
    { t: 'p', text: 'Comments are removed by the earliest translation step and replaced with a single space. That is why `4 /* five */ + 3` is the same as `4   + 3`, and why a comment can never change what your program does.' },
    { t: 'code', title: 'Comments can sit inside an expression', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", 4 /* five */ + 3);
    printf("%s\n", "a /* not a comment */ b");
    return 0;
}`, out: '7\na /* not a comment */ b', explain: ['The first comment vanishes, leaving `4 + 3`.', 'Inside a string, `/* */` is just ordinary text and is printed.'] },
    { t: 'trap', title: 'Block comments do not nest, and // can swallow the next line', text: 'The first `*/` ends a `/* */` comment, so putting one comment inside another breaks the code that follows. Also, if a `//` comment ends with a backslash `\\`, the line continues and the **next line becomes part of the comment too**. Test it below.' },
    { t: 'code', title: 'A backslash at the end of a // comment (warning only)', code: String.raw`#include <stdio.h>
int main(void)
{
    int x = 10; // note \
    x = 99;
    printf("%d\n", x);
    return 0;
}`, out: '10', explain: ['The backslash joins line 5 to line 4, so `x = 99;` is inside the comment and never runs.', 'x stays **10**. A good compiler gives a warning about a multi-line comment, but the program still builds.'] },

    { t: 'h', text: 'Stages 3 and 4 - object code, linking and libraries' },
    { t: 'p', text: 'Suppose `main` calls `printf`. When the compiler translates `main` it only knows that `printf` exists (from `stdio.h`); it has no idea where the code lives. So it writes a call with a blank address and leaves a note: "fill this in later". The assembler keeps that note inside the `.o` file.' },
    { t: 'p', text: 'The **linker** reads all these notes, looks up each missing name in your other `.o` files and in the **libraries** (collections of ready-made object files such as the C standard library), and writes the real addresses into the blanks. It also adds a small start-up routine that sets things up and then calls `main`.' },
    { t: 'diagram', kind: 'flow', title: 'The linker fills the blanks', dir: 'h', cols: 4, nodes: [{ t: 'main.o', sub: 'calls printf and add - addresses blank', tone: 'g' }, { t: 'add.o', sub: 'defines add()', tone: 'b', in: 'your 2nd file' }, { t: 'libc (library)', sub: 'contains printf code', tone: 'y', in: 'standard lib' }, { t: 'Linker', sub: 'matches every name to its code', tone: 'r', in: 'all inputs' }, { t: 'program.exe', sub: 'complete, runnable', tone: 'g', in: 'output' }] },
    { t: 'compare', cols: [{ title: 'Declaration', tone: 'b', items: ['`int add(int, int);`', 'Only says the name, parameter types and return type.', 'Satisfies the **compiler**.', 'Can appear many times.'] }, { title: 'Definition', tone: 'g', items: ['`int add(int a, int b) { return a + b; }`', 'Contains the actual body.', 'Satisfies the **linker**.', 'Must appear exactly once in the whole program.'] }] },
    { t: 'code', title: 'Declaration first, definition later', code: String.raw`#include <stdio.h>
int add(int, int);          /* declaration */
int main(void)
{
    printf("%d\n", add(2, 3));
    return 0;
}
int add(int a, int b)       /* definition */
{
    return a + b;
}`, out: '5', explain: ['The declaration lets `main` call `add` before its body appears.', 'If the body were missing everywhere, compiling would pass and **linking would fail**: "undefined reference to `add`".'] },

    { t: 'h', text: 'Errors and warnings: which stage complains, and how serious' },
    { t: 'p', text: 'Each stage has its own kind of complaint. A **syntax error** (grammar broken, for example a missing `;`) stops the compiler: no object file, no executable. A **linker error** (a name that has no definition) stops the linker. A **warning** means "this is legal but suspicious"; the build still succeeds, and the program may still misbehave.' },
    { t: 'diagram', kind: 'flow', title: 'Where each problem is caught', dir: 'h', cols: 4, nodes: [{ t: 'Preprocessor', sub: 'missing header file, #error', tone: 'y' }, { t: 'Compiler', sub: 'missing ; , undeclared name, type mismatch', tone: 'b', in: 'stage 2' }, { t: 'Linker', sub: 'no body found for a called function', tone: 'p', in: 'stage 4' }, { t: 'Run time', sub: 'divide by zero, bad pointer, crash', tone: 'r', in: 'after start' }] },
    { t: 'code', title: 'Missing semicolon (compile-time error, shown not run)', noRun: true, code: String.raw`#include <stdio.h>
int main(void)
{
    printf("A\n")      /* <-- no semicolon */
    return 0;
}`, explain: ['This does not compile: the compiler reports "expected `;`" and stops. No program is produced, so there is nothing to run.', 'The error message points at the line **after** the problem, because the compiler only notices when the next statement starts.'] },
    { t: 'code', title: 'Warning, not error (shown not run)', noRun: true, code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n");     /* format needs a number, none given */
    return 0;
}`, explain: ['Most compilers print a **warning** ("more % conversions than data arguments") and still build the program.', 'At run time `printf` reads garbage from where the argument should be - the output is **undefined**, so such a question is a trap whose answer is "garbage value / unpredictable".'] },
    { t: 'table', title: 'Quick comparison', head: ['Message type', 'Stops the build?', 'Example'], rows: [['Syntax error', 'Yes (compiler)', 'missing `;`, unmatched `{`'], ['Undeclared identifier', 'Yes (compiler)', 'using `y` without declaring it'], ['Linker error', 'Yes (linker)', 'calling a function that is never defined'], ['Warning', 'No', 'unused variable, wrong `printf` specifier'], ['Run-time error', 'Build is fine; crash later', 'dividing by zero']] },
    { t: 'p', text: 'Use warnings as free advice. A real developer compiles with `gcc -Wall` so that the compiler flags suspicious code, and treats each warning as a bug until proven otherwise. Topic c5 revisits these four error families in detail.' },

    { t: 'h', text: 'printf has a return value too' },
    { t: 'p', text: 'It surprises many beginners that `printf` is a function that **returns an int**: the number of characters it printed (or a negative number on failure). Nobody checks it in daily code, but CCAT loves nesting `printf` calls so that the inner one runs first and its count becomes an argument for the outer one.' },
    { t: 'code', title: 'Counting characters printed', code: String.raw`#include <stdio.h>
int main(void)
{
    int n = printf("Hi\n");
    printf("%d\n", n);
    printf("%d\n", printf("ab"));
    return 0;
}`, out: 'Hi\n3\nab2', explain: ['`"Hi\\n"` has three characters: H, i and the new-line, so `n` is 3.', 'In the last line the **inner** `printf("ab")` runs first and prints `ab`; it returns 2, which the outer `printf` prints right after it: `ab2`.', 'Notice the output `ab2` has no new-line at the end because we never printed one.'] },
    { t: 'diagram', kind: 'stack', title: 'Evaluation order of printf("%d", printf("ab"))', topLabel: 'runs first', items: [{ t: 'inner printf("ab")', sub: 'prints ab, returns 2', tone: 'g' }, { t: 'outer printf("%d", 2)', sub: 'waits for its argument, then prints 2', tone: 'p' }] },

    { t: 'exam', text: 'Day-1 questions in CCAT are usually **definition or sequence** MCQs: "which stage does X?", "what is the order of file types?", "which error appears when?", plus a few **trace** questions on macros and `printf`. Memorise the chain **`.c` -> `.i` -> `.s` -> `.o` -> `.exe`** (preprocessor, compiler, assembler, linker). For macro questions, never calculate the argument: **paste it as text, add brackets mentally, then apply precedence**. For nested `printf`, work from the inside out. Time budget: 30 seconds.' },
    { t: 'quiz', items: [
      { q: 'In which stage is `#define` handled?', options: ['Compiler', 'Preprocessor', 'Assembler', 'Linker'], answer: 1, why: 'All lines beginning with `#` are processed by the preprocessor, before the compiler even starts. The compiler never sees `#define`.' },
      { q: 'What is the correct order of the translation chain?', options: ['compiler, preprocessor, linker, assembler', 'preprocessor, compiler, assembler, linker', 'assembler, compiler, preprocessor, linker', 'preprocessor, assembler, compiler, linker'], answer: 1, why: 'Text is expanded first (preprocessor), then turned into assembly (compiler), then into object code (assembler), and finally combined (linker).' },
      { q: 'What does this print?  `#define SQUARE(x) x * x` ... `printf("%d", SQUARE(3 + 1));`', options: ['16', '7', '4', 'Compile error'], answer: 1, why: 'The text becomes `3 + 1 * 3 + 1` = 3 + 3 + 1 = 7. Choosing 16 forgets that macros paste text without brackets.' },
      { q: 'A program calls `add(1, 2)` and has a declaration of `add` but no definition anywhere. What happens?', options: ['Compiler error', 'Preprocessor error', 'Linker error: undefined reference', 'Prints 3'], answer: 2, why: 'The declaration satisfies the compiler, so compilation succeeds. The linker cannot find the body of `add` and stops with an undefined-reference error.' },
      { q: 'What is the output of `printf("%d", printf("ab"));` ?', options: ['2', 'ab', 'ab2', '2ab'], answer: 2, why: 'The inner `printf` runs first and prints `ab`, returning 2. The outer then prints 2. Together: `ab2`.' },
      { q: '`#define PI 3.14` followed by `printf("PI");` prints:', options: ['3.14', 'PI', 'Error', '0'], answer: 1, why: 'Macro replacement never touches text inside a string literal, so the two letters `PI` are printed.' },
      { q: 'What does `return 7;` inside `main` do?', options: ['Prints 7', 'Sends 7 to the operating system as the exit status', 'Causes a compile error', 'Restarts main 7 times'], answer: 1, why: 'The returned value goes to whoever started the program (the operating system or shell). It is not shown on screen unless a script reads it.' },
      { q: 'Which is only a warning and not an error in most compilers?', options: ['Missing semicolon', 'Undeclared variable', '`printf("%d\\n");` with no argument', 'Missing closing brace'], answer: 2, why: 'A format/argument mismatch is legal C, so it only earns a warning. The other three break the grammar or naming rules and stop compilation.' }
    ] },
    { t: 'recap', items: ['A compiler translates readable C into machine code before the program runs; the CPU only understands machine code.', 'The chain is **preprocessor (.i) -> compiler (.s) -> assembler (.o) -> linker (.exe)**.', 'The preprocessor does pure text work: `#include` pastes, `#define` replaces, `#if`/`#ifdef` cut, comments disappear.', 'Macro arguments are pasted as text: `SQUARE(3+1)` is `3 + 1 * 3 + 1` = 7. Wrap parameters in brackets.', 'Header files hold **declarations**; library files hold the real code; the **linker** joins them.', 'Syntax errors stop the compiler, missing definitions stop the linker, warnings do not stop anything.', '`main` returns an `int` exit status to the OS; 0 means success.', '`printf` returns the count of characters printed; nested `printf` runs inner-first.'] }
  ]
};
