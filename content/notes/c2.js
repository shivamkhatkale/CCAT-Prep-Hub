export default {
  id: 'c2',
  title: 'Tokens, types and conversion',
  kicker: 'C Programming · Day 2',
  tagline: 'Every variable is a box of a fixed number of bytes. Learn the box sizes, what happens when a number does not fit, and how C silently converts between boxes - and a whole family of CCAT trick questions becomes arithmetic.',
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What are tokens, and why does C care about types?' },
    { t: 'p', text: 'When the compiler reads your program it does not see sentences. It first chops the text into the smallest meaningful pieces called **tokens**, exactly like you split an English sentence into words and punctuation marks. Every token belongs to one of a few families.' },
    { t: 'analogy', title: 'Think of a stationery shop', text: 'A shop sells boxes in fixed sizes: a matchbox, a shoe box, a carton. You must tell the shopkeeper which box you want **before** he gives it to you, because the size decides what can be stored inside. A C **type** is the box size; a **variable** is the box with your label on it.', map: [['`char`', 'a matchbox (1 byte)'], ['`int`', 'a shoe box (4 bytes)'], ['`double`', 'a carton (8 bytes)'], ['variable name', 'the label you stick on the box'], ['value', 'what you put inside']] },
    { t: 'table', title: 'The six families of tokens', head: ['Token kind', 'Examples', 'Job'], rows: [['Keyword', '`int`, `return`, `while`', 'Reserved words with a fixed meaning'], ['Identifier', '`age`, `total_marks`, `_x1`', 'Names you invent for variables and functions'], ['Constant (literal)', '`25`, `3.14`, `\'A\'`, `"Hi"`', 'Fixed values written in code'], ['Operator', '`+`, `==`, `&&`, `++`', 'Actions on values'], ['Punctuator', '`;`, `,`, `{ }`, `( )`', 'Structure of the program'], ['String literal', '`"hello"`', 'Text in double quotes']] },
    { t: 'diagram', kind: 'flow', title: 'The compiler cuts one line into tokens', caption: 'Spaces are optional between tokens when the boundary is clear: `int age=21;` is the same as `int age = 21 ;`.', dir: 'h', cols: 5, nodes: [{ t: 'int', sub: 'keyword', tone: 'b' }, { t: 'age', sub: 'identifier', tone: 'g', in: 'then' }, { t: '=', sub: 'operator', tone: 'y', in: 'then' }, { t: '21', sub: 'constant', tone: 'p', in: 'then' }, { t: ';', sub: 'punctuator', tone: 'n', in: 'then' }] },
    { t: 'p', text: 'Types matter because the CPU stores everything as bits, and bits have no meaning on their own. The same 32 bits can be the integer 1078530011, the decimal 3.14159, or four letters. The **type** tells the compiler how many bytes to reserve and how to interpret them.' },

    { t: 'h', text: 'Keywords and identifiers' },
    { t: 'p', text: 'C has **32 keywords** (in the classic C89 standard). They are reserved: you cannot use them as names. They are all in lower case, so `int` is a keyword but `Int` and `INT` are legal ordinary names.' },
    { t: 'table', title: 'The 32 keywords, grouped', head: ['Group', 'Keywords'], rows: [['Types', '`char`, `int`, `float`, `double`, `void`'], ['Type modifiers', '`short`, `long`, `signed`, `unsigned`'], ['Storage / qualifiers', '`auto`, `register`, `static`, `extern`, `const`, `volatile`'], ['Decisions and loops', '`if`, `else`, `switch`, `case`, `default`, `for`, `while`, `do`, `break`, `continue`, `goto`'], ['Others', '`return`, `sizeof`, `struct`, `union`, `enum`, `typedef`']] },
    { t: 'p', text: 'An **identifier** is a name you create. The rules are short and CCAT asks them often.' },
    { t: 'list', items: ['Use only **letters, digits and underscore** `_`.', 'The **first** character must be a letter or an underscore, never a digit.', 'Names are **case-sensitive**: `Total`, `total` and `TOTAL` are three different names.', 'A keyword cannot be used as an identifier.', 'No spaces, no `-`, no `$` or `@`. (`var-1` would be read as "var minus 1".)', 'Length: the first 31 characters are guaranteed significant; do not worry beyond that.'] },
    { t: 'table', head: ['Name', 'Valid?', 'Reason'], rows: [['`Var_1`', 'Yes', 'letters, digit, underscore, starts with a letter'], ['`_var`', 'Yes', 'may start with underscore (but such names are best left for the compiler)'], ['`1_var`', 'No', 'starts with a digit'], ['`var-1`', 'No', '`-` is an operator, not part of a name'], ['`my var`', 'No', 'space splits it into two tokens'], ['`float`', 'No', 'it is a keyword'], ['`Float`', 'Yes', 'different case, so not the keyword']] },
    { t: 'trap', title: '"Declared before use" and garbage values', text: 'A variable must be declared before its first use. If you declare `int n;` and do not give it a value, a local variable holds **leftover garbage** from earlier memory use. Printing it is not an error, but the answer is unpredictable. When an option says "garbage value", this is usually why. Global variables are the exception: they start at 0.' },

    { t: 'h', text: 'The basic data types and their sizes' },
    { t: 'p', text: 'C offers a small set of basic (primitive) types. Four of them hold numbers and one means "nothing". Everything else (arrays, pointers, structures) is built from these.' },
    { t: 'table', title: 'Typical sizes on a modern 64-bit PC compiler', head: ['Type', 'Bytes', 'Holds', 'printf specifier'], rows: [['`char`', '1', 'one character / tiny integer', '`%c` or `%d`'], ['`short`', '2', 'small integer', '`%hd`'], ['`int`', '4', 'ordinary integer', '`%d`'], ['`long`', '4 on Windows, 8 on Linux/Mac', 'bigger integer', '`%ld`'], ['`long long`', '8', 'very big integer', '`%lld`'], ['`float`', '4', 'decimal, about 6-7 digits', '`%f`'], ['`double`', '8', 'decimal, about 15-16 digits', '`%f` (or `%lf` for scanf)'], ['`long double`', '12 or 16', 'extra precise decimal', '`%Lf`'], ['`void`', '-', 'no value (functions, generic pointers)', '-']] },
    { t: 'diagram', kind: 'layers', title: 'The size ladder: each type is a box of bytes', width: 440, layers: [{ t: 'char - 1 byte', sub: '8 bits', tone: 'n' }, { t: 'short - 2 bytes', sub: '16 bits', tone: 'b' }, { t: 'int / float - 4 bytes', sub: '32 bits', tone: 'g' }, { t: 'long long / double - 8 bytes', sub: '64 bits', tone: 'y' }, { t: 'long double - 16 bytes', sub: '128 bits (storage; the number uses 80)', tone: 'r' }] },
    { t: 'remember', title: 'The C standard only promises an order, not exact sizes', items: ['`sizeof(char)` is always **1**.', '`short` <= `int` <= `long` <= `long long` in size.', 'Old 16-bit compilers (Turbo C) gave `int` 2 bytes, so the slides may show 2-byte limits; modern PCs use 4. **Read the question** - if it says "assume 32-bit/64-bit compiler", `int` is 4.', '`float` is 4 bytes and `double` is 8 bytes on virtually every machine.'] },
    { t: 'h3', text: 'sizeof is an operator, not a function' },
    { t: 'p', text: '`sizeof(x)` tells you how many bytes a type or expression takes. It is worked out by the **compiler** while compiling, so the expression inside is **never executed**. The result has type `size_t`, an unsigned integer type. Print it with `%zu` (or `%u` in older exam code).' },
    { t: 'code', title: 'sizeof - the numbers to memorise', code: String.raw`#include <stdio.h>
int main(void)
{
    float a = 2.3f;
    printf("%d %d %d\n", (int)sizeof(char),
           (int)sizeof(1.2), (int)sizeof(a));
    printf("%d %d %d\n", (int)sizeof(short),
           (int)sizeof(int), (int)sizeof(double));
    printf("%d %d\n", (int)sizeof('A'), (int)sizeof(1.5f));
    return 0;
}`, out: '1 8 4\n2 4 8\n4 4', explain: ['`1.2` has no `f`, so it is a **double**: 8 bytes. `a` is a float: 4 bytes. So the answer to the classic question is `1 8 4`.', '`sizeof(\'A\')` is **4**, not 1! In C a character constant has type `int`. (`char c = \'A\'; sizeof(c)` is 1.)', '`1.5f` is a float: 4 bytes.'] },
    { t: 'code', title: 'sizeof does not run its operand', code: String.raw`#include <stdio.h>
int main(void)
{
    char ch = 65;
    int x = 9;
    printf("%d,%d,", (int)sizeof(ch), (int)sizeof('A'));
    printf("%d,%d,", (int)sizeof(65), (int)sizeof(++x));
    printf("%d\n", x);
    return 0;
}`, out: '1,4,4,4,9', explain: ['`ch` is a char variable: 1. `\'A\'` is an int constant: 4. `65` is an int: 4.', '`++x` is an int, so 4 - but because `sizeof` only looks at the **type**, `++x` is never executed and **x stays 9**.', 'Careless answers: "1,1,2,2,10" (assumes 2-byte int and runs `++x`).'] },
    { t: 'trap', title: 'sizeof(\'A\') is 4 in C (it is 1 in C++)', text: 'This is the favourite twister of this chapter. In C, a character written in single quotes is an `int` constant, so `sizeof(\'A\')` is 4 on a normal PC. A **char variable** is 1 byte. In C++ the same constant is a `char`, so the answer is 1. In a C question, say 4.' },
    { t: 'p', text: 'One more: the twisters print `sizeof` results with `%d` or `%u`. Strictly, `sizeof` yields a `size_t` (8 bytes on 64-bit), so `%d` is a mismatch. It usually works for small numbers on a PC, which is why exam answers treat it as fine. In real code cast it or use `%zu`.' },

    { t: 'h', text: 'Signed, unsigned and why numbers have limits' },
    { t: 'p', text: 'A box of 8 bits can hold only 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 = **256** different patterns. What those 256 patterns mean depends on whether the type is **signed** or **unsigned**. Unsigned means "zero and positive only", so the 256 patterns are 0 to 255. Signed means "positives and negatives", so the patterns are shared: -128 to 127.' },
    { t: 'p', text: 'Signed numbers use a scheme called **two\'s complement**. The leftmost bit is the sign bit with a **negative weight**: for 8 bits it is worth -128 instead of +128. All other bits keep their normal positive weights 64, 32, 16, 8, 4, 2, 1.' },
    { t: 'diagram', kind: 'bits', title: 'One byte, two readings', caption: 'The same bit pattern 11001000 is 200 when unsigned and -56 when signed: 128 + 64 + 8 = 200, but -128 + 64 + 8 = -56.', idx: true, group: 4, rows: [{ label: 'weights', bits: '10000000', tone: 'n', hl: [0], hlTone: 'r' }, { label: 'bits', bits: '11001000', tone: 'p', hl: [0, 1, 4], hlTone: 'y' }, { label: 'unsigned', bits: '11001000', tone: 'g', marks: [{ i: 0, len: 8, t: '128 + 64 + 8 = 200' }] }, { label: 'signed', bits: '11001000', tone: 'b', hl: [0], hlTone: 'r', marks: [{ i: 0, len: 8, t: '-128 + 64 + 8 = -56' }] }] },
    { t: 'table', title: 'Ranges you should know by heart (n bits)', head: ['Type', 'Bits', 'Signed range', 'Unsigned range'], rows: [['`char`', '8', '-128 to 127', '0 to 255'], ['`short`', '16', '-32,768 to 32,767', '0 to 65,535'], ['`int` (4 bytes)', '32', '-2,147,483,648 to 2,147,483,647', '0 to 4,294,967,295'], ['`long long`', '64', '-9.22 x 10^18 to 9.22 x 10^18', '0 to 1.8 x 10^19']] },
    { t: 'tip', title: 'A formula instead of a table', text: 'For n bits: unsigned range is **0 to 2^n - 1**; signed range is **-2^(n-1) to 2^(n-1) - 1**. For 8 bits: 2^8 = 256, so 0..255 and -128..127. The negative side always has **one more** number than the positive side.' },
    { t: 'p', text: 'Plain `char` may be signed or unsigned depending on the compiler; on common PC compilers it is **signed**, which is why `char c = 200;` prints -56. For `int`, `short` and `long`, plain means signed. The `unsigned` modifier doubles the positive range by giving up negatives.' },

    { t: 'h', text: 'Overflow: what happens when the number does not fit' },
    { t: 'analogy', title: 'The petrol-pump meter', text: 'An old pump meter has four digit wheels. After 9999 litres the wheels roll over to 0000: it does not show "10000", because there is no fifth wheel. Fixed-size integers behave the same way. They **wrap around**.', map: [['digit wheels', 'bits in the type'], ['9999 + 1 = 0000', '255 + 1 = 0 for `unsigned char`'], ['no 5th wheel', 'carry out of the top bit is lost']] },
    { t: 'diagram', kind: 'bits', title: 'unsigned char 255 + 1 wraps to 0', idx: true, group: 4, rows: [{ label: '255', bits: '11111111', tone: 'g' }, { label: '+ 1', bits: '00000001', tone: 'n', hl: [7], hlTone: 'y' }, { label: 'true sum', bits: '100000000', tone: 'r', hl: [0], hlTone: 'r', marks: [{ i: 0, len: 1, t: '9th bit: lost' }] }, { label: 'stored', bits: '00000000', tone: 'p' }] },
    { t: 'diagram', kind: 'bits', title: 'signed char 127 + 1 becomes -128', idx: true, group: 4, rows: [{ label: '127', bits: '01111111', tone: 'g' }, { label: '+ 1', bits: '00000001', tone: 'n', hl: [7], hlTone: 'y' }, { label: 'result', bits: '10000000', tone: 'r', hl: [0], hlTone: 'r', marks: [{ i: 0, len: 8, t: 'sign bit now 1: -128' }] }] },
    { t: 'code', title: 'Wrap-around in action', code: String.raw`#include <stdio.h>
#include <limits.h>
int main(void)
{
    unsigned char uc = 255;  uc++;
    signed char   sc = 127;  sc++;
    unsigned int  u = 0;     u--;
    short s = 32767;         s++;
    int big = INT_MAX;       big = big + 1;
    printf("%d %d\n", uc, sc);
    printf("%u\n", u);
    printf("%d %d\n", s, big);
    return 0;
}`, out: '0 -128\n4294967295\n-32768 -2147483648', explain: ['`uc`: 255 + 1 -> 256, which needs 9 bits, so only the low 8 bits (all zero) remain: **0**.', '`sc`: 127 + 1 turns on the sign bit: **-128**.', '`u`: 0 minus 1 wraps to the **largest** value, 4294967295.', '`s`: 32767 + 1 -> -32768. `big` likewise -> -2147483648.', 'For **signed** types the C standard calls overflow *undefined behaviour*; every common PC just wraps. For **unsigned** types, wrap-around is guaranteed and legal.'] },
    { t: 'trap', title: 'Intermediate results overflow too', text: '`int x = 300; printf("%u", x * x / x);` - does it print 300? 300 x 300 = 90000, which fits easily in a 4-byte int, so the answer is **300**. With a 2-byte int (Turbo C era) 90000 would overflow and give garbage, which is why old books show a strange number. Always check the size of the **product** against the range before dividing.' },
    { t: 'code', title: 'A product that overflows int', code: String.raw`#include <stdio.h>
int main(void)
{
    int big = 100000;
    printf("%d\n", big * big);
    long long ok = 100000LL * 100000LL;
    printf("%lld\n", ok);
    return 0;
}`, out: '1410065408\n10000000000', explain: ['100000 x 100000 = 10,000,000,000, far above 2,147,483,647, so the 32-bit result keeps only the low 32 bits: 1410065408 (typical result; formally undefined).', 'Using `long long` (suffix `LL`) gives the true answer.'] },

    { t: 'h', text: 'Constants: writing fixed values in code' },
    { t: 'p', text: 'A **constant** (or literal) is a value written directly in the program that never changes while it runs. Four families exist: integer, real (floating point), character, and string constants.' },
    { t: 'h3', text: 'Integer constants - decimal, octal, hex' },
    { t: 'p', text: 'How you **write** the number tells the compiler which number system you mean. The leading characters matter more than the digits.' },
    { t: 'table', head: ['Starts with', 'System', 'Example', 'Decimal value'], rows: [['1-9', 'Decimal', '`64`', '64'], ['`0` (zero)', 'Octal (base 8)', '`064`', '6 x 8 + 4 = 52'], ['`0x` or `0X`', 'Hexadecimal (base 16)', '`0x32`', '3 x 16 + 2 = 50'], ['`0b` (compiler extension)', 'Binary (base 2)', '`0b101`', '5']] },
    { t: 'code', title: 'The 064 twister', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("ans1=%d ans2=%x ans3=%o\n", 064, 064, 064);
    int v1 = 0x32;
    int v2 = 064;
    int v3 = 0x8 + 016 + 128 - v1 + v2;
    printf("%d %d %d\n", v1, v2, v3);
    return 0;
}`, out: 'ans1=52 ans2=34 ans3=64\n50 52 152', explain: ['`064` is octal, which is **52** in decimal. `%d` prints 52; `%x` prints the same number in hex = `34`; `%o` prints it in octal = `64`.', '`0x32` = 50, `064` = 52.', '`0x8` = 8, `016` = 14 (octal!), so 8 + 14 + 128 - 50 + 52 = **152**.'] },
    { t: 'trap', title: 'A leading zero changes the number', text: '`int x = 010;` stores **8**, not 10. And `09` is a compile error because 9 is not an octal digit. When you see a zero before a number in CCAT, switch to base 8 before doing anything else.' },
    { t: 'h3', text: 'Suffixes: L, U and F' },
    { t: 'p', text: 'A suffix after the number sets its type. `23L` is a `long`, `23U` is `unsigned int`, `23LL` is `long long`. For decimals: `23.45` is a **double** by default, and `23.45f` is a **float**.' },
    { t: 'h3', text: 'Real constants' },
    { t: 'p', text: 'Real numbers can be written in decimal form (`3.14`) or exponent form (`1.5e3` means 1.5 x 10^3 = 1500). Without an `f` suffix they are always **double**, which is why `sizeof(1.2)` is 8.' },
    { t: 'h3', text: 'Character constants and escape sequences' },
    { t: 'p', text: 'A character constant is **one character inside single quotes**. It is really just that character\'s numeric **ASCII code**: `\'A\'` is 65, `\'a\'` is 97, `\'0\'` is 48. That is why you can do arithmetic on characters.' },
    { t: 'table', title: 'ASCII values worth remembering', head: ['Character', 'Code', 'Note'], rows: [['`\'0\'`..`\'9\'`', '48..57', '`\'7\' - \'0\'` is the number 7'], ['`\'A\'`..`\'Z\'`', '65..90', 'uppercase'], ['`\'a\'`..`\'z\'`', '97..122', 'lowercase = uppercase + 32'], ['`\'\\n\'`', '10', 'new line'], ['`\'\\r\'`', '13', 'carriage return'], ['`\'\\t\'`', '9', 'tab'], ['`\'\\0\'`', '0', 'null character: end of a string']] },
    { t: 'code', title: 'Characters are numbers', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", '\n' - '\r');
    printf("%d %c\n", 'a' + 1, 'a' + 1);
    printf("%d\n", '7' - '0');
    printf("%d\n", 'a' - 'A');
    return 0;
}`, out: '-3\n98 b\n7\n32', explain: ['`\'\\n\'` is 10 and `\'\\r\'` is 13, so 10 - 13 = **-3** (not the letters "nr").', '`\'a\' + 1` is the integer 98. `%d` shows 98, `%c` shows the character with code 98, which is `b`.', 'Subtracting `\'0\'` turns a digit character into its numeric value.', 'The gap between lower and upper case is always 32.'] },
    { t: 'p', text: 'A **string constant** is text in double quotes, such as `"Hi"`. It is not a single value; it is a sequence of characters followed by a hidden `\'\\0\'` terminator, so `"Hi"` needs 3 bytes.' },

    { t: 'h', text: 'Floating-point numbers and their precision' },
    { t: 'p', text: 'Computers store whole numbers exactly, but fractions are a problem. A float or double stores a number as **sign x mantissa x 2^exponent**, much like scientific notation but in base 2. Many decimal fractions, such as 0.1, have no finite binary form, just as 1/3 has no finite decimal form (0.3333...).' },
    { t: 'diagram', kind: 'bits', title: 'A float is 32 bits split into three parts', caption: 'This is the real bit pattern of 0.1f. The stored value is not 0.1 but 0.100000001490116...', idx: false, group: 0, labelWidth: 70, rows: [{ label: 'sign', bits: '0', tone: 'r' }, { label: 'exponent', bits: '01111011', tone: 'y' }, { label: 'mantissa', bits: '10011001100110011001101', tone: 'g' }] },
    { t: 'table', head: ['Type', 'Total bits', 'Mantissa bits', 'Reliable decimal digits'], rows: [['`float`', '32', '23', '6-7'], ['`double`', '64', '52', '15-16']] },
    { t: 'code', title: 'Why 0.1 + 0.2 is not 0.3', code: String.raw`#include <stdio.h>
#include <math.h>
int main(void)
{
    printf("%d\n", 0.1 + 0.2 == 0.3);
    printf("%.20f\n", 0.1);
    printf("%.15f\n", 0.1 + 0.2);
    printf("%d\n", fabs(0.1 + 0.2 - 0.3) < 1e-9);
    float f = 0.1f;
    printf("%d\n", f == 0.1);
    return 0;
}`, out: '0\n0.10000000000000000555\n0.300000000000000\n1\n0', explain: ['The first comparison is **false (0)**: both sides carry tiny rounding errors that differ.', '`%.20f` reveals the truth: 0.1 is really 0.1000000000000000055...', 'The safe way to compare decimals is to check that the **difference is tiny**.', '`f == 0.1` is false because `f` holds the 4-byte approximation while `0.1` is the 8-byte double approximation; they are different numbers.'] },
    { t: 'code', title: 'Floats run out of digits', code: String.raw`#include <stdio.h>
int main(void)
{
    float big = 16777216.0f;
    printf("%.1f\n", big + 1);
    printf("%.10f\n", 0.1f);
    printf("%d\n", (int)(0.29 * 100));
    return 0;
}`, out: '16777216.0\n0.1000000015\n28', explain: ['A float has only 24 significant binary digits, so beyond 16,777,216 it cannot even store every whole number: adding 1 changes nothing.', '`0.1f` shows its error after about 8 digits.', '`0.29 * 100` is really 28.999999999999996. Converting to `int` **cuts off** the fraction, so you get 28, not 29.'] },
    { t: 'tip', title: 'Default to double', text: 'Use `double` unless you have a reason not to: it has far more digits and rarely costs anything. When a CCAT output depends on decimals, remember `%f` prints **6 digits after the point** by default, rounding the rest.' },

    { t: 'h', text: 'Type conversion: implicit and explicit' },
    { t: 'p', text: 'The CPU can only add two numbers of the **same** type. So when you mix types in one expression, the compiler quietly converts one side. This is **implicit conversion** (also called type promotion or coercion). When you ask for the change yourself with `(type)value`, it is a **cast**, or explicit conversion.' },
    { t: 'h3', text: 'Rule 1 - integer promotion: small types become int' },
    { t: 'p', text: 'Before any arithmetic, every `char` and `short` (signed or unsigned) is first widened to `int`. So `char + char` is an **int** calculation, which means the sum does not overflow at 127.' },
    { t: 'code', title: 'char + char is done as int', code: String.raw`#include <stdio.h>
int main(void)
{
    char x = 100, y = 100;
    printf("%d\n", x + y);
    char z = x + y;
    printf("%d\n", z);
    printf("%d %d\n", (int)sizeof(x), (int)sizeof(x + y));
    return 0;
}`, out: '200\n-56\n1 4', explain: ['`x + y` is promoted to int and gives **200**; no overflow in the sum itself.', 'Storing 200 back into a `char` keeps only the low 8 bits: 11001000, which a signed char reads as **-56**.', '`sizeof(x)` is 1, but `sizeof(x + y)` is 4 because the expression has type int.'] },
    { t: 'h3', text: 'Rule 2 - the usual arithmetic conversions: the smaller side climbs up' },
    { t: 'p', text: 'When two operands still differ after promotion, the one with the **lower rank** is converted to the other\'s type. The ladder from low to high is:' },
    { t: 'diagram', kind: 'flow', title: 'The conversion ladder (lower converts to higher)', dir: 'h', cols: 5, nodes: [{ t: 'char / short', sub: 'promoted to int first', tone: 'n' }, { t: 'int', tone: 'b', in: 'rank up' }, { t: 'unsigned int', tone: 'g', in: 'rank up' }, { t: 'long / long long', tone: 'y', in: 'rank up' }, { t: 'float -> double', sub: 'any real beats any integer', tone: 'r', in: 'rank up' }] },
    { t: 'code', title: 'Which type does the expression have?', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d %d\n", (int)sizeof(10 / 3), (int)sizeof(10 / 3.0));
    printf("%d %d\n", (int)sizeof(1.5f + 1), (int)sizeof(1.5f + 1.0));
    printf("%d\n", 7 / 2);
    printf("%.2f\n", 7 / 2.0);
    return 0;
}`, out: '4 8\n4 8\n3\n3.50', explain: ['`10 / 3` is int / int, so int: 4 bytes. `10 / 3.0` has a double operand, so the whole thing is a double: 8 bytes.', '`1.5f + 1`: float + int -> **float** (4). `1.5f + 1.0`: float + double -> **double** (8).', '`7 / 2` is an **integer division**, giving 3. One real operand is enough to make it real: `7 / 2.0` is 3.50.'] },
    { t: 'trap', title: 'The conversion happens AFTER the division', text: '`float f = 10 / 4;` stores **2.0**, not 2.5. The division is integer / integer, so it yields 2 first; only then is the 2 converted to float. To get 2.5 you need a real operand **inside** the division: `10 / 4.0` or `(float)10 / 4`.' },
    { t: 'code', title: 'Where the cast goes matters', code: String.raw`#include <stdio.h>
