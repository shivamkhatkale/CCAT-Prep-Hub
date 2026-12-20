export default {
  id: 'c5',
  title: 'Operators and error types',
  kicker: 'C Programming · Day 5',
  tagline: 'An operator is a tiny instruction (+, ==, &&, ?:) and precedence is the rule that decides who goes first. Learn the ladder once and you can solve any expression, and also tell which of the four kinds of error a broken program has.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is an operator and why does the order matter?' },
    { t: 'p', text: 'An **expression** is a recipe for computing one value: `2 + 3 * 4`. The symbols `+` and `*` are **operators**; the numbers and variables they work on are **operands**. Operators are the verbs of C: add, compare, assign, combine conditions.' },
    { t: 'p', text: 'The big question is: when an expression has several operators, who goes first? In `2 + 3 * 4`, do we add first (giving 20) or multiply first (giving 14)? Mathematics has an answer (multiplication first) and C follows the same idea, but with a much longer ladder, because C has many more operators. That ladder is **precedence**, and the tie-break for equal rungs is **associativity**.' },
    { t: 'analogy', title: 'Think of a school assembly line-up', text: 'Students stand in order of height: taller ones first (higher precedence). Two students of the same height? The teacher decides to check from the left, or from the right (associativity). Parentheses are like the headmaster calling two students out of line together: they are dealt with before anyone else.', map: [['higher precedence', 'taller student, served first'], ['equal precedence', 'same height: look at associativity'], ['left to right', 'teacher walks from the left end'], ['right to left', 'teacher walks from the right end'], ['`( )`', 'headmaster calls them out first']] },
    { t: 'table', title: 'The families of operators', head: ['Family', 'Operators', 'Operands'], rows: [['Arithmetic', '`+  -  *  /  %`', 'two numbers'], ['Relational', '`<  <=  >  >=  ==  !=`', 'two values, gives 1 or 0'], ['Logical', '`&&  ||  !`', 'conditions, gives 1 or 0'], ['Assignment', '`=  +=  -=  *=  /=  %=  <<=  &=`', 'a variable and a value'], ['Increment / decrement', '`++  --`', 'one variable'], ['Bitwise', '`&  |  ^  ~  <<  >>`', 'integers, bit by bit'], ['Conditional', '`? :`', 'three operands'], ['Special', '`,  sizeof  [ ]  ( )  ->  .`', 'varied']] },
    { t: 'p', text: 'Operators are also grouped by how many operands they take: **unary** (one: `-x`, `!x`, `x++`), **binary** (two: `a + b`) and **ternary** (three: `c ? a : b`, the only one in C).' },

    { t: 'h', text: 'Arithmetic operators and the integer-division rules' },
    { t: 'p', text: 'The five arithmetic operators are `+` `-` `*` `/` `%`. The first three behave as you expect. The last two need care, because **integer division throws away the fraction** and `%` gives the **remainder**.' },
    { t: 'analogy', title: 'Think of sharing laddoos', text: '7 laddoos among 2 children: each gets 3, and 1 laddoo is left over. `7 / 2` is the share per child (3, not 3.5) and `7 % 2` is the leftover (1). Division asks "how many full groups?", modulus asks "what is left?"', map: [['`7 / 2`', 'full laddoos each: 3'], ['`7 % 2`', 'laddoos left over: 1'], ['`7 / 2.0`', 'if you cut laddoos in halves: 3.5']] },
    { t: 'code', title: 'Integer and real division', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d %d\n", 7 / 2, 7 % 2);
    printf("%f %f\n", 7 / 2.0, 7.0 / 2);
    int a = 10, b = 3;
    printf("%d %d %f\n", a / b, a % b, (double)a / b);
    printf("%d %d\n", 5 / 2 * 2, 5 * 2 / 2);
    return 0;
}`, out: '3 1\n3.500000 3.500000\n3 1 3.333333\n4 5', explain: ['Both operands are `int`, so the result is an `int`: the fraction is dropped (not rounded): **3**.', 'If **either** operand is a real number, the division is real.', '`5 / 2 * 2`: left to right, (5 / 2) = 2, then 2 * 2 = **4**. But `5 * 2 / 2`: (5 * 2) = 10, then 10 / 2 = **5**. Order changes the answer when integer division is involved.'] },
    { t: 'h3', text: 'Negative numbers: division truncates toward zero' },
    { t: 'p', text: 'Since C99, integer division always **truncates toward zero**: it cuts off the fraction, whichever way that goes. The remainder then follows a simple rule: **`%` takes the sign of the left operand** (the dividend). And the identity `(a / b) * b + a % b == a` always holds.' },
    { t: 'diagram', kind: 'grid', title: 'Signs in division and remainder', caption: 'The quotient is the mathematical result with the fraction chopped; the remainder copies the sign of the FIRST number.', rows: [['7 / 2', '3', '7 % 2', '1'], ['-7 / 2', '-3', '-7 % 2', '-1'], ['7 / -2', '-3', '7 % -2', '1'], ['-7 / -2', '3', '-7 % -2', '-1']], colLabels: ['division', 'quotient', 'modulus', 'remainder'], hl: [[1, 1, 'r'], [1, 3, 'r'], [2, 3, 'g'], [3, 3, 'r']] },
    { t: 'code', title: 'Verify the sign rules', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d %d %d %d\n", 7 / 2, -7 / 2, 7 / -2, -7 / -2);
    printf("%d %d %d %d\n", 7 % 3, -7 % 3, 7 % -3, -7 % -3);
    printf("%d\n", -7 / 2 * 2 + -7 % 2);
    printf("%d\n", -5 % 5);
    return 0;
}`, out: '3 -3 -3 3\n1 -1 1 -1\n-7\n0', explain: ['Quotients: 3.5 chopped toward zero gives 3 or -3, as the sign of the real answer dictates.', 'Remainders: sign follows the **left** operand: `-7 % 3` = -1, `7 % -3` = +1.', 'The check: (-3) * 2 + (-1) = -7: dividend recovered.', 'Any multiple divides evenly: `-5 % 5` is 0.'] },
    { t: 'trap', title: '% works only on integers, and dividing by zero is a crash', text: '`5.5 % 2` is a **compile error**: `%` does not accept floats (use `fmod` from `<math.h>`). Integer `x / 0` or `x % 0` is **undefined behaviour**: on a PC the program crashes at run time (a "run-time error"). Real division by zero is different: `1.0 / 0` gives `inf` on most machines and does not crash.' },
    { t: 'tip', title: 'Everyday uses of % that CCAT loves', text: '`n % 2 == 0` tests even. `n % 10` is the last digit; `n / 10` removes it. `n % 3 == 0` tests divisibility. Wrapping around: `(i + 1) % size` makes an index go 0, 1, 2, ..., size-1, 0, 1, ... like a clock.' },
    { t: 'diagram', kind: 'cycle', title: '(i + 1) % 4 walks round like a clock', center: 'i % 4', nodes: ['0', '1', '2', '3'] },

    { t: 'h', text: 'Precedence and associativity: the ladder' },
    { t: 'p', text: 'Here is the whole precedence chart from highest to lowest. You do not need to memorise 15 rows. Learn the **order of the families**, then the exceptions. The rhyme is: **brackets, unary, multiply, add, shift, compare, equal, bit-and, bit-xor, bit-or, logical-and, logical-or, question, assign, comma.**' },
    { t: 'diagram', kind: 'layers', title: 'The precedence ladder (top binds tightest)', width: 400, side: true, arrows: true, layers: [{ t: '( )  [ ]  .  ->  postfix ++ --', sub: 'left to right', tone: 'g', note: '1  highest' }, { t: 'unary: + -  ! ~  prefix ++ --  * &  sizeof  (cast)', sub: 'right to left', tone: 'b', note: '2' }, { t: '*  /  %', sub: 'left to right', tone: 'y', note: '3' }, { t: '+  -', sub: 'left to right', tone: 'y', note: '4' }, { t: '<<  >>', sub: 'left to right', tone: 'n', note: '5' }, { t: '<  <=  >  >=', sub: 'left to right', tone: 'p', note: '6' }, { t: '==  !=', sub: 'left to right', tone: 'p', note: '7' }, { t: '&   then  ^   then  |', sub: 'left to right', tone: 'n', note: '8, 9, 10' }, { t: '&&   then   ||', sub: 'left to right', tone: 'r', note: '11, 12' }, { t: '?:', sub: 'right to left', tone: 'g', note: '13' }, { t: '=  +=  -=  *=  /=  %= ...', sub: 'right to left', tone: 'b', note: '14' }, { t: ',', sub: 'left to right', tone: 'n', note: '15  lowest' }] },
    { t: 'table', title: 'The same chart as a table', head: ['Level', 'Operators', 'Associativity'], rows: [['1', '`()` `[]` `.` `->` postfix `++` `--`', 'left to right'], ['2', '`+` `-` (unary) `!` `~` prefix `++` `--` `*` (pointer) `&` `sizeof` `(type)`', '**right to left**'], ['3', '`*` `/` `%`', 'left to right'], ['4', '`+` `-`', 'left to right'], ['5', '`<<` `>>`', 'left to right'], ['6', '`<` `<=` `>` `>=`', 'left to right'], ['7', '`==` `!=`', 'left to right'], ['8-10', '`&` then `^` then `|`', 'left to right'], ['11-12', '`&&` then `||`', 'left to right'], ['13', '`? :`', '**right to left**'], ['14', '`=` `+=` `-=` `*=` `/=` `%=` `<<=` `>>=` `&=` `^=` `|=`', '**right to left**'], ['15', '`,`', 'left to right']] },
    { t: 'remember', title: 'Three right-to-left groups', items: ['Unary operators, the conditional `?:` and all assignments associate **right to left**; everything else is left to right.', 'Because of this `a = b = c = 4` means `a = (b = (c = 4))`: all become 4.', 'Postfix `x++` ranks higher than prefix `++x` and `*p`, which is why `*p++` means `*(p++)`.'] },
    { t: 'code', title: 'Same operators, different order', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", 2 + 3 * 4 - 6 / 2);
    printf("%d\n", 10 - 4 - 3);
    printf("%d\n", 100 / 10 / 5);
    printf("%d\n", 2 * 3 % 4);
    printf("%d\n", -2 * -3);
    int u, v, w;
    u = v = w = 4;
    printf("%d %d %d\n", u, v, w);
    return 0;
}`, out: '11\n3\n2\n2\n6\n4 4 4', explain: ['`2 + 3*4 - 6/2` -> 2 + 12 - 3 = **11**: the `*` and `/` run first.', '`10 - 4 - 3` goes left to right: (10 - 4) - 3 = 3, **not** 10 - (4 - 3) = 9.', '`100 / 10 / 5` = (100 / 10) / 5 = 2.', '`2 * 3 % 4`: `*` and `%` are equal, left to right: 6 % 4 = **2**.', '`u = v = w = 4` runs from the right: w = 4, then v = 4, then u = 4.'] },
    { t: 'diagram', kind: 'tree', title: 'How 2 + 3 * 4 is grouped (a tree of the work)', caption: 'The multiplication sits lower in the tree, so it is computed first and its result feeds the addition.', root: { v: '+', tone: 'y', note: 'last: 14', l: { v: '2', tone: 'n' }, r: { v: '*', tone: 'g', note: 'first: 12', l: { v: '3', tone: 'n' }, r: { v: '4', tone: 'n' } } } },
    { t: 'trap', title: 'Precedence is not evaluation order', text: 'Precedence tells you which operands **bind** to which operator. It does **not** say which side is calculated first. In `f() + g()` the compiler may call either function first. Likewise in `i++ + ++i` or `x = x++ + 1` the order of the side effects is not defined: such expressions are **undefined behaviour**, and a good exam option for them is "unpredictable / compiler dependent".' },

    { t: 'h', text: 'Relational operators: comparing values' },
    { t: 'p', text: 'Relational operators compare two values and produce **1 for true and 0 for false**. C has no separate true/false type in the classic form: the result is a plain `int`. Anything non-zero counts as true when tested.' },
    { t: 'code', title: 'True is 1, false is 0', code: String.raw`#include <stdio.h>
