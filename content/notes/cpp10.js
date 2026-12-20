export default {
  id: 'cpp10',
  title: 'Virtual calls and polymorphism',
  kicker: 'C++ Programming · Day 10',
  tagline: "How one line of code, `p->speak()`, can do a different thing for every object, and what the compiler hides inside each object to make it happen.",
  minutes: 30,
  blocks: [
    { t: 'h', text: 'What is polymorphism, and why do we need it?' },
    { t: 'p', text: "**Polymorphism** means \"many forms\". In C++ it means: one piece of code, written once, behaves differently depending on **which kind of object** it is given. The code that does the asking does not need to know the exact kind." },
    { t: 'p', text: "Why would we want that? Think of a drawing program with circles, squares and triangles. You keep them all in one list and want to draw them all. Without polymorphism you would write an `if` for each shape type, and every new shape would force you to edit that `if` everywhere. With polymorphism you write `for each shape: shape->draw();`, and each shape draws **itself**." },
    { t: 'analogy', title: 'Think of the school bell', text: "When the bell rings, the same signal reaches everyone. The **Class 5 students** go to the playground, the **teacher** collects her bag, the **canteen** opens. The bell does not know who is who and does not say what to do. Each listener responds **in its own way**. A virtual function call is the bell: one call, many responses.", map: [['`p->speak()`', 'the bell ringing'], ['`Animal*` pointer', "the bell does not know who it reaches"], ['`Dog::speak`, `Cat::speak`', 'each listener responds its own way'], ['adding a new class', 'a new student joins; the bell needs no change']] },
    { t: 'compare', cols: [{ title: 'Compile-time polymorphism', tone: 'b', items: ['Decided by the **compiler**, before the program runs.', 'Function overloading, operator overloading, templates.', 'Also called **static** or **early** binding.', 'Fast: the call address is fixed.'] }, { title: 'Run-time polymorphism', tone: 'g', items: ['Decided **while the program runs**, by the real object.', 'Virtual functions with base-class pointers or references.', 'Also called **dynamic** or **late** binding.', 'Costs one extra step per call.'] }] },
    { t: 'p', text: "This topic is about the second kind. Its tool is the `virtual` keyword, and its engine is a hidden table inside every object, the **vtable**. By the end you will see exactly how the machine picks the right function." },

    { t: 'h', text: 'The problem: a base pointer only knows the base' },
    { t: 'p', text: "From the last topic you know that a base-class pointer may hold the address of a derived object. This is called **upcasting**, and it is always allowed. The surprise is **which function** a call through that pointer runs." },
    { t: 'code', title: 'Without virtual: the pointer type decides', code: `class Base {
public:
    void show() { cout << "Base::show "; }
};
class Der : public Base {
public:
    void show() { cout << "Der::show "; }
};
int main() {
    Der d;
    Base* p = &d;       // upcast: Base pointer, Der object
    p->show();
    Base& r = d;
    r.show();
    d.show();
    cout << endl;
}`, out: 'Base::show Base::show Der::show', explain: ["The object really is a `Der`, but the pointer is a `Base*`. Without `virtual`, the compiler chooses the function by the **declared type of the pointer or reference**, at compile time.", "This is called **early binding** (or static binding): the call is fixed before the program runs.", "Only `d.show()`, called on the `Der` object itself, runs `Der::show`."] },
    { t: 'p', text: "That is rarely what we want. The whole point of putting a `Dog` into an `Animal*` was to still get dog behaviour. We need a way to say: \"decide by the **real object**, not by the pointer type.\" That way is `virtual`." },

    { t: 'h', text: 'Virtual functions: late binding' },
    { t: 'p', text: "Put the keyword `virtual` in front of the function in the **base class**. Now a call made through a base pointer or reference is decided **at run time**, from the type of the object that is actually there. This is **late binding** (dynamic binding)." },
    { t: 'code', title: 'With virtual: the object decides', code: `class VBase {
public:
    virtual void show() { cout << "VBase::show "; }
};
class VDer : public VBase {
public:
    void show() { cout << "VDer::show "; }
};
int main() {
    VDer v;
    VBase* q = &v;
    q->show();           // pointer
    VBase& r = v;
    r.show();            // reference
    VBase obj = v;       // copy into a base OBJECT: sliced
    obj.show();
    cout << endl;
}`, out: 'VDer::show VDer::show VBase::show', explain: ["Through a pointer or a reference to the base, the call goes to `VDer::show`: the real object type wins.", "The third call is different: `VBase obj = v;` **copies** only the base part into a brand-new base object. That object really is a `VBase`, so it answers as one. This is **slicing**, and virtual functions cannot save you from it."] },
    { t: 'remember', title: 'Facts about virtual', items: ["Write `virtual` in the **base class** declaration. In derived classes it is optional: a function that has the same signature as a base virtual function is automatically virtual.", "Late binding works **only through a pointer or a reference**. A plain object always uses its own class's version.", "The same virtual call can do different things on different executions of the same line.", "Only **member functions** can be virtual. Constructors cannot, and static member functions cannot."] },
    { t: 'code', title: 'A list of different employees, one loop', code: `class Emp {
public:
    virtual double pay() { return 100; }
    virtual ~Emp() {}
};
class Mgr : public Emp {
public:
    double pay() override { return Emp::pay() + 50; }
};
class Intern : public Emp {
public:
    double pay() override { return 40; }
};
int main() {
    Emp* team[3] = { new Emp, new Mgr, new Intern };
    double t = 0;
    for (Emp* e : team) {
        cout << e->pay() << " ";
        t += e->pay();
        delete e;
    }
    cout << "= " << t << endl;
}`, out: '100 150 40 = 290', explain: ["The loop line `e->pay()` is written **once**. For each element the real type decides: 100, 150, 40.", "`Mgr::pay` reuses the base version with `Emp::pay()` (scope resolution) and adds 50. Calling the base version by name is the way to \"extend\" instead of fully replacing.", "Adding a new `Contractor` class later needs **no change** in this loop. That is why polymorphism makes programs easy to extend."] },
    { t: 'diagram', kind: 'flow', title: 'Early binding versus late binding', caption: 'Without virtual the arrow is fixed by the compiler. With virtual, the object is asked at run time.', dir: 'h', cols: 3, nodes: [{ t: 'p->show()', sub: 'p is Base*', tone: 'y' }, { t: 'virtual?', sub: 'no: compiler picks Base::show', tone: 'b', in: 'compile time' }, { t: 'Base::show()', sub: 'early binding', tone: 'r', in: 'fixed' }, { t: 'p->show()', sub: 'p is Base*', tone: 'y' }, { t: 'look inside the object', sub: 'vptr -> vtable -> function', tone: 'g', in: 'run time' }, { t: 'Der::show()', sub: 'late binding', tone: 'g', in: 'chosen' }] },

    { t: 'h', text: 'Function overriding, and the override keyword' },
    { t: 'p', text: "**Overriding** means redefining a base class's **virtual** function in a derived class with the **same signature** (same name, same parameter types, same constness). It is how a derived class says \"for me, do it my way.\" Do not mix it up with **overloading** (same name, **different** parameters, same class) or with **hiding** (same name in a derived class, but the base function is not virtual)." },
    { t: 'table', head: ['Term', 'Where', 'What must match', 'Decided'], rows: [['**Overloading**', 'Same class', 'Same name, **different** parameters', 'Compile time'], ['**Hiding**', 'Base and derived, base **not** virtual', 'Same name', 'Compile time, by pointer type'], ['**Overriding**', 'Base and derived, base **virtual**', 'Same name **and** same signature', 'Run time, by object type']] },
    { t: 'p', text: "The danger is a **near miss**: a different parameter type or a missing `const` silently creates a **new** function instead of overriding. The code compiles and just does the wrong thing." },
    { t: 'code', title: 'A near miss that compiles but does not override', code: `class A {
public:
    virtual void f(int x) { cout << "A::f(int) "; }
};
class B : public A {
public:
    void f(double x) { cout << "B::f(double) "; }   // different type!
};
int main() {
    B b;
    A* p = &b;
    p->f(1);       // virtual call to f(int): no override exists
    b.f(1);        // only B::f(double) is visible here
    cout << endl;
}`, out: 'A::f(int) B::f(double)', explain: ["`B::f(double)` has a different parameter type, so it is **not** an override. It is a new function that hides `A::f(int)` when called on a `B` object.", "`p->f(1)` goes to `A::f(int)`, the only virtual function in that table.", "`b.f(1)` sees only `B::f(double)` (the `A` version is hidden), so the `int` is converted to `double`."] },
    { t: 'p', text: "C++11 added a safety net: write `override` after the declaration. It tells the compiler \"I **mean** to override a virtual function\". If nothing matches, you get an **error** instead of a silent bug." },
    { t: 'code', title: 'override catches mistakes (compile error, not run)', noRun: true, code: `class A { public: virtual void f(int x) {} };
class B : public A {
public:
    void f(double x) override {}   // ERROR: does not override anything
};

class C { public: virtual void g() const {} };
class D : public C {
public:
    void g() override {}           // ERROR: missing const, no match
};`, explain: ["Both errors are deliberate, so this block is `noRun`. I compiled the first one: \"non-virtual member function marked override hides virtual member function\".", "Always add `override`: it costs nothing and converts silent bugs into compile errors."] },
    { t: 'code', title: 'A missing const silently breaks overriding', code: `class A {
public:
    virtual void f() const { cout << "A "; }
};
class B : public A {
public:
    void f() { cout << "B "; }    // forgot const: a NEW function
};
int main() {
    B b;
    A* p = &b;
    p->f();      // virtual slot is f() const
    b.f();       // B's own f()
    cout << endl;
}`, out: 'A B', explain: ["`f()` and `f() const` are different signatures, because `const` changes the type of the hidden `this` pointer.", "So `p->f()` finds no override and runs `A::f`. This is one of the most common exam traps."] },
    { t: 'p', text: "Two more keywords: `final` after a virtual function means \"no derived class may override this again\"; `final` after a class name means \"nobody may inherit from this class\". Breaking either is a compile error." },
    { t: 'trap', title: "Default arguments are bound early, even for virtual functions", text: "A default argument value is chosen at **compile time**, from the type of the pointer, even though the function body is chosen at run time. With `class A { virtual void f(int x = 10); }` and `class B : A { void f(int x = 20) override; }`, the call `A* p = &b; p->f();` runs **B's body with A's default**: output `B10`. I ran it. Never change default arguments in an override." },
    { t: 'code', title: 'The default argument comes from the pointer type', code: `class A {
public:
    virtual void f(int x = 10) { cout << "A" << x << " "; }
};
class B : public A {
public:
    void f(int x = 20) override { cout << "B" << x << " "; }
};
int main() {
    B b;
    A* p = &b;
    p->f();      // body: B (late). default: 10 (early, from A*)
    b.f();       // static type B: default 20
    cout << endl;
}`, out: 'B10 B20', explain: ["For `p->f()`, the compiler sees `A*` and fills in A's default 10 **at compile time**. At run time the virtual call goes to B's body, which prints `B10`.", "For `b.f()`, the type is `B`, so the default is 20."] },
    { t: 'trap', title: "Access control is also checked at compile time", text: "If the base version is `public` and a derived override is made `private`, calling through the base pointer still **works**. The compiler checks access using the pointer's type (`A*`), where the function is public; only the run-time target changes. In the code `class B : public A { private: void f() override; };` the call `A* p = &b; p->f();` prints B's output without any error." },

    { t: 'h', text: 'Inside the machine: vptr and vtable' },
    { t: 'p', text: "How can the same instruction `p->show()` end up in different places? Through **one extra step**, built by the compiler. It prepares two things." },
    { t: 'list', items: ["A **vtable** (virtual function table): for each class that has virtual functions, the compiler creates **one** table, an array of function addresses, one per virtual function. All objects of that class share it. It lives in read-only memory, not inside any object.", "A **vptr** (virtual pointer): a hidden pointer added as a data member to **each object** of such a class. The constructor sets it to point to the vtable of the object's own class."] },
    { t: 'analogy', title: 'Think of a phone book handed to each customer', text: "Every Dog object is born carrying a **card** (the vptr) that says \"your phone book is at shelf 7\". The **phone book** (vtable) lists the number for `speak()`, `eat()` and so on, as written for dogs. A Cat card points to a different book. When someone dials `speak`, the system reads the card, opens the book it names, and calls the number found there. The person dialling never needs to know the animal.", map: [['vptr', 'the card inside each object'], ['vtable', 'the phone book, one per class'], ['entry for `speak`', 'the phone number to call'], ['`p->speak()`', 'read card, open book, dial']] },
    { t: 'code', title: 'The cost: one pointer per object', code: `class Plain  { public: int x; void f() {} };
class Virt   { public: int x; virtual void f() {} };
class Virt3  { public: int x;
    virtual void f() {} virtual void g() {} virtual void h() {} };
class EmptyV { public: virtual void f() {} };
class Empty  { public: void f() {} };
int main() {
    cout << sizeof(Plain) << " " << sizeof(Virt);
    cout << " " << sizeof(Virt3) << endl;
    cout << sizeof(EmptyV) << " " << sizeof(Empty) << endl;
}`, out: '4 16 16\n8 1', explain: ["`Plain` holds one int: 4 bytes. `Virt` adds a hidden **vptr** (8 bytes on a 64-bit machine) and then padding so the int stays aligned: 8 + 4 + 4 padding = 16.", "`Virt3` has **three** virtual functions but still only **one** vptr, so the size does not change. The cost is one pointer per **object**, not one per function.", "An empty class is 1 byte (every object needs an address). With a virtual function it is 8, the size of the vptr. On a 32-bit compiler the vptr is 4 bytes; the exact figure depends on the compiler."] },
    { t: 'diagram', kind: 'memory', title: 'Two objects, one shared vtable per class', caption: "d1 and d2 are Dog objects and share Dog's vtable; c1 is a Cat with its own.", cells: [{ name: 'd1', val: 'vptr | x', addr: 'Dog obj', tone: 'g' }, { name: 'd2', val: 'vptr | x', addr: 'Dog obj', tone: 'g' }, { name: 'Dog vtable', val: '&Dog::speak', addr: 'read-only', tone: 'y' }, { name: 'c1', val: 'vptr | x', addr: 'Cat obj', tone: 'b' }, { name: 'Cat vtable', val: '&Cat::speak', addr: 'read-only', tone: 'p' }], arrows: [{ from: 0, to: 2, label: 'd1' }, { from: 1, to: 2, label: 'd2', cls: 'dash' }, { from: 3, to: 4, label: 'c1' }] },
    { t: 'diagram', kind: 'memory', title: 'An override replaces one slot; the other slot is inherited', caption: "B overrides f but not g. B's vtable has its own f and still points to A's g.", cells: [{ name: 'A vtable slot 0', val: 'A::f', addr: 'f', tone: 'y' }, { name: 'A vtable slot 1', val: 'A::g', addr: 'g', tone: 'y' }, { name: 'B vtable slot 0', val: 'B::f', addr: 'f (overridden)', tone: 'g' }, { name: 'B vtable slot 1', val: 'A::g', addr: 'g (inherited)', tone: 'y' }], arrows: [{ from: 3, to: 1, label: 'same g code', cls: 'dash' }] },
    { t: 'code', title: 'Proof that objects of one class share a vtable', code: `class A { public: virtual void f() {} virtual void g() {} int x = 1; };
class B : public A { public: void f() override {} };
void* vp(void* obj) {            // read the first 8 bytes: the vptr
    void* v;
    memcpy(&v, obj, sizeof(v));
    return v;
}
int main() {
    A a1, a2;
    B b1, b2;
    cout << (vp(&a1) == vp(&a2));    // same class
    cout << (vp(&b1) == vp(&b2));    // same class
    cout << (vp(&a1) == vp(&b1));    // different classes
    cout << endl;
}`, out: '110', explain: ["This peeks at the first 8 bytes of each object. On the usual compilers the vptr sits there. It is **implementation specific** and only for learning; real programs never do this.", "Two `A` objects hold the same vptr, two `B` objects hold the same vptr, but an `A` and a `B` differ: each class has its own table."] },
    { t: 'p', text: "Now trace the call. For `p->f()`, the generated code does these steps." },
    { t: 'diagram', kind: 'seq', title: 'What p->f() really does', caption: 'Two memory reads and an indirect jump. This is the whole cost of a virtual call.', actors: ['p (A*)', 'object', 'vtable', 'function'], step: 46, msgs: [{ from: 0, to: 1, t: '1. go to the object' }, { from: 1, to: 2, t: '2. read vptr: open vtable' }, { from: 2, to: 3, t: '3. slot 0 holds f: jump there' }] },
    { t: 'code', title: 'A vtable built by hand in plain C style', code: `struct Animal;
struct VTable { void (*speak)(Animal*); };
struct Animal { const VTable* vptr; };
void animalSpeak(Animal*) { cout << "..." << endl; }
void dogSpeak(Animal*)    { cout << "Woof" << endl; }
void catSpeak(Animal*)    { cout << "Meow" << endl; }
const VTable animalVT = { animalSpeak };
const VTable dogVT    = { dogSpeak };
const VTable catVT    = { catSpeak };
int main() {
    Animal a{&animalVT}, d{&dogVT}, c{&catVT};
    Animal* zoo[3] = { &a, &d, &c };
    for (Animal* p : zoo) p->vptr->speak(p);   // the "virtual call"
    cout << sizeof(Animal) << endl;
}`, out: '...\nWoof\nMeow\n8', explain: ["This is **exactly what the compiler writes for you**: a table of function pointers per class and a hidden pointer in each object.", "`p->vptr->speak(p)` is read-vptr, index-table, call. A real virtual call is the same, and the object `p` is passed as the hidden `this`.", "`sizeof(Animal)` is 8: the object holds only the vptr."] },
    { t: 'remember', title: 'When does the vptr get set?', items: ["The vptr is written by the **constructor**, at the very beginning, **before** your constructor body runs.", "While a **base** constructor runs, the vptr points to the **base** class's vtable. Once the derived constructor starts, it is updated to the derived vtable.", "While a destructor runs, the vptr goes back **up the chain** in the same way. This is the reason for the \"virtual calls in constructors\" rule (next sections)."] },

    { t: 'h', text: 'Pure virtual functions and abstract classes' },
    { t: 'p', text: "Sometimes a base class cannot write a sensible body for a function. What is the `area()` of a generic `Shape`? There is no answer. Yet we want every shape to **promise** an `area()`. Writing `= 0` after the declaration makes the function **pure virtual**: no body is required in the base; every concrete derived class **must** supply one." },
    { t: 'p', text: "A class with **at least one** pure virtual function is an **abstract class**. You **cannot create objects** of it. It exists only to be inherited from. You can still make pointers and references to it, and these are how polymorphism works. A class made **only** of pure virtual functions is called an **interface** (a pure abstract class)." },
    { t: 'diagram', kind: 'tree', title: 'An abstract base with concrete children', caption: "Shape (red) cannot be created. Rect, Tri and Circle can, because each one overrides area().", root: { v: 'Shape', tone: 'r', note: 'abstract', ch: [{ v: 'Rect', tone: 'g' }, { v: 'Tri', tone: 'g' }, { v: 'Circle', tone: 'g' }] } },
    { t: 'code', title: 'Abstract Shape, concrete Rect and Tri', code: `class Shape {
protected:
    int w = 0, h = 0;
public:
    void setWidth(int x)  { w = x; }
    void setHeight(int x) { h = x; }
    virtual int area() = 0;          // pure virtual
    virtual ~Shape() {}
};
class Rect : public Shape {
public: int area() override { return w * h; }
};
class Tri : public Shape {
public: int area() override { return w * h / 2; }
};
int main() {
    Rect R; Tri T;
    R.setWidth(5);  R.setHeight(10);
    T.setWidth(20); T.setHeight(8);
    Shape* all[2] = { &R, &T };
    int total = 0;
    for (Shape* s : all) total += s->area();
    cout << R.area() << " " << T.area() << " " << total << endl;
}`, out: '50 80 130', explain: ["`Shape` cannot be instantiated, but `Shape*` can point at a `Rect` or a `Tri`.", "The ordinary functions `setWidth`/`setHeight` are shared code; only `area()` differs, and it is chosen at run time.", "The total 50 + 80 = 130 is computed by one loop that knows nothing about rectangles or triangles."] },
    { t: 'code', title: 'Abstract class rules (compile errors, not run)', noRun: true, code: `class Shape { public: virtual int area() = 0; };
class Bad : public Shape { };      // does not override area()

int main() {
    Shape s;     // ERROR: Shape is abstract
    Bad b;       // ERROR: Bad is still abstract
}`, explain: ["Both errors are deliberate (`noRun`). The compiler says \"variable type 'Shape' is an abstract class\" for each.", "A derived class that does **not** override every pure virtual function stays abstract itself."] },
    { t: 'p', text: "A surprise: a pure virtual function **may** have a body, defined outside the class. It is still pure, so the derived classes must override it, but they can call the base body explicitly. This is handy for a shared default behaviour. A **pure virtual destructor** is the same story: it must have a body, because destructors of the whole chain always run." },
    { t: 'code', title: 'A pure virtual function with a body', code: `class Shape {
public:
    virtual void draw() = 0;        // still pure
};
void Shape::draw() { cout << "default draw "; }   // yet it has a body
class Circle : public Shape {
public:
    void draw() override {
        Shape::draw();                // reuse the shared part
        cout << "circle ";
    }
};
int main() {
    Circle c;
    c.draw();
    Shape* p = &c;
    p->draw();
    cout << endl;
}`, out: 'default draw circle default draw circle', explain: ["`Circle` must still override `draw` (the base is pure), but is free to call the base body.", "Both `c.draw()` and `p->draw()` do the same thing, because `draw` is virtual."] },
    { t: 'table', title: 'How complete is the base function? Decide the keyword', head: ['Base function is...', 'Declare it', 'Meaning for derived classes'], rows: [['100% complete: always correct for all kinds', 'plain (non-virtual)', 'Not meant to be changed'], ['Partly complete: a good default that some kinds improve', '`virtual`', 'May override, may not'], ['100% incomplete: no meaningful body', 'pure virtual `= 0`', '**Must** override']] },

    { t: 'h', text: 'Virtual destructors: the most important virtual of all' },
    { t: 'p', text: "When you write `delete p;` where `p` is a **base pointer** that points to a **derived object**, which destructor should run? The derived one, of course, because the derived part may own memory. But a destructor is just another function, so the same rule applies: if it is **not virtual**, the pointer type decides, and only the **base** destructor runs." },
    { t: 'code', title: 'Non-virtual vs virtual destructor', code: `class B {
public:
    B()  { cout << "B "; }
    ~B() { cout << "~B "; }
};
class D : public B {
    int* p;
public:
    D()  { p = new int[3]; cout << "D "; }
    ~D() { delete[] p; cout << "~D "; }
};
class VB {
public:
    VB()          { cout << "VB "; }
    virtual ~VB() { cout << "~VB "; }
};
class VD : public VB {
    int* p;
public:
    VD()  { p = new int[3]; cout << "VD "; }
    ~VD() { delete[] p; cout << "~VD "; }
};
int main() {
    B* a = new D;
    delete a;                 // ~D never runs: leak
    cout << endl;
    VB* b = new VD;
    delete b;                 // ~VD, then ~VB
    cout << endl;
}`, out: 'B D ~B \nVB VD ~VD ~VB', explain: ["First line: `delete a` runs only `~B`. The `D` destructor is skipped, so the `int[3]` block is **leaked**. Formally this is undefined behaviour.", "Second line: with `virtual ~VB()`, `delete b` calls the **derived** destructor `~VD` first (it frees the array), then automatically `~VB`.", "Note that the derived destructor `~VD` is virtual too, even without the keyword, because it overrides a virtual one."] },
    { t: 'diagram', kind: 'seq', title: 'delete b on a VB* that holds a VD, with a virtual destructor', actors: ['delete b', 'vtable', '~VD()', '~VB()'], step: 46, msgs: [{ from: 0, to: 1, t: 'find destructor slot' }, { from: 1, to: 2, t: 'VD vtable: ~VD()' }, { from: 2, to: 2, t: 'frees the array' }, { from: 2, to: 3, t: 'then base destructor runs' }, { from: 3, to: 0, t: 'memory released', dashed: true }] },
    { t: 'tip', title: 'The golden rule', text: "If a class has **any** virtual function, or is meant to be a base class, give it a **virtual destructor**. It costs nothing but the one vptr you already pay. Interfaces and abstract classes almost always need it: `virtual ~Shape() {}`. Standard-library containers such as `std::string` are not meant as base classes, which is why you should not inherit from them." },
    { t: 'code', title: 'The destructor chain through three levels', code: `class A { public: virtual ~A() { cout << "~A "; } };
class B : public A { public: ~B() override { cout << "~B "; } };
class C : public B { public: ~C() override { cout << "~C "; } };
int main() {
    A* p = new C;
    delete p;
    cout << endl;
}`, out: '~C ~B ~A', explain: ["The virtual call picks the most-derived destructor first (`~C`). Then each destructor ends by calling its base's destructor automatically, so the whole chain runs bottom-up."] },

    { t: 'h', text: 'Virtual calls inside constructors and destructors' },
    { t: 'p', text: "Here is a trap that looks like magic. During the construction of a base class, the **derived part does not exist yet**: its members have not been set up. If a virtual call from the base constructor could reach the derived function, that function might read members that are not ready. So C++ forbids it: **inside a constructor or destructor, virtual calls behave as non-virtual**, resolving to the class being built or destroyed." },
    { t: 'code', title: 'Virtual call from a constructor: the base version runs', code: `class A {
public:
    A() { init(); }
    virtual void init() { cout << "A::init "; }
};
class B : public A {
    int v = 5;
public:
    void init() override { cout << "B::init v=" << v << " "; }
};
int main() {
    B b;               // constructs A first, calls init()
    cout << endl;
    b.init();          // now the object is complete
    cout << endl;
}`, out: 'A::init \nB::init v=5', explain: ["During `A()`, the object is still only an `A`. The vptr points to **A's** vtable, so `init()` runs `A::init`, not `B::init`.", "After construction is finished, the vptr points to B's table, so `b.init()` runs the derived version and `v` is 5.", "The same applies in the destructor: by the time `~A` runs, the `B` part is already gone, so `init()` there would again call `A::init`."] },
    { t: 'code', title: 'Order of events with a virtual function in both ends', code: `class B {
public:
    B()          { cout << "B-ctor ";  who(); }
    virtual void who() { cout << "B::who "; }
    virtual ~B() { cout << "B-dtor ";  who(); }
};
class D : public B {
public:
    D()          { cout << "D-ctor ";  who(); }
    void who() override { cout << "D::who "; }
    ~D()         { cout << "D-dtor ";  who(); }
};
int main() {
    D d;
    cout << "| ";
    d.who();
    cout << "| ";
}`, out: 'B-ctor B::who D-ctor D::who | D::who | D-dtor D::who B-dtor B::who', explain: ["Construction: inside `B()`, `who()` is `B::who`; inside `D()`, it is `D::who`. The vptr is updated step by step.", "Destruction mirrors it: `~D` still sees `D::who`, then `~B` sees `B::who`, because the D part is already destroyed."] },
    { t: 'trap', title: "Calling a pure virtual function from a constructor", text: "If `A()` calls a **pure** virtual `f()`, the vptr at that moment points to A's table, where `f` has **no implementation**. The program compiles in many cases and then **crashes** at run time with \"pure virtual function called\". I ran this: the process printed that message and aborted. Rule: never call virtual functions from constructors or destructors expecting derived behaviour." },
    { t: 'p', text: "One more related trap: **passing by value slices**. A function `void byVal(Base b)` receives a **copy** of only the Base part. Virtual functions on that copy answer as `Base`, even if you passed a `Derived`. Reference and pointer parameters keep the object whole." },
    { t: 'code', title: 'Slicing in function parameters', code: `class Base {
public:
    virtual void show() { cout << "Base "; }
};
class Der : public Base {
public:
    void show() override { cout << "Der "; }
};
void byVal(Base b)  { b.show(); }
void byRef(Base& b) { b.show(); }
void byPtr(Base* b) { b->show(); }
int main() {
    Der d;
    byVal(d);     // copy: sliced
    byRef(d);
    byPtr(&d);
    cout << endl;
}`, out: 'Base Der Der', explain: ["`byVal` copies only the Base part into the parameter, creating a real `Base` object with a **Base vptr**. Even a virtual call gives `Base`.", "`byRef` and `byPtr` use the original object, so the virtual call reaches `Der::show`.", "So the same virtual-call rule applies: polymorphism needs a **pointer or reference**."] },
    { t: 'code', title: 'Arrays of base objects slice too', code: `class A {
public:
    virtual void f() { cout << "A "; }
};
class B : public A {
public:
    void f() override { cout << "B "; }
};
int main() {
    A a;
    B b;
    A arr[2] = { a, b };         // b is sliced into an A
    arr[1].f();
    A* pa[2] = { &a, &b };       // pointers keep the real objects
    pa[1]->f();
    cout << endl;
}`, out: 'A B', explain: ["An array of `A` objects can only hold `A`-sized things; storing `b` cuts it down to an `A`.", "To keep a mixed collection, store **pointers** (or smart pointers) to the base."] },

    { t: 'h', text: 'Type information and casting: RTTI, typeid, dynamic_cast' },
    { t: 'p', text: "Sometimes, holding only a base pointer, you must find out **what the object really is**, or call a function that exists only in the derived class. **RTTI** (Run-Time Type Information) is the machinery for this. It piggybacks on the vtable, so it works only for **polymorphic** classes, meaning classes with at least one virtual function." },
    { t: 'h3', text: 'typeid' },
    { t: 'p', text: "`typeid(x)` gives a `type_info` object describing the type. `typeid(*p) == typeid(B)` asks \"is the real object a `B`?\". With a polymorphic class, `typeid(*p)` reports the **dynamic** (real) type; without any virtual function it reports the **static** (declared) type. `type_info::name()` returns a compiler-specific text, so exams rarely depend on it. You need `#include <typeinfo>`." },
    { t: 'code', title: 'typeid sees through the pointer only if virtual', code: `class A { public: void f() {} };
class B : public A {};
class PA { public: virtual void f() {} };
class PB : public PA {};
int main() {
    B b;
    A* p = &b;
    cout << (typeid(*p) == typeid(A));
    cout << (typeid(*p) == typeid(B));
    PB pb;
    PA* pp = &pb;
    cout << (typeid(*pp) == typeid(PA)) << (typeid(*pp) == typeid(PB));
    cout << endl;
}`, out: '1001', explain: ["Non-polymorphic: `typeid(*p)` reports the **declared** type `A`, so it equals `typeid(A)` (1) and not `typeid(B)` (0).", "Polymorphic: `typeid(*pp)` looks into the vtable and finds the **real** type `PB`: not `PA` (0), yes `PB` (1).", "Output pattern: `1001`."] },
    { t: 'h3', text: 'The four casting operators' },
    { t: 'table', head: ['Cast', 'Use it for', 'Checked at run time?'], rows: [['`static_cast<T>(x)`', 'Ordinary, well-defined conversions: `double` to `int`, base-to-derived when **you** know it is safe', 'No: wrong use is undefined behaviour'], ['`dynamic_cast<T>(x)`', 'Safe **downcast** in a polymorphic hierarchy', '**Yes**: returns `nullptr` (pointer) or throws `bad_cast` (reference) on failure'], ['`const_cast<T>(x)`', 'Add or remove `const` from a pointer or reference', 'No'], ['`reinterpret_cast<T>(x)`', 'Reinterpret raw bits as an unrelated type (pointer to integer, `int*` to `char*`)', 'No: the most dangerous']] },
    { t: 'p', text: "A **downcast** goes from base to derived, the opposite of upcasting. It is risky, because a `Base*` might point to a plain `Base`, or to a different derived class. `dynamic_cast` **checks the real type** at run time using the vtable. If it fits, you get a valid pointer; if not, you get `nullptr`, and you can test it." },
    { t: 'code', title: 'dynamic_cast: a checked downcast', code: `class A { public: virtual ~A() {} };
class B : public A { public: void onlyB() { cout << "onlyB "; } };
class C : public A { };
int main() {
    A* p = new B;                      // really a B
    B* b = dynamic_cast<B*>(p);        // success
    C* c = dynamic_cast<C*>(p);        // wrong type: nullptr
    cout << (b != nullptr) << (c != nullptr) << " ";
    if (b) b->onlyB();
    cout << endl;
    try {
        C& cr = dynamic_cast<C&>(*p);  // reference form throws
    } catch (bad_cast&) {
        cout << "bad_cast" << endl;
    }
    delete p;
}`, out: '10 onlyB \nbad_cast', explain: ["`dynamic_cast<B*>(p)` succeeds because the object is a `B`: non-null (1). The cast to `C*` fails: null (0).", "A pointer cast reports failure with `nullptr`; there is no reference with \"null\", so the reference form **throws** `std::bad_cast`.", "`dynamic_cast` needs at least one virtual function in the base (here the destructor); on a non-polymorphic class it does not compile."] },
    { t: 'code', title: 'static_cast, const_cast and reinterpret_cast', code: `int main() {
    double d = 3.9;
    int i = static_cast<int>(d);          // conversion: drops .9
    cout << i << endl;
    int n = 65;
    char* cp = reinterpret_cast<char*>(&n);   // same bytes, other type
    cout << *cp << endl;                  // first byte of 65 is 'A'
    int x = 7;
    const int* cx = &x;
    int* px = const_cast<int*>(cx);       // x itself is not const
    *px = 9;
    cout << x << endl;
}`, out: '3\nA\n9', explain: ["`static_cast<int>(3.9)` truncates to 3. It is safer and easier to search for than the C-style cast `(int)d`.", "`reinterpret_cast` does not convert anything; it just treats the bytes of `n` as characters. On a little-endian machine the first byte of 65 is the character `A`.", "`const_cast` removes the `const` **view**. It is safe only if the original object was not declared const; writing through a cast of a truly const object is undefined behaviour."] },
    { t: 'trap', title: "static_cast downcast is not checked", text: "`A a; B* bp = static_cast<B*>(&a);` **compiles** and gives you a `B*` that points to an `A` object, which has no `B` part. Any use of `bp->y` reads memory that does not belong to the object. `static_cast` trusts you. Only `dynamic_cast` checks, and only for polymorphic types. In an exam: \"safe downcast\" means `dynamic_cast`." },

    { t: 'h', text: 'Putting it together: rules to remember' },
    { t: 'p', text: "A final tour of facts, built from everything above, that decide most MCQs on this topic." },
    { t: 'table', head: ['Situation', 'Result'], rows: [['Base pointer to derived object, **non-virtual** function', 'Base version (early binding)'], ['Base pointer to derived object, **virtual** function', 'Derived version (late binding)'], ['`Base b = derived;` then a virtual call on `b`', 'Base version (**slicing**)'], ['Call a virtual function inside a base constructor', 'Base version, never the derived one'], ['`delete base_ptr;` with a non-virtual destructor', 'Only base destructor; derived part leaks'], ['`Shape s;` where Shape has a pure virtual function', '**Compile error** (abstract class)'], ['Derived class does not override a pure virtual', 'Derived class is also abstract'], ['`dynamic_cast` to the wrong type (pointer / reference)', '`nullptr` / throws `bad_cast`'], ['Class has virtual functions: `sizeof` increases by', 'One vptr per **object**, not per function']] },
    { t: 'diagram', kind: 'layers', title: 'The idea in one picture: one interface, many implementations', width: 460, layers: [{ t: 'Your code: Shape* s; s->area();', sub: 'knows only the interface', tone: 'y', note: 'client' }, { t: 'vptr -> vtable', sub: 'looks up the right address at run time', tone: 'b', note: 'mechanism' }, { t: 'Rect::area   Tri::area   Circle::area', sub: 'each class supplies its own', tone: 'g', note: 'implementations' }] },
    { t: 'exam', text: "Typical CCAT traps here: (1) a base pointer calling a function **without virtual**: base version. (2) **Slicing**: object copy or by-value parameter: base version even if virtual. (3) **delete through a base pointer** without a virtual destructor: derived destructor does not run. (4) **Constructors** calling a virtual function: base version. (5) **Pure virtual**: the base class cannot be instantiated, and a derived class that misses one override is still abstract. (6) **`override` mismatch**: a different parameter type or a missing `const`: not an override. (7) Default arguments follow the pointer type. Method: for each call write down the **static type** (pointer) and the **dynamic type** (real object), check if the function is virtual, and apply the table above." },
    { t: 'quiz', items: [
      { q: '`class A { public: void f(){cout<<"A";} }; class B : public A { public: void f(){cout<<"B";} }; B b; A* p = &b; p->f(); b.f();` prints:', options: ['BB', 'AB', 'AA', 'BA'], answer: 1, why: 'Without `virtual`, `p->f()` uses the pointer type A: prints A. `b.f()` on the B object prints B. Output `AB`. Verified by running it.' },
      { q: 'Same classes, but `f` is `virtual` in A. `B b; A* p = &b; A obj = b; p->f(); obj.f();` prints:', options: ['BB', 'AA', 'BA', 'AB'], answer: 2, why: 'The pointer call is virtual and reaches B::f. `A obj = b;` slices b into a real A object, so `obj.f()` prints A. Output `BA`. Verified.' },
      { q: 'On a 64-bit compiler: `class P { int x; virtual void f(){} virtual void g(){} };` What is `sizeof(P)`?', options: ['4', '8', '12', '16'], answer: 3, why: 'One hidden vptr (8 bytes) regardless of the number of virtual functions, plus the int (4) and 4 bytes of padding for alignment: 16. Verified for a similar class: 16.' },
      { q: '`class B { public: ~B(){cout<<"~B ";} }; class D : public B { public: ~D(){cout<<"~D ";} }; B* p = new D; delete p;` prints:', options: ['~D ~B', '~B ~D', '~B', '~D'], answer: 2, why: 'The destructor is not virtual, so `delete p` uses the pointer type B: only `~B` runs and the D part is never destroyed. Declaring `virtual ~B()` would give `~D ~B`.' },
      { q: 'A base constructor `A() { init(); }` calls `virtual void init()`. `class B : public A` overrides `init()`. What happens for `B b;`?', options: ['B::init runs', 'A::init runs', 'Compile error', 'Both run'], answer: 1, why: 'While the base part is under construction, the object is only an `A` and its vptr points to A\'s vtable, so `A::init` runs. Verified by running it.' },
      { q: 'Which statement about an abstract class is TRUE?', options: ['It cannot have any data members', 'You cannot create objects of it, but you can have pointers to it', 'It must contain only pure virtual functions', 'It cannot have constructors'], answer: 1, why: 'A class with at least one pure virtual function is abstract: no objects, but base pointers and references are exactly how it is used. It may have data members, constructors and normal functions.' },
      { q: '`class A { public: virtual void f() const {cout<<"A";} }; class B : public A { public: void f() {cout<<"B";} }; B b; A* p = &b; p->f();` prints:', options: ['B', 'A', 'Compile error', 'Nothing'], answer: 1, why: '`f()` and `f() const` are different signatures, so B::f does not override. The virtual call through `A*` finds A::f. Using `override` would have turned this into a compile error. Verified: output is `A B` for `p->f(); b.f();`.' },
      { q: '`class A { public: virtual void f(int x = 10){cout<<"A"<<x;} }; class B : public A { public: void f(int x = 20) override {cout<<"B"<<x;} }; B b; A* p = &b; p->f();` prints:', options: ['A10', 'B20', 'B10', 'A20'], answer: 2, why: 'The body is chosen at run time (B), but the default argument is chosen at compile time from the pointer type A (10). Output `B10`. Verified.' },
      { q: 'Which cast checks the real type at run time and returns nullptr on failure for pointers?', options: ['static_cast', 'reinterpret_cast', 'const_cast', 'dynamic_cast'], answer: 3, why: 'Only `dynamic_cast` performs a run-time type check (using the vtable). It needs a polymorphic base. `static_cast` and `reinterpret_cast` trust the programmer, and `const_cast` only changes constness.' }
    ] },
    { t: 'recap', items: ["**Run-time polymorphism**: one call through a base pointer or reference runs different code depending on the real object. Compile-time polymorphism (overloading, templates) is decided by the compiler.", "Without `virtual`, the call is bound **early** by the pointer type. With `virtual`, it is bound **late** by the object type. Plain objects and by-value copies (slicing) always use their own class.", "**Overriding** needs the same signature (including `const`) and a virtual base function. Add `override` so the compiler catches near misses; `final` forbids further overriding.", "Default arguments and access control are decided at compile time from the pointer type, even in virtual calls.", "The compiler builds one **vtable** per class (array of function addresses) and puts a hidden **vptr** in each object, set by the constructor. A virtual call = read vptr, index vtable, jump. Cost: one pointer per object.", "A **pure virtual** function (`= 0`) makes the class **abstract**: no objects, derived classes must override or stay abstract. A pure virtual may still have a body.", "Give base classes a **virtual destructor**; otherwise `delete base_ptr` runs only the base destructor and leaks the derived part.", "In constructors and destructors, virtual calls resolve to the class currently being built or destroyed. Calling a pure virtual there crashes.", "**RTTI**: `typeid` reports the real type for polymorphic classes; `dynamic_cast` is the safe downcast (nullptr or `bad_cast`); `static_cast` is unchecked; `const_cast` changes constness; `reinterpret_cast` reinterprets raw bits."] }
  ]
};