int main(void)
{
    int a = 7, b = 2;
    printf("%f\n", (float)a / b);
    printf("%f\n", (float)(a / b));
    printf("%d\n", (int)3.99);
    printf("%d\n", (int)-3.99);
    double d = 3.9;
    int i = d;
    printf("%d\n", i);
    return 0;
}`, out: '3.500000\n3.000000\n3\n-3\n3', explain: ['`(float)a / b`: the cast binds tighter than `/`, so a becomes 7.0 first, then 7.0 / 2 = 3.5.', '`(float)(a / b)`: integer division gives 3 first, then 3.0.', 'Converting a real number to int **truncates toward zero**: 3.99 -> 3 and -3.99 -> **-3** (not -4).', 'Assigning a double to an int does this silently.'] },
    { t: 'h3', text: 'Rule 3 - signed meets unsigned: signed loses' },
    { t: 'p', text: 'If one operand is `unsigned int` and the other a signed `int`, the **signed** value is converted to unsigned. A negative number then becomes a huge positive one, which breaks comparisons that look obviously true.' },
    { t: 'diagram', kind: 'bits', title: '-1 becomes 4294967295 when compared with an unsigned value', group: 8, rows: [{ label: '-1 (int)', bits: '11111111111111111111111111111111', tone: 'r' }, { label: 'as unsigned', bits: '11111111111111111111111111111111', tone: 'g', marks: [{ i: 0, len: 32, t: 'same bits, read as 4294967295' }] }] },
    { t: 'code', title: 'Signed vs unsigned comparison', code: String.raw`#include <stdio.h>
