export default {
  id: 'c4',
  title: 'Reading input with scanf',
  kicker: 'C Programming · Day 4',
  tagline: 'scanf does not read from the keyboard directly: it reads from a waiting line of characters called the input buffer. Once you see what is left standing in that line - especially the Enter key - every scanf mystery solves itself.',
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What is scanf and why is it harder than printf?' },
    { t: 'p', text: 'Output is easy: you decide what to show. Input is harder because the **user** decides what to type, and users type wrong things. `scanf` (scan **f**ormatted) is the standard C function that reads values typed on the keyboard and stores them into your variables. Like `printf`, it needs `#include <stdio.h>` and a **format string**.' },
    { t: 'p', text: 'The form is `scanf(format, address1, address2, ...)`. Notice the difference from `printf`: after the format string you give **addresses** of variables, not the variables. That is why you see `&` so often: `&age` means "the location where `age` lives". `scanf` needs to know **where to write** the answer.' },
    { t: 'analogy', title: 'Think of a ticket counter with a queue', text: 'You type at the keyboard, but your characters do not go straight to the program. They stand in a queue, like people in front of a ticket window. `scanf` is the clerk: he takes people from the **front** of the queue, only as many as he needs for the current form. Anyone not served stays in the queue for the **next** clerk. The Enter key is a person in the queue too - and he is the one who causes most trouble.', map: [['keyboard typing', 'people joining the queue'], ['input buffer (stdin)', 'the queue itself'], ['`scanf` format', 'the clerk\'s form with blanks'], ['`&variable`', 'the exact desk where the clerk writes the answer'], ['leftover characters', 'people still waiting for the next clerk']] },
    { t: 'code', title: 'The shape of scanf (simple interest idea)', noRun: true, code: String.raw`#include <stdio.h>
int main(void)
{
    float prin, roi, noy;
    printf("Enter principal, rate, years: ");
    scanf("%f%f%f", &prin, &roi, &noy);
    printf("SI = %f\n", prin * roi * noy / 100);
    return 0;
}`, out: 'Enter principal, rate, years: SI = 100.000000', explain: ['This program waits for keyboard input, so the checker cannot run it automatically. With the typed input `1000 5 2` the screen shows the output above (the typed numbers themselves also appear on screen when you type them).', 'Three `%f` read three real numbers; three addresses tell scanf where to store them.', 'Any spaces or new-lines between the numbers are accepted as separators.'] },
    { t: 'diagram', kind: 'queue', title: 'The input buffer is a queue of characters', caption: 'You typed 25, pressed Enter, then typed A and Enter. Everything waits in order. scanf takes from the front only what its format asks for.', items: ['2', '5', '\\n', 'A', '\\n', '', '', ''], front: 0, rear: 4, index: true },
    { t: 'remember', title: 'Three facts to start with', items: ['`scanf` reads from the **input buffer**, not directly from the keys.', 'It stores results at the **addresses** you give: `&n` for `int n`.', 'It **returns a count** of how many items it successfully read - a value most beginners never look at, and which CCAT loves.'] },

    { t: 'h', text: 'The format specifiers for input' },
    { t: 'p', text: 'They look like the `printf` ones, with a few important differences. The format must match the **variable\'s** type exactly, because scanf writes raw bytes into it: a wrong size would overwrite neighbouring memory.' },
    { t: 'table', head: ['Variable type', 'scanf specifier', 'Notes'], rows: [['`int`', '`%d`', 'decimal; skips leading spaces'], ['`int` (any base)', '`%i`', 'accepts `0x1F` (hex), `017` (octal), `12`'], ['`unsigned int`', '`%u`', ''], ['`int` in hex / octal', '`%x`, `%o`', 'type `ff` to get 255'], ['`short`', '`%hd`', ''], ['`long`, `long long`', '`%ld`, `%lld`', ''], ['`float`', '`%f`', 'also `%e`, `%g`'], ['`double`', '**`%lf`**', 'must have the `l` here; `%f` is for float only'], ['`char`', '`%c`', 'reads **one** character, any character'], ['`char` array (string)', '`%s`', 'no `&` needed; stops at whitespace'], ['skip a value', '`%*d`', 'reads and discards']] },
    { t: 'trap', title: 'float vs double: printf and scanf are different', text: 'In `printf` both float and double use `%f`. In `scanf` they do **not**: `float x;` uses `%f`, but `double x;` needs **`%lf`**. Using `%f` for a double writes only 4 bytes into an 8-byte box, so the stored number is wrong. This is a favourite "find the bug" question.' },
    { t: 'code', title: 'Reading with the same rules, from a string (sscanf)', code: String.raw`#include <stdio.h>
int main(void)
{
    int a, b, n;
    double d;
    sscanf("0x1F 017 12", "%i %i %i", &a, &b, &n);
    printf("%d %d %d\n", a, b, n);
    sscanf("ff", "%x", &a);
    printf("%d\n", a);
    sscanf("3.14", "%lf", &d);
    printf("%.2f\n", d);
    sscanf("12 34", "%*d %d", &a);
    printf("%d\n", a);
    return 0;
}`, out: '31 15 12\n255\n3.14\n34', explain: ['`sscanf` is `scanf` reading from a **string** instead of the keyboard, so we can show its behaviour with fixed text. The rules are identical.', '`%i` understands the prefixes: `0x1F` = 31, `017` = 15 (octal), `12` = 12.', '`%x` reads hex: `ff` = 255.', '`%*d` reads the first number but **throws it away**; only 34 is stored.'] },

    { t: 'h', text: 'How scanf reads: whitespace, items and stopping' },
    { t: 'p', text: 'Here is the algorithm, step by step. It explains almost every behaviour. `scanf` walks along your **format string** and, for each piece, nibbles characters from the buffer.' },
    { t: 'diagram', kind: 'flow', title: 'What scanf does for one specifier', dir: 'h', cols: 4, nodes: [{ t: 'Specifier is %d, %f, %s ...', sub: 'not %c', tone: 'b' }, { t: 'Skip whitespace', sub: 'spaces, tabs, new-lines', tone: 'y', in: 'step 1' }, { t: 'Read matching chars', sub: 'digits for %d, until a non-digit', tone: 'g', in: 'step 2' }, { t: 'Stop and leave the rest', sub: 'the next char stays in the buffer', tone: 'r', in: 'step 3' }] },
    { t: 'compare', cols: [{ title: '%d  %f  %s ... ', tone: 'g', items: ['**Skip** any leading whitespace first.', 'Then read characters that fit the type.', 'Stop at the first character that does not fit; leave it in the buffer.'] }, { title: '%c  (and %[ ... ] )', tone: 'r', items: ['Do **not** skip whitespace.', '`%c` takes the very next character, even a space or the Enter key.', 'To skip first, write a space in the format: `" %c"`.'] }] },
    { t: 'p', text: 'A space in the format string means "skip **any amount** of whitespace here, including none". Other normal characters in the format (like a comma) must be **matched exactly** in the input, otherwise scanf stops.' },
    { t: 'code', title: 'Separators in the format', code: String.raw`#include <stdio.h>
int main(void)
{
    int h, m, r;
    r = sscanf("12:30", "%d:%d", &h, &m);
    printf("%d %d %d\n", r, h, m);
    r = sscanf("10,20", "%d,%d", &h, &m);
    printf("%d %d %d\n", r, h, m);
    r = sscanf("10,20", "%d%d", &h, &m);
    printf("%d\n", r);
    r = sscanf("12345", "%2d%3d", &h, &m);
    printf("%d %d %d\n", r, h, m);
    return 0;
}`, out: '2 12 30\n2 10 20\n1\n2 12 345', explain: ['The colon and comma in the format are **matched literally** against the input.', 'In the third call the format has no comma, so after reading `10` scanf sees `,`, which is not a number, and stops: only **1** item read.', 'A number after `%` is a **maximum width**: `%2d` reads at most 2 characters, then `%3d` reads the next three. Result: 12 and 345.'] },

    { t: 'h', text: 'scanf returns a number: how many items were read' },
    { t: 'p', text: 'The return value of `scanf` is the **count of items successfully stored** (not the number of characters). It returns **EOF** (usually -1) if the input ended before the first item could be read. This is the correct way to check whether the user typed what you expected.' },
    { t: 'table', head: ['Input typed', 'Call', 'Returns'], rows: [['`4 9`', '`scanf("%d %d", &a, &b)`', '2'], ['`4 z`', '`scanf("%d %d", &a, &b)`', '1  (b is unchanged)'], ['`z 9`', '`scanf("%d %d", &a, &b)`', '0  (nothing stored)'], ['(end of input, Ctrl+D / Ctrl+Z)', '`scanf("%d", &a)`', '-1 (EOF)']] },
    { t: 'code', title: 'Counting successful reads', code: String.raw`#include <stdio.h>
int main(void)
{
    int a = 0, b = 0, r;
    r = sscanf("4 9", "%d %d", &a, &b);   printf("%d\n", r);
    r = sscanf("12 abc", "%d %d", &a, &b);  printf("%d\n", r);
    r = sscanf("abc", "%d", &a);          printf("%d\n", r);
    r = sscanf("", "%d", &a);             printf("%d\n", r);
    r = sscanf("7 8", "%d %d %d", &a, &b, &r);
    printf("%d\n", r);
    return 0;
}`, out: '2\n1\n0\n-1\n2', explain: ['Two numbers present: returns **2**.', '`12` is read, `abc` is not a number: returns **1**.', 'The very first item fails: returns **0**.', 'Empty input: end-of-input reached before anything: **-1** (EOF).', 'The last call reads only 2 values (7 and 8) and returns 2, which is then stored in `r` itself.'] },
    { t: 'code', title: 'A safe reading loop', noRun: true, code: String.raw`int n;
while (scanf("%d", &n) != 1) {   /* until one number is read */
    printf("not a number, try again\n");
    scanf("%*s");                /* throw away the bad word */
}
printf("you typed %d\n", n);`, explain: ['This reads from the keyboard so it is not run by the checker. If you type `abc xyz 5` it prints "not a number" twice and then `you typed 5`.', 'Without the line that discards the bad word, `abc` would stay in the buffer and the loop would never end.'] },
    { t: 'trap', title: 'A failed scanf leaves the bad text in the buffer', text: 'If scanf expects a number and sees `abc`, it stores nothing and **leaves `abc` waiting**. The next scanf for a number sees `abc` again and fails again. That is the classic infinite-loop bug. Also, when the read fails the variable is **not touched**: an uninitialised variable keeps its garbage value.' },

    { t: 'h', text: 'The newline that stays behind and the %c problem' },
    { t: 'p', text: 'This is the single most tested scanf behaviour. When you type `25` and press Enter, the buffer holds **`2`, `5` and the new-line `\\n`**. `scanf("%d")` takes only `2` and `5`: it stops at the new-line because that is not a digit. The new-line is **left behind**.' },
    { t: 'diagram', kind: 'queue', title: 'After scanf("%d", &n) with typed input  25 Enter  A Enter', caption: 'The number was consumed, but the Enter key (the \\n) was not. The next %c finds it first.', items: ['\\n', 'A', '\\n', '', '', '', '', ''], front: 0, rear: 2, index: true },
    { t: 'p', text: 'Now the next call is `scanf("%c", &c)`. Because `%c` does **not skip whitespace**, it grabs the leftover new-line straight away. The variable `c` holds 10 (the code of `\\n`), the program never waits for you, and you think scanf is broken.' },
    { t: 'code', title: 'The bug: %c eats the Enter key (keyboard input 25, Enter, A, Enter)', noRun: true, code: String.raw`#include <stdio.h>
int main(void)
{
    int n;
    char c;
    scanf("%d", &n);
    scanf("%c", &c);          /* takes the leftover \n */
    printf("n=%d c=%d\n", n, c);
    return 0;
}`, out: 'n=25 c=10', explain: ['Shown, not run: it needs keyboard input. Run with piped input `25`, new-line, `A`, new-line it prints exactly `n=25 c=10`.', 'c is 10, the ASCII code of the new-line. The letter `A` is still waiting in the buffer, never read.'] },
    { t: 'p', text: 'Three standard fixes. The first, a **space before %c**, is the one to remember.' },
    { t: 'table', head: ['Fix', 'Code', 'How it works'], rows: [['Space in format', '`scanf(" %c", &c);`', 'the space skips all whitespace, including the stray new-line'], ['Eat the line', '`while (getchar() != \'\\n\');`', 'reads and discards characters until the new-line is gone'], ['Read a line instead', '`fgets` then `sscanf`', 'take the whole line (new-line included) so nothing is left over']] },
    { t: 'code', title: 'Seeing the difference with a string standing in for the buffer', code: String.raw`#include <stdio.h>
int main(void)
{
    int n, r;
    char c;
    r = sscanf("25\nA", "%d%c", &n, &c);
    printf("%d %d [%d]\n", r, n, c);
    r = sscanf("25\nA", "%d %c", &n, &c);
    printf("%d %d [%c]\n", r, n, c);
    r = sscanf("  A", "%c", &c);
    printf("%d [%c]\n", r, c);
    r = sscanf("  A", " %c", &c);
    printf("%d [%c]\n", r, c);
    return 0;
}`, out: '2 25 [10]\n2 25 [A]\n1 [ ]\n1 [A]', explain: ['`%d%c`: after 25, `%c` takes the next character, the new-line (code **10**).', '`%d %c`: the space skips the new-line, so `%c` reaches **A**.', 'Even with just spaces before `A`, plain `%c` returns the first **space**.', '` %c` skips the spaces and returns **A**.'] },
    { t: 'diagram', kind: 'flow', title: 'The fix in one picture', dir: 'h', cols: 4, nodes: [{ t: '25 \\n A \\n', sub: 'buffer', tone: 'p' }, { t: 'scanf("%d")', sub: 'takes 25', tone: 'g', in: 'step 1' }, { t: '\\n A \\n', sub: 'left in buffer', tone: 'y', in: 'leftover' }, { t: 'scanf(" %c")', sub: 'skips \\n, takes A', tone: 'b', in: 'step 2' }] },
    { t: 'trap', title: 'Only %c (and %[ ]) have this problem', text: 'Two `scanf("%d")` calls in a row work fine, because `%d` skips leading whitespace by itself, including the old new-line. The trouble starts when a number or string read is followed by a **character read**. In CCAT output questions this appears as "the program does not wait for input" or "c holds 10".' },

    { t: 'h', text: 'Reading strings: %s, width and the buffer-overflow danger' },
    { t: 'p', text: '`%s` reads **one word**: it skips leading whitespace, then collects characters until the next whitespace, and finally adds the hidden end marker `\\0`. No `&` is needed because an array name already means "the address of its first element".' },
    { t: 'code', title: 'A word, not a sentence', code: String.raw`#include <stdio.h>
int main(void)
{
    char s[20];
    int r;
    r = sscanf("hello world", "%s", s);
    printf("%d [%s]\n", r, s);
    r = sscanf("hello world", "%[^\n]", s);
    printf("%d [%s]\n", r, s);
    r = sscanf("abcdefgh", "%3s", s);
    printf("%d [%s]\n", r, s);
    return 0;
}`, out: '1 [hello]\n1 [hello world]\n1 [abc]', explain: ['`%s` stops at the space, so only **hello** is read; `world` stays in the buffer for the next scanf.', '`%[^\\n]` is a "scan set": read everything **except** a new-line. This is how scanf can read a whole line with spaces.', '`%3s` limits the word to **3 characters**, which protects the array.'] },
    { t: 'diagram', kind: 'memory', title: 'char name[5] and the input "Chandra"', caption: 'The array has room for 5 bytes. scanf("%s") writes C h a n d r a and the terminating 0: 8 bytes. The extra 3 bytes land on whatever lives next to the array.', cells: [{ name: 'name[0]', val: 'C', tone: 'g' }, { name: '[1]', val: 'h', tone: 'g' }, { name: '[2]', val: 'a', tone: 'g' }, { name: '[3]', val: 'n', tone: 'g' }, { name: '[4]', val: 'd', tone: 'g' }, { name: 'next var!', val: 'r', tone: 'r' }, { name: 'next var!', val: 'a', tone: 'r' }, { name: 'next var!', val: '\\0', tone: 'r' }] },
    { t: 'p', text: 'Typing more characters than the array can hold is a **buffer overflow**. C does not stop you: the extra bytes overwrite neighbouring variables or the return address of the function. The result may be a crash, silent data corruption, or - in real software - a security hole. The cure is always to **limit the number read** (`%4s` for a 5-byte array: 4 letters plus the terminator).' },
    { t: 'trap', title: 'Forgetting & for numbers, adding & for strings', text: 'For `int n`, write `scanf("%d", &n)`. Writing `scanf("%d", n)` passes the **value** of the uninitialised `n` as an address, and scanf writes into a random place: undefined behaviour, usually a crash. For a character array, `scanf("%s", name)` is correct; `&name` would work only by coincidence of type and is wrong style. And `scanf("%s", &name[0])` is the same as `name`.' },

    { t: 'h', text: 'Line-oriented input: getchar, gets and fgets' },
    { t: 'p', text: '`scanf` is fussy because it chops input by type. Often you want something simpler: **read exactly one character** or **read a whole line**. C offers three small tools.' },
    { t: 'table', head: ['Function', 'Reads', 'Stops at', 'Status'], rows: [['`getchar()`', 'one character, returned as an `int`', 'immediately', 'safe; returns **EOF** (-1) at end of input'], ['`gets(s)`', 'a whole line into `s`', 'new-line (removed)', '**Dangerous**: no size limit. Removed from C11; never use it'], ['`fgets(s, n, stdin)`', 'a line, at most n-1 characters', 'new-line (**kept**) or n-1 chars', 'the safe replacement']] },
    { t: 'p', text: '`getchar` returns an **int**, not a char, so that it can also return EOF (-1), a value no real character can have. The usual idiom to throw away the rest of a line is `while ((ch = getchar()) != \'\\n\' && ch != EOF);` with `ch` declared as `int`.' },
    { t: 'code', title: 'fgets keeps the new-line and cuts at n-1 (keyboard input: abcdefg, Enter)', noRun: true, code: String.raw`#include <stdio.h>
int main(void)
{
    char name[5];
    fgets(name, sizeof name, stdin);
    printf("[%s]\n", name);
    int c = getchar();
    printf("next=%c\n", c);
    return 0;
}`, out: '[abcd]\nnext=e', explain: ['Shown, not run (needs keyboard). With input `abcdefg` + Enter it prints exactly this.', '`sizeof name` is 5, so fgets reads at most **4** characters and writes the terminator in the 5th byte: `abcd`.', 'The remaining `efg` and the new-line stay in the buffer; `getchar` picks up `e`.'] },
    { t: 'diagram', kind: 'memory', title: 'fgets(name, 5, stdin) with input abcdefg', cells: [{ name: 'name[0]', val: 'a', tone: 'g' }, { name: '[1]', val: 'b', tone: 'g' }, { name: '[2]', val: 'c', tone: 'g' }, { name: '[3]', val: 'd', tone: 'g' }, { name: '[4]', val: '\\0', tone: 'p' }], arrows: [{ from: 4, to: 4, label: 'terminator added by fgets' }] },
    { t: 'code', title: 'Removing the new-line fgets keeps', code: String.raw`#include <stdio.h>
#include <string.h>
int main(void)
{
    char line[8] = "ab\n";          /* what fgets would leave */
    printf("before: %d chars\n", (int)strlen(line));
    line[strcspn(line, "\n")] = 0;  /* cut at the new-line */
    printf("after: %d chars [%s]\n", (int)strlen(line), line);
    return 0;
}`, out: 'before: 3 chars\nafter: 2 chars [ab]', explain: ['`strcspn(line, "\\n")` returns the position of the first new-line (2).', 'Writing 0 there ends the string early, deleting the Enter key from your text.'] },
    { t: 'tip', title: 'The safest beginner recipe', text: 'To read a line with spaces: `fgets(buf, sizeof buf, stdin);`. To read a number safely: read a line with `fgets`, then `sscanf(buf, "%d", &n)` and check the return value. This avoids both the leftover new-line and the infinite-loop problem.' },

    { t: 'h', text: 'Pulling it together: tracing scanf in an exam' },
    { t: 'p', text: 'Every scanf question can be solved with the same three steps. Write the typed input as a row of characters **including the new-line**, move a finger along it while you walk the format, and mark what each specifier eats.' },
    { t: 'steps', items: ['Write the input as characters, with `\\n` for each Enter.', 'For each specifier: if it is not `%c`, skip whitespace first; then eat what fits; stop at the first character that does not.', 'Note what is left. The next scanf starts there.', 'Count the successes: that is the return value.'] },
    { t: 'example', title: 'Trace it', q: 'Input typed: `12 abc` + Enter. Code: `int a, b, r; r = scanf("%d %d", &a, &b);` What are r and a? What is left in the buffer?', steps: ['Buffer: `1 2 space a b c \\n`.', '`%d` skips nothing, eats `12`, stops at the space: a = 12.', 'The space in the format skips the space in the input.', 'Second `%d` sees `a`, which is not a digit: fails immediately, b not stored.', 'Left in buffer: `abc` and the new-line.'], answer: '`r = 1`, `a = 12`, `b` unchanged; `abc\\n` remains' },
    { t: 'example', title: 'Trace it again', q: 'Input: `A` + Enter + `B` + Enter. Code: `char x, y; scanf("%c%c", &x, &y);` What is y?', steps: ['Buffer: `A \\n B \\n`.', '`%c` takes `A`, then the next `%c` takes the very next character: the new-line.', 'y holds 10, **not** B. B is still waiting.'], answer: '`y` is the new-line character (code 10)' },

    { t: 'exam', text: 'Input questions in CCAT hide in three forms: (1) **return value** of scanf (count of items, EOF -1); (2) **leftover new-line** with `%c` or `gets`; (3) **find the error**: missing `&`, `%f` used for a double, `%s` overflow, `gets` danger. Method: write the buffer as characters with `\\n`, step through the format, and always check **the first thing that fails**. When an option says "undefined behaviour" and the code writes through a non-address or overflows an array, it is correct. Budget: 40 seconds.' },
    { t: 'quiz', items: [
      { q: 'Typed input `25` Enter `A` Enter. `int n; char c; scanf("%d", &n); scanf("%c", &c);` What does c contain?', options: ['\'A\'', '\' \'', 'The new-line (code 10)', '0'], answer: 2, why: 'The first scanf leaves the Enter key (`\\n`) in the buffer. `%c` does not skip whitespace, so it takes that new-line: c is 10. The `A` is still unread.' },
      { q: 'Input `4 z`. What does `scanf("%d %d", &a, &b)` return?', options: ['0', '1', '2', '-1'], answer: 1, why: '`4` is stored (1 success). `z` is not a number, so reading stops. The return value is the number of items stored: 1.' },
      { q: '`char s[20]; scanf("%s", s);` with input `hello world` stores:', options: ['hello world', 'hello', 'world', 'hello w'], answer: 1, why: '`%s` stops at the first whitespace. `world` stays in the buffer.' },
      { q: '`sscanf("12345", "%2d%3d", &a, &b)` gives a and b:', options: ['12 and 345', '123 and 45', '1 and 2345', '12345 and 0'], answer: 0, why: 'The widths limit each read: first 2 characters (12), then the next 3 (345).' },
      { q: 'With `double d;` the correct input call is:', options: ['`scanf("%f", &d);`', '`scanf("%lf", &d);`', '`scanf("%d", &d);`', '`scanf("%lf", d);`'], answer: 1, why: 'A double needs `%lf` in scanf (printf accepts `%f`). Address-of is also required, so `&d`. Using `%f` would fill only 4 of the 8 bytes.' },
      { q: '`fgets(buf, 5, stdin)` with input `abcdefg` Enter stores in buf:', options: ['abcde', 'abcd', 'abcdefg', 'abcdefg\\n'], answer: 1, why: 'fgets reads at most n-1 = 4 characters and then adds the terminating zero.' },
      { q: 'Why is `gets` considered dangerous?', options: ['It is slow', 'It does not know the array size so input can overflow it', 'It cannot read spaces', 'It keeps the new-line'], answer: 1, why: '`gets` has no way to limit how much it writes, so a long line overruns the array (buffer overflow). It was removed from the C standard in C11.' },
      { q: 'Which line correctly reads an int?', options: ['`scanf("%d", n);`', '`scanf("%d", &n);`', '`scanf("%i", *n);`', '`scanf(&n, "%d");`'], answer: 1, why: 'scanf needs the **address** of n after the format string, so `&n`. Passing `n` itself is undefined behaviour.' }
    ] },
    { t: 'recap', items: ['`scanf(format, &var, ...)` reads from the **input buffer**, a queue of typed characters that includes the Enter key.', 'It needs **addresses** (`&n`), except for char arrays (`%s name`).', 'Matching types: `%d` int, `%f` float, **`%lf` double**, `%c` char, `%s` word, `%x` hex, `%i` any base.', 'Every specifier except `%c` skips leading whitespace; `%c` takes the very next character, so write `" %c"`.', 'After `scanf("%d")` the Enter key stays in the buffer; a following `%c` or `gets` eats it.', 'The return value is the **number of items stored**, or EOF (-1) at end of input; a failure leaves the bad text in the buffer.', '`%s` stops at whitespace; use `%[^\\n]` for a line with spaces and a width like `%4s` to prevent overflow.', 'Never use `gets`; use `fgets(buf, sizeof buf, stdin)`, which keeps the new-line and stops at n-1 characters.', '`getchar` returns an `int` so it can signal EOF (-1).'] }
  ]
};
