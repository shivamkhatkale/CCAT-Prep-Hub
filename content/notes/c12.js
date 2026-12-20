export default {
  id: 'c12',
  title: 'Double pointers and indirection',
  kicker: 'C Programming · Pointers, level 2',
  tagline: "A pointer can point to another pointer, and that single idea explains how a function can change the caller's pointer, how const guards work, and why one famous CCAT twister prints 0 -1 -1.",
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What is indirection, and why do we need more than one level?' },
    { t: 'p', text: "In the last topic you learned that a pointer is a variable that holds an address, and that `*p` means 'go to that address and use what is there'. Following one address like this is called **indirection**: instead of reaching the data directly, you reach it **through** something else." },
    { t: 'p', text: "Here is the new thought. A pointer is itself a variable, so it lives in memory too, so it **has an address of its own**. And anything that has an address can be pointed at. A pointer that holds the address of another pointer is called a **pointer to pointer**, or a **double pointer**." },
    { t: 'analogy', title: 'The treasure hunt with chits', text: "You are playing a treasure hunt. Chit 1 does not show the treasure; it says 'go to the water tank and read the chit there'. The chit at the water tank says 'the treasure is in the library'. You followed **two** hops before touching the treasure. Each chit is a pointer. A chain of chits is a chain of indirection.", map: [['treasure (an int)', 'the actual data'], ['chit at the water tank (`int *p`)', 'a pointer to the data'], ['chit 1 (`int *​*pp`)', 'a pointer to the pointer'], ['reading a chit and walking', 'one star `*`']] },
    { t: 'h3', text: 'Why would a program need this?' },
    { t: 'list', items: ["**To let a function change a caller's pointer.** C copies every argument. To change an `int` you pass its address (`int *`). To change an `int *` you must pass **its** address (`int *​*`). This is the number one use.", "**Dynamic allocation helpers.** A function that calls `malloc` and hands the new block back through an argument needs `int *​*`.", "**Tables of strings and 2-D data.** `char *​*argv` is an array of pointers to strings; you will meet it again in later topics.", "**Linked lists and trees.** Inserting at the head of a list means changing the `head` pointer, which again needs a pointer to a pointer."] },

    { t: 'h', text: 'Declaring and drawing a pointer to pointer' },
    { t: 'p', text: "Each extra star in a declaration adds one level. Read the declaration from the name outward, right to left." },
    { t: 'table', title: 'Reading declarations', head: ['Declaration', 'Say it as', 'It holds'], rows: [['`int x`', 'x is an int', 'a number'], ['`int *p`', 'p is a pointer to int', 'address of an int'], ['`int *​*pp`', 'pp is a pointer to (pointer to int)', 'address of an `int *` variable'], ['`int *​**ppp`', 'ppp is a pointer to pointer to pointer to int', 'address of an `int *​*` variable']] },
    { t: 'code', title: 'Two hops to the data', code: `int x = 10;
int *p = &x;       /* p holds the address of x   */
int **pp = &p;     /* pp holds the address of p  */
printf("%d %d %d\\n", x, *p, **pp);
**pp = 99;         /* write through two hops     */
printf("%d\\n", x);`, out: `10 10 10\n99`, explain: ["`&x` is an `int *`, so it fits in `p`. `&p` is an `int **`, so it fits in `pp`. The types must match level for level.", "`*pp` goes one hop and gives `p` itself. `**pp` goes a second hop and gives `x`.", "`**pp = 99;` writes into `x`, even though we never wrote the name `x` or `p` in that line."] },
    { t: 'diagram', kind: 'memory', title: 'x, p and pp in memory', caption: 'Each variable has its own address. pp points to p, p points to x. Two arrows, two hops.', cells: [{ name: 'x', val: '10', addr: '0x1000', tone: 'g' }, { name: 'p', val: '0x1000', addr: '0x1008', tone: 'b' }, { name: 'pp', val: '0x1008', addr: '0x1010', tone: 'p' }], arrows: [{ from: 1, to: 0, label: 'p -> x' }, { from: 2, to: 1, label: 'pp -> p' }] },
    { t: 'p', text: "Notice that `pp` stores the address `0x1008`, which is where `p` lives, not where `x` lives. That is exactly why `*pp` gives you `p` (a pointer value, `0x1000`) and not `x`." },
    { t: 'table', title: 'Every expression you can write with these three variables', head: ['Expression', 'Type', 'Value in the diagram'], rows: [['`x`', 'int', '10'], ['`&x`', 'int *', '0x1000'], ['`p`', 'int *', '0x1000'], ['`*p`', 'int', '10'], ['`&p`', 'int **', '0x1008'], ['`pp`', 'int **', '0x1008'], ['`*pp`', 'int *', '0x1000 (this is p)'], ['`*​*pp`', 'int', '10 (this is x)'], ['`&pp`', 'int ***', '0x1010']] },
    { t: 'remember', title: 'The matching rule', items: ['`&` adds one star to the type; `*` removes one star.', '`*pp` is the **same thing as** `p`. `*​*pp` is the **same thing as** `*p` and as `x`.', 'The star count you write in an expression can never exceed the star count in the declaration.'] },
    { t: 'code', title: 'Re-aiming a pointer through the double pointer', code: `int x = 10, y = 20;
int *p = &x;
int **pp = &p;
*pp = &y;          /* change what p points to  */
printf("%d %d\\n", *p, x);
**pp = 21;         /* now writes into y        */
printf("%d %d\\n", x, y);`, out: `20 10\n10 21`, explain: ["`*pp = &y;` means exactly the same as `p = &y;`, because `*pp` is `p`. Now `p` points at `y`, so `*p` is 20 while `x` is untouched at 10.", "`**pp = 21;` follows pp to p, then p to y, and writes 21 into `y`. So x is still 10 and y is 21."] },
    { t: 'h', text: 'Following a chain: three levels and beyond' },
    { t: 'p', text: "C does not limit how many stars you may use, but real programs rarely go past three. The idea never changes: each `*` in an expression follows exactly one arrow." },
    { t: 'diagram', kind: 'memory', title: 'A three-level chain', caption: 'ppp -> pp -> p -> x. Writing ***ppp follows three arrows.', cells: [{ name: 'x', val: '10', addr: '0x100', tone: 'g' }, { name: 'p', val: '0x100', addr: '0x108', tone: 'b' }, { name: 'pp', val: '0x108', addr: '0x110', tone: 'y' }, { name: 'ppp', val: '0x110', addr: '0x118', tone: 'p' }], arrows: [{ from: 3, to: 2, label: 'ppp' }, { from: 2, to: 1, label: 'pp' }, { from: 1, to: 0, label: 'p' }] },
    { t: 'diagram', kind: 'flow', title: 'What ***ppp does, hop by hop', dir: 'h', cols: 4, nodes: [{ t: 'ppp', sub: '0x110', tone: 'p' }, { t: '*ppp', sub: 'is pp = 0x108', tone: 'y', in: 'hop 1' }, { t: '**ppp', sub: 'is p = 0x100', tone: 'b', in: 'hop 2' }, { t: '***ppp', sub: 'is x = 10', tone: 'g', in: 'hop 3' }] },
    { t: 'code', title: 'The sizes in a chain', code: `int x = 10;
int *p = &x;
int **pp = &p;
int ***ppp = &pp;
printf("%d %d %d\\n", (int)sizeof(p),
       (int)sizeof(pp), (int)sizeof(ppp));
printf("%d %d %d\\n", (int)sizeof(*pp),
       (int)sizeof(**pp), (int)sizeof(***ppp));`, out: `8 8 8\n8 4 4`, explain: ["Every pointer, at every level, is 8 bytes on a 64-bit compiler, because it stores one address.", "`*pp` is `p`, a pointer, so 8. `**pp` is `x`, an int, so 4. `***ppp` is also `x`, so 4."] },
    { t: 'trap', title: 'sizeof counts what the expression IS, not how many hops it took', text: "A common CCAT trap prints `sizeof(*​*pp)` and offers 8 as the tempting answer because 'it is a double pointer'. But `*​*pp` has already followed both arrows and **is an int**, so the answer is 4. Always peel the stars first, then look at the type that is left." },

    { t: 'h', text: 'Changing a pointer from inside a function' },
    { t: 'p', text: "C is strictly pass by value: a function gets a **copy** of each argument. You already know that swapping two `int`s needs their addresses. Now the thing you want to change is a pointer, so the same rule gives a new level: you must send the **address of the pointer**." },
    { t: 'compare', cols: [{ title: 'void setp(int *p)', tone: 'r', items: ['Receives a **copy** of the pointer.', '`p = &y;` re-aims the copy only.', 'The caller\'s pointer is **unchanged**.'] }, { title: 'void setpp(int **pp)', tone: 'g', items: ['Receives the **address** of the caller\'s pointer.', '`*pp = &y;` writes into the caller\'s pointer.', 'The caller\'s pointer **changes**.'] }] },
    { t: 'code', title: 'Same job, two versions', code: `void setp(int *p)
{
    static int y = 99;
    p = &y;
}
void setpp(int **pp)
{
    static int y = 99;
    *pp = &y;
}
int main(void)
{
    int z = 1;
    int *r = &z;
    setp(r);
    printf("%d\\n", *r);
    setpp(&r);
    printf("%d\\n", *r);
    return 0;
}`, out: `1\n99`, explain: ["`y` is `static` so it survives after the function returns (a plain local would be dangling).", "`setp(r)` copies the address held in `r` into a parameter `p`. Changing `p` does nothing to `r`. So `*r` is still `z`, which is 1.", "`setpp(&r)` passes the address of `r`. `*pp = &y;` writes into `r` itself. Now `r` points to `y` and `*r` is 99."] },
    { t: 'diagram', kind: 'seq', title: 'setpp(&r): the caller\'s pointer really moves', actors: ['main()', 'setpp()'], step: 48, msgs: [{ from: 0, to: 1, t: 'passes &r', note: 'pp = &r' }, { from: 1, to: 1, t: '*pp = &y', note: 'writes into r' }, { from: 1, to: 0, t: 'returns', dashed: true }, { from: 0, to: 0, t: 'r now points to y' }] },
    { t: 'diagram', kind: 'stack', title: 'Why setp(r) fails: it edits its own copy', topLabel: 'TOP', items: [{ t: 'setp()', sub: 'p = copy of r, then p = &y (lost)', tone: 'r' }, { t: 'main()', sub: 'r still points to z', tone: 'g' }] },
    { t: 'p', text: "The mental model is simple. Whatever you want a function to change, send the address of **that thing**. An `int` -> send `int *`. An `int *` -> send `int *​*`. A `char *` -> send `char *​*`. The thing and the function's parameter differ by exactly one star." },
    { t: 'code', title: 'A function that hands back newly allocated memory', code: `void alloc(int **pp)
{
    *pp = malloc(sizeof(int));
    **pp = 42;
}
int main(void)
{
    int *m = NULL;
    alloc(&m);
    printf("%d\\n", *m);
    free(m);
    return 0;
}`, out: `42`, explain: ["`m` starts as `NULL`. `alloc(&m)` gives the function the address of `m`.", "`*pp = malloc(...)` stores the new block's address into `m`. `**pp = 42` writes 42 into that block.", "Without the extra star the new address would be stored in a copy and leaked."] },
    { t: 'trap', title: 'Forgetting the extra star = a silent bug', text: "`void alloc(int *p) { p = malloc(4); }` compiles without any error. It simply allocates memory, stores the address in a throw-away copy, and leaks it. The caller still has `NULL`, and using it crashes. CCAT writes this as 'what is wrong with this function?'." },
    { t: 'code', title: 'Reading and using a double pointer parameter', code: `int sq(int **q)
{
    int a = **q * (**q);
    return a;
}
int main(void)
{
    int a = 3;
    int *p = &a;
    printf("%d\\n", sq(&p));
    return 0;
}`, out: `9`, explain: ["`&p` is an `int **`, which matches the parameter `q`.", "`**q` is the value 3, so `**q * **q` is 9.", "`*p * *p` would not work inside `sq`, because `p` is a local of `main`, not visible there. Only `q` is in scope."] },

    { t: 'h', text: 'Pointer arithmetic and returning pointers' },
    { t: 'p', text: "Pointer arithmetic follows one formula: the new address is the old address plus **n times the size of the thing pointed to**. So `p+1` on an `int *` moves 4 bytes; on a `char *` it moves 1; on an `int *​*` it moves 8, because the thing pointed to is itself a pointer." },
    { t: 'table', title: 'The three increment rules to remember', head: ['Written as', 'Meaning', 'Does it change p?'], rows: [['`p + 1`', 'address one element ahead', 'No, p stays the same'], ['`p++`', 'use p, then move it', 'Yes, after the value is used'], ['`++p`', 'move it, then use it', 'Yes, before the value is used']] },
    { t: 'code', title: 'Stepping through an int array and a char view of it', code: `int arr[4] = {1, 2, 3, 4};
int *q = arr;
printf("%d %d\\n",
  (int)((char *)(q + 1) - (char *)q),
  (int)((char *)(q + 3) - (char *)q));
q++;
printf("%d %d\\n", *q, *(q + 1));`, out: `4 12\n2 3`, explain: ["Cast to `char *` so that subtraction counts single bytes. `q+1` is 4 bytes ahead, `q+3` is 12 bytes ahead.", "`q++` moves `q` to `arr[1]`. Then `*q` is 2 and `*(q+1)` is 3."] },
    { t: 'p', text: "A function may also **return** a pointer. This is fine as long as the address it returns is still valid after the function ends. A pointer into the caller's data, a `static` variable or heap memory is fine. The address of an ordinary local is not." },
    { t: 'code', title: 'Returning a pointer safely', code: `int *pick(int *a, int *b)
{
    return *a > *b ? a : b;
}
int main(void)
{
    int x = 10, y = 20;
    int *big = pick(&x, &y);
    *big = 0;
    printf("%d %d\\n", x, y);
    return 0;
}`, out: `10 0`, explain: ["`pick` returns the address of whichever variable is larger. That address belongs to `main`, so it stays valid.", "`*big = 0;` writes into `y`, the larger one. So the output is `10 0`."] },
    { t: 'trap', title: 'A pointer to a local that has died', text: "If `pick` had a local `int t` and returned `&t`, the pointer would be dangling the moment the function returned. The honest answer to such a CCAT question is 'undefined behaviour', never 'prints the right value'. Address of a local: never return it." },

    { t: 'h', text: 'void pointers and NULL' },
    { t: 'p', text: "Every pointer type tells the compiler how many bytes to read when you follow it. A `void *` is the **generic** pointer: it can hold the address of anything, but it has no idea how many bytes to read. Therefore you can never write `*vp` directly. You must first **cast** it to a real type." },
    { t: 'code', title: 'One void pointer, three different targets', code: `void *vp = NULL;
char ch = 'S', *cp = "bookmark";
int j = 1;
vp = &ch;
printf("%c", *(char *)vp);
vp = &j;
printf("%d", *(int *)vp);
vp = cp;
printf("%s\\n", (char *)vp + 3);`, out: `S1kmark`, explain: ["`*(char *)vp` first converts `vp` to `char *` (read 1 byte), then follows it: S.", "`*(int *)vp` reads 4 bytes as an int: 1.", "`(char *)vp + 3` is the address of the 4th letter of the string. `%s` prints from there to the terminator: `kmark`. The cast binds tighter than the `+ 3`."] },
    { t: 'diagram', kind: 'memory', title: 'The same bytes, read by different casts', caption: 'The int 65 is stored as 41 00 00 00 on a normal PC. A char cast sees only the first byte.', cells: [{ name: 'byte 0', val: '0x41', tone: 'g' }, { name: 'byte 1', val: '0x00', tone: 'n' }, { name: 'byte 2', val: '0x00', tone: 'n' }, { name: 'byte 3', val: '0x00', tone: 'n' }, { name: 'vp', val: '-> byte 0', tone: 'p' }], arrows: [{ from: 4, to: 0, label: 'void *vp' }] },
    { t: 'code', code: `int n = 65;
void *vp = &n;
printf("%d %c\\n", *(int *)vp, *(char *)vp);`, out: `65 A`, explain: ["As an int the four bytes mean 65. As a char the first byte, 0x41, means the letter A.", "This reading of the first byte relies on a little-endian PC, which is what you get on almost every exam machine."] },
    { t: 'p', text: "**NULL** is the pointer that points to nothing, a value that is guaranteed never to be the address of a real variable. It is the safe starting value of a pointer you have no target for yet, and the usual 'not found' return of functions." },
    { t: 'list', items: ["`int *p = NULL;` is fine. Reading `*p` is a crash.", "`if (p)` is true for every non-NULL pointer; `if (!p)` is true only for NULL.", "Arithmetic on NULL and on `void *` is not allowed in standard C. The `void *` case has an obvious reason: nobody knows the element size."] },

    { t: 'h', text: 'const and pointers: who is locked, the data or the arrow?' },
    { t: 'p', text: "A pointer involves two separate things that could be locked: the **data** it points to, and the **pointer variable itself** (the arrow). The keyword `const` can lock either or both. The trick is to read the declaration **right to left**, and to notice whether `const` sits left or right of the star." },
    { t: 'compare', cols: [{ title: 'const int *p', tone: 'b', items: ['p is a pointer to a const int.', 'Cannot write `*p = 5;`.', 'Can re-aim: `p = &other;`.', 'The **data** is locked.'] }, { title: 'int * const p', tone: 'g', items: ['p is a const pointer to int.', 'Can write `*p = 5;`.', 'Cannot re-aim: `p = &other;` is an error.', 'The **arrow** is locked.'] }, { title: 'const int * const p', tone: 'y', items: ['p is a const pointer to a const int.', 'Cannot write `*p`.', 'Cannot re-aim p.', '**Both** locked.'] }] },
    { t: 'tip', title: 'The star is the fence', text: "Whatever `const` touches **on the left of the star** is the data. Whatever it touches **on the right of the star** is the pointer. `const int *` and `int const *` mean the same thing; both have const on the left. `int * const` has it on the right." },
    { t: 'diagram', kind: 'layers', title: 'What each const protects', width: 460, layers: [{ t: 'const int *p', sub: 'data locked, arrow free', tone: 'b', note: 'read-only view' }, { t: 'int * const p', sub: 'arrow locked, data free', tone: 'g', note: 'fixed target' }, { t: 'const int * const p', sub: 'data locked and arrow locked', tone: 'y', note: 'both fixed' }] },
    { t: 'code', title: 'Legal moves for each flavour', code: `int v = 5, w = 6;
const int *cp = &v;
cp = &w;                 /* allowed: re-aim */
printf("%d ", *cp);
int *const pc = &v;
*pc = 50;                /* allowed: write  */
printf("%d ", v);
const int *const cc = &v;
printf("%d\\n", *cc);     /* only reading ok */`, out: `6 50 50`, explain: ["`cp` is a pointer to const: re-aiming to `w` is fine, and `*cp` reads 6.", "`pc` is a const pointer: it can never leave `v`, but it may write into it, so `v` becomes 50.", "`cc` can only be used to **read**. `*cc = 1;` and `cc = &w;` would both be compile errors."] },
    { t: 'trap', title: 'const protects only the way you reached the data', text: "`const int *cp = &v;` stops you writing through `cp`, but `v` itself is a normal variable and `v = 9;` still works. `const` is a promise about this one pointer, not a lock on the memory. Likewise, CCAT questions that force a write into a really-const variable through a cast are undefined behaviour; do not trust any printed value." },

    { t: 'h', text: 'Pointers to functions, briefly' },
    { t: 'p', text: "Your code lives in memory too, so each function has an address. A **function pointer** stores that address and lets you call a function chosen at run time. The name of a function, used without brackets, already means its address, just like an array name." },
    { t: 'code', title: 'Choosing the function at run time', code: `int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }
int main(void)
{
    int (*fp)(int, int) = add;
    printf("%d ", fp(2, 3));
    fp = mul;
    printf("%d ", fp(2, 3));
    int (*tab[2])(int, int) = {add, mul};
    printf("%d\\n", tab[1](4, 5));
    return 0;
}`, out: `5 6 20`, explain: ["`int (*fp)(int, int)` means 'fp is a pointer to a function taking two ints and returning int'. The brackets around `*fp` are essential.", "Without them, `int *fp(int, int)` declares a **function** returning `int *`.", "`tab` is an array of two such pointers; `tab[1](4, 5)` calls `mul`."] },

    { t: 'h', text: 'Twisters: the tricky outputs, solved' },
    { t: 'p', text: "The questions below look like pointer questions, but each hides a different trick. Work them out slowly; the same tricks come back in dozens of variations." },
    { t: 'h3', text: 'Twister 1: char overflow with ~ and ++' },
    { t: 'code', code: `int demo(char p1, char p2)
{
    char p3;
    p3 = ~p1 + ~p2;
    return p3;
}
int main(void)
{
    char p1 = 255, p2 = 256;
    char p3 = demo(~p1++, ~p2--);
    printf("%d %d %d\\n", p1, p2, p3);
    return 0;
}`, out: `0 -1 -1`, explain: ["A `char` is usually signed with range -128 to 127. `255` does not fit and wraps to `-1`. `256` wraps to `0`.", "`p1++` gives the **old** value -1 and then p1 becomes 0. `~(-1)` is 0, the first argument.", "`p2--` gives the old 0 and p2 becomes -1. `~0` is -1, the second argument.", "Inside: `~0 + ~(-1)` is `-1 + 0` = -1. So p3 is -1. Final print: p1 = 0, p2 = -1, p3 = -1."] },
    { t: 'diagram', kind: 'flow', title: 'Tracing twister 1', dir: 'h', cols: 4, nodes: [{ t: 'p1 = 255', sub: 'wraps to -1', tone: 'y' }, { t: '~p1++', sub: 'uses -1 -> 0, p1 = 0', tone: 'b', in: 'arg 1' }, { t: 'demo(0, -1)', sub: '~0 + ~-1 = -1 + 0', tone: 'p', in: 'call' }, { t: 'print', sub: '0 -1 -1', tone: 'g', in: 'result' }] },
    { t: 'h3', text: 'Twister 2: which i is this?' },
    { t: 'code', code: `int i = 0;
int main(void)
{
    auto int i = 1;
    printf("%d ", i);
    {
        int i = 2;
        printf("%d ", i);
        {
            i += 1;
            printf("%d ", i);
        }
        printf("%d", i);
    }
    printf("%d\\n", i);
    return 0;
}`, out: `1 2 3 31`, explain: ["Every `{ }` is a new scope. A name always means the **nearest** declaration outward.", "The innermost block has no `i` of its own, so `i += 1` changes the middle `i`: 2 becomes 3.", "After the middle block ends its `i` disappears, so the last print sees the outer `i` = 1.", "Printed text is `1 2 3 3` then `1`, giving `1 2 3 31` because the last two `printf`s have no space between them."] },
    { t: 'h3', text: 'Twister 3: parameters are copies' },
    { t: 'code', code: `int myset(int my)
{
    printf("%d ", my++);
    return my = my <= 2 ? 5 : 0;
}
int main(void)
{
    int my = 5;
    myset(my / 2);
    printf("%d ", my);
    myset(my = my / 2);
    printf("%d ", my);
    my = myset(my / 2);
    printf("%d\\n", my);
    return 0;
}`, out: `2 5 2 2 1 5`, explain: ["Call 1: `5/2` is 2, so the function prints 2 and its own `my` becomes 3 (returns 0, ignored). Main's `my` stays 5, printed as 5.", "Call 2: `my = my/2` is executed in main **first**, so main's my is now 2. The function prints 2. Main prints 2.", "Call 3: `my/2` is 1. The function prints 1, then 1 becomes 2 and `2 <= 2` is true, so it returns 5. Main assigns it: `my = 5`."] },
    { t: 'h3', text: 'Twister 4: two pointers, one variable' },
    { t: 'code', code: `int a = 1;
int *p = &a;
int *q = p;
*p = *p + *q;
printf("%d%d%d\\n", *p, a, *q);`, out: `222`, explain: ["`q = p` copies the address, so `p` and `q` both aim at `a`. They are two names for the same box.", "`*p + *q` is 1 + 1 = 2, written back into that one box.", "So `*p`, `a` and `*q` are all 2. A careless reading gives 211 or 221."] },

    { t: 'exam', text: "Double-pointer questions in CCAT come in four flavours: (1) **trace** `*​*pp` after an assignment such as `*pp = &y`; (2) **which function actually changes the caller's pointer** (the one with an extra star); (3) **const** declarations: which line fails to compile; (4) mixed twisters about char wrap-around, scope and argument evaluation. Method: draw one box per variable with an address, draw an arrow per pointer, then execute one line at a time and **redraw only the arrows that moved**. For const, find the star and see which side const is on." },
    { t: 'quiz', items: [
      { q: 'int x = 5, *p = &x, **q = &p;  After  **q = **q + *p;  what is x?', options: ['5', '10', '15', 'Compile error'], answer: 1, why: '`*​*q` is x and `*p` is also x, both 5. `5 + 5 = 10` is written back into x. All three expressions name the same box.' },
      { q: 'On a 64-bit compiler, with `int x; int *p = &x; int *​*q = &p;`, what does `sizeof(*​*q)` give?', options: ['8', '4', '16', '12'], answer: 1, why: '`*​*q` has followed both arrows and is the int itself: 4 bytes. `sizeof(*q)` would be 8 (a pointer). Do not count the stars; look at what is left.' },
      { q: 'void f(int *p) { p = NULL; }   int a = 7, *p = &a;  f(p);  printf("%d", *p);  prints:', options: ['0', 'Crash', '7', 'Garbage'], answer: 2, why: 'f received a copy of p and set the copy to NULL. The real p is untouched and still points to a, so it prints 7.' },
      { q: 'Given `int a = 1, b = 2; int * const p = &a;` which statement fails to compile?', options: ['`*p = 5;`', '`p = &b;`', '`int y = *p;`', '`a = 3;`'], answer: 1, why: '`int * const` locks the **pointer**: it must stay aimed at a. Writing through it (`*p = 5`) and reading are fine, and `a` itself is an ordinary variable.' },
      { q: 'char p1 = 255, p2 = 256; demo(~p1++, ~p2--) with demo returning ~a + ~b as char. Final p1 p2 p3 print as:', options: ['-1 -1 0', '-1 0 -1', '0 -1 -1', '0 0 0'], answer: 2, why: 'The values wrap to -1 and 0. After ++ and -- they are 0 and -1. The arguments are ~(-1)=0 and ~0=-1, so p3 = ~0 + ~(-1) = -1 + 0 = -1. Output: 0 -1 -1.' },
      { q: 'In `my = myset(my/2);` where the variable `my` in main is 2 and myset prints its parameter before `my++`, what does myset print?', options: ['2', '1', '0', '5'], answer: 1, why: 'The argument is `my/2` = 2/2 = 1. The function prints its own parameter before the ++, so it prints 1. The returned 5 is then stored in main\'s my.' },
      { q: 'int n = 65; void *v = &n; printf("%c", *(char *)v);  on a little-endian PC prints:', options: ['6', '65', 'A', 'Compile error'], answer: 2, why: 'The cast makes v a `char *`, so one byte is read: the lowest byte of n, which is 0x41, the letter A. Using `*v` without a cast would be a compile error.' },
      { q: 'Which declaration makes `fp` a pointer to a function returning int and taking an int?', options: ['`int *fp(int);`', '`int (*fp)(int);`', '`int fp*(int);`', '`*int fp(int);`'], answer: 1, why: 'The brackets bind the star to `fp` first, so fp is a pointer; then `(int)` says it points to a function taking an int. Without brackets (option A) it is a function returning `int *`.' }
    ] },
    { t: 'recap', items: ["A pointer is a variable, so it has its own address; a pointer holding that address is a **pointer to pointer** (`int *​*`).", "`&` adds one star to the type, `*` removes one: `*​*pp` is the same box as `*p` and as `x`.", "Every pointer at every level is the same size (8 bytes on 64-bit); `sizeof(*​*pp)` is the size of what is left after peeling the stars.", "C passes by value. To change a caller's **pointer** from a function, pass the **address of the pointer** (`int *​*`) and write with `*pp = ...`.", "A function that only does `p = ...` on its parameter changes a copy; the caller sees nothing.", "`const int *p` locks the data, `int * const p` locks the arrow, `const int * const p` locks both. Look at which side of the star const sits.", "`void *` holds any address but must be cast before `*`; `NULL` points to nothing and must never be dereferenced.", "Never return the address of an ordinary local variable; return `static`, heap or caller-owned addresses.", "In twisters: chars wrap around, inner scopes hide outer names, parameters are copies, and two pointers to one variable are two names for one box."] }
  ]
};