int main(void)
{
    int i = -1;
    unsigned int j = 1;
    printf("%d\n", i < j);
    printf("%d\n", -1 < 0u);
    printf("%u\n", 5u - 6);
    int t = -10;
    unsigned int s = 5;
    printf("%d\n", t + s > 0);
    return 0;
}`, out: '0\n0\n4294967295\n1', explain: ['`i < j` is false! `i` is converted to unsigned: -1 becomes 4294967295, which is bigger than 1.', 'Same story for `-1 < 0u`.', '`5u - 6` cannot go negative as an unsigned value, so it wraps to 4294967295.', '`t + s` is computed as unsigned: -10 + 5 wraps to 4294967291, which is greater than 0, so the test is **true** even though the real answer is -5.'] },
    { t: 'h3', text: 'Explicit conversion with a cast' },
    { t: 'p', text: 'A cast is written `(type)expression` and is used when you want a particular conversion. It works on the **value** of the expression and gives a temporary result; the original variable stays as it is. Casting a larger integer type to a smaller one keeps only the **low-order bits**.' },
    { t: 'code', title: 'Narrowing casts keep only the low bits', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", (char)321);
    printf("%d\n", (unsigned char)-1);
    printf("%d\n", (short)70000);
    int i = 65;
    char c = i;
    printf("%c\n", c);
    return 0;
}`, out: '65\n255\n4464\nA', explain: ['321 = 256 + 65, and a char keeps only the low 8 bits: **65**.', '-1 is all ones; read as an unsigned char (8 ones) that is **255**.', '70000 - 65536 = **4464** fits in a short.', 'Putting 65 into a char variable and printing it with `%c` gives the letter A.'] },
    { t: 'diagram', kind: 'memory', title: '321 squeezed into one byte', caption: 'int 321 occupies 4 bytes (little-endian order shown). Assigning it to a char keeps only the first, lowest byte, 0x41 = 65 = letter A.', cells: [{ name: 'byte 0', val: '0x41', tone: 'g' }, { name: 'byte 1', val: '0x01', tone: 'n' }, { name: 'byte 2', val: '0x00', tone: 'n' }, { name: 'byte 3', val: '0x00', tone: 'n' }, { name: 'char c', val: '0x41', tone: 'p' }], arrows: [{ from: 0, to: 4, label: 'only this byte copied' }] },

    { t: 'h', text: 'Quick reference: format specifiers and type pairing' },
    { t: 'p', text: 'Output functions need to be told the type of each value. A mismatched specifier is the cause of many weird outputs. The detail of widths and flags comes in the next topic; here is the type pairing you must know.' },
    { t: 'table', head: ['Type', 'Specifier', 'Notes'], rows: [['`char`', '`%c`', '`%d` shows its code'], ['`int`', '`%d` / `%i`', 'signed decimal'], ['`unsigned int`', '`%u`', 'also `%x` hex, `%o` octal'], ['`long`', '`%ld`', ''], ['`long long`', '`%lld`', ''], ['`float`, `double`', '`%f`', '6 decimals by default; `%e` exponent form; `%g` shorter of the two'], ['string', '`%s`', 'address of first character']] },
    { t: 'code', title: 'Same number, different specifiers', code: String.raw`#include <stdio.h>
int main(void)
{
    int n = 65;
    printf("%d %c %x %o\n", n, n, n, n);
    double d = 1000;
    printf("%f %e %g\n", d, d, d);
    return 0;
}`, out: '65 A 41 101\n1000.000000 1.000000e+03 1000', explain: ['65 decimal is the letter `A` as a character, `41` in hex (4 x 16 + 1) and `101` in octal (1 x 64 + 0 x 8 + 1).', '`%f` prints 6 decimals, `%e` uses powers of ten, `%g` picks the shorter form and drops useless zeros.'] },
    { t: 'exam', text: 'This chapter is mostly **sizeof twisters, base conversions, overflow and mixed-type arithmetic**. Method: (1) write the **type** of every sub-expression first - `\'A\'` is int, `1.2` is double, `5/2` is int; (2) for sizeof, remember it never executes its operand; (3) for overflow, decide whether the type is signed or unsigned and wrap using 2^n; (4) for a leading `0`, switch to octal; (5) for decimals, remember integer division happens before any later conversion. Keep each question under 45 seconds.' },
    { t: 'quiz', items: [
      { q: '`float a = 2.3f; printf("%u %u %u", sizeof(char), sizeof(1.2), sizeof(a));` prints (64-bit PC):', options: ['1 4 4', '1 4 8', '1 8 4', '2 8 4'], answer: 2, why: '`sizeof(char)` is 1; `1.2` has no `f` suffix, so it is a double (8); `a` is a float (4).' },
      { q: '`int x = 9; printf("%d,", sizeof(++x)); printf("%d", x);` prints:', options: ['4,9', '4,10', '2,10', 'Compile error'], answer: 0, why: '`sizeof` only looks at the type of `++x` (int = 4) and never executes it, so x remains 9.' },
      { q: '`printf("%d %x %o", 064, 064, 064);` prints:', options: ['64 40 100', '52 34 64', '52 52 64', '34 52 64'], answer: 1, why: '`064` is octal: 6 x 8 + 4 = 52. Printed as decimal 52, as hex 34 (3 x 16 + 4), and as octal 64.' },
      { q: '`unsigned char c = 250; c = c + 10; printf("%d", c);` prints:', options: ['260', '4', '0', '-252'], answer: 1, why: '260 does not fit in 8 bits; the low 8 bits of 260 are 260 - 256 = 4.' },
      { q: '`int i = -1; unsigned int j = 1; printf("%d", i < j);` prints:', options: ['1', '0', '-1', 'Compile error'], answer: 1, why: 'i is converted to unsigned (4294967295), which is not less than 1, so the comparison is false.' },
      { q: '`float f = 10 / 4; printf("%.1f", f);` prints:', options: ['2.5', '2.0', '3.0', '2'], answer: 1, why: '10 / 4 is integer division = 2; converting 2 to float gives 2.0. The decimals were lost before the conversion.' },
      { q: '`printf("%d", \'\\n\' - \'\\r\');` prints:', options: ['nr', '3', '-3', '0'], answer: 2, why: 'The characters are numbers: 10 - 13 = -3. `%d` prints the number, not the letters.' },
      { q: '`printf("%d", (int)-3.99);` prints:', options: ['-4', '-3', '3', '-3.99'], answer: 1, why: 'Casting a real number to int truncates toward zero: -3.99 -> -3, not -4.' }
    ] },
    { t: 'recap', items: ['A type fixes the **number of bytes** and the interpretation of the bits; sizes on a PC: char 1, short 2, int 4, float 4, double 8, long long 8.', '`sizeof` is evaluated at compile time and never runs its operand; `sizeof(\'A\')` is 4 in C but a `char` variable is 1.', 'n bits give 2^n patterns: unsigned 0..2^n-1, signed -2^(n-1)..2^(n-1)-1.', 'Overflow wraps around like a meter: `unsigned char` 255 + 1 = 0, `signed char` 127 + 1 = -128.', 'Leading `0` means octal, `0x` means hex; `1.2` is double, `1.2f` is float.', 'Characters are small integers (ASCII): `\'a\' - \'A\'` = 32, `\'7\' - \'0\'` = 7.', 'Decimals are approximate: never compare floats with `==`; compare the difference with a tiny limit.', 'Mixed arithmetic: char/short -> int, then lower type climbs to higher; signed vs unsigned -> unsigned.', 'Conversion happens after each operation: `10 / 4` is 2 before it ever becomes a float; a cast to int truncates toward zero.'] }
  ]
};
