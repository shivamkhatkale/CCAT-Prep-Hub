export default {
  id: 'cpp6',
  title: 'Headers and class definitions',
  kicker: 'C++ Programming · Day 6',
  tagline: "How a real C++ project splits a class across files, why the compiler needs include guards, and what friend, static, const and mutable really do inside an object.",
  minutes: 24,
  blocks: [
    { t: 'h', text: 'What is a header file, and why do we split a class?' },
    { t: 'p', text: "Until now your whole program probably sat in one file. A real project has hundreds of classes, written by different people. If everything sat in one file, every small change would force the compiler to read the whole project again, and two people could not work at the same time." },
    { t: 'p', text: "C++ solves this with **two kinds of files**. A **header file** (`.h`) says **what a class looks like**: its name, its data members, the signatures of its functions. A **source file** (`.cpp`) says **how each function works**: the actual code inside the braces." },
    { t: 'analogy', title: 'Think of a restaurant', text: "The **menu card** tells the customer what dishes exist and what to call them. It does not tell how the biryani is cooked. The **kitchen** holds the recipes. A customer (another file) only needs the menu to place an order. If the chef changes a recipe, the menu stays the same and customers need not re-read anything.", map: [['header file `.h`', 'the menu card'], ['source file `.cpp`', 'the kitchen with the recipes'], ['`#include "Point.h"`', 'handing the menu to a customer'], ['linker', 'the waiter who connects the order to the right kitchen']] },
    { t: 'p', text: "So the compiler needs the header to **check that your calls are correct** (right function name, right number of arguments), and the linker later connects each call to the real code." },
    { t: 'diagram', kind: 'flow', title: 'One class, three files, one program', caption: "Each .cpp is compiled on its own. Only the linker sees the whole picture.", dir: 'h', cols: 3, nodes: [{ t: 'Point.h', sub: 'class declaration', tone: 'y' }, { t: 'Point.cpp', sub: 'function bodies', tone: 'b', in: '#include' }, { t: 'Point.o', sub: 'machine code', tone: 'g', in: 'compile' }, { t: 'main.cpp', sub: 'uses Point', tone: 'b' }, { t: 'main.o', sub: 'calls Point::shift()', tone: 'g', in: 'compile' }, { t: 'app.exe', sub: 'linker joins both', tone: 'p', in: 'link' }] },

    { t: 'h', text: 'Declaration versus definition' },
    { t: 'p', text: "Two words you must keep apart. A **declaration** introduces a name and its type: \"there is a function `shift` that takes two ints.\" A **definition** gives the full thing: the body of the function, or the memory for a variable." },
    { t: 'table', title: 'Declaration vs definition', head: ['Item', 'Declaration (a promise)', 'Definition (the real thing)'], rows: [['function', '`void shift(int, int);`', '`void Point::shift(int dx, int dy) { x += dx; }`'], ['class', '`class Point;` (forward declaration)', '`class Point { int x, y; };`'], ['variable', '`extern int count;`', '`int count = 0;`'], ['static member', '`static int made;` inside the class', '`int Counter::made = 0;` outside the class']] },
    { t: 'p', text: "The rule that matters is the **One Definition Rule (ODR)**: in the whole program, every function and variable may be **defined exactly once**. It may be **declared** as many times as you like. A class definition may appear once in each .cpp file (that is why headers need guards, see section 3), but its non-inline functions are defined in one .cpp only." },
    { t: 'p', text: "Here is the usual split. The header declares the class and the functions. The .cpp defines them, writing the class name and `::` (scope resolution operator) before the function name so the compiler knows which class owns it." },
    { t: 'code', title: 'Point.h, Point.cpp and main.cpp (three files, shown together)', noRun: true, code: `// ---- Point.h ----
#ifndef POINT_H
#define POINT_H
class Point {
    int x, y;
public:
    Point(int x, int y);
    int getX() const { return x; }   // defined inside: inline
    void shift(int dx, int dy);
    void print() const;
};
#endif

// ---- Point.cpp ----
#include "Point.h"
#include <iostream>
Point::Point(int x, int y) : x(x), y(y) {}
void Point::shift(int dx, int dy) { x += dx; y += dy; }
void Point::print() const {
    std::cout << "(" << x << "," << y << ")" << std::endl;
}

// ---- main.cpp ----
#include "Point.h"
int main() { Point p(1, 2); p.shift(2, 3); p.print(); }`, explain: ["This block is three files, so the box cannot run it as one program. I built and ran it as three files: it prints `(3,5)`.", "`Point::shift` - the `Point::` prefix says \"this function belongs to Point\". Without it you would define an unrelated global function.", "`main.cpp` needs only the header. It does not know or care how `shift` is written."] },
    { t: 'trap', title: "Forgetting `ClassName::` in the .cpp file", text: "If you write `void shift(int dx, int dy) { ... }` in Point.cpp, you have defined a **new global function**, not the member. The member `Point::shift` stays undefined and the linker complains \"undefined reference to Point::shift\". In an exam, if a member function body outside the class has no `Class::`, the answer is a link or compile error." },

    { t: 'h', text: 'Angle brackets, quotes and include guards' },
    { t: 'p', text: "`#include` is not a C++ statement. It is an order to the **preprocessor**, a small program that runs before the compiler. The preprocessor opens the named file and **pastes its whole text** where the `#include` line was. That is all." },
    { t: 'compare', cols: [{ title: '#include <iostream>', tone: 'b', items: ['Angle brackets.', 'Searches only the **standard header folders** of the compiler.', 'Use for library headers.'] }, { title: '#include "Point.h"', tone: 'g', items: ['Double quotes.', 'Searches the **current project folder first**, then falls back to the standard folders.', 'Use for your own headers.'] }] },
    { t: 'p', text: "Pasting creates a problem. Suppose `Circle.h` and `Square.h` both include `Point.h`, and main.cpp includes both. Then the text of `Point.h` is pasted **twice** into main.cpp, so `class Point { ... };` appears twice. A class may be defined only once per file, so the compiler stops with a \"redefinition of 'Point'\" error." },
    { t: 'diagram', kind: 'flow', title: 'Without a guard, Point is pasted twice', dir: 'v', nodes: [{ t: 'main.cpp', sub: '#include "Circle.h"  #include "Square.h"', tone: 'b' }, { t: 'Circle.h pasted', sub: 'inside it: Point.h pasted -> class Point { }', tone: 'y', in: 'first paste' }, { t: 'Square.h pasted', sub: 'inside it: Point.h pasted again -> class Point { }', tone: 'r', in: 'second paste' }, { t: 'Error: redefinition of Point', tone: 'r', in: 'compiler stops' }] },
    { t: 'p', text: "The fix is an **include guard**: a trick using three preprocessor lines. The first time the header is pasted, the name `POINT_H` is not yet defined, so the body is kept and `POINT_H` becomes defined. The second time, `POINT_H` exists, so everything up to `#endif` is skipped." },
    { t: 'code', title: 'Include guard in action (simulated in one file)', code: `#define POINT_H      // pretend: header already pasted once
#ifndef POINT_H
class Point { int x; };   // skipped: guard says "already seen"
#endif
#ifndef MENU_H
#define MENU_H
void hello() { cout << "guard kept this once" << endl; }
#endif
#ifndef MENU_H
void hello() { cout << "never compiled" << endl; }
#endif
int main() { hello(); }`, out: 'guard kept this once', explain: ["The first `#ifndef POINT_H` is false (we defined it), so `Point` is skipped.", "`MENU_H` is not defined, so `hello` is compiled and `MENU_H` becomes defined.", "The second copy of `hello` sits under `#ifndef MENU_H`, which is now false, so it is dropped. That is exactly how a repeated header is ignored."] },
    { t: 'p', text: "Many compilers also accept the one-line `#pragma once` at the top of a header. It means \"paste this file at most once\". It is shorter and cannot suffer a name clash, but it is a compiler extension (all major compilers support it) rather than part of the official standard. The classic `#ifndef` guard works everywhere." },
    { t: 'tip', title: 'Naming your guard', text: "Use the file name in capitals with underscores, like `POINT_H` or `SHAPES_CIRCLE_H`. If two different headers accidentally use the same guard name, the second one is silently skipped and you get baffling \"unknown type\" errors." },

    { t: 'h', text: 'What belongs in a header, and what does not' },
    { t: 'p', text: "A header gets pasted into **many** .cpp files. Each .cpp is compiled separately into its own object file. So anything the header contains must be safe to appear in many files at once." },
    { t: 'table', head: ['Put in the header (.h)', 'Put in the source (.cpp)'], rows: [['Class definitions (data members + member function declarations)', 'Bodies of non-inline member functions'], ['Function declarations (prototypes)', 'Function bodies'], ['`inline` functions and short member functions defined inside the class', 'Definitions of static data members'], ['`const` variables, type aliases, templates', 'Global variables, `main()`']] },
    { t: 'p', text: "What happens if you put an ordinary function **body** in a header? Every .cpp that includes it gets its own copy of that function in its object file. When the linker joins the object files, it finds the same function defined twice and refuses: \"duplicate symbol\"." },
    { t: 'code', title: 'Breaking the One Definition Rule (shown with two files)', noRun: true, code: `// ---- bad.h ----
int twice(int v) { return v * 2; }     // body in header

// ---- b1.cpp ----
#include "bad.h"
int main() { return twice(2); }

// ---- b2.cpp ----
#include "bad.h"
int other() { return twice(3); }

// link b1.cpp + b2.cpp  ->  error: duplicate symbol twice(int)`, explain: ["Each .cpp compiles fine on its own. The error appears only at **link** time, which is a typical CCAT clue: \"compiles but does not link\".", "Fixes: mark the function `inline`, or move the body into one .cpp and keep only the declaration in the header."] },
    { t: 'h3', text: 'Inline member functions' },
    { t: 'p', text: "A member function whose body is written **inside the class braces** is automatically **inline**. `inline` is a request to the compiler: \"instead of making a function call, paste the body at the call site.\" It saves the cost of a call for tiny functions like getters." },
    { t: 'p', text: "Inline has a second, more important meaning for headers: an inline function is allowed to be defined in many files, as long as every definition is identical. That is why short functions can live in headers without \"duplicate symbol\" errors." },
    { t: 'code', title: 'Two ways to make a member function inline', code: `class Inl {
    int v = 4;
public:
    int twice() const { return v * 2; }  // defined inside: inline
    int get() const;                     // declared only
};
inline int Inl::get() const { return v; }  // outside, but inline
int main() { Inl o; cout << o.twice() << " " << o.get() << endl; }`, out: '8 4', explain: ["`twice` is defined inside the class, so it is implicitly inline.", "`get` is defined outside, so we must write `inline` ourselves. If this definition sits in a header, the keyword is what keeps the linker happy."] },
    { t: 'remember', items: ["`inline` is a **request**, not an order. The compiler may ignore it for big or recursive functions, and may inline functions you never marked.", "Define inline functions in the **header**, not in a .cpp, so that every file that calls them can see the body.", "Inline suits short functions. A long function pasted at 100 call sites makes the program bigger."] },

    { t: 'h', text: 'Forward declarations and incomplete types' },
    { t: 'p', text: "Sometimes class `A` needs to mention class `B`, and `B` mentions `A` back. Whichever you write first refers to a name the compiler has not seen yet. The cure is a **forward declaration**: `class B;`. It says \"B is a class, details later.\"" },
    { t: 'p', text: "Until the full definition arrives, `B` is an **incomplete type**. The compiler knows the name but not the **size**. That limits what you may do with it." },
    { t: 'compare', cols: [{ title: 'Allowed with only `class B;`', tone: 'g', items: ['Pointer to B: `B* p;`', 'Reference to B: `B& r;`', 'Function declarations that take or return B', 'Friend declarations'] }, { title: 'Needs the full definition of B', tone: 'r', items: ['A data member of type B: `B b;`', 'Calling a member of B: `p->f()`', '`sizeof(B)`', 'Creating a B object, `new B`'] }] },
    { t: 'p', text: "Why? A pointer has a fixed size (8 bytes on 64-bit) no matter what it points to, so the compiler can lay out the object. A whole `B` member needs B's exact size to reserve room inside A, and the compiler cannot know it from a forward declaration." },
    { t: 'code', title: 'Forward declaration with a pointer member', code: `class Node;                 // forward declaration
class Tree {
    Node* root;             // pointer: size is known (8 bytes)
public:
    Tree() : root(nullptr) {}
    bool empty() const { return root == nullptr; }
};
class Node { int v; };      // full definition comes later
int main() {
    Tree t;
    cout << t.empty() << " " << sizeof(Tree);
    cout << " " << sizeof(Node) << endl;
}`, out: '1 8 4', explain: ["`Tree` holds only a pointer to `Node`, so the compiler needs no details of `Node` yet.", "`sizeof(Tree)` is 8 (one pointer on a 64-bit compiler); `sizeof(Node)` is 4 (one int).", "If we had written `Node n;` as the member, the compiler would stop: \"field has incomplete type\"."] },
    { t: 'trap', title: "`class A { B b; };` with only a forward declaration", text: "A forward declaration lets you use `B*` and `B&`, but never a plain `B` member. Writing `B b;` gives the error \"field has incomplete type B\". Also, two classes can never contain **each other by value**: A would need B inside it, and B would need A inside it, so the size would be infinite. One of them must hold a pointer or reference." },

    { t: 'h', text: 'friend functions and friend classes' },
    { t: 'p', text: "Private members are hidden from everyone outside the class. This protection is the whole point of a class, but sometimes a **trusted outsider** needs access. For example, a function that prints two objects together, or a helper class that works closely with another." },
    { t: 'analogy', title: 'Think of the house key', text: "Your flat is private. Normally only family members (member functions) can open every cupboard. You can still hand a spare key to a trusted neighbour. The neighbour is **not** family and does not live in the flat, but you allowed them in. In C++ the house is the class, and **you** (the class itself) decide who is a friend. A stranger cannot declare themselves a friend.", map: [['class members', 'family living inside'], ['`friend` function / class', 'the neighbour with a spare key'], ['`friend` line inside the class', 'you giving the key']] },
    { t: 'code', title: 'A friend function', code: `class Box {
    int w = 3;                      // private
    friend void show(const Box&);   // the key
};
void show(const Box& b) {           // normal function, no 'friend' here
    cout << "w=" << b.w << endl;    // allowed to touch private w
}
int main() { Box b; show(b); }`, out: 'w=3', explain: ["The `friend` line inside the class gives `show` permission. It can sit in the private or public section; it makes no difference.", "`show` is **not a member**. It has no `this`, so it needs the object as an argument and it is called as `show(b)`, not `b.show()`.", "The keyword `friend` appears only in the declaration, never in the definition."] },
    { t: 'p', text: "A **friend class** gives every member function of that class the key. Writing `friend class Painter;` inside `Box` means all of Painter's functions may touch Box's private data." },
    { t: 'code', title: 'friend class, and friendship is one-way', code: `class Box {
    int w = 3;
    friend class Painter;     // Painter can see Box's private data
};
class Painter {
    int ink = 9;
public:
    int area(const Box& b) { return b.w * b.w; }  // allowed
};
int main() { Box b; Painter p; cout << p.area(b) << endl; }`, out: '9', explain: ["`Painter::area` reads `b.w`, a private member of Box. This works because Box named Painter as its friend.", "The reverse is **not** true: Box cannot read `ink` unless Painter also declares `friend class Box;`."] },
    { t: 'remember', title: 'Four rules of friendship', items: ["**Not mutual**: if A makes B a friend, A cannot automatically touch B's private data.", "**Not inherited**: a friend of the base class is not automatically a friend of its derived classes.", "**Not transitive**: a friend of my friend is not my friend.", "Friends are given **by the class itself**, using a `friend` declaration inside its own body."] },
    { t: 'tip', title: 'When friend is the right tool', text: "Use it sparingly, because every friend weakens the wall around your data. The usual honest uses are operators like `<<` that must have the stream on the left (the next topic) and tightly bound helper classes such as an iterator and its container." },

    { t: 'h', text: 'Static data members: one copy for the whole class' },
    { t: 'p', text: "A normal data member belongs to **each object**: ten objects, ten copies. A **static data member** belongs to the **class**: there is exactly one copy, shared by every object. It is perfect for facts like \"how many objects were created\"." },
    { t: 'diagram', kind: 'memory', title: 'Objects keep their own data; the static counter lives once, elsewhere', caption: 'Counter::made is stored once in the data segment. The objects a and b do not contain it.', cells: [{ name: 'object a', val: '(own data)', addr: 'stack', tone: 'g' }, { name: 'Counter::made', val: '2', addr: 'data segment', tone: 'y' }, { name: 'object b', val: '(own data)', addr: 'stack', tone: 'g' }], arrows: [{ from: 0, to: 1, label: 'a uses it' }, { from: 2, to: 1, label: 'b uses it too' }] },
    { t: 'p', text: "Declaring `static int made;` inside the class is only a **declaration**: it says the variable exists. It does **not** reserve memory. You must define it **once, outside the class**, in a .cpp file, as `int Counter::made = 0;`. If you forget, the program compiles but the linker says \"undefined symbol Counter::made\"." },
    { t: 'code', title: 'Counting objects with a static member', code: `class Counter {
    static int made;             // declaration only
public:
    Counter()  { made++; }
    static int total() { return made; }   // static function
};
int Counter::made = 0;           // the one and only definition
int main() {
    Counter a, b, c;
    cout << Counter::total() << endl;
    cout << sizeof(Counter) << endl;
}`, out: '3\n1', explain: ["Each constructor call bumps the one shared counter, so after three objects it is 3.", "`sizeof(Counter)` is **1**, the minimum size of an empty class. The static member is not stored inside the objects at all.", "A `static` member function has no `this`, so it can only touch other static members. It is called with the class name: `Counter::total()`."] },
    { t: 'p', text: "Since C++17 you can write `static inline int alive = 0;` right inside the class. The inline variable is defined on the spot and needs no outside line. Older code, and most exam questions, still use the separate `int Counter::made = 0;` form." },
    { t: 'code', title: 'Constructor and destructor keeping a live count', code: `class Counter {
    static int made;
    static inline int alive = 0;     // C++17: defined in place
public:
    Counter()  { made++; alive++; }
    ~Counter() { alive--; }
    static int total()  { return made; }
    static int living() { return alive; }
};
int Counter::made = 0;
int main() {
    Counter a, b;
    { Counter c; }                   // c is created and destroyed
    cout << Counter::total() << " " << Counter::living() << endl;
}`, out: '3 2', explain: ["Three objects were ever created (`made` = 3).", "`c` died at the closing brace, so only `a` and `b` are alive (`alive` = 2)."] },
    { t: 'diagram', kind: 'memory', title: 'class P { int a; static int b; double c; } -> 16 bytes', caption: 'Padding makes the double start at a multiple of 8. The static b is not here at all.', cells: [{ name: 'a (int)', val: '4 bytes', addr: 'offset 0', tone: 'g' }, { name: 'padding', val: 'unused', addr: 'offset 4', tone: 'n' }, { name: 'c (double)', val: '8 bytes', addr: 'offset 8', tone: 'b' }] },
    { t: 'trap', title: "A static member is not in the object's size", text: "`class P { int a; static int b; double c; };` has size **16**, not 24. The static `b` is outside every object. The 16 comes from `int a` (4 bytes) + 4 bytes of padding + `double c` (8 bytes). The compiler pads so that the double starts at an address divisible by 8. Static members are zero-initialised by default, because they live in the data/BSS area of the program, not on the stack." },

    { t: 'h', text: 'const: variables, data members and member functions' },
    { t: 'p', text: "`const` means \"this must not change after it is given a value\". It is a promise that the compiler enforces. In C++ a const variable **must** be initialised at the point of declaration: `const int i = 3;` is fine, `const int val;` is an error." },
    { t: 'h3', text: 'Constant data members need the initializer list' },
    { t: 'p', text: "A const data member cannot be assigned. By the time the constructor body starts, the member has already been created, so writing `k = 5;` inside the body is an **assignment** to a const, which is forbidden. The value must be given **while the member is being created**, using the member initializer list (the part after the colon)." },
    { t: 'code', title: 'const data member with the initializer list', code: `class Acct {
    const int id;          // can never change
    double bal;
public:
    Acct(int i, double b) : id(i), bal(b) {}   // id set at birth
    int getId() const { return id; }
    double getBal() const { return bal; }
    void deposit(double d) { bal += d; }
};
void report(const Acct& a) {
    cout << a.getId() << ":" << a.getBal() << endl;
}
int main() { Acct a(7, 100); a.deposit(50); report(a); }`, out: '7:150', explain: ["`id(i)` sets the const member the moment it is created. Writing `id = i;` in the body would not compile.", "`report` takes a `const Acct&`, so it may only call functions marked `const`: `getId` and `getBal`. That is why those two carry `const` at the end."] },
    { t: 'h3', text: 'const member functions' },
    { t: 'p', text: "A `const` written **after** the parameter list, like `int getId() const`, promises that the function does **not change the object** it is called on. Inside such a function the hidden `this` pointer becomes `const Acct*`, so any attempt to modify a member is a compile error." },
    { t: 'diagram', kind: 'flow', title: 'What the const after the parentheses does to this', caption: 'The compiler quietly changes the type of the hidden this pointer.', dir: 'h', cols: 3, nodes: [{ t: 'int getId()', sub: 'this is Acct*', tone: 'y' }, { t: 'int getId() const', sub: 'this is const Acct*', tone: 'g', in: 'add const' }, { t: 'id = 5;', sub: 'error: write through const pointer', tone: 'r', in: 'try to write' }] },
    { t: 'p', text: "The reason this matters: a `const` object, or a `const&` parameter, may only call const member functions. If your getter is not marked const, `report(a)` above would not compile. This is why good code marks every function that only reads as `const`." },
    { t: 'table', title: 'Which functions cannot be const?', head: ['Function kind', 'Can it be const?', 'Why'], rows: [['Global function', 'No', 'There is no object (`this`) to protect'], ['Static member function', 'No', 'It has no `this` either'], ['Constructor', 'No', 'It must be allowed to build and change the object'], ['Destructor', 'No', 'It must be allowed to tear down the object'], ['Ordinary getter', 'Yes - should be', 'It only reads']] },
    { t: 'p', text: "You may also have two versions of one function, differing only in `const`. The compiler picks the const one for const objects and the non-const one for the rest. This is overloading on the hidden `this` parameter." },
    { t: 'code', title: 'Overloading on const', code: `class Buf {
    char c = 'a';
public:
    char& at() { cout << "[rw]"; return c; }
    const char& at() const { cout << "[ro]"; return c; }
};
int main() {
    Buf b;
    const Buf cb;
    b.at();      // non-const object
    cb.at();     // const object
}`, out: '[rw][ro]', explain: ["`b` is an ordinary object, so the first (read-write) version wins.", "`cb` is const, so only the second version is allowed, and it is chosen."] },
    { t: 'h3', text: 'mutable: the allowed exception' },
    { t: 'p', text: "Sometimes a function is logically read-only but needs to update a hidden helper, such as a counter of how many times it was called, or a cached result. Marking that one member `mutable` tells the compiler: \"this member may change even inside const functions.\"" },
    { t: 'code', title: 'mutable counter inside a const function', code: `class Page {
    int id;
    mutable int hits;           // allowed to change in const functions
public:
    Page() : id(7), hits(0) {}
    int get() const { hits++; return id; }
    int count() const { return hits; }
};
int main() {
    const Page p;
    p.get(); p.get();
    cout << p.get() << " " << p.count() << endl;
}`, out: '7 3', explain: ["`p` is a const object and `get` is a const function, yet `hits++` is accepted because `hits` is `mutable`.", "Three calls to `get`, so `count()` is 3 while `id` is still 7."] },
    { t: 'trap', title: 'const function changing a normal member', text: "`class A { int n=0; public: void f() const { n++; } };` is a **compile error**: \"cannot assign to non-static data member within const member function\". The only escape is `mutable`. Also remember: calling a non-const function such as `deposit` through a `const A&` is an error too. The compiler checks both directions." },

    { t: 'h', text: 'References and the three ways to pass an argument' },
    { t: 'p', text: "A **reference** is a second **name** for an existing variable. After `int a = 10; int &r = a;`, the names `a` and `r` mean the same box in memory. Changing one changes the other. Three rules define it." },
    { t: 'list', items: ["It must be **initialised** when created: `int &r;` is an error.", "It can never be **re-pointed** to another variable. `r = b;` does not rebind; it copies b's value into the variable that r names.", "Its target must be a real variable (an lvalue). `int &q = 10;` is an error, because 10 has no place in memory. Only a `const int &q = 10;` is allowed."] },
    { t: 'diagram', kind: 'memory', title: 'int a = 5; int &r = a;  -> two names, one box', caption: 'r is not a second variable with its own value. It is another label on the same memory.', cells: [{ name: 'a and r', val: '5', addr: '0x2000', tone: 'g' }, { name: 'b', val: '100', addr: '0x2004', tone: 'y' }] },
    { t: 'code', title: 'A reference is an alias, and assignment does not rebind it', code: `int a = 5;
int &r = a;
r++;                    // a becomes 6
int b = 100;
r = b;                  // copies 100 into a, r still names a
b++;
cout << a << " " << b << " " << (&r == &a) << endl;`, out: '100 101 1', explain: ["After `r++`, `a` is 6. The line `r = b` writes 100 into `a` (not into a new place).", "`b++` changes only `b`, to 101.", "`&r == &a` is 1 (true): taking the address of a reference gives the address of what it refers to."] },
    { t: 'p', text: "Behind the scenes a reference is usually a **constant pointer** (`int *const r = &a;`) that the compiler dereferences automatically for you. That is why a class holding a reference member grows by a pointer's width." },
    { t: 'compare', cols: [{ title: 'By value', tone: 'r', items: ['`void f(int v)`', 'Function works on a **copy**.', 'Caller unchanged.', 'For a class, the copy constructor runs.'] }, { title: 'By address', tone: 'y', items: ['`void f(int* p)`', 'Caller writes `f(&x)`, function writes `*p`.', 'Caller changed.', 'Pointer could be null.'] }, { title: 'By reference', tone: 'g', items: ['`void f(int& r)`', 'Caller writes `f(x)`, function writes `r`.', 'Caller changed.', 'No copy, no null, clean syntax.'] }] },
    { t: 'code', title: 'Three ways, one result each', code: `void byVal(int v)   { v = 99; }
void byAddr(int* p) { *p = 99; }
void byRef(int& r)  { r = 99; }
int main() {
    int a = 1, b = 1, c = 1;
    byVal(a); byAddr(&b); byRef(c);
    cout << a << " " << b << " " << c << endl;
}`, out: '1 99 99', explain: ["`byVal` changed a private copy; `a` stays 1.", "`byAddr` and `byRef` reach the original, so `b` and `c` become 99."] },
    { t: 'h3', text: 'Why the copy constructor takes a const reference' },
    { t: 'p', text: "A **copy constructor** builds a new object from an existing one. Its signature is `T(const T& other)`. The parameter **must be a reference**. If it were by value, passing the argument would itself need a copy constructor call, which needs a copy, which needs a call, and so on forever. The compiler refuses to compile `T(T o)`." },
    { t: 'code', title: 'Counting the copies', code: `class T {
public:
    T() {}
    T(const T&) { cout << "copy "; }
};
void byVal(T t) {}
void byRef(const T& t) {}
int main() {
    T a;
    byVal(a);  cout << "| ";   // by value: copy
    byRef(a);  cout << "| ";   // by reference: no copy
    T b = a;   cout << "| ";   // initialisation: copy
    T c(a);    cout << "| ";   // direct: copy
    T& d = a;                  // alias: no copy
}`, out: 'copy | | copy | copy |', explain: ["Passing by value, `T b = a` and `T c(a)` all build a new object, so each prints `copy`.", "`byRef(a)` and `T& d = a` create no new object, so there is no copy. This is also why big objects are passed by `const &`."] },
    { t: 'exam', text: "Header and class-definition questions in CCAT are **spot the error / will it compile** questions. Run this checklist on every snippet: (1) a body in a header without `inline` -> link error \"duplicate symbol\"; (2) missing include guard and the header included twice -> \"redefinition\"; (3) `Class::` missing in the .cpp; (4) static member declared but never defined -> **linker** error, not compiler error; (5) a const member assigned in the constructor body -> error, use the initializer list; (6) a non-const function called through a const object or `const&` -> error; (7) `B b;` member with only `class B;` visible -> incomplete type. Decide whether the failure is compile-time or link-time: the options usually differ in exactly that." },
    { t: 'quiz', items: [
      { q: 'A class declares `static int n;` inside, and the .cpp never defines `int A::n;`. A constructor does `n++`. What happens?', options: ['Compiles, links, n starts at 0', 'Compiler error: static cannot be a data member', 'Compiles but the linker reports an undefined symbol A::n', 'Compiles and prints garbage'], answer: 2, why: 'The in-class line is only a declaration. Memory for the static member exists only after its definition outside the class, so the linker cannot find A::n. (Verified: lld reports undefined symbol A::n.)' },
      { q: '`class P { int a; static int b; double c; public: void f(){} int g(){return a;} };` On a 64-bit compiler, `sizeof(P)` is:', options: ['12', '16', '24', '20'], answer: 1, why: 'Only `a` (4 bytes) and `c` (8 bytes) live in the object; 4 bytes of padding make `c` start on a multiple of 8, giving 16. The static member and the functions take no room inside the object.' },
      { q: 'What is printed? `const Page p;` where `hits` is `mutable int` starting at 0 and `get() const { hits++; return id; }` (id = 7). After `p.get(); p.get();` we print `p.get()` and `p.count()`.', options: ['7 0', '7 2', '7 3', 'Compile error'], answer: 2, why: '`mutable` lets `hits++` run inside a const function on a const object. Three calls in total, so count is 3.' },
      { q: 'With `T(const T&)` printing "copy", how many times is "copy" printed? `T a; void byVal(T t); void byRef(const T& t); byVal(a); byRef(a); T b = a; T c(a); T& d = a;`', options: ['1', '2', '3', '5'], answer: 2, why: 'Copies happen for the by-value parameter, for `T b = a`, and for `T c(a)`: three. `byRef` and the reference `d` create no new object.' },
      { q: '`int a=5; int &r=a; r++; int b=100; r=b; b++;` Values of a and b at the end?', options: ['a = 6, b = 101', 'a = 100, b = 101', 'a = 100, b = 100', 'a = 5, b = 101'], answer: 1, why: '`r = b` does not re-point the reference; it copies 100 into `a` (which r names). `b++` then makes b 101.' },
      { q: 'Which is a compile-time error?', options: ['`class A { const int k; public: A() : k(5) {} };`', '`class A { const int k; public: A() { k = 5; } };`', '`class A { mutable int k; public: void f() const { k = 5; } };`', '`class A { static int k; }; int A::k = 5;`'], answer: 1, why: 'A const member must be initialised in the initializer list; assigning in the body is an assignment to a const. The other three are legal (mutable allows the change; the static is properly defined).' },
      { q: 'Which statement about `friend` is TRUE?', options: ['If A declares B a friend, A can also access B\'s private members', 'A friend function is a member of the class', 'A friend declaration can be placed in the private or public section with the same effect', 'Friendship is inherited by derived classes'], answer: 2, why: 'Access sections do not affect friend declarations. Friendship is one-way, is not inherited, and a friend function is not a member of the class.' },
      { q: 'A header contains `int twice(int v) { return v * 2; }` and is included in two .cpp files that are linked together. The result is:', options: ['Works, the linker merges them', 'Compile error in each file', 'Link error: duplicate symbol', 'Runs but is slow'], answer: 2, why: 'Each .cpp compiles, but both object files contain a definition of `twice`, which breaks the One Definition Rule. Adding `inline` (or moving the body to one .cpp) fixes it.' }
    ] },
    { t: 'recap', items: ["A **header** declares what a class looks like; a **source file** defines how it works. Each .cpp is compiled separately and the linker joins them.", "A declaration can repeat; a definition must appear **once** in the whole program (One Definition Rule). Function bodies in headers need `inline`.", "`#include <x>` searches the standard folders; `#include \"x\"` searches the project folder first. Always protect headers with an **include guard** or `#pragma once`.", "Write `Class::name` when defining a member outside the class, or you have made an unrelated global function.", "A **forward declaration** `class B;` allows `B*` and `B&` only. A `B` member needs the full definition because the compiler needs its size.", "`friend` is granted by the class itself; it is one-way, not inherited, and the friend function is not a member.", "A **static data member** has one shared copy, is not part of the object size, and must be defined outside the class (or be `static inline` in C++17). A forgotten definition is a **link** error.", "`const` members go in the initializer list; `const` member functions cannot change members unless they are `mutable`; const objects can call only const functions.", "A reference is an alias that must be initialised and cannot be re-bound. A copy constructor takes `const T&`, never `T`, to avoid infinite recursion."] }
  ]
};
