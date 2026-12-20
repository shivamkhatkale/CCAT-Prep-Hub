export default {
  id: 'c13',
  title: 'Arrays and pointer arithmetic',
  kicker: 'C Programming · Arrays',
  tagline: 'An array is a row of same-sized boxes with one name. Once you see that a[i] is just address arithmetic in disguise, the scary lines like i[a], &a + 1 and sizeof(a) become easy marks.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is an array and why do we need it?' },
    { t: 'p', text: "Imagine you must store the marks of 60 students. Declaring `int m1, m2, m3 ... m60;` is silly, and you could never loop over them because every name is different. We need **one name for many values** and a way to say 'give me the 17th one'. That is an **array**." },
    { t: 'p', text: "An array is a collection of elements of the **same type** stored **one after another** in memory with no gaps. All elements share the array's name, and each one is picked by its position number, called the **index** or **subscript**." },
    { t: 'analogy', title: 'A row of lockers in a gym', text: "A gym has 5 identical lockers in a straight row. The row has one label, 'marks'. Locker 0 is the first one, not locker 1. To reach locker 3 you do not search; you stand at locker 0 and walk 3 lockers along, because all lockers are the same width. This is exactly how a computer finds an array element.", map: [['the row of lockers', 'the array `int marks[5]`'], ['each locker', 'one element (4 bytes for an int)'], ['locker number', 'the index `i`'], ['standing at locker 0', 'the base address (address of the first element)'], ['walking `i` lockers', 'address + i x element size']] },
    { t: 'list', items: ["The first element has index **0** and the last has index **n - 1** for an array of n elements.", "All elements have the **same type**, so they all have the same size.", "They sit in **contiguous** (touching, no gaps) memory. This is what makes fast access possible.", "The size is fixed when you declare it. It cannot grow or shrink later.", "**C never checks the index for you.** Staying inside the array is entirely the programmer's job."] },

    { t: 'h', text: 'Declaring and initialising arrays' },
    { t: 'p', text: "The general form is `type name[size];`. The size must be known to the compiler. You may also give the starting values inside braces `{ }`. There are several forms and each one is a favourite of exam setters." },
    { t: 'table', title: 'Ways to declare a 1-D array', head: ['Declaration', 'Result'], rows: [['`int a[5];`', '5 elements, **garbage** values if it is a local variable'], ['`int a[5] = {1, 2, 3, 4, 5};`', 'all five set'], ['`int a[] = {7, 8, 9, 10};`', 'size is **counted for you**: 4 elements'], ['`int a[5] = {1, 2};`', '**partial**: 1, 2, 0, 0, 0'], ['`int a[5] = {0};`', 'all five are 0'], ['`int a[3] = {1, 2, 3, 4};`', 'too many values: compiler warning or error'], ['`int a[5]; a = {1, 2};`', '**error**: braces work only at declaration']] },
    { t: 'code', title: 'Partial initialisation fills the rest with zero', code: `int b[5] = {1, 2};
printf("%d %d %d %d %d\\n", b[0], b[1], b[2], b[3], b[4]);
int c[] = {7, 8, 9, 10};
printf("%d\\n", (int)(sizeof(c) / sizeof(c[0])));
int z[4] = {0};
printf("%d%d%d%d\\n", z[0], z[1], z[2], z[3]);`, out: `1 2 0 0 0\n4\n0000`, explain: ["If you give **fewer** values than the size, the rest become 0. This is the one case where an uninitialised-looking element is safe.", "With `[]` empty, the compiler counts the values: 4. The empty brackets are allowed only on the **first** dimension.", "`{0}` is the idiom for 'make everything zero'."] },
    { t: 'trap', title: 'Partial initialisation only helps if you give at least the braces', text: "`int a[5];` inside a function holds **garbage**. `int a[5] = {1};` holds `1 0 0 0 0`. The difference is just `= {...}`. A global or `static` array is zero even without braces. CCAT asks 'sum of all elements of a partly initialised array' and the careless student adds garbage or forgets that the rest are zero." },

    { t: 'h', text: 'How an array sits in memory' },
    { t: 'p', text: "Take `int arr[5] = {1, 2, 3, 4, 5};` on a machine where an `int` is 4 bytes. The compiler asks for 5 x 4 = **20 contiguous bytes**. If the first element lives at address 0x100, the others sit at 0x104, 0x108, 0x10C and 0x110." },
    { t: 'diagram', kind: 'memory', title: 'int arr[5] in memory (4 bytes per element)', caption: 'The address of element i is  base + i x 4. The addresses jump by 4 because each int is 4 bytes.', cells: [{ name: 'arr[0]', val: '1', addr: '0x100', tone: 'g' }, { name: 'arr[1]', val: '2', addr: '0x104', tone: 'b' }, { name: 'arr[2]', val: '3', addr: '0x108', tone: 'b' }, { name: 'arr[3]', val: '4', addr: '0x10C', tone: 'b' }, { name: 'arr[4]', val: '5', addr: '0x110', tone: 'y' }] },
    { t: 'p', text: "There is **no stored index and no stored length**. At run time the array is just 20 bytes. The compiler turns `arr[3]` into 'take the base address, add 3 x 4, and read an int there'. That is why indexing is fast, and also why a wrong index is not noticed." },
    { t: 'diagram', kind: 'flow', title: 'What the compiler does with arr[3]', dir: 'h', cols: 4, nodes: [{ t: 'base address', sub: '0x100', tone: 'p' }, { t: 'offset', sub: '3 x sizeof(int) = 12', tone: 'b', in: '+' }, { t: 'address', sub: '0x10C', tone: 'y', in: '=' }, { t: 'read 4 bytes', sub: 'value 4', tone: 'g', in: 'go' }] },
    { t: 'code', title: 'Total size and number of elements', code: `int arr[5] = {1, 2, 3, 4, 5};
printf("%d\\n", (int)sizeof(arr));
printf("%d\\n", (int)(sizeof(arr) / sizeof(arr[0])));`, out: `20\n5`, explain: ["`sizeof(arr)` is the **whole array**: 5 x 4 = 20 bytes.", "Dividing by the size of **one element** gives the element count, 5. This idiom works only where `arr` is the real array, not a pointer."] },

    { t: 'h', text: 'a, &a and &a[0]: three expressions, one address, different types' },
    { t: 'p', text: "Print `arr`, `&arr` and `&arr[0]` and you will see the **same address**. A beginner concludes they are the same thing. They are not: they have the same **value** but different **types**, and the type decides what `+ 1` means." },
    { t: 'table', title: 'The three expressions, for int arr[5]', head: ['Expression', 'Type', 'Points to', '+ 1 moves by'], rows: [['`arr`', '`int *` (after decay)', 'first element', '4 bytes'], ['`&arr[0]`', '`int *`', 'first element', '4 bytes'], ['`&arr`', '`int (*)[5]`', 'the **whole array**', '**20 bytes**']] },
    { t: 'diagram', kind: 'memory', title: 'arr + 1 versus &arr + 1', caption: 'arr+1 steps over one int (4 bytes). &arr+1 steps over the whole array (20 bytes) and lands just past the end.', cells: [{ name: 'arr[0]', val: '1', addr: '0x100', tone: 'g' }, { name: 'arr[1]', val: '2', addr: '0x104', tone: 'b' }, { name: 'arr[2]', val: '3', addr: '0x108', tone: 'n' }, { name: 'arr[3]', val: '4', addr: '0x10C', tone: 'n' }, { name: 'arr[4]', val: '5', addr: '0x110', tone: 'n' }, { name: 'past end', val: '?', addr: '0x114', tone: 'r' }], arrows: [{ from: 0, to: 1, label: 'arr + 1' }, { from: 0, to: 5, label: '&arr + 1', cls: 'dash' }] },
    { t: 'code', title: 'Same start, different steps', code: `int arr[5] = {1, 2, 3, 4, 5};
printf("%d %d\\n", (int)sizeof(&arr), (int)sizeof(&arr[0]));
printf("%d %d\\n",
  (int)((char *)(&arr + 1) - (char *)&arr),
  (int)((char *)(arr + 1) - (char *)arr));`, out: `8 8\n20 4`, explain: ["Both `&arr` and `&arr[0]` are pointers, so each is 8 bytes on 64-bit. Pointer size does not depend on what it points to.", "Casting to `char *` makes the subtraction count bytes. `&arr + 1` is 20 bytes ahead; `arr + 1` is 4 bytes ahead."] },
    { t: 'remember', title: 'The only two places where the array name is NOT a pointer', items: ['`sizeof(arr)` gives the size of the whole array (20), not of a pointer.', '`&arr` gives a pointer to the whole array (type `int (*)[5]`), not a pointer to an int.', 'Everywhere else, `arr` quietly turns into `&arr[0]`. This is called **array-to-pointer decay**.'] },
    { t: 'h3', text: 'Twister: ptr = (int*)(&a + 3 - 2)' },
    { t: 'code', code: `int a[5] = {5, 4, 3, 2, 1};
int *ptr = (int *)(&a + 3 - 2);
printf("%d %d\\n", *(a + 1), *(ptr - 1));`, out: `4 1`, explain: ["`&a` has type pointer-to-array-of-5-ints, so `&a + 3 - 2` is `&a + 1`: **20 bytes** ahead, one whole array past the start.", "That address equals `a + 5`, the cell just beyond the last element. Converting it with `(int *)` makes `ptr` an `int *` there.", "`*(a + 1)` is a[1] = 4. `*(ptr - 1)` steps back **one int** to a[4] = 1. Reading `*ptr` itself would be out of bounds, but this code never does."] },
    { t: 'diagram', kind: 'flow', title: 'Tracing &a + 3 - 2', dir: 'h', cols: 4, nodes: [{ t: '&a', sub: 'type int (*)[5]', tone: 'p' }, { t: '&a + 3', sub: '60 bytes ahead', tone: 'y', in: '+3' }, { t: '&a + 1', sub: '20 bytes ahead', tone: 'b', in: '-2' }, { t: 'ptr - 1', sub: 'a[4], value 1', tone: 'g', in: 'int* back 1' }] },

    { t: 'h', text: 'Array decay and sizeof: array vs pointer' },
    { t: 'p', text: "When you use an array's name in an expression, C replaces it by the address of its first element. The array itself is not copied; only an address is produced. This **decay** is why you can write `int *p = arr;` and why arrays are 'passed by address' to functions." },
    { t: 'compare', cols: [{ title: 'int arr[5]', tone: 'b', items: ['A **block of 20 bytes** that the compiler named.', '`sizeof(arr)` is 20.', 'Its address cannot change: `arr++` and `arr = other` are **errors**.', 'No separate variable holds its address.'] }, { title: 'int *p = arr', tone: 'g', items: ['A **variable of 8 bytes** that holds an address.', '`sizeof(p)` is 8 (on 64-bit).', 'Can move: `p++` and `p = other` are fine.', 'Lives in its own box, with its own address `&p`.'] }] },
    { t: 'diagram', kind: 'memory', title: 'The array is the block; the pointer is a separate box that holds its address', cells: [{ name: 'arr[0]', val: '10', addr: '0x200', tone: 'g' }, { name: 'arr[1]', val: '20', addr: '0x204', tone: 'b' }, { name: 'arr[2]', val: '30', addr: '0x208', tone: 'b' }, { name: 'p', val: '0x200', addr: '0x300', tone: 'p' }], arrows: [{ from: 3, to: 0, label: 'p = arr' }] },
    { t: 'code', code: `int arr[5] = {1, 2, 3, 4, 5};
int *p = arr;
printf("%d %d\\n", (int)sizeof(arr), (int)sizeof(p));
printf("%d %d\\n", (int)sizeof(*p), (int)sizeof(*arr));`, out: `20 8\n4 4`, explain: ["Same address, different answers: `sizeof(arr)` is 20 (an array of 5 ints) but `sizeof(p)` is 8 (a pointer).", "`*p` and `*arr` are both a single int, 4 bytes."] },
    { t: 'trap', title: 'sizeof(array) only works while it is still an array', text: "Inside the function that declared the array, `sizeof(arr)/sizeof(arr[0])` gives the element count. In any **other** function that receives the array as a parameter, `sizeof` sees only a pointer and gives 8. This is the most-tested pointer fact in CCAT: remember that a parameter written `int a[]` is really `int *a`." },

    { t: 'h', text: 'a[i], *(a+i) and i[a]: why they are all the same' },
    { t: 'p', text: "The bracket operator is not magic. The language **defines** `a[i]` to mean `*(a + i)`: add `i` to the address, then follow it. Because the `+` of integer and address is commutative (it does not matter which comes first), `*(a + i)` equals `*(i + a)`, and therefore `i[a]` is also the same element." },
    { t: 'table', title: 'All of these mean the same element (a[2])', head: ['Written as', 'How it is read'], rows: [['`a[2]`', 'ordinary indexing'], ['`*(a + 2)`', 'move 2 elements, then follow'], ['`*(2 + a)`', 'addition order does not matter'], ['`2[a]`', 'the same as above, written funnily'], ['`p[2]`', 'where `p = a`'], ['`*(p + 2)`', 'where `p = a`']] },
    { t: 'code', code: `int a[5] = {1, 2, 3, 4, 5};
int *p = a;
printf("%d %d %d %d\\n", a[2], *(a + 2), 2[a], p[2]);
printf("%d %d\\n", *(p + 4), *p + 4);
int *r = a + 1;
printf("%d %d\\n", r[-1], r[1]);`, out: `3 3 3 3\n5 5\n1 3`, explain: ["Four spellings of the third element all give 3.", "`*(p + 4)` is the fifth element, 5. `*p + 4` is the **first element plus 4**, 1 + 4, which also happens to be 5. The brackets decide the meaning.", "Negative index is legal on a pointer that is inside the array: `r` points to a[1], so `r[-1]` is a[0] and `r[1]` is a[2]."] },
    { t: 'tip', title: 'Brackets change everything', text: "`*(p + 1)` follows an address that is one element ahead. `*p + 1` follows `p` first, then adds 1 to the value. If a CCAT option set looks like two similar numbers, this pair is usually the reason." },

    { t: 'h', text: 'Pointer arithmetic on arrays' },
    { t: 'p', text: "Pointer arithmetic exists so that moving through an array feels natural. The rule: **adding n to a pointer moves it by n elements, i.e. n x sizeof(element) bytes.** The compiler multiplies for you." },
    { t: 'table', title: 'What is allowed on pointers into the same array', head: ['Operation', 'Allowed?', 'Result'], rows: [['`p + n`, `p - n`', 'Yes', 'pointer n elements away'], ['`p++`, `p--`', 'Yes', 'moves one element'], ['`p - q`', 'Yes', 'an **integer**: number of elements between them'], ['`p < q`, `p == q`', 'Yes', 'compares positions'], ['`p + q`', '**No**', 'meaningless'], ['`p * 2`, `p / 2`', '**No**', 'meaningless']] },
    { t: 'code', title: 'Pointer subtraction counts elements', code: `int a[5] = {1, 2, 3, 4, 5};
int *p = a + 4, *q = a + 1;
printf("%d %d\\n", (int)(p - q), (int)(q - p));
printf("%d\\n", (int)(&a[4] - &a[1]));
printf("%d\\n", p > q);`, out: `3 -3\n3\n1`, explain: ["`p - q` is 3 elements, not 12 bytes. Reversing the order gives -3.", "`&a[4] - &a[1]` also gives 3.", "A true comparison gives 1."] },
    { t: 'p', text: "One more legal spot: a pointer may point **one past the last element** (here `a + 5`) and be compared, but must never be followed with `*`. This 'end marker' is how loops like `for (p = a; p < a + 5; p++)` stop." },
    { t: 'code', title: 'Walking with a pointer', code: `int a[5] = {10, 20, 30, 40, 50};
int sum = 0;
for (int *p = a; p < a + 5; p++)
    sum += *p;
printf("%d\\n", sum);`, out: `150`, explain: ["`p` starts at `a[0]` and stops when it reaches the one-past-end address `a + 5`.", "Each `p++` jumps 4 bytes, so `*p` visits 10, 20, 30, 40, 50."] },
    { t: 'h3', text: 'The four increment forms again, now on an array' },
    { t: 'code', code: `int a[] = {10, 20, 30};
int *p = a;
printf("%d ", *p++);
printf("%d ", *p);
printf("%d ", *++p);
printf("%d ", (*p)++);
printf("%d\\n", *p);`, out: `10 20 30 30 31`, explain: ["`*p++` reads a[0]=10, then p moves to a[1].", "`*p` is 20. `*++p` moves p to a[2] and reads 30.", "`(*p)++` prints 30 and then makes the **element** 31. The last `*p` prints 31."] },
    { t: 'h3', text: 'Twister: ++*ptr and *ptr++' },
    { t: 'code', code: `int a = 10;
int *ptr = &a;
++*ptr;
printf("%d %d\\n", a, *ptr);
printf("%d %d\\n", a, *ptr++);`, out: `11 11\n11 11`, explain: ["`++*ptr` means `++(*ptr)`: the **value** becomes 11, so `a` is 11.", "`*ptr++` returns the old target (a = 11) and then moves `ptr` forward 4 bytes, so `ptr` no longer points to `a`. We print only `a` and the old read, both 11."] },
    { t: 'trap', title: 'Two reads of one variable in the same printf are risky', text: "The original twister is `printf(\" %d %d \", a, ++*ptr);` where `a` and `++*ptr` use the same variable. C does **not** fix the order in which printf's arguments are evaluated, so a modern compiler may print `10 11` while an older one prints `11 11`. In an exam, the expected answer comes from the right-to-left habit of older compilers: `11 11 11 11`. Our snippets above split the statements so that the result is certain." },

    { t: 'h', text: 'Passing arrays to functions' },
    { t: 'p', text: "You cannot pass a whole array **by value** in C. Writing the array name as an argument passes the **address of its first element**, copied into a pointer parameter. The elements themselves are never copied, so the function works on the caller's original data." },
    { t: 'compare', cols: [{ title: 'int sum(int a[], int n)', tone: 'b', items: ['Looks like an array parameter.', 'The compiler **rewrites** it to `int *a`.', 'Brackets are only a reading aid.'] }, { title: 'int sum(int *a, int n)', tone: 'g', items: ['Honest pointer parameter.', 'Exactly the same function.', 'Both forms accept `a[i]` or `*(a + i)`.'] }] },
    { t: 'code', title: 'The function sees the original', code: `void dbl(int *a, int n)
{
    for (int i = 0; i < n; i++)
        a[i] *= 2;
}
int sum(int a[], int n)
{
    int s = 0;
    for (int i = 0; i < n; i++)
        s += a[i];
    return s;
}
int main(void)
{
    int arr[5] = {1, 2, 3, 4, 5};
    dbl(arr, 5);
    printf("%d %d\\n", arr[0], arr[4]);
    printf("%d %d\\n", sum(arr, 3), sum(arr + 2, 3));
    return 0;
}`, out: `2 10\n12 24`, explain: ["`dbl` writes straight into the caller's array, so `arr` becomes 2 4 6 8 10.", "`sum(arr, 3)` adds 2 + 4 + 6 = 12.", "`sum(arr + 2, 3)` starts at the third element: 6 + 8 + 10 = 24."] },
    { t: 'diagram', kind: 'stack', title: 'What a function receives when you pass arr', topLabel: 'TOP', items: [{ t: 'dbl()', sub: 'a = 0x100 (copy of the address), n = 5', tone: 'y' }, { t: 'main()', sub: 'arr[5] lives here: the 20 real bytes', tone: 'g' }] },
    { t: 'p', text: "Because only an address arrives, the function has **no idea how long the array is**. This is why every array function takes the length as a second argument. It also explains the next twister, where `sizeof` inside a function sees only a pointer." },
    { t: 'code', title: 'Twister: sizeof inside and outside a function', code: `void print_size(int a[])
{
    printf("%d, %d, ", (int)sizeof(a), (int)sizeof(a[3]));
}
int main(void)
{
    int a[] = {1, 2, 3};
    printf("%d, %d, ", (int)sizeof(a), (int)sizeof(a[-1]));
    print_size(a);
    return 0;
}`, out: `12, 4, 8, 4, `, explain: ["In `main`, `a` is a real array of 3 ints: 12 bytes. `a[-1]` is one int: 4. `sizeof` never evaluates its operand, so the negative index does no harm.", "In `print_size`, `a` is a pointer: **8 bytes** on a 64-bit compiler (**4** on a 32-bit one). `a[3]` is one int: 4.", "The exam answer `12, 4, 4, 4` assumes a 32-bit pointer. State the compiler word size in your head: pointer 8 here, but 4 in old-style questions."] },
    { t: 'h3', text: 'Twister: changing the pointer versus changing the value' },
    { t: 'code', code: `void callbyAddress1(int *x) { x = x + 10; }
void callbyAddress2(int *x) { *x = *x + 10; }
int main(void)
{
    int a = 10;
    printf("%d ", a);
    callbyAddress1(&a);
    printf("%d ", a);
    callbyAddress2(&a);
    printf("%d ", a);
    callbyAddress1(&a);
    printf("%d ", a);
    callbyAddress2(&a);
    printf("%d\\n", a);
    return 0;
}`, out: `10 10 20 20 30`, explain: ["`x = x + 10` moves the **local pointer** 40 bytes ahead. It never touches `a`. Nothing changes for the caller.", "`*x = *x + 10` writes through the address, so `a` grows by 10 each time.", "Only calls 2 and 4 (callbyAddress2) change `a`: 10, then 20, then 30."] },
    { t: 'h3', text: 'Twister: a function that really changes array elements through a pointer walk' },
    { t: 'code', code: `void changeVal(short *x)
{
    int i;
    for (i = 0; i < 4; i++, x++)   /* 4 = sizeof(pointer) on 32-bit */
        *x += 2;
}
int main(void)
{
    short arr[] = {1, 2, 3, 4, 5, 6, 7};
    changeVal(arr);
    printf("%d %d %d\\n", arr[1], arr[3], arr[5]);
    return 0;
}`, out: `4 6 6`, explain: ["The original loop says `i < sizeof(x)`. On the 32-bit compiler the question names, `sizeof(x)` is 4, so exactly **four** elements are changed: 3, 4, 5, 6.", "So arr becomes 3 4 5 6 5 6 7. Then arr[1]=4, arr[3]=6, arr[5]=6.", "Here we wrote 4 directly. On a 64-bit machine `sizeof(x)` would be 8 and the loop would run **eight** times, writing past the 7-element array: out-of-bounds, undefined behaviour."] },

    { t: 'h', text: 'Going out of bounds' },
    { t: 'p', text: "C trusts you. `int a[5]; a[7] = 1;` compiles and runs. It writes to memory that belongs to something else: another variable, a saved return address, or nothing at all. The outcome ranges from 'nothing visible' to a wrong answer to a crash, and it can change between runs and compilers." },
    { t: 'diagram', kind: 'memory', title: 'a[5] walks off the end into a neighbour', caption: 'Index 5 is one past the last valid index 4. Whatever sits there (here a variable x) gets overwritten.', cells: [{ name: 'a[0]', val: '1', addr: '0x100', tone: 'g' }, { name: 'a[1]', val: '2', addr: '0x104', tone: 'g' }, { name: 'a[2]', val: '3', addr: '0x108', tone: 'g' }, { name: 'a[3]', val: '4', addr: '0x10C', tone: 'g' }, { name: 'a[4]', val: '5', addr: '0x110', tone: 'g' }, { name: 'x ?', val: '99', addr: '0x114', tone: 'r' }] },
    { t: 'list', items: ["Valid indices of `int a[5]` are **0 to 4**. Index 5 is the classic **off-by-one** bug, e.g. `for (i = 0; i <= 5; i++)`.", "Negative indices are legal syntax for pointers inside an array but wrong for the array start.", "`sizeof(a[10])` is safe, because `sizeof` only looks at the **type** and never reads memory.", "A question that reads or writes outside the array has the answer 'undefined behaviour' or 'garbage value', never a confident number."] },
    { t: 'trap', title: 'Arrays do not know their own size', text: "There is no `a.length` in C. A loop that runs `i <= n` instead of `i < n` is the most common array bug, and questions use it because the program still **compiles and often seems to work**. When you see `<=` with the array size, think 'one too many'." },
    { t: 'code', title: 'A safe, standard loop', code: `int a[5] = {2, 4, 6, 8, 10};
int n = sizeof(a) / sizeof(a[0]);
int total = 0;
for (int i = 0; i < n; i++)
    total += a[i];
printf("%d %d\\n", n, total);`, out: `5 30`, explain: ["Compute `n` once from `sizeof`, so changing the declaration also fixes the loop.", "Use `i < n`, never `i <= n`."] },

    { t: 'exam', text: "Array questions in CCAT Section B come as: (1) **output of a loop or pointer walk**; (2) **sizeof** of an array, an element, `&a` or a function parameter; (3) the **`&a + 1`** versus **`a + 1`** step; (4) **`a[i] / *(a+i) / i[a]`** equivalence; (5) **partial initialisation** sums; (6) **what a function can and cannot change**. Method: write the memory row with addresses first. Then decide the **type** of each expression (int, int *, or int (*)[5]), because the type decides the step size. Finally apply bytes, not guesses, to `sizeof`." },
    { t: 'quiz', items: [
      { q: 'int a[5] = {1, 2};  What is the sum of all five elements?', options: ['3', '1', '2', 'Undefined (garbage)'], answer: 0, why: 'With a brace list, the elements you do not mention are set to 0, so the array is 1 2 0 0 0 and the sum is 3. It is garbage only when there are no braces at all.' },
      { q: 'On a 64-bit compiler:  int arr[5]; int *p = arr;  printf("%d %d", (int)sizeof(arr), (int)sizeof(p));  prints:', options: ['20 4', '5 8', '20 8', '8 8'], answer: 2, why: 'arr is the real array: 5 x 4 = 20 bytes. p is a pointer: 8 bytes. Same address, different sizes.' },
      { q: 'int a[5] = {1,2,3,4,5};  What does `2[a]` evaluate to?', options: ['Compile error', '3', '2', '1'], answer: 1, why: 'a[2] is defined as *(a + 2), and *(2 + a) is the same by commutativity, so 2[a] is the same element: 3.' },
      { q: 'int a[5]; int *p = a + 4, *q = a + 1;  What is `p - q`?', options: ['12', '3', '3 bytes', 'Compile error'], answer: 1, why: 'Subtracting pointers of the same array counts elements: 4 - 1 = 3. It is not bytes (12) and not an error.' },
      { q: 'void f(int a[]) { printf("%d", (int)sizeof(a)); }  called with an int array of 10 elements on a 64-bit compiler prints:', options: ['40', '10', '8', '4'], answer: 2, why: 'A parameter written int a[] is really int *a. sizeof sees a pointer, which is 8 bytes on 64-bit. The 40 (the whole array) is visible only where the array was declared.' },
      { q: 'int a[5] = {5,4,3,2,1}; int *ptr = (int*)(&a + 3 - 2); printf("%d", *(ptr - 1));  prints:', options: ['4', '2', '5', '1'], answer: 3, why: '&a + 1 is one whole array (20 bytes) ahead, which is the address just past a[4]. ptr - 1 steps back one int to a[4], whose value is 1.' },
      { q: 'int a[3] = {1,2,3}; printf("%d", (int)sizeof(a[10]));  prints:', options: ['Crash', '4', '12', '40'], answer: 1, why: 'sizeof never evaluates its operand; it only uses the type int, which is 4 bytes. The wild index 10 is never read.' },
      { q: 'int a[] = {10,20,30}; int *p = a; p++; (*p)++; printf("%d %d", a[1], *p);  prints:', options: ['20 20', '10 21', '21 21', '30 30'], answer: 2, why: 'p++ moves p to a[1]. (*p)++ increments the element itself, so a[1] becomes 21 and *p reads the same box: 21 21.' }
    ] },
    { t: 'recap', items: ["An array is `n` same-type elements in **contiguous** memory; indices run 0 to n - 1 and C never checks them.", "Element `i` lives at **base + i x sizeof(element)**; that is why `a[i]` is fast.", "Brace lists that are too short fill the rest with 0; `[]` lets the compiler count; braces work only at declaration.", "`arr`, `&arr[0]` and `&arr` share an address, but `arr + 1` moves 4 bytes and `&arr + 1` moves the **whole array**.", "In expressions an array name **decays** to a pointer to its first element. The exceptions are `sizeof` and `&`.", "`sizeof(arr)` is the whole array; `sizeof(p)` is 8; a parameter `int a[]` is really `int *a`, so its `sizeof` is 8.", "`a[i] == *(a+i) == *(i+a) == i[a]`; brackets matter: `*(p+1)` and `*p + 1` differ.", "Pointer subtraction gives an element count; adding two pointers is illegal; one-past-the-end may be formed but never dereferenced.", "A function receiving an array works on the original and does not know its length; changing the pointer parameter changes nothing for the caller."] }
  ]
};
