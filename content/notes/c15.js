export default {
  id: 'c15',
  title: 'Two-dimensional arrays',
  kicker: 'C Programming · Arrays of arrays',
  tagline: 'A 2-D array looks like a table, but in memory it is one long row of numbers. Learn the single formula that connects the two, and every matrix, sizeof and int (*p)[3] question opens up.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is a 2-D array and why do we need it?' },
    { t: 'p', text: "A single row of values is not always enough. A class result has rows (students) and columns (subjects). A seating plan has rows and seats. A game board, a spreadsheet, a photo of pixels: all are **tables**. A **two-dimensional (2-D) array** stores a table, and you pick a cell using **two** indices: `a[row][column]`." },
    { t: 'analogy', title: 'A cinema hall', text: "In a cinema, your ticket says Row C, Seat 4. Two numbers find one seat. But the builder did not make a magic grid in the air: the seats are fixed in lines, row after row. If you walked the hall in order you would pass Row A seats 1 to 5, then Row B seats 1 to 5, and so on. A 2-D array is exactly that: a table for you, one long line for the machine.", map: [['the whole hall', '`int a[3][5]`'], ['one row of seats', 'one 1-D array `a[i]`'], ['row number', 'the first index `i`'], ['seat number', 'the second index `j`'], ['walking the hall in order', 'the real memory order (row after row)']] },
    { t: 'p', text: "The most useful way to think about it is this: **a 2-D array is a 1-D array whose every element is itself a 1-D array.** `int a[3][5]` is an array of **3 rows**, and each row is an array of **5 ints**. Keep this sentence in mind; it explains almost every trick in this topic." },
    { t: 'diagram', kind: 'grid', title: 'How you picture int a[2][3] = {{1,2,3},{4,5,6}}', caption: 'Two rows, three columns. a[1][2] is row 1, column 2, which holds 6. Counting always starts from 0.', rows: [[1, 2, 3], [4, 5, 6]], rowLabels: ['a[0]', 'a[1]'], colLabels: ['col 0', 'col 1', 'col 2'], hl: [[1, 2, 'y']] },

    { t: 'h', text: 'Declaring and initialising' },
    { t: 'p', text: "The declaration is `type name[rows][columns];`. You may initialise it with nested braces, one inner pair per row. If you leave out inner braces, values fill the table **row by row** until they run out; whatever is left over becomes 0." },
    { t: 'table', title: 'Valid and invalid declarations', head: ['Declaration', 'OK?', 'Why'], rows: [['`int m[2][2] = {{1,1},{1,2}};`', 'Yes', 'full, nested'], ['`int m[2][3] = {1,2,3,4};`', 'Yes', 'flat fill: row 0 = 1 2 3, row 1 = 4 0 0'], ['`int m[][3] = {{1,2,3},{4,5,6}};`', 'Yes', 'compiler counts the **rows** (2)'], ['`int m[2][];`', '**No**', 'columns must be known'], ['`int m[][] = {...};`', '**No**', 'only the **first** dimension may be omitted'], ['`int m[2][2] = {{1,1},{1,2},{2,1}};`', 'Warning', 'too many rows: excess ignored or error'], ['`int m[3][3] = {0};`', 'Yes', 'all nine cells are 0']] },
    { t: 'p', text: "Why must the column count be given but the row count may be left out? Because to find `a[i][j]` the compiler has to **multiply `i` by the length of a row**. It needs the row length for that. The number of rows is not needed for the arithmetic, so it can be counted from the braces instead. You will see the formula in the next section." },
    { t: 'code', title: 'Flat fill and partial rows', code: `int b[2][3] = {1, 2, 3, 4};
for (int i = 0; i < 2; i++) {
    for (int j = 0; j < 3; j++)
        printf("%d ", b[i][j]);
    printf("\\n");
}
int c[][3] = {{1}, {2, 3}, {4, 5, 6}};
printf("%d\\n", (int)sizeof(c));`, out: `1 2 3 \n4 0 0 \n36`, explain: ["Four values with no inner braces fill row 0 completely (1 2 3), then start row 1 (4); the remaining two cells are 0.", "`c[][3]` has three inner brace groups, so the compiler makes **3 rows**. Total size 3 x 3 x 4 = 36 bytes. Within each row, missing values are 0."] },

    { t: 'h', text: 'Row-major layout: how the table sits in memory' },
    { t: 'p', text: "Memory has only one direction: a long line of addresses. So C stores the table **one whole row after another**. This is called **row-major order**. First all of row 0, then all of row 1, and so on. There are no gaps and no hidden bytes." },
    { t: 'diagram', kind: 'memory', title: 'int a[2][3] as it really sits in RAM', caption: 'Rows follow each other. Row 0 occupies 0x100-0x10B, row 1 occupies 0x10C-0x117. Each int is 4 bytes.', cells: [{ name: 'a[0][0]', val: '1', addr: '0x100', tone: 'g' }, { name: 'a[0][1]', val: '2', addr: '0x104', tone: 'g' }, { name: 'a[0][2]', val: '3', addr: '0x108', tone: 'g' }, { name: 'a[1][0]', val: '4', addr: '0x10C', tone: 'b' }, { name: 'a[1][1]', val: '5', addr: '0x110', tone: 'b' }, { name: 'a[1][2]', val: '6', addr: '0x114', tone: 'b' }] },
    { t: 'h3', text: 'The address formula' },
    { t: 'p', text: "For an array declared `T a[R][C]` (R rows, C columns), the cell `a[i][j]` is at: **base + (i x C + j) x sizeof(T)**. The `i x C` part jumps over `i` whole rows; the `+ j` walks along the row you landed in." },
    { t: 'diagram', kind: 'flow', title: 'Finding a[1][2] in int a[2][3]', dir: 'h', cols: 4, nodes: [{ t: 'skip i rows', sub: '1 x 3 = 3 elements', tone: 'p' }, { t: 'add j', sub: '3 + 2 = 5th element', tone: 'b', in: '+ j' }, { t: 'x sizeof(int)', sub: '5 x 4 = 20 bytes', tone: 'y', in: 'scale' }, { t: '0x100 + 20', sub: '= 0x114 holds 6', tone: 'g', in: 'add base' }] },
    { t: 'code', title: 'Proof: the 2-D table is really a flat line', code: `int a[2][3] = {{1,2,3}, {4,5,6}};
int *f = &a[0][0];
for (int i = 0; i < 6; i++)
    printf("%d ", f[i]);
printf("\\n");
printf("%d\\n", (int)((char *)&a[1][0] - (char *)&a[0][0]));
printf("%d %d %d\\n", a[1][2], *(*(a + 1) + 2), *(a[1] + 2));`, out: `1 2 3 4 5 6 \n12\n6 6 6`, explain: ["A single `int *` that starts at the first cell walks the whole table in order: row-major, six numbers in a row.", "Row 1 starts 12 bytes after row 0, because a row is 3 ints x 4 bytes.", "Three equal spellings of the same cell: `a[1][2]`, `*(*(a+1)+2)` and `*(a[1]+2)`."] },
    { t: 'remember', title: 'Index arithmetic in one line', items: ["`a[i][j]` means `*(*(a + i) + j)`. The inner `*(a + i)` picks **row i**; the outer `*` picks **cell j** in it.", "Row-major means the **last index changes fastest** in memory.", "Walking the table with `i` outer and `j` inner touches memory in order. Swapping the loops jumps around (slower, and the printed order changes)."] },

    { t: 'h', text: 'Arrays of arrays: the types of a, a[i] and a[i][j]' },
    { t: 'p', text: "Because `a` is an array whose elements are rows, each level of subscripting changes the type. This is the key to `sizeof` and pointer-arithmetic questions. For `int a[2][3]`:" },
    { t: 'table', title: 'The type of each expression', head: ['Expression', 'Type', 'Meaning', 'sizeof'], rows: [['`a`', '`int [2][3]`', 'the whole table (decays to `int (*)[3]`)', '24'], ['`a[0]`', '`int [3]`', 'row 0 as a whole array (decays to `int *`)', '12'], ['`a[0][0]`', '`int`', 'one cell', '4'], ['`&a`', '`int (*)[2][3]`', 'pointer to the whole table', '8'], ['`&a[0]`', '`int (*)[3]`', 'pointer to a row', '8']] },
    { t: 'code', title: 'sizeof tricks: rows and columns', code: `int a[2][3] = {{1,2,3}, {4,5,6}};
printf("%d %d %d\\n", (int)sizeof(a), (int)sizeof(a[0]),
       (int)sizeof(a[0][0]));
printf("rows=%d cols=%d\\n",
       (int)(sizeof(a) / sizeof(a[0])),
       (int)(sizeof(a[0]) / sizeof(a[0][0])));`, out: `24 12 4\nrows=2 cols=3`, explain: ["Whole table = 6 ints = 24 bytes. One row = 3 ints = 12 bytes. One cell = 4 bytes.", "Rows = table size / row size = 2. Columns = row size / cell size = 3."] },
    { t: 'diagram', kind: 'layers', title: 'Peeling a 2-D array level by level', width: 480, layers: [{ t: 'a  : array of 2 rows', sub: 'sizeof = 24', tone: 'p', note: 'int [2][3]' }, { t: 'a[1]  : one row of 3 ints', sub: 'sizeof = 12', tone: 'b', note: 'int [3]' }, { t: 'a[1][2]  : one int', sub: 'sizeof = 4', tone: 'g', note: 'int' }] },
    { t: 'h3', text: 'a + 1 versus *a + 1' },
    { t: 'p', text: "Here comes the most confusing part. `a` decays to a pointer **to a row**, so `a + 1` steps over a whole row (12 bytes). `*a` is row 0, which decays to a pointer **to an int**, so `*a + 1` steps over a single cell (4 bytes)." },
    { t: 'code', code: `int a[2][3] = {{1,2,3}, {4,5,6}};
printf("%d %d\\n",
  (int)((char *)(a + 1) - (char *)a),
  (int)((char *)(*a + 1) - (char *)*a));
printf("%d %d\\n", **a, *(*a + 1));
printf("%d %d\\n", *a[1], **(a + 1));`, out: `12 4\n1 2\n4 4`, explain: ["`a + 1` moves **one row** = 12 bytes. `*a + 1` moves **one int** = 4 bytes. Same address start, different step size because the types differ.", "`**a` is the very first cell (1); `*(*a + 1)` is the second cell of row 0 (2).", "`*a[1]` is the first cell of row 1; `**(a + 1)` says the same in another spelling: 4."] },
    { t: 'diagram', kind: 'memory', title: 'a + 1 jumps a row; *a + 1 jumps a cell', caption: 'Same starting point 0x100. The type of the expression decides how far +1 goes.', cells: [{ name: 'a[0][0]', val: '1', addr: '0x100', tone: 'g' }, { name: 'a[0][1]', val: '2', addr: '0x104', tone: 'y' }, { name: 'a[0][2]', val: '3', addr: '0x108', tone: 'n' }, { name: 'a[1][0]', val: '4', addr: '0x10C', tone: 'b' }, { name: 'a[1][1]', val: '5', addr: '0x110', tone: 'n' }, { name: 'a[1][2]', val: '6', addr: '0x114', tone: 'n' }], arrows: [{ from: 0, to: 1, label: '*a + 1' }, { from: 0, to: 3, label: 'a + 1', cls: 'dash' }] },
    { t: 'trap', title: 'a[0][5] is not an error in memory terms, but it is undefined', text: "For `int a[2][3]`, the cell `a[0][5]` would be the sixth int from the start, which happens to be `a[1][2]`. Many beginners say 'works fine, prints 6'. The standard calls it **undefined behaviour**, because 5 is outside the row's valid range 0 to 2. In a CCAT question the safe answer is 'garbage/undefined', unless the question explicitly goes through a flat `int *`. Good compilers may even stop the program." },

    { t: 'h', text: 'Pointers to rows: int (*p)[3]' },
    { t: 'p', text: "How do you declare a pointer that can walk down the **rows** of a 2-D array? A plain `int *p` steps one int at a time. You need a pointer whose step size is **one whole row**. That is `int (*p)[3]`: 'p is a pointer to an array of 3 ints'." },
    { t: 'compare', cols: [{ title: 'int (*p)[3]', tone: 'g', items: ['**Pointer** to an array of 3 ints.', 'The brackets bind `*p` first.', '`p + 1` jumps **12 bytes** (a row).', '`sizeof(p)` = 8; `sizeof(*p)` = 12.'] }, { title: 'int *p[3]', tone: 'r', items: ['**Array** of 3 pointers to int.', 'Without brackets `[]` binds first.', 'It holds 3 addresses (24 bytes).', 'Not what you want for rows.'] }] },
    { t: 'code', title: 'Walking rows with int (*p)[3]', code: `int a[2][3] = {{1,2,3}, {4,5,6}};
int (*p)[3] = a;
printf("%d %d %d\\n", p[1][1], (*p)[2], (int)sizeof(*p));
p++;
printf("%d\\n", **p);`, out: `5 3 12\n4`, explain: ["`p` starts at row 0. `p[1][1]` is row 1, column 1 = 5. `(*p)[2]` is column 2 of row 0 = 3.", "`*p` is one whole row of 3 ints, so `sizeof(*p)` is 12.", "`p++` moves to row 1. `**p` is the first cell of that row: 4."] },
    { t: 'tip', title: 'Reading declarations: start from the name', text: "`int (*p)[3]`: start at `p`, see `*` -> pointer, then `[3]` -> to an array of 3, then `int`. For `int *p[3]`: start at `p`, see `[3]` first -> array of 3, then `*` -> pointers, then `int`. The brackets in the first form are **mandatory**." },

    { t: 'h', text: 'Passing 2-D arrays to functions' },
    { t: 'p', text: "A function that receives a 2-D array must know the **row length**, for the same reason as the address formula: it needs `C` to compute `i x C + j`. The first dimension may be left empty; the rest may not. The parameter is rewritten by the compiler into a pointer to a row." },
    { t: 'table', title: 'Three equal ways to receive int a[R][3]', head: ['Parameter', 'Reads as'], rows: [['`int m[][3]`', 'unknown number of rows, 3 columns'], ['`int m[2][3]`', 'the 2 is ignored by the compiler'], ['`int (*m)[3]`', 'what the compiler really uses: pointer to a row of 3']] },
    { t: 'code', title: 'Printing, summing and flattening', code: `void show(int m[][3], int r)
{
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < 3; j++)
            printf("%d ", m[i][j]);
        printf("\\n");
    }
}
int tot(int (*p)[3], int r)
{
    int s = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < 3; j++)
            s += p[i][j];
    return s;
}
int main(void)
{
    int a[2][3] = {{1,2,3}, {4,5,6}};
    show(a, 2);
    printf("%d\\n", tot(a, 2));
    return 0;
}`, out: `1 2 3 \n4 5 6 \n21`, explain: ["Both `m[][3]` and `(*p)[3]` are the same kind of parameter. The caller writes just `a`.", "The row count `r` must be passed separately: the function cannot learn it from the pointer.", "`i x 3 + j` is computed inside using the 3 written in the parameter."] },
    { t: 'trap', title: 'int m[][] and int **m are not the same as int m[][3]', text: "`void f(int m[][])` is a **compile error** (no column count). `void f(int *​*m)` compiles but is a pointer to a pointer; passing a real `int a[2][3]` to it is a **type mismatch** and will crash if you force it, because the table holds ints, not addresses. A 2-D array is **not** an array of pointers. This is a favourite CCAT 'which declaration is valid' question." },
    { t: 'code', title: 'Flat pointer view as a shortcut', code: `int flat(int *p, int n)
{
    int s = 0;
    for (int i = 0; i < n; i++)
        s += p[i];
    return s;
}
int main(void)
{
    int a[2][3] = {{1,2,3}, {4,5,6}};
    printf("%d\\n", flat(&a[0][0], 6));
    return 0;
}`, out: `21`, explain: ["Because the table is contiguous, `&a[0][0]` can be handed over as a plain `int *` and the function walks all 6 cells.", "This is valid and common; it just treats the table as a 1-D line."] },

    { t: 'h', text: 'Arrays of strings: two different 2-D layouts' },
    { t: 'p', text: "A list of names can be stored as a 2-D `char` array or as an array of `char` pointers. They print the same but are built differently, and CCAT asks about their `sizeof`." },
    { t: 'compare', cols: [{ title: 'char names[3][6]', tone: 'b', items: ['A true 2-D array: 3 rows of 6 chars.', 'Total 18 bytes, every row **padded** to 6.', '`sizeof(names[0])` is 6.', 'Text is **writable** (it is your copy).'] }, { title: 'char *ps[3]', tone: 'y', items: ['An array of 3 **pointers** (8 bytes each).', 'Total 24 bytes, text stored elsewhere.', '`sizeof(ps[0])` is 8.', 'Literal text is **read-only**.'] }] },
    { t: 'code', code: `char names[3][6] = {"Ram", "Shyam", "Om"};
char *ps[3] = {"Ram", "Shyam", "Om"};
printf("%d %d %s %c\\n", (int)sizeof(names),
       (int)sizeof(names[0]), names[1], names[1][2]);
printf("%d %s %c\\n", (int)sizeof(ps), ps[1], ps[1][2]);
printf("%d %d\\n", (int)strlen(names[1]), (int)strlen(ps[2]));`, out: `18 6 Shyam y\n24 Shyam y\n5 2`, explain: ["`names` is 3 x 6 = 18 bytes: \"Shyam\" needs all 6 (5 letters + `\\0`); the other rows are padded with zeros.", "`ps` is just 3 pointers: 3 x 8 = 24 bytes on 64-bit.", "Both allow `x[1][2]`: the third letter of the second word, `y`."] },
    { t: 'diagram', kind: 'grid', title: 'char names[3][6]  - each row is one fixed-size slot', caption: 'Short words leave unused bytes. Empty cells here show the zero padding after each terminator.', rows: [['R', 'a', 'm', '\\0', '\\0', '\\0'], ['S', 'h', 'y', 'a', 'm', '\\0'], ['O', 'm', '\\0', '\\0', '\\0', '\\0']], rowLabels: ['names[0]', 'names[1]', 'names[2]'], colLabels: ['0', '1', '2', '3', '4', '5'], hl: [[0, 3, 'r'], [1, 5, 'r'], [2, 2, 'r']] },
    { t: 'diagram', kind: 'memory', title: 'char *ps[3]  - three pointers to three separate literals', cells: [{ name: 'ps[0]', val: '->Ram', tone: 'p' }, { name: 'ps[1]', val: '->Shyam', tone: 'p' }, { name: 'ps[2]', val: '->Om', tone: 'p' }, { name: 'Ram\\0', val: 'Ram', tone: 'y' }, { name: 'Shyam\\0', val: 'Shyam', tone: 'y' }, { name: 'Om\\0', val: 'Om', tone: 'y' }], arrows: [{ from: 0, to: 3, label: '' }, { from: 1, to: 4, label: '' }, { from: 2, to: 5, label: '' }] },
    { t: 'p', text: "Sorting an array of pointers (`ps`) is cheap: you swap 8-byte pointers. Sorting a `names[][]` array means copying whole 6-byte rows with `strcpy`. That is the practical difference." },

    { t: 'h', text: 'Matrix operations: traversal order and classic loops' },
    { t: 'p', text: "Most matrix programs are two nested loops. **Row-wise traversal** (`i` outer, `j` inner) follows memory order. **Column-wise** (`j` outer, `i` inner) visits cell `[0][j]`, then `[1][j]`, jumping a whole row each time. The output order is different even though the table is the same." },
    { t: 'code', title: 'Row-wise versus column-wise', code: `int m[2][3] = {{1,2,3}, {4,5,6}};
for (int i = 0; i < 2; i++)
    for (int j = 0; j < 3; j++)
        printf("%d ", m[i][j]);
printf("\\n");
for (int j = 0; j < 3; j++)
    for (int i = 0; i < 2; i++)
        printf("%d ", m[i][j]);
printf("\\n");`, out: `1 2 3 4 5 6 \n1 4 2 5 3 6 `, explain: ["Row-wise reads 1 2 3 4 5 6, exactly the memory order.", "Column-wise reads each column top to bottom: 1 4, then 2 5, then 3 6."] },
    { t: 'code', title: 'Row sums and column sums together', code: `int m[2][3] = {{1,2,3}, {4,5,6}};
int rs[2] = {0}, cs[3] = {0};
for (int i = 0; i < 2; i++)
    for (int j = 0; j < 3; j++) {
        rs[i] += m[i][j];
        cs[j] += m[i][j];
    }
printf("%d %d | %d %d %d\\n", rs[0], rs[1], cs[0], cs[1], cs[2]);`, out: `6 15 | 5 7 9`, explain: ["`rs[i]` collects the row total, `cs[j]` the column total, in one pass.", "Rows: 1+2+3 = 6, 4+5+6 = 15. Columns: 1+4 = 5, 2+5 = 7, 3+6 = 9."] },
    { t: 'diagram', kind: 'grid', title: 'Diagonals of a 3 x 3 matrix', caption: 'Main diagonal: i == j (1, 5, 9). Anti-diagonal: i + j == 2 (3, 5, 7).', rows: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ['row 0', 'row 1', 'row 2'], colLabels: ['c0', 'c1', 'c2'], hl: [[0, 0, 'g'], [1, 1, 'g'], [2, 2, 'g'], [0, 2, 'y'], [2, 0, 'y']] },
    { t: 'code', title: 'Diagonals and transpose', code: `int t[3][3] = {{1,2,3}, {4,5,6}, {7,8,9}};
int tr = 0, an = 0;
for (int i = 0; i < 3; i++) {
    tr += t[i][i];
    an += t[i][2 - i];
}
printf("%d %d\\n", tr, an);
int tp[3][3];
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
        tp[j][i] = t[i][j];
printf("%d %d %d\\n", tp[0][1], tp[1][0], tp[2][0]);`, out: `15 15\n4 2 3`, explain: ["Main diagonal `t[i][i]`: 1+5+9 = 15. Anti-diagonal `t[i][2-i]`: 3+5+7 = 15.", "Transpose swaps the two indices: `tp[j][i] = t[i][j]`. So `tp[0][1]` is `t[1][0]` = 4, `tp[1][0]` is `t[0][1]` = 2, `tp[2][0]` is `t[0][2]` = 3."] },
    { t: 'trap', title: 'Swapping indices inside the same matrix', text: "A transpose written as `a[i][j] = a[j][i]` over **all** i and j does not transpose. After the first half of the swaps the upper triangle has already been overwritten, so the lower half copies the new values back. To transpose in place, loop only over `j > i` and swap the pair; otherwise use a second array." },

    { t: 'h', text: 'Three dimensions, briefly' },
    { t: 'p', text: "The idea simply repeats. `int a[2][2][2]` is an array of 2 **tables**, each table an array of 2 rows, each row an array of 2 ints. Total 8 ints = 32 bytes. The address formula grows by one term." },
    { t: 'code', code: `int a3[2][2][2] = {{{1,2},{3,4}}, {{5,6},{7,8}}};
printf("%d %d %d\\n", (int)sizeof(a3), a3[1][0][1],
       *(*(*(a3 + 1)) + 1));`, out: `32 6 6`, explain: ["Eight ints x 4 = 32 bytes.", "`a3[1][0][1]` is table 1, row 0, column 1: the 6. The pointer spelling follows one star per index and also gives 6."] },

    { t: 'h', text: 'Worked examples: sizes, offsets and pointer traces' },
    { t: 'example', title: 'How many bytes, and which cell?', q: '`int a[4][5];`  On a 64-bit compiler, what are `sizeof(a)`, `sizeof(a[1])`, `sizeof(*a)`, and where is `a[2][3]` relative to `a[0][0]`?', steps: ['`a` is 4 rows of 5 ints: 4 x 5 x 4 = 80 bytes.', '`a[1]` is one row: 5 x 4 = 20 bytes.', '`*a` is also row 0, again 20 bytes.', '`a[2][3]`: skip 2 rows (2 x 5 = 10 ints) then 3 more = 13th int, so offset = 13 x 4 = 52 bytes.'], answer: '80, 20, 20 and 52 bytes after `a[0][0]`' },
    { t: 'example', title: 'Trace the pointer', q: '`int a[2][3] = {{1,2,3},{4,5,6}}; int (*p)[3] = a + 1; printf("%d %d", *​*p, p[0][2]);`', steps: ['`a + 1` points to row 1: {4, 5, 6}.', '`*​*p`: first star gives row 1, second star its first cell = 4.', '`p[0][2]` is row 1 (that is where `p` starts), cell 2 = 6.'], answer: '4 6' },

    { t: 'exam', text: "2-D array questions in CCAT: (1) **sizeof(a), sizeof(a[0]), sizeof(a[0][0])** and the rows/columns trick; (2) **valid vs invalid declarations** (`[][]`, `[ROW][]`); (3) **`a + 1` versus `*a + 1`** and `*​*a`, `*(*(a+1)+2)`; (4) **initialiser fill**: flat fills with zeros left over; (5) **`int (*p)[3]` versus `int *p[3]`**; (6) **traversal order**, row sums, diagonals, transpose; (7) **array of strings** (`names[][6]` vs `*ps[]`). Method: draw the table, write the row-major numbering beside it, and note the type at each subscript level. The type tells you the step size." },
    { t: 'quiz', items: [
      { q: 'int a[3][4]; (int is 4 bytes)  sizeof(a) and sizeof(a[0]) are:', options: ['12 and 4', '48 and 16', '48 and 12', '16 and 48'], answer: 1, why: 'The whole table is 3 x 4 = 12 ints = 48 bytes. One row has 4 ints = 16 bytes. A student who mixes rows and columns picks 12.' },
      { q: 'Which declaration is invalid?', options: ['`int m[][3] = {{1,2,3},{4,5,6}};`', '`int m[2][3];`', '`int m[2][] = {{1,2},{3,4}};`', '`int m[2][2] = {1,2,3,4};`'], answer: 2, why: 'Only the first dimension may be left out. Without the column count the compiler cannot compute the address of m[i][j]. The other three are fine.' },
      { q: 'int a[2][3] = {1,2,3,4};  What is a[1][2] ?', options: ['3', '4', '0', 'Garbage'], answer: 2, why: 'Flat fill: row 0 = 1 2 3, row 1 = 4 then zeros. a[1][0] is 4, and a[1][1] and a[1][2] are 0.' },
      { q: 'int a[2][3] = {{1,2,3},{4,5,6}};  What is *(*(a+1)+2) ?', options: ['3', '5', '6', '4'], answer: 2, why: 'a+1 is row 1. *(a+1) is that row decayed to an int pointer. +2 moves two cells, and the outer * reads it: a[1][2] = 6.' },
      { q: 'With int a[2][3], which one moves by 12 bytes?', options: ['`*a + 1`', '`a[0] + 1`', '`a + 1`', '`&a[0][0] + 1`'], answer: 2, why: 'a + 1 steps over one whole row of 3 ints = 12 bytes. The others are int pointers and step 4 bytes.' },
      { q: 'What is the meaning of int (*p)[5]; ?', options: ['Array of 5 pointers to int', 'Pointer to an array of 5 ints', 'Pointer to int', 'Function returning pointer'], answer: 1, why: 'The brackets bind * to p first, so p is a pointer, and what it points to is an array of 5 ints. The array-of-pointers form is int *p[5].' },
      { q: 'char names[3][6] = {"Ram","Shyam","Om"}; (64-bit)  sizeof(names) versus  char *ps[3]  sizeof(ps):', options: ['18 and 24', '14 and 24', '18 and 12', '24 and 18'], answer: 0, why: 'names is a true 2-D array: 3 x 6 = 18 bytes, padded. ps is 3 pointers of 8 bytes: 24 bytes.' },
      { q: 'int m[2][3] = {{1,2,3},{4,5,6}}; for j outer, i inner, printing m[i][j]. Output:', options: ['1 2 3 4 5 6', '1 4 2 5 3 6', '6 5 4 3 2 1', '1 3 5 2 4 6'], answer: 1, why: 'Column-wise traversal: column 0 gives 1 4, column 1 gives 2 5, column 2 gives 3 6.' }
    ] },
    { t: 'recap', items: ["A 2-D array is a **1-D array of 1-D arrays**: `int a[R][C]` is R rows, each row C ints.", "Memory is **row-major**: row 0, then row 1, and so on; the last index changes fastest.", "`a[i][j]` sits at `base + (i x C + j) x sizeof(T)`, which is why the column count must always be known.", "Only the **first** dimension may be omitted when you initialise or declare a parameter: `int a[][3]` is valid, `int a[][]` is not.", "Types per level: `a` -> row pointer (step = a row), `a[i]` -> int pointer (step = one int), `a[i][j]` -> int.", "`sizeof(a)` is the whole table, `sizeof(a[0])` one row, `sizeof(a[0][0])` one cell; rows = first / second, columns = second / third.", "`int (*p)[3]` is a pointer to a row (step 12 bytes); `int *p[3]` is an array of three pointers.", "A function receiving a 2-D array needs `int m[][C]` or `int (*m)[C]` and the row count passed separately; `int *​*` is a different thing.", "A `char names[N][M]` table pads every row; a `char *ps[N]` array only holds pointers to separate read-only literals."] }
  ]
};
