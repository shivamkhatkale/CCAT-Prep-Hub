export default {
  id: 'cpp5',
  title: 'Construction and destruction order',
  kicker: 'C++ Programming · Day 5',
  tagline: 'Every object is born through a constructor and dies through a destructor, automatically and in a strict order. Trace-output programs are a CCAT favourite - once you know the order rules you can predict every line.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What are constructors and destructors, and why do we need them?' },
    { t: 'p', text: 'In C, `int x;` gives you a box with **garbage** inside until you assign something. For a struct you must remember to call `init(&s)` yourself, and `cleanup(&s)` at the end. Forget either one and you have a bug that may show up weeks later.' },
    { t: 'p', text: 'C++ removes the "remember" part. A **constructor** is a special member function that the compiler calls **automatically the moment an object is created**, so the object starts life in a valid state. A **destructor** is called **automatically when the object dies**, so it can give back anything it borrowed (memory, files, network connections).' },
    { t: 'analogy', title: 'Think of renting a flat', text: 'When you move in, the owner hands over the keys, switches on the electricity and fills the water tank (constructor). When you move out, you return the keys, settle the bills and switch off the meter (destructor). You never forget because the agreement forces both steps - and the order is fixed: you cannot return keys before getting them.', map: [['moving in', 'constructor runs (object is created)'], ['living there', 'object is used'], ['moving out', 'destructor runs (object is destroyed)'], ['the rental agreement', 'the compiler, which inserts both calls for you']] },
    { t: 'diagram', kind: 'cycle', title: 'The life of an object', center: 'Object life', nodes: [{ t: 'Memory allocated', tone: 'b' }, { t: 'Constructor runs', tone: 'g' }, { t: 'Object in use', tone: 'y' }, { t: 'Destructor runs', tone: 'r' }] },
    { t: 'remember', title: 'The special properties of a constructor', items: ['Its name is **the same as the class**, and it has **no return type** (not even `void`).', 'It is called **implicitly**, exactly **once per object**, when memory has been allocated. You cannot call it on an existing object yourself.', 'It cannot be `static`, `const`, `volatile` or `virtual`. It can be overloaded (several constructors with different parameters).', 'If you write **no constructor at all**, the compiler supplies a parameterless **default constructor**.'] },

    { t: 'h', text: 'Kinds of constructors' },
    { t: 'h3', text: 'Parameterless, parameterised and copy' },
    { t: 'table', head: ['Kind', 'Signature', 'When it runs'], rows: [['Default (parameterless)', '`T()`', '`T a;` - object made with no arguments'], ['Parameterised', '`T(int x)`', '`T a(5);` or `T a = T(5);`'], ['Copy constructor', '`T(const T &other)`', 'a new object is made **from an existing object**'], ['Compiler-generated default', '`T()`, provided only if you wrote **no** constructor', 'same as parameterless; it does nothing for `int`, `double`... members']] },
    { t: 'code', title: 'Which constructor runs?', code: `class T {
    int id;
public:
    T()          { id = 0;       cout << "default "; }
    T(int i)     { id = i;       cout << "param ";   }
    T(const T &o){ id = o.id;    cout << "copy ";    }
};

int main() {
    T a;            // default
    T b(5);         // parameterised
    T c = b;        // copy (c is NEW, built from b)
    T d(b);         // copy
    cout << endl;
    return 0;
}`, out: 'default param copy copy', explain: ['`T a;` has no arguments, so the parameterless constructor runs.', '`T b(5);` passes an int, so the parameterised one runs.', '`T c = b;` looks like assignment, but `c` is being **created** here, so it is the copy constructor. `T d(b);` is the same thing written differently.'] },
    { t: 'trap', title: 'T c = b; is not assignment', text: 'A line that declares a **new** variable with `=` is **initialisation**, which uses a constructor (the copy constructor here). Assignment is `c = b;` on an object that **already exists**: no constructor runs, a different function (the assignment operator) does the work. CCAT trace questions count how many times the constructor line prints, so this distinction decides the answer.' },
    { t: 'p', text: 'The copy constructor takes its parameter **by reference** (`const T &`). If it took it by value, the copy of the argument would itself need the copy constructor, which would need a copy... forever. That is why `T(T o)` is rejected by the compiler.' },
    { t: 'h3', text: 'When is the copy constructor called?' },
    { t: 'list', items: ['Creating one object from another: `T c = b;` or `T d(b);`.', 'Passing an object to a function **by value**: the parameter is a new object copied from the argument.', 'Returning an object **by value** (a modern compiler often skips the copy - copy elision - so do not count on seeing it).', 'It is **not** called when you pass by reference or by pointer, and **not** for plain assignment `c = b;`.'] },
    { t: 'code', title: 'By value vs by reference', code: `class T {
    int id;
public:
    T(int i)      { id = i; cout << "C" << id << " ";  }
    T(const T &o) { id = o.id + 100; cout << "copy" << id << " "; }
    ~T()          { cout << "D" << id << " ";   }
};
void byVal(T t)        { cout << "byVal "; }
void byRef(const T &t) { cout << "byRef "; }

int main() {
    T e(1);
    byVal(e);
    cout << "| ";
    byRef(e);
    cout << "| ";
    return 0;
}`, out: 'C1 copy101 byVal D101 | byRef | D1', explain: ['`T e(1)` prints `C1`.', '`byVal(e)` makes a copy (its id becomes 101 so you can see it), runs the function body, and the copy is destroyed as the function ends: `D101`.', '`byRef(e)` creates no object at all, so no constructor and no destructor.', 'At the end of `main`, `e` itself dies: `D1`.'] },

    { t: 'h', text: 'The destructor' },
    { t: 'p', text: 'A destructor has the class name preceded by a **tilde**: `~T()`. It has **no parameters and no return type**, so a class can have **only one** destructor. It is called implicitly when the object dies. If you do not write one, the compiler provides a default destructor - but that one does **not** release resources you acquired yourself (such as memory from `new`). When your class owns something, you must write the destructor to give it back.' },
    { t: 'code', title: 'A class that owns memory', code: `class Buffer {
    int *data;
public:
    Buffer(int n)  { data = new int[n]; cout << "alloc "; }
    ~Buffer()      { delete[] data;     cout << "free ";  }
};

int main() {
    {
        Buffer b(10);
        cout << "using ";
    }                       // b dies here
    cout << "after" << endl;
    return 0;
}`, out: 'alloc using free after', explain: ['The constructor acquires the memory; the destructor releases it. The pair means you can never forget the `delete[]`.', 'The destructor runs the instant the block `{ }` ends, **before** `after` is printed.', 'Without the user-written destructor, the compiler\'s default one would let the 10 ints leak.'] },
    { t: 'h3', text: 'The golden rule of order' },
    { t: 'remember', items: ['**Destruction order is the exact reverse of construction order.** Last built, first destroyed.', 'Think of stacking plates: the plate you put on top last is the first one you lift off.'] },
    { t: 'code', title: 'Locals in a block', code: `class T {
    int id;
public:
    T(int i) { id = i; cout << "C" << id << " "; }
    ~T()     { cout << "D" << id << " ";         }
};

int main() {
    cout << "main ";
    {
        T a(5);
        T b(6);
        cout << "blk ";
    }
    cout << "end" << endl;
    return 0;
}`, out: 'main C5 C6 blk D6 D5 end', explain: ['Objects are constructed in the order of declaration: `a` then `b`.', 'At the closing brace they are destroyed in **reverse**: `b` first, then `a`.', '`end` prints only after the block is gone, so the destructors come before it.'] },
    { t: 'diagram', kind: 'seq', title: 'Constructor and destructor calls for { T a(5); T b(6); }', actors: ['Block { }', 'a (id 5)', 'b (id 6)'], step: 44, msgs: [{ from: 0, to: 1, t: 'construct a  -> prints C5' }, { from: 0, to: 2, t: 'construct b  -> prints C6' }, { from: 0, to: 0, t: 'body runs: prints blk' }, { from: 0, to: 2, t: 'destroy b  -> prints D6', dashed: true }, { from: 0, to: 1, t: 'destroy a  -> prints D5', dashed: true }] },
    { t: 'diagram', kind: 'stack', title: 'Locals live on the stack: last in, first out', topLabel: 'TOP', items: [{ t: 'b (id 6)', sub: 'built second, dies first', tone: 'r' }, { t: 'a (id 5)', sub: 'built first, dies last', tone: 'g' }, { t: 'main() frame', sub: 'older frame below', tone: 'n' }] },

    { t: 'h', text: 'Member initialiser list' },
    { t: 'p', text: 'There are two places to give data members their first values. In the **constructor body** you assign (the member already existed, with a garbage or default value). In the **member initialiser list** - the part after a colon, before the `{` - you initialise (the member is created holding the right value from the start).' },
    { t: 'code', title: 'Body vs initialiser list (same result)', code: `class A {
    int x, y;
public:
    A()          { x = 10; y = 20; }    // assignment in the body
};
class B {
    int x, y;
public:
    B() : x(10), y(20) { }              // initialisation in the list
    int sum() const { return x + y; }
};

int main() {
    B b;
    cout << b.sum() << endl;
    return 0;
}`, out: '30', explain: ['Both constructors leave x = 10 and y = 20, but `B` does it the proper way: each member is built with its value in one step.', 'For plain `int` the difference is only style. For members that have constructors of their own it is a real saving, and for some members it is the **only** legal way - next section.'] },
    { t: 'h3', text: 'When the list is compulsory' },
    { t: 'list', items: ['**`const` data members** - a constant cannot be assigned later; it must be given its value at birth.', '**Reference data members** - a reference must be bound when it is created.', '**Members whose class has no default constructor** - the compiler must know which constructor to call with which arguments.', '**Base-class constructors with arguments** (inheritance topic).'] },
    { t: 'code', title: 'const and reference members', code: `class Cst {
    const int k;        // constant member
    int &r;             // reference member
public:
    Cst(int x, int &y) : k(x), r(y) { }
    int sum() const { return k + r; }
};

int main() {
    int y = 4;
    Cst c(3, y);
    y = 10;             // r is an alias of y, so it sees the change
    cout << c.sum() << endl;
    return 0;
}`, out: '13', explain: ['`k(x)` and `r(y)` are the only possible places to give those members a value.', '`r` is bound to the caller\'s `y`, so after `y = 10` the sum is 3 + 10 = 13.', 'Writing `k = x;` inside the body would be an error: you cannot assign to a constant.'] },
    { t: 'code', title: 'Not compiled: what goes wrong without the list', code: `class Bad {
    const int k;
    int &r;
public:
    Bad(int x, int &y) {
        k = x;          // ERROR: assignment to a const member
        r = y;          // ERROR: reference was never bound
    }
};`, noRun: true, explain: ['This block is deliberately wrong and is not compiled.', 'By the time the body runs, `k` and `r` already exist, so they would have to be assigned - which is illegal for both.'] },
    { t: 'h3', text: 'The order comes from declaration, not from the list' },
    { t: 'p', text: 'Here is the point most students miss. Members are initialised in the order in which they are **declared in the class**, **not** in the order in which you write them in the initialiser list. The list order is ignored (a good compiler warns about it).' },
    { t: 'code', title: 'List order is ignored', code: `class Ord {
    int a, b;                   // declared: a first, then b
public:
    Ord() : b(a + 1), a(5) {    // written: b first
        cout << a << b << endl;
    }
};

int main() {
    Ord o;
    return 0;
}`, out: '56', explain: ['`a` is declared first, so `a` becomes 5 **first**; only then is `b(a + 1)` evaluated: 6.', 'If the list order were obeyed, `b` would be computed from an uninitialised `a` and give garbage. Because declaration order wins, the answer is a safe 56.', 'Rule: write the list in the same order as the declarations, so your code reads the way it runs.'] },
    { t: 'diagram', kind: 'flow', title: 'Order in which one object is built', dir: 'h', cols: 4, nodes: [{ t: 'Memory for the whole object', sub: 'allocated first', tone: 'b' }, { t: 'Members, in declaration order', sub: 'initialiser list applies here', tone: 'g', in: '1' }, { t: 'Constructor body { }', sub: 'runs last', tone: 'y', in: '2' }, { t: 'Object ready', tone: 'p', in: 'done' }] },

    { t: 'h', text: 'Objects inside objects: member order' },
    { t: 'p', text: 'A class can contain objects of other classes as members (a Car has an Engine). When the outer object is built, its **member objects are built first, in declaration order**, and **then** the outer constructor body runs. Destruction runs the other way: the outer destructor body first, then the members in reverse order.' },
    { t: 'code', title: 'Constructing and destroying members', code: `class Mem {
public:
    Mem(const char *n) { cout << "M" << n << " "; }
    ~Mem()             { cout << "~M" << " ";      }
};
class Own {
    Mem b;                      // declared first
    Mem a;                      // declared second
public:
    Own() : a("a"), b("b") { cout << "Own "; }
    ~Own()                 { cout << "~Own ";      }
};

int main() {
    Own o;
    cout << "| ";
    return 0;
}`, out: 'Mb Ma Own | ~Own ~M ~M', explain: ['The list says `a` then `b`, but `b` is **declared** first, so `Mb` prints first, then `Ma`.', 'Only after both members exist does the body run: `Own`.', 'Destruction mirrors it: the body of `~Own` first, then members in reverse (`a`, then `b`; both print `~M`).'] },
    { t: 'diagram', kind: 'seq', title: 'Construct and destroy Own (members b then a)', actors: ['Own o', 'member b', 'member a'], step: 44, msgs: [{ from: 0, to: 1, t: 'build b -> Mb' }, { from: 0, to: 2, t: 'build a -> Ma' }, { from: 0, to: 0, t: 'constructor body -> Own' }, { from: 0, to: 0, t: 'destructor body -> ~Own', dashed: true }, { from: 0, to: 2, t: 'destroy a', dashed: true }, { from: 0, to: 1, t: 'destroy b', dashed: true }] },

    { t: 'h', text: 'Globals, statics, locals and temporaries' },
    { t: 'p', text: 'Where an object is declared decides **when** it is built and **when** it dies. This is the heart of every "predict the output" question.' },
    { t: 'table', title: 'Lifetime of different kinds of objects', head: ['Kind', 'Built', 'Destroyed'], rows: [['Global / namespace-level object', 'before `main` starts, in the order of definition in the file', 'after `main` ends, in reverse order'], ['Local object', 'when execution reaches its declaration', 'when its block `{ }` ends, in reverse order'], ['`static` local object', 'the **first time** execution passes its declaration (only once)', 'after `main` ends, in reverse order of construction'], ['`new` object', 'at `new`', 'at `delete` (if you forget, never)'], ['Temporary `T(5);`', 'in the middle of an expression', 'at the end of that statement'], ['Array of objects', 'elements 0, 1, 2... in index order', 'last element first']] },
    { t: 'code', title: 'Globals, statics and locals together', code: `class T {
    int id;
public:
    T(int i) { id = i; cout << "C" << id << " "; }
    ~T()     { cout << "D" << id << " ";         }
};
T g1(1);
T g2(2);

void f() {
    static T st(40);        // built on the FIRST call only
    T loc(41);
    cout << "inF ";
}

int main() {
    cout << "main ";
    f();
    f();
    cout << "end ";
    return 0;
}`, out: 'C1 C2 main C40 C41 inF D41 C41 inF D41 end D40 D2 D1', explain: ['Globals `g1` and `g2` are built **before** `main` runs, in file order: `C1 C2`.', 'The first `f()` builds the static `st` (`C40`) and the local `loc` (`C41`); `loc` dies when `f` returns (`D41`).', 'The second `f()` does **not** rebuild `st` (it already exists) but builds a new `loc`.', 'After `main` ends, the longest-living objects are destroyed in reverse order of construction: `st` (built last), then `g2`, then `g1`.'] },
    { t: 'diagram', kind: 'layers', title: 'Timeline of the previous program (top = earliest)', width: 460, layers: [{ t: 'Before main: g1, g2 built', sub: 'C1 C2', tone: 'g' }, { t: 'During main: locals and first-call statics', sub: 'C40 C41 ... D41 ... D41', tone: 'b' }, { t: 'End of main', sub: 'prints "end"', tone: 'y' }, { t: 'After main: statics and globals destroyed, reverse order', sub: 'D40 D2 D1', tone: 'r' }], arrows: true },
    { t: 'trap', title: 'Statics are built once, and die last', text: 'Two common mistakes: (1) thinking `static T st(40);` is rebuilt on every call - it is built **only on the first**; (2) forgetting that globals and statics print their destructor message **after** the last line of `main`. In CCAT outputs this appears as extra `D` lines at the very end.' },
    { t: 'h3', text: 'Arrays of objects' },
    { t: 'p', text: 'An array `T arr[3];` builds three objects with the **parameterless constructor**, in index order 0, 1, 2. They are destroyed in reverse: 2, 1, 0. If the class has only parameterised constructors, `T arr[3];` does not compile - you must give an initialiser for each element.' },
    { t: 'code', title: 'Array of three, numbered by a static counter', code: `class N {
    static int count;
    int id;
public:
    N()  { id = ++count; cout << "C" << id << " "; }
    ~N() { cout << "D" << id << " ";               }
};
int N::count = 0;

int main() {
    N arr[3];
    cout << "end ";
    return 0;
}`, out: 'C1 C2 C3 end D3 D2 D1', explain: ['Elements are built in order: arr[0] gets id 1, arr[1] id 2, arr[2] id 3.', 'The array dies when `main` ends, last element first: `D3 D2 D1`.', 'The static counter is shared by all objects, which makes the numbering easy to follow.'] },
    { t: 'diagram', kind: 'memory', title: 'N arr[3]: built left to right, destroyed right to left', caption: 'Each cell is one N object (a single int id). Construction order 1-2-3; destruction order 3-2-1.', cells: [{ name: 'arr[0]', val: 'id 1', addr: '0x100', tone: 'g' }, { name: 'arr[1]', val: 'id 2', addr: '0x104', tone: 'b' }, { name: 'arr[2]', val: 'id 3', addr: '0x108', tone: 'y' }] },
    { t: 'code', title: 'Array with explicit constructors', code: `class T {
    int id;
public:
    T(int i) { id = i; cout << "C" << id << " "; }
    ~T()     { cout << "D" << id << " ";         }
};

int main() {
    T arr[2] = { T(7), T(8) };
    cout << "end ";
    return 0;
}`, out: 'C7 C8 end D8 D7', explain: ['`T` has no parameterless constructor, so each element must be initialised explicitly.', 'Order is still index order for construction and reverse for destruction.'] },
    { t: 'h3', text: 'Temporary objects' },
    { t: 'p', text: 'An expression can create a nameless object, for example `T(77);` or the value returned by a function. This **temporary** lives only until the end of the statement that created it, then its destructor runs immediately. One exception: a temporary bound to a **const reference** has its life extended to the life of that reference.' },
    { t: 'code', title: 'How long does a temporary live?', code: `class T {
    int id;
public:
    T(int i) { id = i; cout << "C" << id << " "; }
    ~T()     { cout << "D" << id << " ";         }
};

int main() {
    T(77);                         // temporary: dies at the semicolon
    cout << "after ";
    const T &r = T(78);            // life extended to r's scope
    cout << "bound ";
    return 0;
}`, out: 'C77 D77 after C78 bound D78', explain: ['`T(77);` constructs and destroys the object within one statement: `C77 D77`, before `after`.', '`const T &r = T(78);` keeps the temporary alive as long as `r` exists, so `D78` comes only when `main` ends.'] },
    { t: 'h3', text: 'new and delete call the constructor and destructor' },
    { t: 'code', code: `class T {
    int id;
public:
    T(int i) { id = i; cout << "C" << id << " "; }
    ~T()     { cout << "D" << id << " ";         }
};

int main() {
    T *p = new T(12);        // allocate + construct
    cout << "used ";
    delete p;                // destruct + release
    cout << "end" << endl;
    return 0;
}`, out: 'C12 used D12 end', explain: ['`new` allocates memory **and** runs the constructor; `delete` runs the destructor **and** releases the memory. This is what `malloc` and `free` cannot do.', 'If you forget `delete`, the destructor never runs: no `D12` appears, and the memory leaks until the program exits.'] },
    { t: 'compare', cols: [
      { title: 'Constructor / destructor order', tone: 'g', items: ['Construct: globals -> locals as declared -> members in declared order -> body.', 'Destruct: exact **reverse** of construction.', 'Array: index 0..n-1 up, n-1..0 down.'] },
      { title: 'Where traps hide', tone: 'r', items: ['`T c = b;` is a **copy constructor** call.', 'Pass-by-value makes a hidden copy that also dies.', 'Statics are built once, die after main.', 'List order in `: a(), b()` is ignored.'] }
    ] },
    { t: 'example', title: 'Full trace', q: 'Predict the output: `class T{int id;public:T(int i):id(i){cout<<"C"<<id<<" ";} ~T(){cout<<"D"<<id<<" ";}}; T g(1); int main(){ T a(2); { T b(3); } T c(4); cout<<"x "; }`', steps: ['Before `main`: global `g` is built: `C1`.', '`a(2)`: `C2`. Inner block: `b(3)` is built `C3` and destroyed at `}`: `D3`.', '`c(4)`: `C4`. Then `x`.', '`main` ends: locals die in reverse of construction: `c` (`D4`), `a` (`D2`).', 'After `main`, the global dies: `D1`.'], answer: '`C1 C2 C3 D3 C4 x D4 D2 D1`' },
    { t: 'exam', text: 'CCAT trace questions give a class that prints in the constructor and destructor, then a `main` with a mix of locals, a block, an array, a global and maybe a function taking an object by value. Method: (1) write the globals first, they print before `main`; (2) walk `main` top to bottom, writing `C` when an object is declared and `D` at each closing brace, **in reverse** order; (3) mark each pass-by-value call with a copy-constructor line and a destructor at the end of the call; (4) write the statics and globals\' `D` lines last, reverse order of construction. Count carefully - one missing copy changes every following line.' },
    { t: 'quiz', items: [
      { q: 'A class has constructors printing "C" and destructors printing "D". `{ T a; T b; T c; }` produces:', options: ['`C C C D D D` with the destructors in the order a, b, c', '`C C C D D D` with the destructors in the order c, b, a', '`C D C D C D`', 'Only `C C C`'], answer: 1, why: 'Locals are built in declaration order and destroyed in the exact reverse order: c, b, a. The prints are C C C then D D D.' },
      { q: 'Which statement calls the copy constructor?', options: ['`T a;`', '`T b(5);`', '`T c = b;` (where b is an existing T)', '`c = b;` (both already exist)'], answer: 2, why: '`T c = b;` creates a new object from an existing one, which uses the copy constructor. `c = b;` on two existing objects is assignment, and no constructor runs.' },
      { q: '`class A { int a, b; public: A() : b(1), a(b + 1) { cout << a << b; } };` with `A x;` prints:', options: ['21', 'Garbage in `a`, then 1', '12', 'Compile error'], answer: 1, why: 'Members are initialised in declaration order: `a` first, using `b`, which is not yet initialised, so `a` holds garbage. Then `b` becomes 1. The list order is ignored. (A CCAT answer would be "undefined / garbage, then 1".)' },
      { q: 'A function is `void f(T t)` and the call is `f(x);` where `x` is an existing T. How many extra objects are created and destroyed?', options: ['0', '1 (a copy that is destroyed when f ends)', '2', '1, destroyed only at the end of main'], answer: 1, why: 'Pass by value copies `x` into the parameter using the copy constructor; the copy is destroyed when the function ends. With `const T &` there would be none.' },
      { q: 'Which member **must** be initialised through the constructor initialiser list?', options: ['an `int` member', 'a `const int` member', 'a `double` member', 'a `char` array of size 10 with no initial value'], answer: 1, why: 'A `const` member (like a reference member) cannot be assigned in the body; it must receive its value in the list. Ordinary `int` or `double` members can be assigned in the body.' },
      { q: 'Which line in a trace output comes LAST?', options: ['the destructor of the last local object', 'the destructor of a global object', 'the first line printed by `main`', 'the constructor of a static local object'], answer: 1, why: 'Global (and static) objects are destroyed after `main` has finished and after every local object, so their destructor messages appear at the very end.' },
      { q: '`T arr[3];` with a user constructor `T() { cout << "C"; }` and destructor `~T() { cout << "D"; }` prints, for the whole program:', options: ['`CCCDDD`', '`CDCDCD`', '`CCC`', '`DDDCCC`'], answer: 0, why: 'Three objects are built (CCC) and three destroyed at the end (DDD). The array elements are built in index order and destroyed in reverse; with identical messages you see CCCDDD.' },
      { q: '`T(5);` as a statement on its own (T prints "C" and "D") behaves as:', options: ['Builds an object that lives until the end of the function', 'Builds and immediately destroys a temporary at the end of the statement: prints C then D', 'Does nothing', 'Calls only the destructor'], answer: 1, why: 'The expression creates a nameless temporary, which is destroyed at the end of the full statement: C then D at once.' }
    ] },
    { t: 'recap', items: ['A **constructor** (class name, no return type) runs automatically once per object at creation; a **destructor** (`~Class()`, no parameters, only one per class) runs automatically at death.', 'Kinds: default, parameterised and **copy** (`T(const T &)`, which must take a reference). If you write any constructor, the compiler stops generating the default one.', '`T c = b;` and `T d(b);` are copy constructions; `c = b;` on existing objects is assignment. Pass-by-value makes a hidden copy that is also destroyed.', '**Destruction is the reverse of construction.** Locals die at the closing brace, last built first; arrays go 0..n-1 up and n-1..0 down.', 'Members are built **in declaration order** (not initialiser-list order) **before** the constructor body; they are destroyed after the destructor body in reverse order.', 'The **member initialiser list** is mandatory for `const` members, reference members and members without a default constructor.', 'Globals are built before `main` and destroyed after it; a `static` local is built once on first use and destroyed at program end in reverse order of construction.', 'A **temporary** dies at the end of its statement (unless bound to a const reference); `new` / `delete` call the constructor and destructor, `malloc` / `free` do not.'] }
  ]
};