int main(void)
{
    int a = 5, b = 3;
    printf("%d %d %d\n", a > b, a == b, a != b);
    printf("%d\n", 10 == 10.0);
    printf("%d\n", 'a' < 'b');
    printf("%d %d\n", (3 > 2) > 1, (1 < 2) < 3);
    return 0;
}`, out: '1 0 1\n1\n1\n0 1', explain: ['Comparison results are the ints 1 and 0.', '`10 == 10.0`: the 10 is converted to double first, so they are equal: 1.', 'Writing `3 > 2 > 1` means exactly `(3 > 2) > 1`, which is `1 > 1` = **0**; it is **not** "3 greater than 2 greater than 1". (We wrote the brackets out because many modern compilers refuse the chained form as suspicious.)', '`1 < 2 < 3` means `(1 < 2) < 3` = `1 < 3` = 1 (true, by luck).'] },
    { t: 'trap', title: '= versus ==', text: '`if (x = 5)` is legal: it **assigns** 5 to x and then tests the value 5, which is true. So the branch always runs. And `if (x = 0)` always fails (0 is false) and also wipes x to 0. The compiler gives at most a warning. When CCAT shows `=` inside an `if`, trace it as assignment.' },
    { t: 'code', title: 'The = inside if', code: String.raw`#include <stdio.h>
