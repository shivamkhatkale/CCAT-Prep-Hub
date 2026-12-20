export default {
  id: 'cpp2',
  title: 'Structs and references',
  kicker: 'C++ Programming · Day 2',
  tagline: 'In C++ a struct can carry its own functions, and a reference lets a function work on your variable without any pointer syntax. Two small ideas that quietly power the rest of C++.',
  minutes: 24,
  blocks: [
    { t: 'h', text: 'What is a struct, and what changed in C++?' },
    { t: 'p', text: 'A **structure** groups related variables into one unit. A time of day is really three numbers (hour, minute, second) that belong together; a `struct Time` lets you carry them around as one thing instead of three loose variables.' },
    { t: 'p', text: 'In C, a struct can hold **only data**. The functions that work on it live outside, and you must hand the struct to them every time. Worse, anybody who has the struct can change any field: there is no security. C++ fixes both problems: a struct can hold **functions too**, and you can restrict who may touch its members.' },
    { t: 'analogy', title: 'A tiffin box with its own spoon', text: 'In C, the tiffin (data) and the spoon (function) are kept in different bags. Every time you eat, you must carry the tiffin to wherever the spoon is. In C++ the spoon is clipped inside the box lid: the box (struct) travels with the tools to use it. You just say "box, serve yourself".', map: [['tiffin contents', 'data members'], ['spoon clipped in the lid', 'member function'], ['`box.serve()`', 'calling a function on the object'], ['a lock on the box', '`private` access']] },
    { t: 'compare', cols: [
      { title: 'struct in C', tone: 'b', items: ['Only **variables** inside.', 'You must write `struct Time t;`.', 'Functions are outside; you pass the struct **by value or by address**.', 'Every member is open to everybody.'] },
      { title: 'struct in C++', tone: 'g', items: ['**Variables and functions** inside.', 'You can write just `Time t;`.', 'Functions are called **on the object**: `t.display();`.', 'Members open by default, but `private` / `protected` / `public` can restrict them.'] }
    ] },

    { t: 'h', text: 'Member functions inside a struct' },
    { t: 'p', text: 'Compare the two styles for the same job. In C you write a free function `display(struct time *p)` and use `p->hr`. In C++ the function sits inside the struct and simply uses the member names `hr`, `min`, `sec`. It knows which object it was called on - the hidden `this` pointer (studied in the next topic) does that work for you.' },
    { t: 'code', title: 'The same idea, C style and C++ style', code: `struct TimeC { int hr, min, sec; };
void displayC(TimeC *p) {
    cout << p->hr << ":" << p->min << ":" << p->sec << endl;
}

struct Time {
    int hr, min, sec;
    void display() {
        cout << hr << ":" << min << ":" << sec << endl;
    }
};

int main() {
    TimeC a = {9, 5, 30};
    displayC(&a);          // C style: pass the address
    Time b = {10, 20, 30};
    b.display();           // C++ style: ask the object
    return 0;
}`, out: '9:5:30\n10:20:30', explain: ['`displayC` is outside the struct, so we must pass `&a` and use `p->`.', '`display` is inside `Time`; inside it plain `hr` means "the hr of the object I was called on".', '`b.display()` uses the dot operator: object name, dot, function. No argument needed.'] },
    { t: 'h3', text: 'Access specifiers in a struct' },
    { t: 'p', text: 'You can choose who may touch each member with three keywords. **private**: only functions of the same struct/class may use it. **public**: anyone may use it, including `main`. **protected**: like private, but also visible to child classes (inheritance topic). In a `struct` everything is **public by default**; you must write `private:` to hide something.' },
    { t: 'code', title: 'Hiding a field', code: `struct Account {
    int id;               // public by default
private:
    int balance;          // hidden from outside
public:
    void setBalance(int b) { if (b >= 0) balance = b; }
    int getBalance() { return balance; }
};

int main() {
    Account a;
    a.id = 7;
    a.setBalance(500);
    a.setBalance(-50);    // refused by the check
    cout << a.id << " " << a.getBalance() << endl;
    // a.balance = 10;    // ERROR: balance is private
    return 0;
}`, out: '7 500', explain: ['`id` has no specifier, so in a struct it is public: `a.id = 7` works.', '`balance` is private: only `setBalance` / `getBalance` may touch it.', 'The setter refuses a negative balance. This is the whole point of hiding data: the object protects its own rules.'] },
    { t: 'diagram', kind: 'memory', title: 'Where the members of one struct object live', caption: 'Only the data members occupy the object (3 ints = 12 bytes). display() is stored once in the code area and is shared by every Time object.', cells: [{ name: 'hr', val: '10', addr: '0x200', tone: 'g' }, { name: 'min', val: '20', addr: '0x204', tone: 'g' }, { name: 'sec', val: '30', addr: '0x208', tone: 'g' }, { name: '', val: '', addr: '', tone: 'n' }, { name: 'Time::display()', val: 'code', addr: 'code area', tone: 'y' }], arrows: [{ from: 0, to: 4, label: 'b.display() runs this code' }] },
    { t: 'code', title: 'Size of a struct with functions', code: `struct S1 { int a; int b; };
struct S2 { int a; int b; void f() {} void g() {} };
struct S3 { };

int main() {
    cout << sizeof(S1) << " " << sizeof(S2) << " "
         << sizeof(S3) << endl;
    return 0;
}`, out: '8 8 1', explain: ['Adding functions does not change the size: 8 and 8.', 'An empty struct is still 1 byte so that every object has a unique address.'] },
    { t: 'trap', title: 'struct vs class: only the default differs', text: 'In C++ `struct` and `class` are almost identical. The **only** difference is the default access: members of a struct are **public**, members of a class are **private**. (The same default applies to inheritance, covered later.) CCAT loves this: "Which member is accessible outside by default?"' },
    { t: 'h3', text: 'Declaring objects: the struct keyword is optional' },
    { t: 'p', text: 'In C you must write `struct Time t;`. In C++ the struct name is already a type name, so `Time t;` is enough. (Writing `struct Time t;` is still allowed for compatibility with C.) Remember also that a C++ struct needs no `typedef` trick: `struct Time { ... };` already defines the type `Time`.' },

    { t: 'h', text: 'References: a second name for the same variable' },
    { t: 'p', text: 'A **reference** is an alias - another name for a variable that already exists. It is created with `&` in a **declaration**: `int &r = x;`. After that, `r` and `x` are two names for one single box in memory. Reading or writing through `r` is exactly the same as using `x`.' },
    { t: 'analogy', title: 'Think of a nickname', text: 'A person called Siddharth is "Sid" to friends. If someone says "Sid got a job", Siddharth got a job - there is no second person. Changing something about Sid changes Siddharth. A reference is a nickname: the variable gets a second name, not a second copy.', map: [['Siddharth', 'the variable `x`'], ['"Sid"', 'the reference `r`'], ['"Sid got a job"', '`r = 50;` changes x too'], ['born with the nickname, never changes it', 'a reference must be initialised and cannot be re-bound']] },
    { t: 'code', title: 'An alias in action', code: `int main() {
    int x = 10;
    int &r = x;            // r is another name for x
    r = 25;                // changes x
    cout << x << " " << r << endl;
    x++;                   // changes r
    cout << x << " " << r << endl;
    cout << (&x == &r) << endl;   // same address
    return 0;
}`, out: '25 25\n26 26\n1', explain: ['`int &r = x;` - here `&` is part of the **type** ("reference to int"), not the address-of operator.', '`r = 25` writes into the one shared box, so `x` becomes 25.', '`&x == &r` is true (1): taking the address of a reference gives the address of the thing it refers to.'] },
    { t: 'diagram', kind: 'memory', title: 'One box, two names', caption: 'x and r are not two variables. The compiler gives them the same address.', cells: [{ name: 'x  (also r)', val: '26', addr: '0x1000', tone: 'g' }, { name: '', val: '', addr: '0x1004', tone: 'n' }, { name: 'y', val: '3', addr: '0x1008', tone: 'b' }] },
    { t: 'h3', text: 'The rules of references' },
    { t: 'list', items: ['A reference **must be initialised** when it is declared. `int &r;` is an error.', 'It must refer to an existing **lvalue** (something with an address, like a variable). `int &r = 10;` is an error, but `const int &r = 10;` is allowed (see below).', 'Once bound, it **can never be re-bound** to another variable. `r = c;` copies the value of `c` into the variable `r` refers to.', 'There is **no null reference** and no reference to a reference or an array of references.', '`sizeof(r)` gives the size of the **referred variable**, not of a pointer. `&r` is the address of the original variable.'] },
    { t: 'code', title: 'Assignment through a reference is not re-binding', code: `int main() {
    int a = 5, c = 1;
    int &r = a;
    r = c;                 // copies c's value into a
    c = 2;                 // r is still tied to a, not to c
    cout << a << " " << r << " " << c << endl;
    cout << sizeof(r) << endl;
    return 0;
}`, out: '1 1 2\n4', explain: ['`r = c` does not make r an alias for c. It stores 1 into the box that r names, which is `a`.', 'Changing `c` afterwards cannot affect `a` or `r`.', '`sizeof(r)` is 4 - the size of an `int`, because r is an int as far as the language is concerned.'] },
    { t: 'h3', text: 'How the compiler implements it' },
    { t: 'p', text: 'Language rules say a reference is "just another name". Behind the scenes the compiler often implements it as a hidden pointer that is automatically dereferenced every time you use it. But you never see that: you write `r`, the compiler writes `*hidden_pointer`. Do not depend on this in an exam: the **language-level** answer is "an alias, no separate storage required".' },

    { t: 'h', text: 'Reference vs pointer' },
    { t: 'p', text: 'Both let a function reach the caller\'s variable without copying. A pointer is an explicit **variable that stores an address**. A reference is a **quiet alias** with simpler syntax and fewer ways to go wrong.' },
    { t: 'table', title: 'Pointer vs reference', head: ['Point', 'Pointer', 'Reference'], rows: [['Declaration', '`int *p = &x;`', '`int &r = x;`'], ['Must be initialised?', 'No (but should be)', '**Yes**, at declaration'], ['Can be NULL?', 'Yes', '**No**'], ['Can point elsewhere later?', 'Yes (`p = &y;`)', '**No**, bound for life'], ['Using the target', '`*p`', '`r` (no star)'], ['Own address', '`&p` (address of the pointer)', '`&r` = address of the target'], ['Arithmetic', '`p++` moves the pointer', '`r++` increments the target'], ['`sizeof`', 'size of the pointer (8)', 'size of the target'], ['Levels', 'pointer to pointer exists', 'no reference to reference']] },
    { t: 'code', title: 'Pointer and reference side by side', code: `int main() {
    int x = 10, y = 20;
    int *p = &x;
    int &r = x;
    *p = 11;
    cout << x << endl;
    p = &y;                // pointer can move
    *p = 21;
    r = 12;                // reference stays on x
    cout << x << " " << y << endl;
    return 0;
}`, out: '11\n12 21', explain: ['`*p = 11` changes x to 11.', '`p = &y` re-points the pointer; `*p = 21` then changes y, not x.', '`r = 12` changes x again, because `r` can only ever mean x.'] },
    { t: 'diagram', kind: 'memory', title: 'A pointer is its own box; a reference is not', caption: 'p occupies 8 bytes of its own and holds an address. r has no box of its own: it is a second label on x.', cells: [{ name: 'x  (also r)', val: '11', addr: '0x1000', tone: 'g' }, { name: 'y', val: '20', addr: '0x1004', tone: 'b' }, { name: 'p', val: '0x1000', addr: '0x1008', tone: 'p' }], arrows: [{ from: 2, to: 0, label: 'p holds the address of x' }] },

    { t: 'h', text: 'Pass by value, by pointer, by reference' },
    { t: 'p', text: 'There are three ways to hand a variable to a function. The mechanism decides whether the function can change **your** variable.' },
    { t: 'code', title: 'Three ways to increment', code: `void byValue(int a)    { a++; }
void byPointer(int *a) { (*a)++; }
void byRef(int &a)     { a++; }

int main() {
    int n = 5;
    byValue(n);   cout << n << " ";
    byPointer(&n); cout << n << " ";
    byRef(n);     cout << n << endl;
    return 0;
}`, out: '5 6 7', explain: ['`byValue` gets a **copy**; the increment dies with the copy. n stays 5.', '`byPointer` is given the address `&n` and writes through it: n becomes 6.', '`byRef` receives n itself under another name: n becomes 7. The call `byRef(n)` looks like a normal call, with no `&` at the call site.'] },
    { t: 'diagram', kind: 'flow', title: 'What the function actually receives', dir: 'h', cols: 3, nodes: [{ t: 'By value', sub: 'a brand-new copy of n', tone: 'r' }, { t: 'By pointer', sub: 'a copy of n\'s ADDRESS', tone: 'y', in: 'vs' }, { t: 'By reference', sub: 'n itself, new name', tone: 'g', in: 'vs' }] },
    { t: 'p', text: 'The classic example is **swap**. With references it is the cleanest of all.' },
    { t: 'code', title: 'Swap using references', code: `void swapRef(int &x, int &y) {
    int t = x;
    x = y;
    y = t;
}
void swapVal(int x, int y) {
    int t = x; x = y; y = t;
}

int main() {
    int a = 3, b = 9;
    swapVal(a, b);
    cout << a << " " << b << endl;
    swapRef(a, b);
    cout << a << " " << b << endl;
    return 0;
}`, out: '3 9\n9 3', explain: ['`swapVal` swaps two private copies - nothing changes in main.', '`swapRef` works directly on `a` and `b`: after the call they have traded values.'] },
    { t: 'h3', text: 'Why use references for parameters?' },
    { t: 'list', items: ['**To change the caller\'s variable** (swap, increment, fill an answer).', '**To avoid copying big objects.** Passing a `string` or a large struct by value copies all its bytes; a reference copies nothing.', '**Cleaner syntax** than pointers: no `*` and no `&` at the call site, and no risk of a null pointer.', 'Mark it `const` when you only want to read: see the next section.'] },
    { t: 'trap', title: 'You cannot tell by the call', text: 'The call `f(n)` looks the same whether `f` takes `int` (copy) or `int &` (alias). Always look at the **function header** to decide whether `n` can change. CCAT output questions hide a single `&` in the parameter list and expect you to notice it.' },

    { t: 'h', text: 'const references and temporaries' },
    { t: 'p', text: 'A `const` reference promises "I will only read through this name". That promise lets the compiler accept more: you may bind it to a **literal** or to a **temporary** value, because nobody can change that temporary through the reference.' },
    { t: 'code', title: 'A const reference extends a temporary', code: `int main() {
    const int &cr = 10;        // binds to a hidden temporary int
    cout << cr << endl;
    double d = 3.7;
    const int &ci = d;         // converts to int 3, binds to the temp
    d = 9.9;
    cout << ci << endl;        // ci is NOT linked to d
    return 0;
}`, out: '10\n3', explain: ['`10` is not a variable, so a plain `int &` could not bind to it. A `const int &` can: the compiler stores 10 in a hidden temporary and keeps it alive as long as `cr` lives.', 'For `ci`, the double 3.7 is converted to the int 3 in a temporary. Changing `d` later does not change that temporary.'] },
    { t: 'code', title: 'const reference parameters', code: `int sumOf(const int &a, const int &b) {
    // a = 5;  would be an ERROR: a is read-only
    return a + b;
}

int main() {
    int x = 4;
    cout << sumOf(x, 6) << endl;   // a variable and a literal both work
    return 0;
}`, out: '10', explain: ['`const int &` accepts variables and literals alike, copies nothing and forbids modification.', 'This is the standard way to pass big read-only objects: `const string &name`.'] },
    { t: 'tip', title: 'Rule of thumb for parameters', text: 'Small built-in types (`int`, `char`, `double`): pass by value. Need to modify the caller\'s variable: pass by `T &`. Large object that you only read: pass by `const T &`. Pointer: only when "no object" (null) is a valid answer.' },

    { t: 'h', text: 'Returning a reference' },
    { t: 'p', text: 'A function can return a reference, which means "give back the original variable itself, not a copy". Because the result **is** the variable, a call to such a function can appear on the **left** of an assignment.' },
    { t: 'code', title: 'A call on the left of =', code: `int g = 5;
int &gref() { return g; }

int &bigger(int &a, int &b) {
    return (a > b) ? a : b;
}

int main() {
    gref() = 77;               // writes into g
    cout << g << endl;
    int p = 1, q = 9;
    bigger(p, q) = 0;          // the bigger one (q) becomes 0
    cout << p << " " << q << endl;
    return 0;
}`, out: '77\n1 0', explain: ['`gref()` evaluates to the variable `g` itself, so `gref() = 77` assigns to g.', '`bigger(p, q)` returns a reference to the larger variable (q), and `= 0` zeroes it.'] },
    { t: 'trap', title: 'Never return a reference to a local variable', text: 'A local variable dies when the function ends. A reference to it is then a name for a box that no longer exists: **undefined behaviour** (dangling reference). It is the same mistake as returning `&local` from a pointer function. Safe things to return a reference to: a global or static variable, a parameter that was passed by reference, or a member of an object that outlives the call. The next example is deliberately wrong and is not run.' },
    { t: 'code', title: 'Dangling reference (do not do this)', code: `int &bad() {
    int local = 10;
    return local;          // local dies at the closing brace
}
// int &r = bad();  r now names dead memory: undefined behaviour`, noRun: true, explain: ['Most compilers warn: "reference to local variable returned".', 'Output is unpredictable; on an exam, the correct answer is "undefined behaviour".'] },

    { t: 'h', text: 'Inline functions: removing the call cost' },
    { t: 'p', text: 'Calling a function has a small cost: the CPU saves where to come back to, copies arguments, jumps, and jumps back. For a tiny function such as `square`, the call can cost more than the work. An **inline function** asks the compiler to paste the body straight into the place of the call, so the jump disappears.' },
    { t: 'diagram', kind: 'flow', title: 'Normal call vs inline expansion', dir: 'h', cols: 4, nodes: [{ t: 'x = sq(5);', sub: 'normal call', tone: 'b' }, { t: 'jump into sq()', sub: 'save return address', tone: 'y', in: 'cost' }, { t: 'return to caller', sub: 'restore', tone: 'y', in: 'cost' }, { t: 'x = 5 * 5;', sub: 'inline: body pasted', tone: 'g', in: 'no jump' }] },
    { t: 'p', text: '`inline` is only a **request**. The compiler may refuse (for long functions, loops, or recursion) and may inline functions you did not mark. It happens at **compile time**.' },
    { t: 'h3', text: 'Inline function vs macro' },
    { t: 'p', text: 'C used `#define` macros for the same purpose. A macro is blind text replacement done by the preprocessor, and that causes surprises. An inline function is a real function: it is **type-checked**, evaluates arguments exactly once, and follows normal scope rules.' },
    { t: 'code', title: 'The macro trap', code: `#define SQ(x) x*x
inline int sq(int x) { return x * x; }

int main() {
    int n = 3;
    cout << SQ(n + 1) << " " << sq(n + 1) << endl;
    int i = 2;
    cout << sq(i++) << " " << i << endl;
    return 0;
}`, out: '7 16\n4 3', explain: ['`SQ(n + 1)` expands to `n + 1*n + 1` = 3 + 3 + 1 = **7** (multiplication first). The inline function receives the value 4 and returns **16**.', '`sq(i++)`: the argument is evaluated once (2), so the result is 4 and `i` becomes 3. A macro `SQ(i++)` would increment twice.'] },
    { t: 'table', title: 'Macro vs inline function', head: ['Point', 'Macro', 'Inline function'], rows: [['Who handles it', 'preprocessor (text copy)', 'compiler'], ['Type checking', 'none', 'full'], ['Argument evaluated', 'every time it appears in the text', 'once'], ['Can use `return`, debug, scope', 'no', 'yes'], ['Speed gain', 'yes', 'usually yes (a request)']] },
    { t: 'remember', items: ['`inline` = request to the compiler, not a command.', 'Inline substitution is done at **compile time**, per call site, which makes the executable a little larger (code bloat) if overused.', 'Functions defined **inside a class or struct body** are automatically treated as inline candidates.'] },

    { t: 'example', title: 'Trace it', q: 'What does this print?  `void f(int a, int &b) { a = a + 1; b = b + 1; }  int x = 5, y = 5; f(x, y); cout << x << y;`', steps: ['`a` is a copy of x: it becomes 6, and the copy is thrown away.', '`b` is another name for y: y becomes 6.', 'So x is still 5, y is 6.'], answer: '`56`' },
    { t: 'exam', text: 'Typical CCAT items here: (1) **output with a reference parameter** - hunt for the `&` in the function header; (2) **valid / invalid declaration** - `int &r;` (no initialiser), `int &r = 5;` (literal needs const), `int &r = x; r = y;` (assignment, not re-binding); (3) **struct default access** - public in struct, private in class; (4) **macro vs inline** - compute the macro by pure text replacement, mind the missing brackets; (5) **returning a reference to a local** - undefined behaviour. Speed method: for each reference, write "r = x" in the margin and substitute x everywhere you see r.' },
    { t: 'quiz', items: [
      { q: '`int a = 1; int &r = a; r++; cout << a;` prints:', options: ['1', '2', 'Garbage', 'Compile error'], answer: 1, why: '`r` is another name for `a`, so `r++` increments `a` itself. The answer is 2.' },
      { q: 'Which declaration is invalid in C++?', options: ['`int x = 3; int &r = x;`', '`const int &r = 5;`', '`int &r = 5;`', '`int *p = 0;`'], answer: 2, why: 'A non-const reference needs an lvalue. `5` is a temporary value, so only a `const` reference may bind to it. (`int *p = 0;` is a legal null pointer.)' },
      { q: '`int a = 1, b = 2; int &r = a; r = b; b = 5; cout << a << r;` prints:', options: ['15', '22', '25', '55'], answer: 1, why: '`r = b` copies the value 2 into `a` (r is not re-bound). Setting `b = 5` later does not matter. Both `a` and `r` show 2: output 22.' },
      { q: 'In a C++ `struct`, a member with no access specifier is:', options: ['private', 'public', 'protected', 'depends on the compiler'], answer: 1, why: 'Struct members are public by default; class members are private by default. That is the only difference between the two keywords.' },
      { q: '`#define SQ(x) x*x` and `int n = 2; cout << SQ(n+3);` prints:', options: ['25', '11', '10', '16'], answer: 1, why: 'The macro expands to `n+3*n+3` = 2 + 6 + 3 = 11. An inline function would give 25. The missing brackets are the trap.' },
      { q: '`void f(int &x) { x = x * 2; }  int n = 4; f(n); f(n); cout << n;` prints:', options: ['4', '8', '16', '32'], answer: 2, why: 'Each call doubles the caller\'s variable through the reference: 4 -> 8 -> 16.' },
      { q: 'What is `sizeof` of a struct that has three `int` data members and two member functions (4-byte int)?', options: ['12', '20', '16', '8'], answer: 0, why: 'Member functions are not stored inside objects, so only the three ints count: 12.' },
      { q: 'Which statement about references is TRUE?', options: ['A reference can be re-bound to another variable', 'A reference can be null', 'A reference must be initialised at declaration', 'A reference to int has the size of a pointer by sizeof'], answer: 2, why: 'A reference must be initialised, cannot be null and cannot be re-bound. `sizeof(r)` gives the size of the referred variable (4 for int), not a pointer.' }
    ] },
    { t: 'recap', items: ['A C++ struct can hold **functions as well as data** and supports private / protected / public; members are **public by default** (class: private).', 'Member functions are called on an object with the dot operator and do not add to `sizeof`; an empty struct is 1 byte.', 'A **reference** is an alias for an existing variable: must be initialised, cannot be null, cannot be re-bound.', '`r = c` copies the value of c into the thing r names; it never re-binds r. `&r` is the address of the target and `sizeof(r)` is the target\'s size.', 'Pass by **value** = copy (caller unchanged); by **pointer** = copy of the address; by **reference** = the variable itself under another name.', '`const T &` accepts literals and temporaries, avoids copying, and forbids modification: ideal for large read-only parameters.', 'A function returning a reference can sit on the left of `=`, but never return a reference to a local variable (dangling, undefined behaviour).', '`inline` is a compile-time request to paste the body at the call site; it is type-safe and evaluates arguments once, unlike a macro such as `SQ(n+1)` that expands to `n+1*n+1`.'] }
  ]
};
