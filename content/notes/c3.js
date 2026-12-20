export default {
  id: 'c3',
  title: 'Formatted output with printf',
  kicker: 'C Programming · Day 3',
  tagline: 'printf looks like a simple "print this" command, but it is a tiny interpreter: it walks through your format string, and each % tells it how to read the next value. Master that one idea and every twister becomes a short walk.',
  minutes: 25,
  blocks: [
    { t: 'h', text: 'What is printf and why does it need a format string?' },
    { t: 'p', text: 'A program is useless if it cannot show its results. In C, the standard way to write to the screen is the library function **`printf`** (print **f**ormatted). It lives in the header `<stdio.h>` (standard input/output), so you must write `#include <stdio.h>` first.' },
    { t: 'p', text: 'Why "formatted"? Inside the computer, the number 65 is just 32 bits. Should it appear as `65`, as the letter `A`, as `41` in hex, or as `+65.00`? The machine cannot guess. So you give `printf` a **format string**: ordinary text with small placeholders that say "put a value here, shown like this".' },
    { t: 'analogy', title: 'Think of a printed invitation with blanks', text: 'A wedding card printer has a template: "Dear ____, you are invited on ____ at ____." Each blank has a note under it: *name*, *date*, *time*. The printer fills each blank from a list, in order. `printf` works the same way: the format string is the template, the `%` codes are the blanks with their notes, and the values after the comma are the list.', map: [['format string', 'the template card'], ['`%d`, `%s`, `%f`', 'blanks marked number / name / decimal'], ['values after the string', 'the list of guests'], ['plain text between', 'the fixed words on the card']] },
    { t: 'code', title: 'The basic shape', code: String.raw`#include <stdio.h>
int main(void)
{
    int age = 21;
    float temp = 36.6f;
    printf("Age = %d, Temp = %.1f\n", age, temp);
    return 0;
}`, out: 'Age = 21, Temp = 36.6', explain: ['Everything that is not a `%` code is copied to the screen as is: `Age = `, `, Temp = `.', 'The first `%d` takes the first value (`age`), the `%.1f` takes the second (`temp`).', '`\\n` at the end moves to the next line.'] },
    { t: 'diagram', kind: 'flow', title: 'How printf reads its format string', caption: 'It scans left to right. Plain characters are copied; a % tells it to pick up the next argument and convert it.', dir: 'h', cols: 4, nodes: [{ t: 'Read next char of format', tone: 'b' }, { t: 'Ordinary char?', sub: 'copy to screen', tone: 'g', in: 'yes' }, { t: 'Is it % ?', sub: 'read the code after it', tone: 'y', in: 'no' }, { t: 'Take next argument', sub: 'convert using the code, print', tone: 'p', in: 'yes' }] },
    { t: 'remember', title: 'The two golden rules', items: ['**One `%` code per value**, in the same order, with a **matching type**.', 'printf trusts you completely. It does **not** check types or counts at run time; a mismatch produces garbage instead of an error.'] },

    { t: 'h', text: 'The format specifiers: one table to learn' },
    { t: 'p', text: 'A **format specifier** starts with `%` and ends with a letter that names the kind of value. These are the ones CCAT uses.' },
    { t: 'table', title: 'Core specifiers', head: ['Code', 'Meaning', 'Example', 'Prints'], rows: [['`%d` / `%i`', 'signed decimal int', '`printf("%d", 65)`', '65'], ['`%u`', 'unsigned decimal', '`printf("%u", 3000000000u)`', '3000000000'], ['`%c`', 'one character', '`printf("%c", 65)`', 'A'], ['`%s`', 'string', '`printf("%s", "Hi")`', 'Hi'], ['`%f`', 'float / double, 6 decimals', '`printf("%f", 2.5)`', '2.500000'], ['`%e`', 'exponent form', '`printf("%e", 12345.678)`', '1.234568e+04'], ['`%g`', 'shorter of %f / %e', '`printf("%g", 12345.678)`', '12345.7'], ['`%x` / `%X`', 'hexadecimal (lower / upper)', '`printf("%x", 255)`', 'ff / FF'], ['`%o`', 'octal', '`printf("%o", 8)`', '10'], ['`%p`', 'pointer address', '`printf("%p", (void*)&a)`', '0x7ffe...'], ['`%%`', 'a literal percent sign', '`printf("%d%%", 50)`', '50%'], ['`%ld`, `%lld`', 'long, long long', '`printf("%lld", 123456789012LL)`', '123456789012'], ['`%zu`', 'size_t (sizeof result)', '`printf("%zu", sizeof(int))`', '4']] },
    { t: 'code', title: 'One value, many faces', code: String.raw`#include <stdio.h>
int main(void)
{
    char ch = 'A';
    printf("%d %x %o %c\n", ch, ch, ch, ch);
    printf("[%c%c%c]\n", 72, 105, 33);
    printf("[%x %X]\n", 3054, 3054);
    printf("[%u]\n", -1);
    return 0;
}`, out: '65 41 101 A\n[Hi!]\n[bee BEE]\n[4294967295]', explain: ['A character is just its ASCII code, so the same `ch` prints as decimal 65, hex 41, octal 101 or the letter A.', 'Numbers handed to `%c` become characters: 72 = H, 105 = i, 33 = !.', '`%x` uses lower-case letters, `%X` upper-case.', '`%u` on -1 shows the bit pattern as an unsigned number: all 32 bits set = 4294967295.'] },
    { t: 'diagram', kind: 'bits', title: 'The same byte printed four ways', caption: 'The byte 01000001 never changes. Only the specifier changes how printf reads it.', idx: true, group: 4, rows: [{ label: 'stored', bits: '01000001', tone: 'p', hl: [1, 7], hlTone: 'y' }, { label: '%d', bits: '01000001', tone: 'g', marks: [{ i: 0, len: 8, t: '64 + 1 = 65' }] }, { label: '%x', bits: '01000001', tone: 'b', marks: [{ i: 0, len: 4, t: '4' }, { i: 4, len: 4, t: '1' }] }, { label: '%c', bits: '01000001', tone: 'n', marks: [{ i: 0, len: 8, t: "ASCII 65 = 'A'" }] }] },
    { t: 'tip', title: 'Use %d for a char to see its code', text: 'To find the ASCII value of a typed character, print it with `%d`. To show a number as a letter, use `%c`. A very common assignment is: read one character and print it in decimal, hex, octal and as a character, which is exactly the program above.' },
    { t: 'trap', title: '%f for a float AND a double', text: 'In `printf`, both `float` and `double` use `%f`. The reason: when a `float` is passed to `printf` the compiler automatically converts it to `double` (a rule called default argument promotion). The `%lf` you see in `scanf` is different and is covered in the next topic.' },

    { t: 'h', text: 'Width, precision and flags: the fine print after %' },
    { t: 'p', text: 'Between `%` and the letter you can add extra instructions. The full shape is `%[flags][width][.precision]type`. Each part is optional.' },
    { t: 'diagram', kind: 'layers', title: 'Anatomy of %-08.3f', width: 460, layers: [{ t: '%', sub: 'start of a specifier', tone: 'n' }, { t: '-  or  0  or  +  (flags)', sub: 'left-align / zero-pad / show sign', tone: 'y' }, { t: '8  (width)', sub: 'minimum characters to occupy', tone: 'b' }, { t: '.3  (precision)', sub: 'digits after the point (floats) or max chars (strings)', tone: 'g' }, { t: 'f  (type)', sub: 'what kind of value this is', tone: 'p' }] },
    { t: 'h3', text: 'Width: reserve a column' },
    { t: 'p', text: 'A number right after `%` is the **minimum width**. If the value is shorter, it is padded with spaces on the left (right-aligned). If the value is longer, **nothing is cut**; the width is only a minimum.' },
    { t: 'code', title: 'Width and the minus flag', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("[%5d]\n", 42);
    printf("[%-5d]\n", 42);
    printf("[%05d]\n", 42);
    printf("[%3d]\n", 12345);
    printf("[%*d]\n", 6, 42);
    return 0;
}`, out: '[   42]\n[42   ]\n[00042]\n[12345]\n[    42]', explain: ['`%5d`: 42 takes 2 columns, so 3 spaces are added on the **left**.', '`%-5d`: the `-` flag **left-aligns**, so the spaces go on the right. This is the format behind `value=%-8d`.', '`%05d`: the `0` flag pads with zeros instead of spaces.', '`%3d` with 12345: the number is wider than 3, so it prints in full.', '`%*d` takes the width from an argument (6) instead of writing it in the string.'] },
    { t: 'h3', text: 'Precision: digits after the point, or characters of a string' },
    { t: 'p', text: 'After a dot comes the **precision**. For `%f` it is the number of digits after the decimal point, and the value is **rounded**. For `%s` it is the maximum number of characters to print. For integers it is the minimum number of digits.' },
    { t: 'code', title: 'Precision and width together', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("[%8.3f]\n", 3.14159);
    printf("[%-8.2f]\n", 3.14159);
    printf("[%.0f]\n", 2.5);
    printf("[%08.3f]\n", 3.14159);
    printf("[%.3s]\n", "computer");
    printf("[%5.2s]\n", "computer");
    printf("[%.3d]\n", 5);
    return 0;
}`, out: '[   3.142]\n[3.14    ]\n[2]\n[0003.142]\n[com]\n[   co]\n[005]', explain: ['`%8.3f`: 3 decimals (3.142, rounded) inside a field of 8 characters, right-aligned.', '`%-8.2f` puts the number on the left.', '`%.0f` prints no decimals. 2.5 rounds to **2** (the machine rounds exact halves to the nearest even digit).', '`%08.3f` pads with zeros: `0003.142`.', '`%.3s` cuts the string to 3 characters; `%5.2s` cuts to 2 and then right-aligns in width 5.', '`%.3d` forces at least 3 digits: `005`.'] },
    { t: 'diagram', kind: 'grid', title: 'Where each character of "[%8.3f]" of 3.14159 lands', caption: 'Eight columns: 3 spaces of padding, then 3.142 (five characters including the dot).', rows: [[' ', ' ', ' ', '3', '.', '1', '4', '2']], colLabels: ['1', '2', '3', '4', '5', '6', '7', '8'], hl: [[0, 0, 'n'], [0, 1, 'n'], [0, 2, 'n'], [0, 3, 'g'], [0, 4, 'y'], [0, 5, 'b'], [0, 6, 'b'], [0, 7, 'b']] },
    { t: 'h3', text: 'Other flags' },
    { t: 'table', head: ['Flag', 'Effect', 'Example', 'Output'], rows: [['`-`', 'left-align inside the width', '`%-6d` of 7', '`7     `'], ['`0`', 'pad with zeros', '`%06d` of 7', '`000007`'], ['`+`', 'always show the sign', '`%+d` of 5', '`+5`'], ['space', 'blank in front of positive numbers', '`% d` of 5', '` 5`'], ['`#`', 'alternate form: `0x` for hex, leading `0` for octal', '`%#x` of 255', '`0xff`']] },
    { t: 'code', title: 'Flags in a row', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("[%+d] [% d] [%+d]\n", 5, 5, -5);
    printf("[%#x] [%#o]\n", 255, 255);
    printf("[%5c|%-5c]\n", 'x', 'y');
    printf("[%10s|%-10s]\n", "chandra", "chandra");
    return 0;
}`, out: '[+5] [ 5] [-5]\n[0xff] [0377]\n[    x|y    ]\n[   chandra|chandra   ]', explain: ['`+` prints the sign for positives; negatives always show `-`.', '`#` adds the `0x` prefix for hex and a leading `0` for octal.', 'Characters and strings can also be given a width and `-`.'] },
    { t: 'trap', title: '%5.1f does not mean "5 digits"', text: 'Width counts the **whole field**, dot and sign included. `printf("%5.1f", 9.96)` prints ` 10.0` (5 characters wide, with the number rounded up to 10.0). Do not count only the digits. Another classic: `%.2f` of **2.675** prints `2.67` and not 2.68, because 2.675 is stored a hair below 2.675 in binary.' },

    { t: 'h', text: 'Escape sequences: characters you cannot type' },
    { t: 'p', text: 'Some things in text have no visible key: a new line, a tab, a quote that would end the string. C lets you write them with a backslash `\\` followed by a letter. The pair is read as **one** character.' },
    { t: 'table', head: ['Sequence', 'Meaning', 'ASCII'], rows: [['`\\n`', 'new line', '10'], ['`\\t`', 'horizontal tab', '9'], ['`\\r`', 'carriage return: back to the start of the line', '13'], ['`\\b`', 'backspace: move one place left', '8'], ['`\\a`', 'alert (beep)', '7'], ['`\\f`', 'form feed', '12'], ['`\\v`', 'vertical tab', '11'], ['`\\\\`', 'a real backslash', '92'], ['`\\"`', 'a double quote inside a string', '34'], ['`\\\'`', 'a single quote', '39'], ['`\\0`', 'null character: end of string', '0'], ['`\\x41`, `\\101`', 'character by hex / octal code (both are `A`)', '65']] },
    { t: 'code', title: 'Escapes at work', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("He said \"hi\" \\ done\n");
    printf("a\tb\n");
    printf("\x41\101\n");
    printf("%d %d\n", '\n', '\0');
    printf("100%%\n");
    return 0;
}`, out: 'He said "hi" \\ done\na\tb\nAA\n10 0\n100%', explain: ['`\\"` lets you place a quote inside the string and `\\\\` prints one backslash.', '`\\t` jumps to the next tab stop (shown as a tab character here).', '`\\x41` (hex 41) and `\\101` (octal 101) are both 65, the letter A.', '`\'\\n\'` is 10 and `\'\\0\'` is 0.', 'To print a `%`, write `%%`. A lone `%` begins a specifier.'] },
    { t: 'p', text: 'Two escapes confuse students because their effect depends on the terminal. `\\r` brings the cursor back to the start of the line, so the next text **overwrites** what was already there: printing `abc\\rX` shows `Xbc`. `\\b` moves the cursor one place left, so `abc\\bd` shows `abd` on a real terminal. In an editor\'s output window these may simply show as odd symbols. Questions about them usually only ask for the numeric codes: `\\n` = 10, `\\r` = 13, `\\t` = 9, `\\b` = 8, `\\a` = 7.' },
    { t: 'trap', title: 'A backslash is not a slash', text: 'The newline is `\\n` (backslash). Writing `/n` prints the two characters `/n`. Also remember that inside a string the escape counts as **one** character: `"a\\tb"` has 3 characters, not 4.' },

    { t: 'h', text: 'What printf returns - and the nested-printf twisters' },
    { t: 'p', text: '`printf` is a function, and every function can give back a value. `printf` returns an `int`: the **number of characters it printed** (including spaces and new-lines). Nobody uses this in daily programs, which is exactly why CCAT loves it.' },
    { t: 'code', title: 'The return value', code: String.raw`#include <stdio.h>
int main(void)
{
    int n = printf("Hello");
    printf("|%d\n", n);
    int m = printf("Hi\n");
    printf("[%d]\n", m);
    printf("[%d]\n", printf("a\tb\n"));
    printf("[%d]\n", printf("%5d", 7));
    return 0;
}`, out: 'Hello|5\nHi\n[3]\na\tb\n[4]\n    7[5]', explain: ['"Hello" is 5 characters, so `n` is 5. The `|5` is printed after it on the same line.', '"Hi\\n" is 3 characters (the new-line counts), so `m` is 3.', '"a\\tb\\n": a, tab, b, new-line = **4** characters (the tab is one character).', '`%5d` of 7 prints 5 characters (4 spaces and a 7), so the count is 5.'] },
    { t: 'p', text: 'Now the classic. When a `printf` is an **argument** of another `printf`, the inner call must finish first, because its result is needed. So the inner output appears **before** the outer output.' },
    { t: 'code', title: 'printf inside printf', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", printf("ab"));
    printf("[%d]\n", printf("%d", printf("xyz")));
    return 0;
}`, out: 'ab2\nxyz3[1]', explain: ['Line 1: inner prints `ab` and returns 2. Outer prints `2` and then a new-line. Together: `ab2`.', 'Line 2, three layers: innermost prints `xyz` -> returns 3. Middle prints `3` (one character) -> returns 1. Outer prints `[1]`.', 'The screen therefore shows `xyz` then `3` then `[1]` : `xyz3[1]`.'] },
    { t: 'diagram', kind: 'stack', title: 'Unwinding printf("[%d]\\n", printf("%d", printf("xyz")))', topLabel: 'runs first', items: [{ t: 'printf("xyz")', sub: 'prints xyz -> returns 3', tone: 'g' }, { t: 'printf("%d", 3)', sub: 'prints 3 -> returns 1', tone: 'b' }, { t: 'printf("[%d]\\n", 1)', sub: 'prints [1] and new-line', tone: 'p' }] },
    { t: 'trap', title: 'Two printf calls in ONE argument list: order is unspecified', text: 'In `printf("%d %d", printf("A"), printf("BC"))` the C standard does **not** say which argument is evaluated first. Different compilers give different outputs. If an exam question has this shape and the options include "unspecified / compiler dependent", it is usually the right choice. The same applies to `printf("%d %d", x++, x)`.' },
    { t: 'code', title: 'Unspecified evaluation order (shown, not verified)', noRun: true, code: String.raw`int x = 5;
printf("%d %d\n", x++, x);   /* unspecified */
printf("%d %d\n", printf("A"), printf("BC"));`, explain: ['Each argument can be computed in any order, and `x++` also changes `x` in the same statement.', 'A common PC compiler may print `5 6` or `5 5` here; the standard promises nothing, so such code is never reliable. This block is not run for that reason.'] },

    { t: 'h', text: 'Mismatches: wrong type, too few, too many arguments' },
    { t: 'p', text: 'Because `printf` simply trusts you, errors in the match do not stop compilation. They produce **undefined behaviour** (anything can happen) or quietly wrong output. A good compiler gives a warning; the program still runs.' },
    { t: 'table', head: ['Mistake', 'Example', 'What happens'], rows: [['Too many values', '`printf("%d", 1, 2)`', 'The extra value is **ignored**; prints `1`. Legal.'], ['Too few values', '`printf("%d %d", 1)`', 'The second `%d` reads garbage. **Undefined behaviour.**'], ['Wrong type: int given to `%f`', '`printf("%f", 3)`', 'Garbage or 0.000000: ints and floats travel in different places.'], ['Wrong type: double given to `%d`', '`printf("%d", 3.5)`', 'Garbage: the double\'s bits are read as an int.'], ['`%s` given a number', '`printf("%s", 65)`', 'Treats 65 as an address: likely crash.'], ['`%c` given a number', '`printf("%c", 65)`', 'Fine: prints `A`.']] },
    { t: 'code', title: 'Too many values is harmless', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("[%d]\n", 1, 2, 3);
    printf("[%c]\n", 'A' + 2);
    printf("[%d %d]\n", 5 > 3, 5 < 3);
    return 0;
}`, out: '[1]\n[C]\n[1 0]', explain: ['Extra arguments (2 and 3) are evaluated and thrown away.', '`\'A\' + 2` is 67, and `%c` shows the letter C.', 'A comparison produces **1 for true and 0 for false**.'] },
    { t: 'code', title: 'Wrong specifier for an int (shown, not verified)', noRun: true, code: String.raw`printf("%d\n");        /* too few: garbage      */
printf("%f\n", 3);     /* int given to %f: junk */
printf("%d\n", 3.5);   /* double given to %d    */`, explain: ['These lines are legal C that compilers only warn about. The printed numbers vary by machine and compiler, so there is no fixed output to verify.', 'In an MCQ, any option that says "garbage value / undefined behaviour" is the safe choice.'] },
    { t: 'diagram', kind: 'memory', title: 'Why too few arguments prints garbage', caption: 'printf blindly picks the next slot of argument space. When you gave only one value, the second pick is whatever was left there.', cells: [{ name: 'arg 1', val: '1', tone: 'g' }, { name: 'arg 2', val: '???', tone: 'r' }, { name: 'format', val: '"%d %d"', tone: 'y' }], arrows: [{ from: 2, to: 0, label: 'first %d' }, { from: 2, to: 1, label: 'second %d: nothing was passed', cls: 'dash' }] },

    { t: 'h', text: 'Operator precedence inside printf and a worked twister set' },
    { t: 'p', text: 'The values passed to `printf` are ordinary expressions and follow ordinary precedence. The next topics go deeper into operators; for now remember that multiplication and division come before addition and subtraction, and that equal-level operators run left to right.' },
    { t: 'code', title: 'Twister: precedence in a printf', code: String.raw`#include <stdio.h>
int main(void)
{
    int a, b;
    a = 2 + 3 * 4;
    b = 5 - 6 + 7;
    printf("a = %d , b = %d\n", a, b);
    return 0;
}`, out: 'a = 14 , b = 6', explain: ['`3 * 4` goes first: 12, then 2 + 12 = **14**.', '`5 - 6 + 7` has equal-level operators, evaluated **left to right**: (5 - 6) + 7 = -1 + 7 = **6**. A careless student does 5 - (6 + 7) and gets -8.'] },
    { t: 'code', title: 'Twister: sizes plus a format', code: String.raw`#include <stdio.h>
int main(void)
{
    char num1 = 'A';
    short int ch = 101;
    double num2 = 10.24;
    int value = sizeof(num1) + sizeof(ch) + sizeof(num2);
    printf("value=%-8d", value);
    int Value = sizeof(1) + sizeof('A') + sizeof(1.2);
    Value += sizeof(10.2F);
    printf("Value=%-8d", Value);
    printf("Result=%-8.2f|\n", value + Value / 8.0f);
    return 0;
}`, out: 'value=11      Value=20      Result=13.50   |', explain: ['`value` = 1 + 2 + 8 = **11**. `%-8d` prints 11 followed by 6 spaces (8 wide, left-aligned).', '`Value` = 4 (int 1) + 4 (`\'A\'` is an int) + 8 (double) = 16, then `+= 4` for a float: **20**.', '`Value / 8.0f` = 20 / 8 = 2.5; 11 + 2.5 = 13.5. `%-8.2f` shows `13.50` and pads to 8 columns.', 'The `|` is added here only so you can **see** the trailing spaces.'] },
    { t: 'code', title: 'Assignment: simple interest', code: String.raw`#include <stdio.h>
int main(void)
{
    float prin = 1000, roi = 5, noy = 2;
    float si = prin * roi * noy / 100;
    printf("Principle = %f\nSimple Interest = %f\n", prin, si);
    return 0;
}`, out: 'Principle = 1000.000000\nSimple Interest = 100.000000', explain: ['Each `\\n` inside the single string breaks the line; one `printf` can print many lines.', '`%f` always shows six decimals unless you say `%.2f`.', 'Formula check: 1000 x 5 x 2 / 100 = 100.'] },
    { t: 'p', text: 'A related assignment asks for a pattern of stars. You can print it with many `printf` calls or with a single call by putting several `\\n` in one string.' },
    { t: 'code', title: 'A star pattern with one printf', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("*\n**\n***\n****\n*****\n");
    return 0;
}`, out: '*\n**\n***\n****\n*****', explain: ['Each `\\n` ends one row. The string is just ordinary characters, so no `%` codes are needed.'] },

    { t: 'h', text: 'Other output helpers you should recognise' },
    { t: 'list', items: ['`putchar(c)` prints one character. `putchar(\'A\')` is the same as `printf("%c", \'A\')`.', '`puts("text")` prints the string and **adds a new-line by itself**. `printf("text")` does not.', '`printf` prints to the **standard output** (the screen). `fprintf(stderr, ...)` prints to the error stream, and `sprintf(buf, ...)` "prints" into a character array instead of the screen.', 'Output is usually **buffered**: text may wait in memory until a new-line or until the program ends. `fflush(stdout)` forces it out immediately.'] },
    { t: 'code', title: 'puts vs printf', code: String.raw`#include <stdio.h>
int main(void)
{
    puts("one");
    printf("two");
    putchar('\n');
    putchar('Z');
    putchar('\n');
    return 0;
}`, out: 'one\ntwo\nZ', explain: ['`puts` ends its line automatically. `printf("two")` does not, so we added `putchar(\'\\n\')`.', '`putchar` takes one character.'] },
    { t: 'exam', text: 'printf questions come in four flavours: (1) **specifier/format** - what does `%-8.2f` look like; (2) **return value** - count characters, remember the new-line counts; (3) **nested printf** - inner first, then outer; (4) **mismatch** - answer "garbage / undefined" when too few arguments or the wrong type appear. Method: break the format string into plain text and `%` pieces, assign the arguments in order, then compute each piece. For tricky counts, write each character in a box. Budget: 40 seconds.' },
    { t: 'quiz', items: [
      { q: '`int a = 2 + 3 * 4, b = 5 - 6 + 7; printf("a = %d , b = %d", a, b);` prints:', options: ['a = 14 , b = 8', 'a = 14 , b = 6', 'a = 20 , b = 8', 'a = 20 , b = 6'], answer: 1, why: '`*` first: 2 + 12 = 14. `5 - 6 + 7` runs left to right: -1 + 7 = 6. Doing 5 - (6 + 7) would give -8, and adding before multiplying would give 20; both are wrong.' },
      { q: '`printf("%d", printf("ab"));` prints:', options: ['2', 'ab', 'ab2', '2ab'], answer: 2, why: 'The inner call prints `ab` first and returns 2; the outer prints 2. The screen shows `ab2`.' },
      { q: 'What does `printf("[%5d|%-5d]", 42, 42);` print?', options: ['[42   |   42]', '[   42|42   ]', '[00042|42000]', '[   42|   42]'], answer: 1, why: '`%5d` right-aligns in 5 columns (3 spaces then 42). `%-5d` left-aligns (42 then 3 spaces).' },
      { q: 'What is the value of `n` after `int n = printf("Hi\\n");`?', options: ['2', '3', '0', '1'], answer: 1, why: 'printf returns the number of characters printed. H, i and the new-line make 3.' },
      { q: '`printf("%d %x %o", 64, 64, 64);` prints:', options: ['64 40 100', '64 64 64', '64 100 40', '40 64 100'], answer: 0, why: '64 decimal is 4 x 16 = `40` in hex and 1 x 64 = `100` in octal.' },
      { q: '`printf("%.2f", 2.0 / 3);` prints:', options: ['0.66', '0.67', '0.6', '0.667'], answer: 1, why: 'Two-thirds is 0.6666...; `%.2f` **rounds** to two decimals, giving 0.67, not 0.66.' },
      { q: '`printf("%d%%", 50);` prints:', options: ['50%', '50', '50%%', 'Error'], answer: 0, why: '`%%` is the escape for a literal percent sign; one % is printed after the number.' },
      { q: '`printf("%d");` with no value given is:', options: ['Prints 0', 'Compile error always', 'Undefined behaviour: prints garbage', 'Prints nothing'], answer: 2, why: 'printf does not check argument counts. It reads a garbage value from where the argument should have been. Most compilers only warn.' }
    ] },
    { t: 'recap', items: ['`printf(format, values...)` copies plain text and replaces each `%` code with the next value, in order.', 'Key codes: `%d` int, `%u` unsigned, `%c` char, `%s` string, `%f` float/double, `%x` hex, `%o` octal, `%e` exponent, `%p` address, `%%` a percent sign.', 'Width = minimum columns; `-` left-aligns; `0` pads zeros; `.n` gives n decimals (rounded) or n characters of a string.', 'Escapes count as one character: `\\n`=10, `\\t`=9, `\\r`=13, `\\b`=8, `\\a`=7, `\\0`=0.', '`printf` returns the number of characters printed (new-lines included).', 'Nested printf: the inner one runs first, its count becomes the outer argument.', 'Too many arguments are ignored; too few or wrong types give garbage (undefined behaviour); the order of evaluation of several arguments is unspecified.', 'A comparison prints 1 for true and 0 for false; `float` and `double` both use `%f`.'] }
  ]
};