int main(void)
{
    int f = 0;
    if (f = 5)
        printf("assign %d\n", f);
    int g = 3;
    if (g = 0)
        printf("never\n");
    else
        printf("else g=%d\n", g);
    return 0;
}`, out: 'assign 5\nelse g=0', explain: ['`f = 5` has the value 5, which is true, so the first branch runs and f is now 5.', '`g = 0` has the value 0, so the else branch runs, and g has been overwritten with 0.'] },

    { t: 'h', text: 'Logical operators and short-circuit evaluation' },
    { t: 'p', text: 'Logical operators combine conditions. `&&` (AND) is true only if **both** sides are true. `||` (OR) is true if **at least one** side is true. `!` (NOT) flips true and false. Each gives exactly **1 or 0**.' },
    { t: 'diagram', kind: 'grid', title: 'Truth table (0 = false, 1 = true)', rows: [[0, 0, 0, 0, 1], [0, 1, 0, 1, 1], [1, 0, 0, 1, 0], [1, 1, 1, 1, 0]], colLabels: ['A', 'B', 'A&&B', 'A||B', '!A'], hl: [[3, 2, 'g'], [0, 3, 'r'], [0, 2, 'r'], [1, 2, 'r'], [2, 2, 'r']] },
    { t: 'p', text: 'Now the key idea: **short-circuit**. C evaluates `&&` and `||` from left to right and **stops as soon as the answer is known**. The right side is not even executed. This matters whenever the right side has a side effect such as `++` or an assignment.' },
    { t: 'compare', cols: [{ title: 'A && B', tone: 'g', items: ['If A is **false**, the answer must be false.', 'B is **skipped**.', 'Only when A is true is B evaluated.'] }, { title: 'A || B', tone: 'b', items: ['If A is **true**, the answer must be true.', 'B is **skipped**.', 'Only when A is false is B evaluated.'] }] },
    { t: 'diagram', kind: 'flow', title: 'Short-circuit for  i++ && j++  with i = 0', dir: 'h', cols: 4, nodes: [{ t: 'Evaluate left: i++', sub: 'value 0, then i becomes 1', tone: 'b' }, { t: 'Left is false (0)', sub: 'AND cannot be true', tone: 'r', in: 'decide' }, { t: 'Skip right side', sub: 'j++ never runs', tone: 'y', in: 'skip' }, { t: 'Result 0', sub: 'j unchanged', tone: 'g', in: 'done' }] },
    { t: 'code', title: 'Which side effects really happen', code: String.raw`#include <stdio.h>
