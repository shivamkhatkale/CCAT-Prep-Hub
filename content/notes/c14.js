export default {
  id: 'c14',
  title: 'C strings and buffer sizes',
  kicker: 'C Programming · Strings',
  tagline: 'C has no string type. A string is just characters in a row ending with a hidden zero byte, and almost every string trick question is really about that one byte and about how much room you reserved.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is a string in C, and why is there a hidden byte?' },
    { t: 'p', text: "In Python or Java a string is a ready-made object that knows its own length. C is older and much simpler: there is **no string type at all**. What C calls a string is only an **array of `char`** whose last useful element is a special value, the **null terminator**, written `'\\0'` (the character with code 0)." },
    { t: 'p', text: "Why a terminator? An array does not remember its length, and a function like `printf` that receives only the address of the first letter needs some way to know where the text stops. So the convention is: **keep reading characters until you meet a byte of value 0**." },
    { t: 'analogy', title: 'A train with a guard van', text: "A goods train has coaches of different cargo, but the last coach is always the guard van with a green flag. The station staff do not count coaches; they walk along the train until they see the green flag. The text is the cargo coaches, `'\\0'` is the guard van. If a train has no guard van, the staff walk on past the end into the next platform's carriages. That is exactly the bug of a missing terminator.", map: [['each coach', 'one `char` (1 byte)'], ['the whole train', 'the `char` array'], ['guard van', 'the terminator `\\0`, code 0'], ['staff walking until the flag', '`printf("%s")`, `strlen`, `strcpy`...']] },
    { t: 'remember', title: 'Three things never to mix up', items: ["`'\\0'` is the **null character** with value **0**. It is not the digit `'0'` (value 48) and not the pointer `NULL`.", "A **character array** is just chars. A **string** is a char array that **contains a `\\0`** somewhere.", "`\"abc\"` in double quotes is a string literal with **4 bytes**: a, b, c and the invisible `\\0`."] },

    { t: 'h', text: 'Two ways to hold text: char array and char pointer' },
    { t: 'p', text: "There are two very common ways to write 'hello' in a program. They look alike but are **completely different things in memory**. Most string trick questions depend on knowing which one you have." },
    { t: 'compare', cols: [{ title: 'char a[] = "hello";', tone: 'b', items: ['A **6-byte array** that is your own copy of the letters.', 'The text is **writable**: `a[0] = \'J\'` is fine.', '`sizeof(a)` is 6.', '`a` is fixed; you cannot `a++`.'] }, { title: 'char *p = "hello";', tone: 'r', items: ['An **8-byte pointer** aimed at a literal stored elsewhere.', 'The text is **read-only**: `p[0] = \'J\'` is undefined behaviour (crash).', '`sizeof(p)` is 8 (on 64-bit).', '`p` can move: `p++`, `p = "other"`.'] }] },
    { t: 'diagram', kind: 'memory', title: 'char a[] = "hello"  - six bytes including the terminator', caption: 'Each cell is one byte. The last cell holds the number 0, written \\0. That is the guard van.', cells: [{ name: 'a[0]', val: "'h'", addr: '0x200', tone: 'g' }, { name: 'a[1]', val: "'e'", addr: '0x201', tone: 'g' }, { name: 'a[2]', val: "'l'", addr: '0x202', tone: 'g' }, { name: 'a[3]', val: "'l'", addr: '0x203', tone: 'g' }, { name: 'a[4]', val: "'o'", addr: '0x204', tone: 'g' }, { name: 'a[5]', val: '\\0', addr: '0x205', tone: 'r' }] },
    { t: 'diagram', kind: 'memory', title: 'char *p = "hello"  - a pointer plus a separate, read-only literal', caption: 'p is its own 8-byte variable. The letters sit in a read-only region of the program. Writing through p crashes.', cells: [{ name: 'p', val: '0x400', addr: '0x7FF0', tone: 'p' }, { name: '', val: '', addr: '', tone: 'n' }, { name: 'lit[0]', val: "'h'", addr: '0x400', tone: 'y' }, { name: 'lit[1]', val: "'e'", addr: '0x401', tone: 'y' }, { name: 'lit[2..4]', val: "'llo'", addr: '0x402', tone: 'y' }, { name: 'lit[5]', val: '\\0', addr: '0x405', tone: 'r' }], arrows: [{ from: 0, to: 2, label: 'p points to the literal' }] },
    { t: 'code', title: 'sizeof versus strlen on both forms', code: `char a[] = "hello";
char *p = "hello";
printf("%d %d %d %d\\n", (int)sizeof(a), (int)strlen(a),
       (int)sizeof(p), (int)strlen(p));
a[0] = 'J';
printf("%s\\n", a);`, out: `6 5 8 5\nJello`, explain: ["`sizeof(a)` counts **bytes of storage**: 5 letters + the terminator = 6.", "`strlen(a)` counts the **letters before the first `\\0`**: 5. It never counts the terminator.", "`sizeof(p)` is the size of the **pointer** (8), while `strlen(p)` follows it and counts 5 letters.", "Changing `a[0]` is allowed because `a` is our own copy."] },
    { t: 'trap', title: 'Never write into a string literal', text: "`char *p = \"hello\"; p[0] = 'J';` compiles, and then usually **crashes at run time** (segmentation fault), because the literal lives in read-only memory. The standard calls it undefined behaviour. If you need to edit the text, use `char a[] = \"hello\";` so that you get your own writable copy. We mark such snippets `noRun` in these notes because their behaviour is not defined." },

    { t: 'h', text: 'strlen versus sizeof, and the off-by-one in every size' },
    { t: 'p', text: "These two are asked in almost every CCAT paper. **`sizeof`** is an operator evaluated by the compiler: it tells how many **bytes of memory** the object occupies. **`strlen`** is a function that runs at run time: it **counts characters until it finds `\\0`**." },
    { t: 'table', title: 'The same text in different containers', head: ['Code', 'sizeof', 'strlen', 'Why'], rows: [['`char a[] = "hello";`', '6', '5', 'array sized to fit the text + `\\0`'], ['`char b[10] = "hi";`', '10', '2', 'the rest of the 10 bytes are zero; length is still 2'], ['`char c[5] = "abcde";`', '5', 'unsafe', 'no room for `\\0`; strlen would run off the end'], ['`char d[] = {\'a\',\'b\',\'c\'};`', '3', 'unsafe', 'a char array with **no** terminator is not a string'], ['`char e[] = {\'a\',\'b\',\'c\',\'\\0\'};`', '4', '3', 'terminator written by hand'], ['`"abc"` (a literal)', '4', '3', 'literal includes the hidden `\\0`'], ['`""` (empty string)', '1', '0', 'just the terminator']] },
    { t: 'code', code: `char b[10] = "hi";
char e[] = {'a', 'b', 'c', '\\0'};
printf("%d %d\\n", (int)sizeof(b), (int)strlen(b));
printf("%d %d\\n", (int)sizeof(e), (int)strlen(e));
printf("%d %d\\n", (int)sizeof("abc"), (int)strlen("abc"));
printf("%d %d\\n", (int)sizeof(""), (int)strlen(""));`, out: `10 2\n4 3\n4 3\n1 0`, explain: ["`b` has room for 10, only 2 are letters; `strlen` stops at the first zero.", "`e` and `\"abc\"` behave identically: 4 bytes, 3 letters.", "`\"\"` still takes up one byte, the terminator."] },
    { t: 'h3', text: 'The rule that prevents most overflows' },
    { t: 'p', text: "To store a text of **n letters** you need **n + 1 bytes**. Forgetting the +1 is the classic **off-by-one**. Writing `char name[5] = \"Ravi5\";` leaves no room for `\\0`; the array is not a valid string and anything that reads it will walk past the end." },
    { t: 'diagram', kind: 'memory', title: 'char c[5] = "abcde"  - five letters, zero room for the terminator', caption: 'The array is filled exactly. A function like printf has no guard van to stop at and reads on into whatever bytes come next.', cells: [{ name: 'c[0]', val: "'a'", tone: 'g' }, { name: 'c[1]', val: "'b'", tone: 'g' }, { name: 'c[2]', val: "'c'", tone: 'g' }, { name: 'c[3]', val: "'d'", tone: 'g' }, { name: 'c[4]', val: "'e'", tone: 'g' }, { name: 'next?', val: '??', tone: 'r' }] },
    { t: 'code', title: 'An array with all letters and no terminator', noRun: true, code: `char c[5] = "abcde";   /* legal in C, but no \\0 stored */
printf("%d\\n", (int)strlen(c));   /* undefined: unknown */
printf("%s\\n", c);               /* may print junk after   */`, out: `(undefined)`, explain: ["This snippet is **deliberately undefined** and so is not run by the checker. The output depends on whatever bytes follow the array.", "In C (not C++) `char c[5] = \"abcde\";` is accepted: the terminator is simply dropped.", "Fix: `char c[6] = \"abcde\";` or `char c[] = \"abcde\";`."] },
    { t: 'code', title: 'Embedded zero: the string ends where the first zero is', code: `char s[] = "ab\\0cd";
printf("%d %d\\n", (int)sizeof(s), (int)strlen(s));
printf("%d\\n", (int)strlen("\\0abc"));
printf("%s\\n", s);`, out: `6 2\n0\nab`, explain: ["`\"ab\\0cd\"` has 5 characters plus the final hidden terminator, so `sizeof` is 6.", "`strlen` and `printf` stop at the **first** zero, so the length is 2 and only `ab` prints.", "`\"\\0abc\"` starts with a zero, so its length is 0."] },

    { t: 'h', text: 'Reading and printing strings' },
    { t: 'p', text: "To read a word into a buffer you give `scanf` the address where the characters should go. An array name already is an address, so you write `scanf(\"%s\", str);` with **no `&`**. `%s` stops at the first space, tab or newline, and then **adds the `\\0` itself**." },
    { t: 'table', title: 'Common ways to read a string', head: ['Way', 'Reads', 'Danger'], rows: [['`scanf("%s", s)`', 'one word, stops at whitespace', 'overflows if the word is longer than the buffer'], ['`scanf("%19s", s)`', 'at most 19 letters', 'safe for `char s[20]`'], ['`scanf("%[^\\n]", s)`', 'whole line including spaces', 'overflow if line too long'], ['`gets(s)`', 'whole line', '**never safe**; removed from modern C'], ['`fgets(s, size, stdin)`', 'whole line, at most size-1 letters', 'safe; keeps the `\\n` in the buffer']] },
    { t: 'p', text: "The scan-set form `%[...]` reads **only** characters from a chosen set. `%[a-z]` accepts lowercase letters; a leading `^` means **everything except** those. `%[^\\n]` therefore means 'read until the end of the line'." },
    { t: 'code', title: 'Scan sets, shown with sscanf (reads from a string instead of the keyboard)', code: `char w[20], l[40], dg[20], al[20];
sscanf("hello world", "%s", w);
printf("[%s]\\n", w);
sscanf("hello world", "%[^\\n]", l);
printf("[%s]\\n", l);
sscanf("abc123def", "%[a-z]", al);
printf("[%s]\\n", al);
sscanf("123abc", "%[0-9]", dg);
printf("[%s]\\n", dg);`, out: `[hello]\n[hello world]\n[abc]\n[123]`, explain: ["`%s` stops at the space: only `hello`.", "`%[^\\n]` keeps going through spaces until a newline or the end: `hello world`.", "`%[a-z]` stops at the first non-lowercase character (the `1`).", "`%[0-9]` collects the leading digits only."] },
    { t: 'trap', title: 'gets and an unbounded scanf %s have no brakes', text: "`gets(s)` and `scanf(\"%s\", s)` will happily write 100 characters into a 20-byte array. The extra bytes land on the neighbouring variables or on the saved return address of the function. Many real-world security holes begin here. `fgets(s, sizeof s, stdin)` is the safe replacement and is what you should write in any answer. Remember: it also stores the Enter key (`\\n`) at the end of the text if there was room." },
    { t: 'code', title: 'Counting characters by hand, the way strlen works', code: `char *p = "hello";
int c = 0;
while (*p++)
    c++;
printf("%d\\n", c);`, out: `5`, explain: ["`*p++` reads the current char, then moves on. The loop runs while the char is not 0.", "It stops when `*p` is the terminator, so the loop body ran once per letter: 5 times."] },

    { t: 'h', text: 'The library functions: what they really do' },
    { t: 'p', text: "All of these are declared in `<string.h>`. Each one has a detail the exam exploits. The common thread: **they trust you completely**. None of them checks that the destination is big enough." },
    { t: 'table', title: 'The core functions', head: ['Function', 'What it does', 'Careful about'], rows: [['`strlen(s)`', 'number of chars before `\\0`', 'returns an **unsigned** value (`size_t`)'], ['`strcpy(d, s)`', 'copies s **including** its `\\0` into d', 'd must hold strlen(s)+1 bytes'], ['`strcat(d, s)`', 'appends s onto the end of d', 'd needs strlen(d)+strlen(s)+1 bytes'], ['`strcmp(a, b)`', 'compares char by char; 0 means equal', 'result is negative, 0 or positive, **not** exactly -1/0/1'], ['`strncpy(d, s, n)`', 'copies at most n chars', 'does **not** add `\\0` if s has n or more chars'], ['`strchr(s, c)`', 'pointer to first c, or NULL', 'returns a pointer into s, not a copy'], ['`strstr(s, t)`', 'pointer to first occurrence of t in s', 'NULL if absent']] },
    { t: 'code', title: 'strcpy and strcat', code: `char f[20] = "Hello";
strcat(f, " World");
printf("%s %d\\n", f, (int)strlen(f));
char g[10];
strcpy(g, "abc");
printf("%s %d\\n", g, (int)strlen(g));`, out: `Hello World 11\nabc 3`, explain: ["`strcat` finds the `\\0` of `f`, writes the new text from there, and adds a fresh `\\0`. 5 + 6 = 11 letters, so 12 bytes of the 20 are used.", "`strcpy` copies all of \"abc\" **and** the terminator into `g`."] },
    { t: 'diagram', kind: 'flow', title: 'How strcat works', dir: 'h', cols: 4, nodes: [{ t: 'find end of d', sub: 'scan for \\0', tone: 'p' }, { t: 'copy letters of s', sub: 'starting at that \\0', tone: 'b', in: 'then' }, { t: 'write new \\0', sub: 'after the last letter', tone: 'g', in: 'then' }, { t: 'room check?', sub: 'none! your job', tone: 'r', in: 'warning' }] },
    { t: 'code', title: 'strcmp compares by character codes', code: `printf("%d %d %d\\n",
       strcmp("a", "b") < 0,
       strcmp("b", "a") > 0,
       strcmp("abc", "abc"));
printf("%d\\n", strcmp("Zebra", "apple") < 0);
char s1[10] = "abc", s2[10] = "abd";
printf("%d %d\\n", strcmp(s1, s2), strncmp(s1, s2, 2));`, out: `1 1 0\n1\n-1 0`, explain: ["`strcmp` returns **0 when equal**. Do not read 0 as 'false means different' by habit: `if (strcmp(a, b))` is true when they **differ**.", "Capital letters have **smaller codes** than lowercase ('Z' is 90, 'a' is 97), so \"Zebra\" comes before \"apple\".", "`strncmp(s1, s2, 2)` looks only at the first 2 letters, `ab` against `ab`: equal, 0.", "The exact negative value is compiler specific; test the **sign**."] },
    { t: 'trap', title: 'strncpy does not always terminate', text: "`strncpy(d, s, n)` copies at most n characters. If `s` is **longer than or equal to n**, no `\\0` is copied and `d` may not be a string at all. If `s` is **shorter**, it pads the rest of n with zeros. Safe habit: after `strncpy(d, s, n)` set `d[n-1] = '\\0'`." },
    { t: 'code', title: 'strncpy: zero padding and a missing terminator', code: `char h[10] = "xxxxxxxxx";
strncpy(h, "ab", 5);
printf("%d %d %d\\n", h[0], h[2], h[4]);
char i[4];
strncpy(i, "abcdef", 3);
i[3] = '\\0';
printf("%s\\n", i);`, out: `97 0 0\nabc`, explain: ["Source \"ab\" is shorter than n=5, so after copying `a`, `b` and its `\\0`, the function writes zeros up to 5 bytes: `h[2]` and `h[4]` become 0.", "With a source longer than n, no terminator is copied. We add it by hand, `i[3] = '\\0'`, to get a valid string `abc`."] },
    { t: 'trap', title: 'strlen returns an unsigned number', text: "`strlen(a) - strlen(b)` when `a` is shorter than `b` does **not** give a negative number. Both are `size_t` (unsigned), so the subtraction wraps around to a huge positive value. `strlen(\"abc\") - strlen(\"abcd\") > 0` is **true** (1). In comparisons write `strlen(a) > strlen(b)` instead." },
    { t: 'code', code: `printf("%d\\n", strlen("abc") - strlen("abcd") > 0);
char *k = strchr("hello", 'l');
printf("%s\\n", k);
char *m = strstr("hello world", "wor");
printf("%s\\n", m);
printf("%d\\n", (int)strlen("hello" + 2));`, out: `1\nllo\nworld\n3`, explain: ["Unsigned wrap-around makes the subtraction huge, so `> 0` is true.", "`strchr` returns the address of the first `l`; `%s` prints from there to the end.", "`\"hello\" + 2` is the pointer to the third letter, so its length is 3."] },

    { t: 'h', text: 'Pointers and strings: walking, indexing, and arithmetic' },
    { t: 'p', text: "Because a string is an array of `char` and an array decays to a pointer, **everything from the array and pointer topics applies**. Since `char` is 1 byte, `p + 1` moves exactly one letter. `\"hello\" + 2` is the string `llo`, because the literal decays to a pointer to its first letter." },
    { t: 'code', code: `char *q = "hello";
printf("%c %s %s\\n", *q, q + 1, q + 4);
printf("%c\\n", "hello"[1]);
char *w = "abc";
w++;
printf("%s\\n", w);`, out: `h ello o\ne\nbc`, explain: ["`*q` is the first letter; `q + 1` is the address of the second letter, so `%s` prints `ello`; `q + 4` is just `o`.", "A literal can be indexed directly: `\"hello\"[1]` is `e`.", "Moving `w` forward does not change the text, it only shifts where reading starts."] },
    { t: 'code', title: 'Letters are small numbers', code: `char d = '7';
printf("%d %d\\n", d - '0', d);
printf("%c%c\\n", 'a' + 1, "abc"[2]);
printf("%d %d\\n", 'A', (int)sizeof('A'));
char up[] = "hello";
for (int i = 0; up[i]; i++)
    up[i] -= 32;
printf("%s\\n", up);`, out: `7 55\nbc\n65 4\nHELLO`, explain: ["`'7'` has code 55. Subtracting `'0'` (48) turns the digit character into the number 7.", "`'a' + 1` is the code 98, which `%c` shows as `b`.", "In C, a character constant like `'A'` has type **int**, so `sizeof('A')` is 4.", "Lowercase to uppercase is a difference of 32."] },
    { t: 'diagram', kind: 'grid', title: 'ASCII codes you meet most often', rows: [["'0'", "'9'", "'A'", "'Z'", "'a'", "'z'", "'\\0'"], ['48', '57', '65', '90', '97', '122', '0']], colLabels: ['digit', 'digit', 'upper', 'upper', 'lower', 'lower', 'end'], rowLabels: ['char', 'code'], hl: [[1, 6, 'r']] },
    { t: 'h3', text: 'An array of strings' },
    { t: 'p', text: "To hold several words, the most common form is an **array of char pointers**. Each element is a pointer to its own literal. Swapping two words then swaps only the **pointers**, which is quick." },
    { t: 'code', title: 'Swapping two names in an array of pointers', code: `char *courses[] = {"DAC", "DESD", "DMC", "CAT", "DBDA"};
char *temp = courses[3];
courses[3] = courses[4];
courses[4] = temp;
for (int i = 0; i <= 4; i++)
    printf("%s,", courses[i]);
printf("\\n");`, out: `DAC,DESD,DMC,DBDA,CAT,`, explain: ["`courses` is an array of 5 `char *`; each element points to a literal.", "The three lines are a classic swap of two **pointers**. The letters never move.", "Indices 3 and 4 exchange, so DBDA comes before CAT."] },
    { t: 'diagram', kind: 'memory', title: 'courses[] holds addresses; the swap exchanges two of them', caption: 'Before: [3] -> CAT, [4] -> DBDA. After the swap [3] -> DBDA and [4] -> CAT. The literals stay where they are.', cells: [{ name: 'courses[0]', val: '->DAC', tone: 'g' }, { name: '[1]', val: '->DESD', tone: 'g' }, { name: '[2]', val: '->DMC', tone: 'g' }, { name: '[3]', val: '->DBDA', tone: 'y' }, { name: '[4]', val: '->CAT', tone: 'y' }], arrows: [{ from: 3, to: 4, label: 'swapped', cls: 'dash' }] },

    { t: 'h', text: 'Worked twisters' },
    { t: 'h3', text: 'Twister: void pointer and string offset' },
    { t: 'code', code: `void *vp = NULL;
char ch = 'S', *cp = "bookmark";
int j = 1;
vp = &ch;
printf("%c", *(char *)vp);
vp = &j;
printf("%d", *(int *)vp);
vp = cp;
printf("%s\\n", (char *)vp + 3);`, out: `S1kmark`, explain: ["A `void *` must be **cast** before it is followed. First it reads one char: `S`.", "Then it is re-aimed at an int and read as 4 bytes: `1`.", "Finally it points at the text; `(char *)vp + 3` skips `b`, `o`, `o` and prints `kmark`."] },
    { t: 'h3', text: 'Twister: increments on characters' },
    { t: 'code', code: `char s[] = {'a', 'b', 'c', '\\n', 'c', '\\0'};
char *p = &s[3], *str = p, *str1 = s;
printf("%d\\n", ++*p + ++*str1 - 32);`, out: `77`, explain: ["`++*p` makes the newline (code 10) into 11 and gives 11.", "`++*str1` makes `'a'` (97) into `'b'` (98) and gives 98.", "`11 + 98 - 32 = 77`. Always convert characters to their codes before doing maths."] },
    { t: 'h3', text: 'Twister: moving a char pointer inside a function' },
    { t: 'code', code: `void abc(char a[])
{
    a++;
    printf("%c", *a);
    a++;
    printf("%c", *a);
}
int main(void)
{
    char a[100];
    a[0] = 'a'; a[1] = 'b'; a[2] = 'c'; a[4] = 'd';
    abc(a);
    printf("\\n");
    return 0;
}`, out: `bc`, explain: ["The parameter `char a[]` is really `char *a`: a local pointer. `a++` moves only that copy, so main's array is unchanged.", "After the first `a++` it points to `a[1]` = `b`. After the second, to `a[2]` = `c`.", "`a[3]` was never assigned and is not touched, so the missing assignment does not matter here."] },

    { t: 'exam', text: "CCAT string questions: (1) **sizeof vs strlen** of arrays, literals and pointers; (2) **terminator maths**: how many bytes for n letters, what happens when `char c[5] = \"abcde\"`; (3) **char array vs char pointer** (can you modify it? what does sizeof say?); (4) **strcpy / strcat / strcmp / strncpy** results and the unsigned `strlen` trap; (5) **embedded `\\0`** where printing stops early; (6) **pointer arithmetic on a literal**, e.g. `\"hello\" + 2`; (7) character arithmetic on codes. Method: draw the bytes as boxes with the `\\0` box in red, count boxes for `sizeof`, count letters before the red box for `strlen`." },
    { t: 'quiz', items: [
      { q: 'char s[] = "Delhi"; printf("%d %d", (int)sizeof(s), (int)strlen(s));  prints:', options: ['5 5', '6 5', '5 6', '6 6'], answer: 1, why: 'sizeof counts the 5 letters plus the hidden \\0 = 6 bytes. strlen counts only the letters before the \\0 = 5.' },
      { q: 'char *p = "hello"; (64-bit)  printf("%d %d", (int)sizeof(p), (int)strlen(p));  prints:', options: ['6 5', '8 5', '5 5', '8 6'], answer: 1, why: 'p is only a pointer: 8 bytes. strlen follows the pointer and counts the 5 letters.' },
      { q: 'char s[] = "ab\\0cd"; printf("%d %d", (int)sizeof(s), (int)strlen(s));  prints:', options: ['5 2', '6 2', '6 5', '5 5'], answer: 1, why: 'The literal has 5 characters (one of them an embedded zero) plus the final terminator: 6 bytes. strlen stops at the first zero: 2.' },
      { q: 'printf("%d", strlen("abc") - strlen("abcd") > 0);  prints:', options: ['0', '1', '-1', 'Compile error'], answer: 1, why: 'strlen returns unsigned size_t. 3 - 4 wraps around to a huge positive number, so the comparison is true: 1.' },
      { q: 'Which statement is dangerous at run time?', options: ['`char a[] = "hi"; a[0] = \'H\';`', '`char *p = "hi"; p[0] = \'H\';`', '`char *p = "hi"; p++;`', '`char a[3] = "hi";`'], answer: 1, why: 'A string literal lives in read-only memory. Writing through p is undefined behaviour and normally crashes. The array in A is your own copy; B is the only unsafe one.' },
      { q: 'Minimum array size needed to store the text "RAVI" as a valid string:', options: ['4', '5', '3', '8'], answer: 1, why: 'Four letters plus the terminator = 5 bytes. Size 4 would leave no room for the \\0.' },
      { q: 'char t[10] = "abc"; strcat(t, "de"); printf("%d %d", (int)strlen(t), (int)sizeof(t));  prints:', options: ['5 10', '5 6', '10 5', '3 10'], answer: 0, why: 'After strcat the text is "abcde": strlen is 5. sizeof is the array size: 10. strcat does not change the size of the array.' },
      { q: 'printf("%d", (int)strlen("hello" + 2));  prints:', options: ['5', '2', '3', '7'], answer: 2, why: '"hello" + 2 is a pointer to the third letter, so the string is "llo", with length 3.' }
    ] },
    { t: 'recap', items: ["C has no string type: a string is a `char` array that ends with the null character `\\0` (value 0).", "n letters need **n + 1 bytes**. No room for `\\0` means it is not a valid string and functions run past the end.", "`sizeof` counts **bytes of storage** (compile time); `strlen` counts **letters before the first `\\0`** (run time).", "`char a[] = \"hi\"` is a writable 3-byte copy; `char *p = \"hi\"` is an 8-byte pointer to a **read-only** literal.", "`strlen` returns an **unsigned** value, so `strlen(a) - strlen(b)` never goes negative.", "`strcpy` and `strcat` never check room; `strncpy` may leave out the `\\0`; `strcmp` returns 0 when equal and its sign follows character codes.", "`gets` and unbounded `%s` can overflow; use `fgets(s, sizeof s, stdin)` or a width such as `%19s`.", "A `\\0` inside a literal ends the string for `printf` and `strlen`, but `sizeof` still counts every byte.", "A `char` is a small number: `'7' - '0'` is 7, `'a' + 1` is `'b'`, and `\"hello\" + 2` is the string `llo`."] }
  ]
};
