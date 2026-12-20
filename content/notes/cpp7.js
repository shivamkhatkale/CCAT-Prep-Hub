export default {
  id: 'cpp7',
  title: 'Dynamic objects and copying',
  kicker: 'C++ Programming · Day 7',
  tagline: "Why two innocent-looking objects can destroy each other's data, and the three special functions that stop it: the whole story of new, delete, shallow copy and deep copy.",
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What is dynamic memory, and why do we need it?' },
    { t: 'p', text: "Every variable you have written so far, like `int x;` or `Student s;`, lives on the **stack**. The compiler decides its size and its lifetime: it is born when the block starts and dies at the closing brace. This is convenient but rigid. What if you only learn at run time how many marks the user wants to store? Or you want an object that must live **after** the function that made it has finished?" },
    { t: 'p', text: "For this, a program has a second area called the **heap** (also called the free store). On the heap **you** decide when memory is created and when it is destroyed. The price: if you forget to give it back, nobody does it for you." },
    { t: 'analogy', title: 'Think of a hotel room versus a rented flat', text: "A stack variable is a **hotel room for one night**: it is ready when you arrive and the hotel cleans it out automatically at check-out. Heap memory is a **rented flat**: you choose the size, you keep it as long as you like, and **you** must return the keys. If you walk away without returning them, the flat stays blocked for everyone (a **memory leak**).", map: [['stack variable', 'hotel room, auto check-out'], ['`new`', 'signing the rent agreement'], ['`delete`', 'returning the key'], ['pointer', 'the key in your pocket'], ['losing the pointer without `delete`', 'losing the key but still paying rent']] },
    { t: 'diagram', kind: 'layers', title: 'Where things live in a running C++ program', width: 420, layers: [{ t: 'Stack', sub: 'local variables, function calls (automatic)', tone: 'g', note: 'grows downward' }, { t: 'Free space', sub: 'unused', tone: 'n' }, { t: 'Heap', sub: 'new / delete  (manual)', tone: 'y', note: 'grows upward' }, { t: 'BSS + Data', sub: 'globals and static variables', tone: 'b' }, { t: 'Code (text)', sub: 'machine instructions', tone: 'p' }] },
    { t: 'p', text: "The diagram is the memory map of a typical process. The picture to keep in mind: **stack** = automatic and small, **heap** = manual and large. Globals and static variables sit in a fixed area that is set up before `main()` starts." },

    { t: 'h', text: 'new and delete: the C++ way to rent and return' },
    { t: 'p', text: "`new` does three jobs in one go: it **asks the heap for enough bytes**, it **runs the constructor** on that memory, and it **returns a pointer** of the right type. `delete` does the reverse: it **runs the destructor** and then **gives the bytes back**." },
    { t: 'code', title: 'The basic cycle', code: `int main() {
    int* ptr = new int;       // rent one int on the heap
    *ptr = 125;               // use it through the pointer
    cout << "Value : " << *ptr << endl;
    delete ptr;               // return it
    ptr = nullptr;            // forget the old address
    cout << (ptr == nullptr) << endl;
}`, out: 'Value : 125\n1', explain: ["`new int` returns the address of a fresh int on the heap. It holds garbage until you store something.", "`delete ptr` frees the memory. The pointer **variable** `ptr` still exists and still holds the old address, which is now invalid.", "Setting `ptr = nullptr` afterwards is a safety habit: a null pointer is easy to test, an old address is not."] },
    { t: 'p', text: "You can also give an initial value: `new int(7)` creates an int holding 7, and `new int[3]{1, 2, 3}` creates three ints. Writing `new int[3]()` with empty brackets sets all three to zero." },
    { t: 'h3', text: 'new[] and delete[] for arrays' },
    { t: 'p', text: "To create a whole array on the heap, write `new T[n]`. To free it, you **must** write `delete[]`, with the square brackets. The plain `delete` frees one object only. Using the wrong one is **undefined behaviour**: it might leak, it might crash." },
    { t: 'code', title: 'Array of integers on the heap', code: `int* a = new int[3]{1, 2, 3};
cout << a[0] + a[1] + a[2] << endl;   // use like an array
delete[] a;                           // brackets for arrays
int* z = new int[3]();                // () means "zero them"
cout << z[0] << z[1] << z[2] << endl;
delete[] z;`, out: '6\n000', explain: ["A pointer to the first element can be indexed like an array: `a[1]` is `*(a + 1)`.", "`new int[3]()` zero-initialises; without the `()` the three values would be garbage."] },
    { t: 'h3', text: 'new / delete versus malloc / free' },
    { t: 'p', text: "C has `malloc` and `free`. They still work in C++, but they know nothing about objects: `malloc` only reserves raw bytes, so **no constructor runs**. `free` just returns the bytes, so **no destructor runs**. For objects this is a disaster, because a class often relies on its constructor to set up pointers and its destructor to release them." },
    { t: 'table', title: 'new/delete vs malloc/free', head: ['Point', '`new` / `delete`', '`malloc` / `free`'], rows: [['What it is', 'Operator (a keyword of the language)', 'Library function (from `<cstdlib>`)'], ['Size', 'Computed from the type', 'You pass the number of bytes'], ['Return type', 'Correct pointer type', '`void*`, needs a cast in C++'], ['Constructor / destructor', '**Called**', '**Not called**'], ['On failure', 'Throws `std::bad_alloc`', 'Returns `NULL`'], ['Arrays', '`new[]` / `delete[]`', 'One call, you multiply the size']] },
    { t: 'code', title: 'Who calls the constructor?', code: `class Tr {
    int id;
public:
    Tr(int i) : id(i) { cout << "ctor" << id << " "; }
    ~Tr() { cout << "dtor" << id << " "; }
};
int main() {
    Tr* p = new Tr(1);         // constructor runs
    cout << "| ";
    delete p;                  // destructor runs
    cout << "| ";
    Tr* q = (Tr*)malloc(sizeof(Tr));   // raw bytes only
    cout << "malloc-no-ctor ";
    free(q);                   // no destructor
    cout << "| ";
    Tr* arr = new Tr[2]{Tr(5), Tr(6)};
    cout << "| ";
    delete[] arr;              // destructors, in reverse order
    cout << endl;
}`, out: 'ctor1 | dtor1 | malloc-no-ctor | ctor5 ctor6 | dtor6 dtor5', explain: ["`new Tr(1)` printed `ctor1`, `delete p` printed `dtor1`. The pair of calls matches the object's life.", "`malloc` printed nothing from `Tr`, because no object was ever really constructed. The memory is just bytes.", "`delete[]` destroys array elements **last to first**: `dtor6` before `dtor5`, mirroring the order of construction."] },
    { t: 'trap', title: 'Mixing the two families', text: "Never pass `new` memory to `free`, or `malloc` memory to `delete`. They may use different bookkeeping, and the destructor call would be skipped or applied to garbage. Equally never write `delete p` for memory from `new[]`: it must be `delete[] p`. A CCAT question will often show a mismatched pair and ask what is wrong. The answer is \"undefined behaviour\"." },

    { t: 'h', text: 'Objects on the heap, and the three classic accidents' },
    { t: 'p', text: "A heap object is reached only through a pointer. You use `->` to call its members: `p->show()` is the same as `(*p).show()`. The object itself has no name; the pointer is its only handle." },
    { t: 'diagram', kind: 'memory', title: 'A stack pointer holding the address of a heap object', caption: "ptr lives on the stack. The Tr object it points to lives on the heap.", cells: [{ name: 'ptr (stack)', val: '0x7A00', addr: '0x1000', tone: 'p' }, { name: '', val: '', addr: '', tone: 'n' }, { name: 'Tr object (heap)', val: 'id = 1', addr: '0x7A00', tone: 'y' }], arrows: [{ from: 0, to: 2, label: 'ptr points to the heap object' }] },
    { t: 'p', text: "Because the programmer controls the lifetime, three accidents are possible. CCAT likes all of them." },
    { t: 'compare', cols: [{ title: 'Memory leak', tone: 'y', items: ['You `new` memory and then lose the only pointer.', 'The block stays rented until the program ends.', 'Slowly eats RAM in long-running programs.'] }, { title: 'Dangling pointer', tone: 'r', items: ['You `delete` memory but the pointer still holds the old address.', 'Reading or writing through it is undefined behaviour.', 'Fix: set to `nullptr` after delete.'] }, { title: 'Double delete', tone: 'r', items: ['Two pointers (or two objects) hold the **same** block.', 'Each one deletes it.', 'The second `delete` corrupts the heap or crashes.'] }] },
    { t: 'code', title: 'A leak, drawn in output', code: `class A {
public:
    A()  { cout << "A "; }
    ~A() { cout << "~A "; }
};
void leak() {
    A* p = new A;
    cout << "leaving ";
}                    // p dies here, but the A object does not
int main() {
    leak();
    cout << "| ";
    { A a; }         // automatic: destructor runs at the brace
    cout << endl;
}`, out: 'A leaving | A ~A', explain: ["Inside `leak`, the pointer `p` is a local variable and vanishes at the closing brace. The heap object it pointed to stays, and its destructor **never runs** (no `~A` after `leaving`).", "The automatic object `a` in the inner block is destroyed properly, so `~A` appears.", "Moral: stack objects clean up themselves, heap objects only when you say `delete`."] },
    { t: 'code', title: 'A pointer copy is not a block copy', code: `int* a = new int[2]{4, 5};
int* b = a;                 // b holds the SAME address
a = new int[2]{7, 8};       // a now points to a new block
cout << b[0] << a[0] << endl;
delete[] b;                 // frees the old block
delete[] a;                 // frees the new block`, out: '47', explain: ["`b = a` copies an **address**, not the array. Both pointers aim at the same block.", "After `a` is re-pointed, `b` still holds the old block, so `b[0]` is 4 and `a[0]` is 7.", "Had we written `a = new ...` without keeping `b`, the old block would be lost: a leak."] },
    { t: 'tip', title: 'delete on a null pointer is safe', text: "`delete p;` where `p` is `nullptr` does **nothing** and is guaranteed safe. That is why setting a pointer to `nullptr` after `delete` protects you from an accidental second delete. In modern code you avoid all this with smart pointers such as `unique_ptr`, which `delete` for you when they go out of scope. Exams still test the raw version." },

    { t: 'h', text: 'Object copying: when does a copy happen?' },
    { t: 'p', text: "Copying an object means creating a second object holding the same state as the first. It happens in more places than most beginners expect. In each of these cases, the **copy constructor** is what builds the new object." },
    { t: 'list', items: ["**Initialising** from another object: `Complex c2 = c1;` or `Complex c2(c1);`", "**Passing an object by value** to a function: `f(c1)`. The parameter is a copy.", "**Returning an object by value** from a function.", "**Catching an exception object by value**.", "Note: `c2 = c1;` on an **already existing** `c2` is not a copy constructor call; it is **assignment**, which calls `operator=`. The two are different functions."] },
    { t: 'p', text: "If you write no copy constructor, the compiler writes one for you. The one it makes copies each data member **one by one** (member-wise copy). For an `int` it copies the number. For a **pointer** it copies the address, not the thing the pointer points to. That one fact causes all the trouble in this topic." },

    { t: 'h', text: 'Shallow copy: two objects, one block' },
    { t: 'p', text: "A **shallow copy** copies only the surface: the data members, as they are. When a data member is a pointer, the new object ends up with **a copy of the address**. Both objects now point to the **same** heap memory." },
    { t: 'analogy', title: 'Think of a Google Doc link', text: "You send your friend the **link** to your document. You did not give him his own file. If he edits the document, your version changes too. If you delete the document, his link is broken. A shallow copy copies the link; a deep copy makes a duplicate document.", map: [['the pointer', 'the link'], ['heap array', 'the real document'], ['shallow copy', 'sharing the link'], ['deep copy', 'making a separate duplicate']] },
    { t: 'code', title: 'Shallow copy: changing b changes a', code: `class Name {
    char* s;
public:
    Name(const char* t) {
        s = new char[strlen(t) + 1];
        strcpy(s, t);
    }
    void set(char c) { s[0] = c; }
    void show() const { cout << s << " "; }
};
int main() {
    Name a("Ravi");
    Name b = a;          // compiler-made copy: copies the pointer
    b.set('H');
    a.show(); b.show();
    cout << endl;
}`, out: 'Havi Havi', explain: ["`Name b = a;` uses the default copy constructor, which copies the `char*` value. Both objects now hold the same address.", "`b.set('H')` writes into the shared block, so `a` also shows `Havi`.", "This class has no destructor, so no crash here. Add `~Name() { delete[] s; }` and the program breaks at the end (next diagram)."] },
    { t: 'diagram', kind: 'memory', title: 'After Name b = a; (shallow copy)', caption: "a.s and b.s hold the same address. There is only one block of letters.", cells: [{ name: 'a.s', val: '0x5000', addr: 'stack', tone: 'p' }, { name: 'b.s', val: '0x5000', addr: 'stack', tone: 'p' }, { name: 'heap block', val: 'R a v i \\0', addr: '0x5000', tone: 'y' }], arrows: [{ from: 0, to: 2, label: 'a.s' }, { from: 1, to: 2, label: 'b.s', cls: 'dash' }] },
    { t: 'h3', text: 'Why shallow copy plus a destructor is a crash' },
    { t: 'p', text: "Give the class a destructor that does `delete[] s;`. Now at the end of `main`, `b` is destroyed first and frees the block. Then `a` is destroyed and tries to free the **same block again**. That is a **double delete**, undefined behaviour, and usually a crash or heap-corruption error." },
    { t: 'diagram', kind: 'seq', title: 'The double delete in time order', actors: ['object b', 'heap block', 'object a'], step: 46, msgs: [{ from: 0, to: 1, t: 'b dies: delete[] s' }, { from: 1, to: 1, t: 'block is freed', dashed: true }, { from: 2, to: 1, t: 'a dies: delete[] s again', dashed: false, note: 'already freed!' }, { from: 1, to: 2, t: 'crash / corruption', dashed: true }] },
    { t: 'code', title: 'Both pointers share one int', code: `class A {
public:
    int* p;
    A(int v) { p = new int(v); }
};
int main() {
    A a(5);
    A b = a;                 // shallow copy
    *b.p = 9;                // change through b
    cout << *a.p << " " << (a.p == b.p) << endl;
}`, out: '9 1', explain: ["`a.p` and `b.p` are the same address, so the comparison prints `1`.", "Writing 9 through `b.p` is visible through `a.p`. The old value 5 is gone, and nobody can tell from the code that `a` was changed."] },

    { t: 'h', text: 'Deep copy and the copy constructor' },
    { t: 'p', text: "A **deep copy** copies the thing the pointer points to as well. The new object gets its **own** block on the heap and the contents are copied across. Afterwards the two objects are fully independent." },
    { t: 'p', text: "To get this you write your **own copy constructor**. Its name is the class name, and its parameter is a **reference to a const object of the same class**: `Class(const Class& other)`. The reference is needed because passing by value would require a copy to make the copy, a loop that never ends. The compiler rejects `Class(Class o)`." },
    { t: 'steps', items: ["Copy the plain members (like `size`) from the source.", "Allocate a **new** block of the same size for this object.", "Copy the **contents** of the source's block into the new block, element by element or with `strcpy`."] },
    { t: 'code', title: 'A deep-copying array class', code: `class Arr {
    int n;
    int* d;
public:
    Arr(int n) : n(n), d(new int[n]) {
        for (int i = 0; i < n; i++) d[i] = i + 1;
    }
    Arr(const Arr& o) : n(o.n), d(new int[o.n]) {   // deep copy
        for (int i = 0; i < n; i++) d[i] = o.d[i];
    }
    ~Arr() { delete[] d; }
    void set(int i, int v) { d[i] = v; }
    int sum() const {
        int s = 0;
        for (int i = 0; i < n; i++) s += d[i];
        return s;
    }
};
int main() {
    Arr a(4);            // 1 2 3 4  -> sum 10
    Arr b(a);            // own block, same contents
    b.set(0, 100);
    cout << a.sum() << " " << b.sum() << endl;
}`, out: '10 109', explain: ["The copy constructor makes `b.d` point to a **new** array and copies 1,2,3,4 into it.", "Changing `b` leaves `a` untouched, so `a.sum()` is still 10, while `b.sum()` is 100+2+3+4 = 109.", "At the end both destructors free **different** blocks, so there is no double delete."] },
    { t: 'diagram', kind: 'memory', title: 'After a deep copy: two pointers, two blocks', caption: "Each object owns its heap block, so each destructor frees its own.", cells: [{ name: 'a.d', val: '0x5000', addr: 'stack', tone: 'p' }, { name: 'block A', val: '1 2 3 4', addr: '0x5000', tone: 'g' }, { name: 'b.d', val: '0x6000', addr: 'stack', tone: 'p' }, { name: 'block B', val: '100 2 3 4', addr: '0x6000', tone: 'b' }], arrows: [{ from: 0, to: 1, label: 'a' }, { from: 2, to: 3, label: 'b' }] },
    { t: 'compare', cols: [{ title: 'Shallow copy', tone: 'r', items: ['Copies each member as it is (bit by bit).', 'A pointer member gives **two pointers, one block**.', 'The compiler does this by default.', 'Fine for plain values, dangerous with owned heap memory.'] }, { title: 'Deep copy', tone: 'g', items: ['Allocates a **new** block and copies the contents.', 'Each object owns its own memory.', 'You must write it yourself.', 'Needed when a class holds a pointer it owns.'] }] },
    { t: 'trap', title: "\"Default copy is member-wise\" does not mean deep", text: "Some books call the default copy \"member-wise\" and the hand-written one \"deep\", which can confuse you into thinking member-wise is the careful one. It is not. The default copies every member **value**, and for a pointer the value is the address, so the result is **shallow**. The test is simple: if the class has a pointer data member that owns memory, the default copy is wrong and you need a deep copy." },
    { t: 'code', title: 'Counting copies when passing by value', code: `class S {
public:
    S()        { cout << "C "; }
    S(const S&){ cout << "K "; }    // K = copy constructor
    ~S()       { cout << "D "; }
};
void f(S s) { cout << "in f "; }
int main() {
    S x;
    f(x);
    cout << "| end ";
}`, out: 'C K in f D | end D', explain: ["`S x;` prints `C`.", "`f(x)` builds the parameter by **copy**: `K`, then the body prints `in f`, then the parameter is destroyed when `f` returns: `D`.", "At the end of `main`, `x` is destroyed: the last `D`. Two objects existed, so two `D`s in total."] },

    { t: 'h', text: 'Copy assignment, self-assignment and the Rule of Three' },
    { t: 'p', text: "There is a second way an object gets copied: **assignment** to an object that already exists, as in `c = a;`. This calls a different function, the **copy assignment operator** `operator=`. The compiler also writes a default one, and it is also shallow." },
    { t: 'p', text: "A correct `operator=` has more to do than a copy constructor, because the target object **already owns a block** that must not leak. The recipe: check for self-assignment, free the old block, allocate a new one, copy, and return `*this` so that chains like `a = b = c` work." },
    { t: 'code', title: 'Constructor, copy, assignment, destructor in one class', code: `class Name {
    char* s;
public:
    Name(const char* t) {
        s = new char[strlen(t) + 1];
        strcpy(s, t);
        cout << "ctor ";
    }
    Name(const Name& o) {                 // copy constructor
        s = new char[strlen(o.s) + 1];
        strcpy(s, o.s);
        cout << "copy ";
    }
    Name& operator=(const Name& o) {      // copy assignment
        cout << "assign ";
        if (this == &o) return *this;     // self-assignment guard
        delete[] s;                       // free the old block
        s = new char[strlen(o.s) + 1];
        strcpy(s, o.s);
        return *this;
    }
    ~Name() { cout << "dtor "; delete[] s; }
    void set(char c) { s[0] = c; }
    void show() const { cout << s << " "; }
};
int main() {
    Name a("Ravi");
    Name b = a;        // copy constructor
    Name c("Zed");
    c = a;             // copy assignment
    c = c;             // self-assignment
    b.set('H'); c.set('K');
    a.show(); b.show(); c.show();
    cout << endl;
}`, out: 'ctor copy ctor assign assign Ravi Havi Kavi \ndtor dtor dtor', explain: ["`Name b = a;` is initialisation of a **new** object: `copy`. `c = a;` assigns into an **existing** object: `assign`. Different functions, different words printed.", "`c = c;` also prints `assign`; the guard `this == &o` returns at once. Without it, `delete[] s` would free the block we were about to copy from, and `strcpy` would read freed memory.", "All three objects have their own blocks, so after editing b and c, `a` still shows `Ravi`. The destructors print three times, one block freed per object."] },
    { t: 'diagram', kind: 'flow', title: 'Copy constructor versus copy assignment', dir: 'h', cols: 2, nodes: [{ t: 'Name b = a;', sub: 'b does NOT exist yet', tone: 'g' }, { t: 'Copy constructor', sub: 'allocate, copy', tone: 'g', in: 'builds' }, { t: 'c = a;', sub: 'c already exists and owns a block', tone: 'b' }, { t: 'operator=', sub: 'check self, free old, allocate, copy, return *this', tone: 'b', in: 'replaces' }] },
    { t: 'h3', text: 'The Rule of Three' },
    { t: 'p', text: "If your class needs **any one** of these three, it almost certainly needs **all three**: a **destructor**, a **copy constructor**, and a **copy assignment operator**. The reason is the same in each case: the class owns a resource (usually heap memory), so the compiler's default \"copy the pointers\" behaviour is wrong." },
    { t: 'remember', title: 'Rule of Three', items: ["**Destructor** `~T()`: gives the resource back.", "**Copy constructor** `T(const T&)`: makes a new independent copy.", "**Copy assignment** `T& operator=(const T&)`: replaces the content of an existing object without leaking.", "If you wrote a destructor with `delete[]` in it, ask: \"where are the other two?\"", "(Modern C++ adds two more for move semantics, the \"Rule of Five\", but exams stay at three.)"] },
    { t: 'code', title: 'A checked assignment on a resource owner', code: `class Arr {
    int n;
    int* d;
public:
    Arr(int n) : n(n), d(new int[n]) {
        for (int i = 0; i < n; i++) d[i] = i + 1;
    }
    Arr(const Arr& o) : n(o.n), d(new int[o.n]) {
        cout << "copy ";
        for (int i = 0; i < n; i++) d[i] = o.d[i];
    }
    Arr& operator=(const Arr& o) {
        cout << "assign ";
        if (this != &o) {
            int* t = new int[o.n];          // build the new data first
            for (int i = 0; i < o.n; i++) t[i] = o.d[i];
            delete[] d;                     // then free the old one
            d = t;
            n = o.n;
        }
        return *this;
    }
    ~Arr() { cout << "free "; delete[] d; }
    int at(int i) const { return d[i]; }
    void set(int i, int v) { d[i] = v; }
};
void show(Arr a) { cout << a.at(0) << " "; }
int main() {
    Arr a(3);
    Arr b(5);
    b = a;
    b = b;
    b.set(0, 50);
    cout << a.at(0) << " " << b.at(0) << endl;
    show(a);
    cout << "| ";
    Arr c = a;
    cout << endl;
}`, out: 'assign assign 1 50\ncopy 1 free | copy \nfree free free', explain: ["`b = a;` and `b = b;` both print `assign` (assignment). No `copy` appears yet because no new object was built.", "`show(a)` passes by value: `copy` prints, the body prints `1`, and the parameter dies: `free`.", "`Arr c = a;` is a copy constructor call: `copy`. At the end of `main`, c, b, a are destroyed in reverse order: three `free`s.", "Building the new array **before** freeing the old one is a safer pattern: if `new` fails, the object is still intact."] },
    { t: 'tip', title: 'Pass objects by const reference', text: "The `show(Arr a)` function above made a full deep copy just to print one number. Writing `void show(const Arr& a)` passes the object itself and costs nothing. Whenever a class owns heap memory, passing it by value is expensive **and** triggers the copy constructor. Prefer `const T&` for read-only parameters." },

    { t: 'h', text: 'Static members: the shared variables and class-level functions' },
    { t: 'p', text: "Some data belongs to the **class as a whole**, not to each object, for example a counter of how many objects exist. Such a **static variable** is created once, before `main()` starts, and shared by all objects. It is why it is sometimes called a **shared variable**." },
    { t: 'list', items: ["Initialised static and global variables live in the **Data** segment; uninitialised ones live in **BSS**.", "They are **zero** by default, unlike ordinary local variables, which start as garbage.", "A static variable is like a global one but with **limited visibility** (only the class, function or file that declares it can see it).", "A `static` local variable inside a function keeps its value between calls, and is set up only once."] },
    { t: 'code', title: 'A static local keeps its value; globals start at zero', code: `int g1;          // global, zero by default
int g2 = 5;
void f() {
    static int n = 0;   // initialised once, survives between calls
    n++;
    cout << n;
}
int main() {
    f(); f(); f();
    cout << " " << g1 << g2 << endl;
}`, out: '123 05', explain: ["`static int n = 0;` runs only the first time. The next calls reuse the same `n`, so it counts 1, 2, 3.", "`g1` is 0 without an initialiser, `g2` is 5, so the tail prints `05`."] },
    { t: 'p', text: "A **static member function** is a class-level function. It has no `this` pointer, so it can touch only static members. You call it through the class: `ClassName::fn()`. Calling it through an object also works and means the same, because no object data is involved. A normal member function is called an **instance method**: it needs an object, a pointer to one, or a reference to one." },
    { t: 'code', title: 'Static data and function, called three ways', code: `class E {
public:
    static int cnt;                       // declared here
    static int inc() { return ++cnt; }
    int v;
};
int E::cnt = 10;                          // defined once outside
int main() {
    E e;
    cout << E::inc() << e.inc() << E::cnt << endl;
}`, out: '111212', explain: ["`E::inc()` makes `cnt` 11 and returns 11. `e.inc()` uses the same single `cnt`: now 12.", "`E::cnt` reads 12. The three values print as `11`, `12`, `12`, joined: `111212`.", "A static member needs one definition outside the class: `int E::cnt = 10;`."] },

    { t: 'h', text: 'Exceptions: try, throw, catch' },
    { t: 'p', text: "When something goes wrong at run time, such as a missing file or a bad index, a function often cannot fix it on its own. Returning an error code works, but it is easy to forget to check. C++ offers **exceptions**: the code that notices the problem **throws** an object, and the code that knows how to handle it **catches** it." },
    { t: 'analogy', title: 'Think of pulling the fire alarm', text: "A clerk who spots smoke does not try to fight it from his desk. He pulls the alarm (**throw**). The building does not continue its normal work: everyone drops what they are doing and the fire team (**catch**) deals with it. If there is no fire team at all, the alarm system shuts the whole building (**terminate**).", map: [['`throw`', 'pulling the alarm'], ['`try { }`', 'the area watched by the alarm'], ['`catch { }`', 'the fire team'], ['`std::terminate`', 'no team: emergency shutdown']] },
    { t: 'list', items: ["**try**: surrounds the code that might fail. A `try` must be followed by at least one `catch`.", "**throw**: raises an exception object. It is a **jump** statement: the rest of the current block does not run.", "**catch**: handles one type of exception. The type is matched **exactly** (apart from base class and a few conversions), not converted like function arguments. `catch (...)` is the catch-all handler.", "If no matching catch exists anywhere up the call chain, the runtime calls `std::terminate()`, which calls `abort()` and the program ends abruptly."] },
    { t: 'code', title: 'Control jumps out of the middle', code: `void f(int x) {
    if (x < 0) throw x;       // throws an int
    cout << "ok ";
}
int main() {
    try {
        f(1);
        f(-4);                // exception here
        f(2);                 // never runs
    }
    catch (int e) {
        cout << "caught " << e << " ";
    }
    cout << "after" << endl;
}`, out: 'ok caught -4 after', explain: ["`f(1)` prints `ok`. `f(-4)` throws, so execution leaves `f` and the `try` block at once.", "`f(2)` is skipped. The `catch (int e)` matches the thrown `int` and receives -4.", "After the catch block finishes, the program continues normally with `after`."] },
    { t: 'p', text: "Several `catch` blocks can follow one `try`. They are tried **top to bottom**, and the first match wins. Because of that, put specific types first and `catch (...)` last. Standard exceptions such as `std::out_of_range` and `std::runtime_error` are all derived from `std::exception`, so a handler for the base type catches all of them." },
    { t: 'code', title: 'First matching catch wins', code: `try { throw 5; }
catch (int e) { cout << "int " << e << endl; }

try { throw string("bad"); }
catch (const string& s) { cout << "str " << s << endl; }

try { throw 2.5; }
catch (int) { cout << "no"; }
catch (...) { cout << "all" << endl; }

try {
    try { throw 1; }
    catch (char) { cout << "char"; }     // no match
}
catch (int) { cout << "outer int" << endl; }`, out: 'int 5\nstr bad\nall\nouter int', explain: ["A thrown `2.5` is a `double`. The `catch (int)` does not match because exceptions are **not** implicitly converted, so the catch-all catches it.", "In the last block the inner `catch (char)` cannot handle an `int`, so the exception **travels outward** to the next enclosing `try`, where `catch (int)` handles it."] },
    { t: 'diagram', kind: 'flow', title: "Where does a thrown exception go?", caption: 'The runtime walks back up the call chain looking for a matching catch.', dir: 'h', cols: 4, nodes: [{ t: 'throw in f()', sub: 'no catch here', tone: 'r' }, { t: 'function g()', sub: 'no catch here', tone: 'y', in: 'unwind' }, { t: 'main()', sub: 'try / catch(int)', tone: 'g', in: 'unwind' }, { t: 'catch runs', sub: 'then normal flow', tone: 'g', in: 'match' }] },
    { t: 'h3', text: 'Stack unwinding: destructors still run' },
    { t: 'p', text: "While the exception travels outward, every local object in the functions being left is **destroyed properly**, with its destructor. This is called **stack unwinding**. It is the reason exceptions are safe for **stack** objects, and also why a raw pointer to a heap object is **not** safe: its destructor-free pointer dies but the `delete` line is skipped, causing a leak." },
    { t: 'code', title: 'Stack unwinding calls the destructor', code: `class D {
public:
    D()  { cout << "D "; }
    ~D() { cout << "~D "; }
};
int main() {
    try {
        D d;               // automatic object
        throw 1;           // leaves the block
    }
    catch (int) {
        cout << "caught " << endl;
    }
}`, out: 'D ~D caught', explain: ["`D d;` prints `D`. The throw jumps out of the try block, and **before** the catch block starts, `d` is destroyed: `~D`.", "Only then does `caught` print. The order is: construct, destroy during unwinding, handle."] },
    { t: 'trap', title: "An uncaught exception ends the program", text: "If a throw finds no matching catch anywhere, the runtime calls `std::terminate()`, which calls `abort()`: no later code runs, and destructors may not even run. Also remember that `catch (int)` will **not** catch `throw 2.5` or `throw 'a'`. The types must match. In an MCQ, a throw of `double` with only `catch(int)` handlers usually means \"program aborts\"." },
    { t: 'exam', text: "Questions on this topic are about **who owns the memory and how many copies exist**. Method: (1) draw every object as a box; (2) for any pointer member, draw an arrow to a heap block; (3) at each `=`, `f(obj)`, `return obj`, ask \"copy constructor or assignment?\" and redraw the arrows: shallow copy makes both arrows hit one block, deep copy makes a new block; (4) at each closing brace, destroy stack objects in **reverse** order and note each `delete`; (5) any block hit by two deletes, or never deleted, is the bug. For exception questions, trace the jump, remember first-matching-catch, and add the destructors of the objects that were left." },
    { t: 'quiz', items: [
      { q: '`class A { public: int* p; A(int v) { p = new int(v); } };` Then `A a(5); A b = a; *b.p = 9; cout << *a.p << (a.p == b.p);` prints:', options: ['5 0', '9 1', '5 1', '9 0'], answer: 1, why: 'The compiler-made copy constructor copies the pointer, so both objects share one int. Writing 9 through b is seen through a (9), and the pointers are equal (1). Verified by running it.' },
      { q: 'A class prints `C` in its constructor, `K` in its copy constructor and `D` in its destructor. `S x; f(x); cout << "| end ";` where `void f(S s) { cout << "in f "; }`. Output?', options: ['C in f D | end D', 'C K in f | end D D', 'C K in f D | end D', 'C K in f D | end'], answer: 2, why: 'The by-value parameter is built by the copy constructor (K), destroyed when f returns (D), and then x is destroyed at the end of main (D). Verified by running it.' },
      { q: 'Which statement is TRUE for `Tr* q = (Tr*)malloc(sizeof(Tr)); free(q);` where `Tr` has a constructor and destructor printing text?', options: ['Both constructor and destructor run', 'Only the constructor runs', 'Only the destructor runs', 'Neither runs, because malloc and free work on raw bytes'], answer: 3, why: '`malloc` only reserves bytes and `free` only releases them; object construction and destruction are done only by `new` and `delete`. Verified: no ctor/dtor text appears.' },
      { q: '`int* a = new int[2]{4,5}; int* b = a; a = new int[2]{7,8}; cout << b[0] << a[0];` prints:', options: ['77', '44', '47', '74'], answer: 2, why: '`b = a` copied the old address, so b still sees the first block (4). `a` was re-pointed to a new block (7). Output `47`.' },
      { q: 'A class has `~T() { delete[] p; }` and no copy constructor. `T x; T y = x;` is executed. What happens at the end of the scope?', options: ['Works fine, each object frees its own memory', 'Double delete: both objects free the same block', 'Compile error: copy constructor missing', 'Memory leak but no crash'], answer: 1, why: 'The default copy constructor copies the pointer, so x.p and y.p point to one block. Both destructors call delete[] on it: undefined behaviour (typically a crash). This is why the Rule of Three exists.' },
      { q: '`Name c("Zed"); c = a;` and `Name b = a;` call, in order:', options: ['copy constructor, then copy assignment', 'copy assignment, then copy constructor', 'copy assignment both times', 'copy constructor both times'], answer: 1, why: '`c = a` assigns into an existing object (operator=). `Name b = a;` creates a new object, so it calls the copy constructor. The `=` symbol in a declaration is not assignment.' },
      { q: 'What is the output? `static int n = 0;` is inside `void f() { n++; cout << n; }` and `main` calls `f(); f(); f();` and then prints `g1` and `g2` with `int g1; int g2 = 5;`', options: ['111 05', '123 05', '123 00', '123 55'], answer: 1, why: 'The static local keeps its value between calls (1,2,3), `g1` is zero-initialised and `g2` is 5. Verified by running it.' },
      { q: 'What is printed? `void f(int x){ if(x<0) throw x; cout<<"ok "; }` and `try { f(1); f(-4); f(2); } catch(int e) { cout << "caught " << e << " "; } cout << "after";`', options: ['ok caught -4 after', 'ok caught -4 ok after', 'ok ok ok after', 'ok caught -4'], answer: 0, why: 'f(1) prints ok. f(-4) throws, so f(2) never runs. The catch prints caught -4, then execution continues after the catch block and prints after.' },
      { q: 'A `D` object with printing constructor and destructor is created inside a `try` block, then `throw 1;` is executed, caught by `catch(int)` which prints "caught". The output is:', options: ['D caught ~D', 'D ~D caught', 'D caught', '~D D caught'], answer: 1, why: 'Stack unwinding destroys the local object before the handler runs, so `~D` comes before `caught`. Verified by running it.' }
    ] },
    { t: 'recap', items: ["The **stack** is automatic; the **heap** is manual. `new` allocates **and** calls the constructor; `delete` calls the destructor **and** frees. `malloc`/`free` do neither constructor nor destructor.", "Arrays from `new[]` must be freed with `delete[]`; `delete` on a null pointer is harmless, so set pointers to `nullptr` after deleting.", "Three heap accidents: **leak** (pointer lost), **dangling pointer** (deleted but still used), **double delete** (one block freed twice).", "A copy is made on initialisation, pass-by-value, return-by-value and catch-by-value. `c = a;` on an existing object is **assignment**, not copy construction.", "The default copy is member-wise and **shallow**: a pointer member is copied as an address, so two objects share one block.", "A **deep copy** gives each object its own block. Write `T(const T&)`; the parameter must be a reference or it would recurse forever.", "**Rule of Three**: destructor, copy constructor, copy assignment travel together. `operator=` must guard against self-assignment, free the old block, copy, and return `*this`.", "**Static** variables are created once before main, zero-initialised by default, and shared; a static member function has no `this` and is called with `Class::`.", "**Exceptions**: `throw` jumps out, the first matching `catch` handles it (exact type match), `catch(...)` catches all, and stack unwinding destroys local objects. An unmatched throw calls `terminate()`."] }
  ]
};