int main(void)
{
    int i = 0, r;
    r = i++ && i++;
    printf("%d %d\n", r, i);
    i = 1;
    r = i++ || i++;
    printf("%d %d\n", r, i);
    int p = 0, q = 0;
    if (p++ && q++) { }
    printf("%d %d\n", p, q);
    p = 1; q = 0;
    if (p++ || q++) { }
    printf("%d %d\n", p, q);
    return 0;
}`, out: '0 1\n1 2\n1 0\n2 0', explain: ['`i++ && i++` with i = 0: left is 0 (false) so the right is **skipped**. r = 0, i = 1 (only one increment).', '`i++ || i++` with i = 1: left is 1 (true) so the right is skipped. r = 1, i = 2.', 'In the `if`, `p++` gives 0, so `q++` never runs: p = 1, q = 0.', 'With p = 1 the left of `||` is true, so `q++` is skipped: p = 2, q = 0.'] },
    { t: 'code', title: 'Short-circuit as a safety guard', code: String.raw`#include <stdio.h>
int main(void)
{
    int q = 0;
    printf("%d\n", q && 1 / q);
    printf("%d\n", 5 > 3 || 1 / 0 > 0);
    printf("%d %d %d\n", !5, !0, !!7);
    printf("%d %d\n", 5 && 3, 5 & 3);
    return 0;
}`, out: '0\n1\n0 1 1\n1 1', explain: ['`q && 1 / q`: q is 0, so the dangerous division by zero is **never performed**. Programmers rely on this: `if (p != NULL && p->x > 0)`.', 'Same story for `||` with a true left side.', '`!` turns any non-zero into 0 and 0 into 1; `!!7` is the way to normalise to 1.', 'Careful: `5 && 3` is a logical AND (1) while `5 & 3` is a **bitwise** AND of the bits 101 and 011, which is 001 = 1. The two happen to agree here; for `4 && 3` vs `4 & 3` they differ (1 vs 0).'] },
    { t: 'trap', title: 'Logical && is not bitwise &', text: '`4 && 3` is 1 (both non-zero, so true). `4 & 3` is 0 (bits 100 and 011 share nothing). One extra character changes the answer. Similarly `!x == 0` means `(!x) == 0` because `!` binds tighter than `==`: it is not "x is not equal to 0".' },

    { t: 'h', text: 'Assignment and compound assignment' },
    { t: 'p', text: 'The single `=` copies the value on the right into the variable on the left. It is an **operator**, so it produces a value too: the value that was stored. That is what makes chains like `a = b = 4` and tests like `if (x = 5)` possible.' },
    { t: 'p', text: 'Compound assignment is a shortcut: `x += 5` means `x = x + 5`. The family: `+=  -=  *=  /=  %=  <<=  >>=  &=  ^=  |=`. There is one subtle thing: the **entire right side is calculated first**, as if in brackets.' },
    { t: 'code', title: 'The right side is one block', code: String.raw`#include <stdio.h>
int main(void)
{
    int c = 10;
    c += 5;  c -= 3;  c *= 2;  c /= 5;  c %= 3;
    printf("%d\n", c);
    int m = 10;
    m *= 2 + 3;
    printf("%d\n", m);
    int u = 7;
    u /= 2.0;
    printf("%d\n", u);
    int w = 2;
    w <<= 3;
    printf("%d\n", w);
    return 0;
}`, out: '1\n50\n3\n16', explain: ['The chain goes 10, 15, 12, 24, then `/= 5` gives 4 (24 / 5 truncates), then `%= 3` gives 4 % 3 = **1**.', '`m *= 2 + 3` is `m = m * (2 + 3)` = 10 * 5 = **50**, not 10 * 2 + 3 = 23.', '`u /= 2.0` computes 7 / 2.0 = 3.5 and then stores it into an `int`, truncating to **3**.', '`w <<= 3` shifts left three places: 2 x 2^3 = 16.'] },

    { t: 'h', text: 'The conditional (ternary) operator ? :' },
    { t: 'p', text: 'The only operator with three operands. `condition ? valueIfTrue : valueIfFalse` is a short way to write an `if ... else` that **produces a value**. Only the chosen branch is evaluated.' },
    { t: 'code', title: 'Choosing a value in one line', code: String.raw`#include <stdio.h>
int main(void)
{
    int m = 3, n = 4;
    int bigger = m > n ? m : n;
    printf("%d\n", bigger);
    int g = 15;
    printf("%s\n", g % 2 == 0 ? "even" : "odd");
    printf("%d\n", 5 > 3 ? 2 < 1 ? 7 : 8 : 9);
    int e = 0;
    printf("%d\n", e ? 1 : e == 0 ? 2 : 3);
    return 0;
}`, out: '4\nodd\n8\n2', explain: ['It picks the larger of two numbers without an `if`.', 'It can choose between two strings, too.', 'Nested ternaries group from the **right**: `a ? (b ? 7 : 8) : 9`. Here 5 > 3 is true, then 2 < 1 is false, so the answer is **8**.', 'With e = 0: `e` is false, so evaluate the third part `e == 0 ? 2 : 3` = **2**.'] },
    { t: 'tip', title: 'Read nested ternaries as an if-else ladder', text: '`a ? b : c ? d : e` is "if a then b, else if c then d, else e". Work from the left, take the first branch whose condition is true.' },

    { t: 'h', text: 'The comma operator and sizeof' },
    { t: 'h3', text: 'Comma: evaluate all, keep the last' },
    { t: 'p', text: 'The comma operator evaluates its left side, discards the value, then evaluates its right side and keeps **that** value. It has the **lowest** precedence of all operators, so brackets are needed to use its value. A comma between function arguments or between declarations is a separator, **not** this operator.' },
    { t: 'code', title: 'The comma twister', code: String.raw`#include <stdio.h>
int main(void)
{
    int a, b;
    a = (2, 3);
    b = (5, ++a);
    printf("a = %d  b = %d\n", a, b);
    int t = (1, 2, 3);
    printf("%d\n", t);
    int k;
    k = 1, 2, 3;
    printf("%d\n", k);
    return 0;
}`, out: 'a = 4  b = 4\n3\n1', explain: ['`(2, 3)` evaluates 2, drops it, and keeps 3: a = 3.', '`(5, ++a)`: a becomes 4 and the value 4 is kept: b = 4. So a = 4, b = 4.', '`(1, 2, 3)` keeps the last: 3.', 'Without brackets, `k = 1, 2, 3;` parses as `(k = 1), 2, 3` because `=` outranks the comma: k is **1**.'] },
    { t: 'h3', text: 'sizeof: an operator that asks the compiler' },
    { t: 'p', text: '`sizeof` gives the number of bytes of a type or of the type of an expression. It is decided **at compile time**, so the expression inside is **not executed**. It has the same high priority as other unary operators.' },
    { t: 'code', title: 'sizeof never runs its operand', code: String.raw`#include <stdio.h>
int main(void)
{
    int z = 5;
    printf("%d %d\n", (int)sizeof(z++), z);
    printf("%d %d %d\n", (int)sizeof(int),
           (int)sizeof(3 + 4.5), (int)sizeof(z));
    return 0;
}`, out: '4 5\n4 8 4', explain: ['`z++` is not executed: z stays 5.', '`3 + 4.5` is int + double = double: 8 bytes.'] },
    { t: 'diagram', kind: 'seq', title: 'x = (a, b, c): what the comma operator does', actors: ['Left of comma', 'Right of comma', 'Variable x'], step: 46, msgs: [{ from: 0, to: 0, t: 'evaluate a, throw result away' }, { from: 0, to: 1, t: 'sequence point: go on' }, { from: 1, to: 2, t: 'value of c is stored', dashed: true }] },

    { t: 'h', text: 'The four kinds of error' },
    { t: 'p', text: 'A program can go wrong at four different moments. Knowing which moment tells you who complained and how to fix it.' },
    { t: 'diagram', kind: 'flow', title: 'Where each error appears on the journey', dir: 'h', cols: 4, nodes: [{ t: 'Compile-time', sub: 'compiler reads the source', tone: 'y' }, { t: 'Link-time', sub: 'linker joins object files', tone: 'b', in: 'if compile ok' }, { t: 'Run-time', sub: 'program is running', tone: 'r', in: 'if link ok' }, { t: 'Logical', sub: 'runs fine, answer is wrong', tone: 'p', in: 'no message' }] },
    { t: 'table', head: ['Error', 'Who detects it', 'Example', 'What you see'], rows: [['**Syntax / compile-time**', 'Compiler', 'missing `;`, unmatched `{`, undeclared variable, `5.5 % 2`, wrong spelling of a keyword', 'Error message with a line number; no program is produced'], ['**Linker**', 'Linker', 'calling a function that has no body (`add(2,3)` with no `add` anywhere), misspelling `main` as `Main`', '"undefined reference to ..." and no executable'], ['**Run-time**', 'Operating system / CPU while running', 'divide by zero, wild pointer, array way out of range, running out of memory', 'Crash ("segmentation fault", "floating point exception") or garbage'], ['**Logical**', 'Nobody - only you', 'using `+` instead of `-`, `=` instead of `==`, loop off by one, wrong formula', 'The program runs but prints the **wrong answer**']] },
    { t: 'code', title: 'A syntax error (shown, not run)', noRun: true, code: String.raw`int main(void)
{
    int a = 5
    printf("%d", a);
    return 0;
}`, explain: ['No semicolon after `5`: the compiler reports "expected ;" and stops. No executable is created at all.', 'Other typical compile errors: using a variable that was never declared, assigning to a constant, a `%` on a float.'] },
    { t: 'code', title: 'A run-time error (shown, not run)', noRun: true, code: String.raw`int a = 10, b = 0;
printf("%d", a / b);   /* integer divide by zero */`, explain: ['This **compiles** and **links** perfectly. Only when it runs does the CPU refuse to divide by zero, and the program is stopped by the operating system. The exact message depends on the system, so the code is not run here.'] },
    { t: 'code', title: 'A logical error (runs, but is wrong)', code: String.raw`#include <stdio.h>
int main(void)
{
    int a = 4, b = 6;
    printf("average = %d\n", a + b / 2);
    printf("fixed   = %d\n", (a + b) / 2);
    return 0;
}`, out: 'average = 7\nfixed   = 5', explain: ['No complaint from any tool, but `a + b / 2` is 4 + 3 = 7 because of precedence. The programmer wanted `(a + b) / 2`.', 'Only testing and careful tracing find logical errors.'] },
    { t: 'trap', title: 'A missing function body is NOT a compile error', text: 'If `add` is declared (prototype) but never defined, the compiler is satisfied and **the linker** fails with "undefined reference". The opposite also matters: a call to a function that is not declared at all can be a compile warning or error depending on the standard. Likewise, a warning is not an error: the build still produces a program.' },
    { t: 'remember', title: 'Quick sorting rule for MCQs', items: ['Message appears **before** the program starts, with a line number: compile-time (syntax).', 'Message says "undefined reference" / "unresolved external": **linker**.', 'Program starts, then crashes or stops: **run-time**.', 'Program finishes normally but the result is wrong: **logical**.', 'Warnings do not stop the build.'] },

    { t: 'h', text: 'Worked twisters: solve them the exam way' },
    { t: 'example', title: 'The sizeof twister', q: '`char ch = 65; int x = 9; printf("%d, %d,", sizeof(ch), sizeof(\'A\')); printf("%d, %d,", sizeof(65), sizeof(++x)); printf("%d", x);` What is printed (64-bit PC)?', steps: ['`sizeof(ch)`: a char variable is **1** byte.', '`sizeof(\'A\')`: a character constant is an `int` in C: **4**.', '`sizeof(65)`: an int constant: **4**.', '`sizeof(++x)`: the type of `++x` is int: **4**, and the `++` is never executed.', 'x remains **9**.'], answer: '`1, 4, 4, 4, 9`' },
    { t: 'example', title: 'The character-difference twister', q: '`printf("%d", \'\\n\' - \'\\r\');`', steps: ['`\'\\n\'` is the character with ASCII code 10.', '`\'\\r\'` is code 13.', '`%d` prints a number: 10 - 13.'], answer: '`-3`   (not "nr", not 3)' },
    { t: 'example', title: 'The x*x/x twister', q: '`int x = 300; printf("%u", x * x / x);`', steps: ['Evaluate left to right: `x * x` = 90000.', 'With a 4-byte int that fits (the limit is about 2.1 billion).', '`90000 / 300` = 300.'], answer: '`300`. (On an old 2-byte int the product would overflow, but on a modern compiler it does not.)' },
    { t: 'code', title: 'Same four twisters, verified together', code: String.raw`#include <stdio.h>
int main(void)
{
    char ch = 65;
    int x = 9;
    printf("%d,%d,", (int)sizeof(ch), (int)sizeof('A'));
    printf("%d,%d,", (int)sizeof(65), (int)sizeof(++x));
    printf("%d\n", x);
    printf("%d\n", '\n' - '\r');
    int y = 300;
    printf("%u\n", y * y / y);
    int a, b;
    a = (2, 3);
    b = (5, ++a);
    printf("a = %d b = %d\n", a, b);
    return 0;
}`, out: '1,4,4,4,9\n-3\n300\na = 4 b = 4', explain: ['All four classic results appear exactly as traced above.'] },
    { t: 'p', text: 'One more family: combining everything. When an expression has relational, arithmetic and logical operators together, apply the ladder: **arithmetic first, then comparisons, then `&&`, then `||`, then assignment**.' },
    { t: 'code', title: 'A mixed expression', code: String.raw`#include <stdio.h>
int main(void)
{
    printf("%d\n", 2 + 3 > 4 && 6 - 1 < 5);
    printf("%d\n", 17 % 5 * 2 + 17 / 5);
    int a = 1, b = 2;
    int c = a++ + b--;
    printf("%d %d %d\n", c, a, b);
    printf("%d\n", (1, 2) + (3, 4));
    return 0;
}`, out: '0\n7\n3 2 1\n6', explain: ['`2 + 3 > 4` is 5 > 4 = 1; `6 - 1 < 5` is 5 < 5 = 0. So 1 && 0 = **0**.', '`17 % 5 * 2 + 17 / 5` = (2 * 2) + 3 = **7**.', '`a++ + b--` uses the old values 1 and 2: c = 3. Then a becomes 2 and b becomes 1.', '`(1,2) + (3,4)` = 2 + 4 = 6.'] },

    { t: 'exam', text: 'Operator questions come in five patterns: (1) **precedence/associativity** (`10 - 4 - 3`, `2 + 3 * 4`); (2) **integer division and %** with negatives; (3) **short-circuit** side effects (`i++ && j++`); (4) **= versus ==**, `sizeof` and comma twisters; (5) **error classification** (compile vs link vs run vs logical). Method: write the expression, put brackets according to the ladder, then evaluate the innermost bracket first, **one step at a time**, writing the new values of variables. Never skip writing an updated variable. Budget: 45 seconds each.' },
    { t: 'quiz', items: [
      { q: '`printf("%d", 5 - 6 + 7);` prints:', options: ['-8', '6', '7', '18'], answer: 1, why: '`-` and `+` have equal precedence and run left to right: (5 - 6) + 7 = 6. Option -8 comes from the wrong grouping 5 - (6 + 7).' },
      { q: 'What is `-7 % 3` in C?', options: ['2', '-2', '-1', '1'], answer: 2, why: 'Division truncates toward zero: -7 / 3 = -2. The remainder satisfies (-2) * 3 + r = -7, so r = -1. The sign of the result follows the left operand.' },
      { q: '`int i = 0, r; r = i++ && i++; printf("%d %d", r, i);` prints:', options: ['0 1', '0 2', '1 2', '1 1'], answer: 0, why: '`i++` yields 0 (false) and sets i to 1. `&&` short-circuits, so the second `i++` never runs. r = 0, i = 1.' },
      { q: '`int a = (2, 3); int b = (5, ++a); printf("%d %d", a, b);` prints:', options: ['3 5', '4 5', '4 4', 'Compile error'], answer: 2, why: '`(2, 3)` keeps 3, so a = 3. `(5, ++a)` increments a to 4 and keeps 4, so b = 4.' },
      { q: '`printf("%d", 3 > 2 > 1);` prints:', options: ['1', '0', '3', 'Compile error'], answer: 1, why: 'It groups as (3 > 2) > 1, i.e. 1 > 1, which is false: 0. C has no chained comparison.' },
      { q: 'Which is a **linker** error?', options: ['Missing semicolon', 'Calling a function that is declared but never defined', 'Dividing by zero at run time', 'Using the wrong formula'], answer: 1, why: 'A declaration satisfies the compiler, but the linker cannot find the function body: "undefined reference". The others are compile-time, run-time and logical respectively.' },
      { q: '`int x = 0; if (x = 5) printf("A"); else printf("B");` prints:', options: ['A', 'B', 'AB', 'Compile error'], answer: 0, why: '`x = 5` is an assignment whose value is 5 (true), so the first branch runs. It is a common typo for `==`.' },
      { q: '`int z = 5; printf("%d %d", sizeof(z++), z);` prints (4-byte int):', options: ['4 6', '4 5', '5 5', '1 5'], answer: 1, why: '`sizeof` does not evaluate its operand, so z is not incremented. sizeof an int is 4, and z is still 5.' }
    ] },
    { t: 'recap', items: ['Precedence ladder: **( ) [ ] postfix**, then **unary**, `* / %`, `+ -`, shifts, `< <= > >=`, `== !=`, `&`, `^`, `|`, `&&`, `||`, `?:`, assignment, comma.', 'Unary, `?:` and assignment associate **right to left**; all others left to right: `10 - 4 - 3` = 3 and `a = b = 4` sets both.', 'Integer division chops toward zero (`-7 / 2` = -3); `%` takes the sign of the **left** operand (`-7 % 3` = -1); `%` is not for floats; `x / 0` crashes at run time.', 'Relational and logical operators give **1 or 0**; `3 > 2 > 1` is `(3 > 2) > 1` = 0.', '`&&` and `||` **short-circuit**: the right side is skipped when the left decides the answer, so its `++` never happens.', '`=` assigns and returns the value: `if (x = 5)` is always true; `x += y` is `x = x + y`, with the whole right side calculated first.', 'The ternary `c ? a : b` evaluates only the chosen branch; the comma operator keeps the **last** value; `sizeof` is compile-time and does not run its operand.', 'Errors: **compile-time** (syntax, grammar), **link-time** (undefined reference), **run-time** (crash while running), **logical** (wrong answer, no message).'] }
  ]
};
