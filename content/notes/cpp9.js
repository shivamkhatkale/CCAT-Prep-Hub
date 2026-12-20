export default {
  id: 'cpp9',
  title: 'Scope, hiding and inheritance',
  kicker: 'C++ Programming · Day 9',
  tagline: "Where a name is visible, how a child class inherits from a parent, in what order objects are built and destroyed, and how the dreaded diamond is solved.",
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is inheritance, and why do we need it?' },
    { t: 'p', text: "Imagine writing classes for `Student`, `Teacher` and `Clerk`. All three have a name, an age and an ID. Without inheritance you would copy those same members into every class. When something changes (say, the ID format), you must fix it in three places and you will forget one." },
    { t: 'p', text: "**Inheritance** lets you write the shared part **once**, in a **base class** (also called parent or super class). Other classes are then declared **derived** from it (child or sub class). A derived class automatically gets the base class's members and may add its own. It is the \"is-a\" relationship: a Student **is a** Person, a Book **is a** Product." },
    { t: 'analogy', title: 'Think of a family business and the family name', text: "A child is born with the family surname, the family house rules and the family recipes. The child did not write them; they were passed down. The child can add new skills of its own, and may even change a recipe a little. In C++ the derived class gets the base members for free, adds new ones, and can **redefine** some. But a child may not open the parents' locked cupboard unless the parents allow it.", map: [['base class `Person`', 'the parents'], ['derived class `Employee`', 'the child'], ['inherited members', 'surname and house rules'], ['`private` base members', "the parents' locked cupboard"], ['`protected` base members', 'family-only information']] },
    { t: 'code', title: 'The smallest inheritance example', code: `class Person {
    string name;
public:
    Person(string n) : name(n) {
        cout << "Person(" << name << ") ";
    }
    ~Person() { cout << "~Person "; }
    string getName() const { return name; }
};
class Emp : public Person {              // Emp is-a Person
    double sal;
public:
    Emp(string n, double s) : Person(n), sal(s) {
        cout << "Emp ";
    }
    ~Emp() { cout << "~Emp "; }
    void show() const {
        cout << getName() << ":" << sal << " ";
    }
};
int main() {
    Emp e("Asha", 5000);
    e.show();
    cout << endl;
}`, out: 'Person(Asha) Emp Asha:5000 \n~Emp ~Person', explain: ["`class Emp : public Person` says \"Emp inherits from Person\". The word `public` is the **mode of inheritance** (section 4).", "`Person(n)` after the colon is the **base initializer**: it chooses which base-class constructor builds the Person part.", "Construction goes **base first, then derived** (`Person`, then `Emp`). Destruction goes the other way round (`~Emp`, then `~Person`).", "`Emp` reaches the name only through `getName()`, because `name` is private in `Person`."] },
    { t: 'diagram', kind: 'memory', title: 'Inside an Emp object: the Person part comes first', caption: "A derived object literally contains a base-class part, followed by its own members. That is why a base-class pointer can see the first part.", cells: [{ name: 'Person::name', val: '"Asha"', addr: 'base part', tone: 'g' }, { name: 'Emp::sal', val: '5000', addr: 'derived part', tone: 'b' }] },
    { t: 'p', text: "**Reuse** is the first gain. The second is that a derived object can be used **wherever a base object is expected**, which is the foundation of polymorphism (next topic). The third is that you extend existing, tested code without editing it." },

    { t: 'h', text: 'Scope: where is a name visible?' },
    { t: 'p', text: "Before inheritance can make sense you need **scope**. The scope of a name is the region of the program where that name can be used. C++ has several kinds, from small to large." },
    { t: 'table', title: 'Kinds of scope in C++', head: ['Scope', 'Where the name lives', 'Example'], rows: [['Block', 'Between a pair of `{ }`', '`int temp` inside a `while` body'], ['Function', 'The whole function body (labels and parameters)', '`int num1` inside `main`'], ['Prototype', 'Only inside the parentheses of a function declaration', '`void sum(int num1, int num2);` the names are forgotten after `;`'], ['Class', 'Inside the class braces and its member functions', 'A data member such as `int num3;`'], ['Namespace', 'Inside a named `namespace { }`', '`ntest::num4`'], ['File', 'This one source file only', '`static int num5;` at global level'], ['Program (global)', 'Every file of the program', '`int num6;` at global level']] },
    { t: 'p', text: "The rule that decides which variable a name means is simple: the compiler looks in the **innermost** scope first, then moves outward, and stops at the **first** match. An inner declaration therefore **hides** (shadows) an outer one with the same name. It does not delete or change the outer one." },
    { t: 'code', title: 'The innermost name wins; :: reaches the global one', code: `int x = 1;                  // global
class K2 {
public:
    int x = 30;             // class scope
    void f() {
        int x = 40;         // block scope hides the member
        cout << x << " " << this->x << " " << ::x << endl;
    }
};
int main() {
    K2 k;
    k.f();
    int x = 5;              // function scope
    {
        int x = 6;          // inner block hides it
        cout << x;
    }
    cout << x << ::x << endl;
}`, out: '40 30 1\n651', explain: ["Inside `f`: plain `x` is the local 40; `this->x` is the member 30; `::x` (nothing before `::`) is the global 1.", "In `main`, the inner block's `x` prints 6. After the block ends, the outer `x` (5) is visible again, and `::x` is the global 1.", "Same names, different boxes in memory. Shadowing never changes the hidden variable."] },
    { t: 'diagram', kind: 'layers', title: 'Name lookup: innermost first, outward until found', width: 440, layers: [{ t: 'Block scope', sub: 'int x = 6;   <- found here, stop', tone: 'g', note: '1st look' }, { t: 'Function scope', sub: 'int x = 5;', tone: 'b', note: '2nd' }, { t: 'Class scope', sub: 'data member x', tone: 'y', note: '3rd' }, { t: 'Namespace / file scope', sub: 'static or namespace x', tone: 'p', note: '4th' }, { t: 'Global (program) scope', sub: 'int x = 1;   reach it with ::x', tone: 'r', note: 'last' }] },
    { t: 'remember', title: 'The scope resolution operator ::', items: ["`::x` means the **global** `x`, whatever local names exist.", "`ClassName::member` names a member of a class (also used to define member functions outside the class).", "`Namespace::name` reaches into a namespace, e.g. `std::cout`.", "`Base::name` inside a derived class reaches the **base** version of a member."] },
    { t: 'trap', title: "Variables with the same name in different scopes are not the same variable", text: "`int x = 5; { int x = 6; } cout << x;` prints 5, because the inner `x` was a different variable that died at the closing brace. A question may also assign to an inner variable and expect you to say the outer one changed. It does not. Draw separate boxes for each declaration." },

    { t: 'h', text: 'Types of inheritance' },
    { t: 'p', text: "The syntax is `class Derived : access-mode Base`. By how the classes are connected, we get several shapes. All of them are built from the same simple idea: a class lists its bases after the colon." },
    { t: 'diagram', kind: 'tree', title: 'Single, multilevel and hierarchical inheritance', caption: "Lines join a base class (parent, top) to its derived classes (children, below). Pet is the base; Dog and Cat both inherit from Pet (hierarchical); Pup inherits from Dog, which inherits from Pet (multilevel).", root: { v: 'Pet', tone: 'p', note: 'base', ch: [{ v: 'Dog', tone: 'b', ch: [{ v: 'Pup', tone: 'g', note: 'multilevel' }] }, { v: 'Cat', tone: 'b', note: 'hierarchical' }] } },
    { t: 'table', head: ['Type', 'Shape', 'Example'], rows: [['**Single**', 'One base, one derived', '`class B : public A`'], ['**Multilevel**', 'A chain: grandparent -> parent -> child', '`class C : public B`, where `B : public A`'], ['**Hierarchical**', 'One base, many derived classes', '`B : public A` and `C : public A`'], ['**Multiple**', 'One derived class with **two or more** bases', '`class D : public B, public C`'], ['**Hybrid**', 'A mix of the above (the diamond is the famous one)', 'B and C from A, then D from B and C']] },
    { t: 'p', text: "How big is a derived object? It contains **all** the non-static data of its bases plus its own. For `A { int a; }`, `B : A { int b; }`, `C : B { int c; }` the sizes are 4, 8 and 12. For multiple inheritance `R : P, Q { int r; }` with `int p` and `int q`, the size is 12." },
    { t: 'code', title: 'Object size grows with every level', code: `class A { public: int a; };
class B : public A { public: int b; };
class C : public B { public: int c; };
class P { public: int p; };
class Q { public: int q; };
class R : public P, public Q { public: int r; };
int main() {
    cout << sizeof(A) << sizeof(B) << sizeof(C);
    cout << " " << sizeof(R) << endl;
}`, out: '4812 12', explain: ["Each level adds one int: 4, then 8, then 12.", "`R` holds `p`, `q` and `r`: 12 bytes. Member functions never add to the size."] },

    { t: 'h', text: 'Access specifiers and the three modes of inheritance' },
    { t: 'p', text: "Two different things use the same three keywords, which confuses everyone. Keep them apart." },
    { t: 'compare', cols: [{ title: 'Access specifier', tone: 'b', items: ['Written **inside** a class before members.', '`public:`, `protected:`, `private:`', 'Decides who may see **that member**.'] }, { title: 'Mode of inheritance', tone: 'g', items: ['Written on the **class line** after the colon.', '`class D : public B`', 'Decides how the inherited members\' access is **limited** in the derived class.', 'Default is **private** for `class` (and **public** for `struct`).'] }] },
    { t: 'table', title: 'Who can access what (members declared in the same class)', head: ['Member is...', 'Same class', 'Derived class', 'Outside code'], rows: [['`public`', 'Yes', 'Yes', 'Yes'], ['`protected`', 'Yes', 'Yes', 'No'], ['`private`', 'Yes', '**No**', 'No']] },
    { t: 'p', text: "The mode of inheritance then **caps** the access of the inherited members. The mode can only **tighten** access, never widen it. Private members of the base are always **inherited** (they take space in the object) but are **never accessible** from the derived class by name." },
    { t: 'table', title: 'Access of inherited members inside the derived class', head: ['Base member', 'public mode gives', 'protected mode gives', 'private mode gives'], rows: [['`public`', '**public**', '**protected**', '**private**'], ['`protected`', '**protected**', '**protected**', '**private**'], ['`private`', 'not accessible', 'not accessible', 'not accessible']] },
    { t: 'diagram', kind: 'flow', title: 'Reading the table: the mode is a ceiling', caption: 'Public base members under a protected mode become protected; under a private mode they become private.', dir: 'h', cols: 3, nodes: [{ t: 'Base: public pu', sub: 'open to everyone', tone: 'g' }, { t: 'class D : protected B', sub: 'ceiling = protected', tone: 'y', in: 'inherit' }, { t: 'D sees pu as protected', sub: 'outside code: blocked', tone: 'r', in: 'result' }] },
    { t: 'code', title: 'What each mode lets the derived class and outside code do', code: `class B {
public:    int pu = 1;
protected: int pr = 2;
private:   int pv = 3;
};
class D1 : public B    { public: int f() { return pu + pr; } };
class D2 : protected B { public: int f() { return pu + pr; } };
class D3 : private B   { public: int f() { return pu + pr; } };
int main() {
    D1 a; D2 b; D3 c;
    cout << a.pu << a.f() << b.f() << c.f() << endl;
}`, out: '1333', explain: ["Inside every derived class, `pu` and `pr` are reachable (1 + 2 = 3), whatever the mode. Only `pv` is out of reach.", "From **outside**, only `a.pu` compiles. `b.pu` (protected mode) and `c.pu` (private mode) are errors.", "So `a.pu` prints 1, and the three `f()` calls print 3 each: `1333`."] },
    { t: 'code', title: 'Illegal accesses (shown, not run)', noRun: true, code: `class B {
public: int pu = 1;
protected: int pr = 2;
private: int pv = 3;
};
class D1 : public B {
public: int f() { return pv; }   // ERROR: pv is private
};
class D2 : protected B { };
class D3 : private B { };
class D4 : public D3 {
public: int g() { return pu; }   // ERROR: pu private in D3
};
int main() {
    D1 a;  a.pr;       // ERROR: pr is protected
    D2 b;  b.pu;       // ERROR: pu is protected in D2
    B* p = new D3;     // ERROR: B is a private base of D3
}`, explain: ["Every error line is deliberate; I compiled them one by one and the compiler gave \"private member\", \"protected member\" and \"cannot cast to its private base class\".", "The last line shows another effect of private/protected modes: you may **not** treat the object as a `B*` from outside, because the \"is-a\" relationship is hidden."] },
    { t: 'trap', title: "Default mode: class is private, struct is public", text: "`class D : B {}` is **private** inheritance, and `struct E : B {}` is public. A question with `class Employee : Person` (no keyword) and then `emp.getName()` called from `main` is a compile error, because `getName` became private in `Employee`. Also remember a **protected** member is still hidden from `main()`; only the derived class's own functions can use it." },
    { t: 'tip', title: 'Which mode should I use?', text: "Almost always **public**: it models \"is-a\" and keeps the interface intact. Private inheritance models \"implemented in terms of\" (a rare use), and protected is rarer still. In the exam, remember one sentence: the mode can only make access **tighter**." },
    { t: 'code', title: 'Using a private member through a public getter', code: `class A {
    int pv = 7;
public:
    int getPv() const { return pv; }
};
class B : public A {
public:
    int twice() const { return getPv() * 2; }
};
int main() {
    B b;
    cout << b.twice() << " " << sizeof(B) << endl;
}`, out: '14 4', explain: ["`pv` is private in `A`, so `B` cannot name it. But it **is** in the object (that is why `sizeof(B)` is 4 even though B declares nothing).", "`B` reaches it through the public getter. Another route is to declare `B` a `friend` of `A`, but the getter is cleaner."] },
    { t: 'remember', title: 'What is NOT inherited', items: ["**Constructors** and the **destructor**: each class has its own.", "The **copy constructor** and **copy assignment**: a derived class gets its own versions (generated or written).", "**Friend functions**: friendship is not inherited.", "The **private members** are inherited into the object but are not accessible by name."] },

    { t: 'h', text: 'Constructor and destructor order in inheritance' },
    { t: 'p', text: "An object is built **from the inside out**. Before the derived class's constructor body runs, its base part must exist and be ready. So the base constructor runs **first**. Destruction reverses this: the derived part is dismantled first, then the base, like taking apart a Russian doll." },
    { t: 'code', title: 'Three levels: build up, tear down', code: `class A { public: A(){cout<<"A ";} ~A(){cout<<"~A ";} };
class B : public A {
public: B(){cout<<"B ";} ~B(){cout<<"~B ";}
};
class C : public B {
public: C(){cout<<"C ";} ~C(){cout<<"~C ";}
};
int main() {
    C c;
    cout << "| ";
}`, out: 'A B C | ~C ~B ~A', explain: ["`C c;` runs constructors from the root down: `A`, then `B`, then `C`.", "At the closing brace, destructors run in the exact reverse: `~C`, `~B`, `~A`."] },
    { t: 'diagram', kind: 'seq', title: 'Construction goes down, destruction comes back up', actors: ['A part', 'B part', 'C part'], step: 44, msgs: [{ from: 0, to: 0, t: 'A() runs' }, { from: 0, to: 1, t: 'then B() runs' }, { from: 1, to: 2, t: 'then C() runs' }, { from: 2, to: 1, t: '~C() first', dashed: true }, { from: 1, to: 0, t: '~B(), then ~A() last', dashed: true }] },
    { t: 'h3', text: 'Which base constructor is called?' },
    { t: 'p', text: "By default the compiler calls the base class's **no-argument** (default) constructor. If you want a different one, name it in the **member initializer list** of your constructor. This is the only place you can do it. If the base has **no** default constructor and you do not name one, the program does not compile." },
    { t: 'code', title: 'Choosing the base constructor', code: `class Base {
public:
    Base()      { cout << "Base() "; }
    Base(int x) { cout << "Base(" << x << ") "; }
};
class Der : public Base {
public:
    Der()      { cout << "Der() "; }            // implicit Base()
    Der(int x) : Base(x) { cout << "Der(" << x << ") "; }
};
class Der2 : public Base {
public:
    Der2(int x) { cout << "Der2(" << x << ") "; }   // implicit Base()
};
int main() {
    Der a;     cout << endl;
    Der b(5);  cout << endl;
    Der2 c(7); cout << endl;
}`, out: 'Base() Der() \nBase(5) Der(5) \nBase() Der2(7)', explain: ["`Der b(5)` forwards `x` to `Base(x)` through the initializer list, so `Base(5)` runs.", "`Der2(int)` does **not** mention Base, so the compiler silently calls `Base()`, even though an `int` was available. Many learners expect `Base(7)`; that is wrong."] },
    { t: 'code', title: 'Members are built before the constructor body', code: `class Eng { public: Eng(){cout<<"Eng ";} ~Eng(){cout<<"~Eng ";} };
class Whl { public: Whl(){cout<<"Whl ";} ~Whl(){cout<<"~Whl ";} };
class Veh { public: Veh(){cout<<"Veh ";} ~Veh(){cout<<"~Veh ";} };
class Car : public Veh {
    Eng e;
    Whl w;
public:
    Car() { cout << "Car "; }
    ~Car() { cout << "~Car "; }
};
int main() {
    Car c;
    cout << "| ";
}`, out: 'Veh Eng Whl Car | ~Car ~Whl ~Eng ~Veh', explain: ["Full order for one object: **base class first**, then **member objects in the order they are declared in the class**, then the constructor's own body.", "Destruction is exactly reversed: body, members in reverse order, then the base.", "The order in the initializer list does **not** matter; only the declaration order does."] },
    { t: 'code', title: 'Several bases: declaration order decides', code: `class A { public: A(){cout<<"A ";} };
class B { public: B(){cout<<"B ";} };
class C : public B, public A {
public: C(){cout<<"C ";}
};
class D : public A, public B {
public: D() : B(), A() { cout << "D "; }   // list order ignored
};
int main() {
    C c;
    cout << endl;
    D d;
    cout << endl;
}`, out: 'B A C \nA B D', explain: ["`C` lists `B` first in `class C : public B, public A`, so `B` is built first.", "In `D`, the initializer list says `B(), A()`, but the **class line** says `A, B`, so `A` is built first. The compiler follows the class line."] },
    { t: 'code', title: 'Copy constructor: the base is not copied automatically', code: `class A {
public:
    A() {}
    A(const A&) { cout << "A-copy "; }
};
class B : public A {
public:
    B() {}
    B(const B& o) : A(o) { cout << "B-copy "; }  // calls A's copy
};
class C : public A {
public:
    C() {}
    C(const C& o) { cout << "C-copy "; }   // forgot A(o)
};
int main() {
    B b;  B b2 = b;
    cout << endl;
    C c;  C c2 = c;
    cout << endl;
}`, out: 'A-copy B-copy \nC-copy', explain: ["If you write your own copy constructor, you **must** pass the object to the base's copy constructor (`A(o)`) yourself.", "In `C`, nothing is said about `A`, so the compiler calls `A()`, the **default** constructor, and the A part is **not copied**. A silent bug."] },
    { t: 'trap', title: "Base class with no default constructor", text: "`class A { public: A(int){} }; class B : public A { public: B(){} };` is a **compile error**: \"constructor for B must explicitly initialize the base class A\". The fix is `B() : A(0) {}`. Also, a derived class with no constructor at all gets a default one that calls the base default constructor; if there is none, that one fails too." },

    { t: 'h', text: 'Name hiding versus overriding' },
    { t: 'p', text: "What happens when the derived class defines a member with the **same name** as one in the base? The derived name **hides** every base member of that name, whatever its parameters. Hiding is about **names** and **scopes**, not about signatures." },
    { t: 'code', title: 'A derived show() hides all base show()s', code: `class A {
public:
    void show()      { cout << "A::show "; }
    void show(int x) { cout << "A::show(int) "; }
    void only()      { cout << "A::only "; }
};
class B : public A {
public:
    void show() { cout << "B::show "; }
};
int main() {
    B b;
    b.show();         // B's version
    b.A::show();      // reach the hidden base version
    b.A::show(3);     // the other hidden overload
    b.only();         // not hidden, plain inheritance
    cout << endl;
}`, out: 'B::show A::show A::show(int) A::only', explain: ["`b.show()` finds `show` first in `B`, so the search stops there.", "`b.A::show()` uses the scope resolution operator to look inside `A` explicitly.", "`b.show(3)` would **not compile**: `B::show()` hid the whole family, including `show(int)`. (I compiled it: \"too many arguments to function call\".) Add `using A::show;` inside `B` to bring the base overloads back."] },
    { t: 'p', text: "Hiding of **data** works the same way. If both classes have an `int v`, a derived object contains **two** separate variables. Plain `v` in the derived class means the derived one; use `Base::v` for the other." },
    { t: 'code', title: 'Two different v variables in one object', code: `class A { public: int v = 1; };
class B : public A {
public:
    int v = 2;
    void show() {
        cout << v << A::v << this->v << endl;
    }
};
int main() {
    B b;
    b.show();
    cout << b.v << b.A::v << sizeof(b) << endl;
}`, out: '212\n218', explain: ["In `show`: `v` is B's (2), `A::v` is the base's (1), `this->v` is B's again (2): `212`.", "`sizeof(b)` is 8: **both** ints exist inside the object. Hiding does not remove the base member, it only hides the name."] },
    { t: 'compare', cols: [{ title: 'Hiding (non-virtual)', tone: 'y', items: ['Same name in derived class.', 'Decided at **compile time** by the **type of the variable or pointer**.', '`A* p = &b; p->f()` calls **A::f**.', 'No `virtual` keyword.'] }, { title: 'Overriding (virtual)', tone: 'g', items: ['Same name **and signature**, base function is `virtual`.', 'Decided at **run time** by the **type of the real object**.', '`A* p = &b; p->f()` calls **B::f**.', 'The topic of the next lesson.'] }] },
    { t: 'code', title: 'A base pointer and a hidden function', code: `class A { public: void f() { cout << "A "; } };
class B : public A { public: void f() { cout << "B "; } };
int main() {
    B b;
    A* p = &b;
    p->f();         // pointer type A -> A::f
    B* q = &b;
    q->f();         // pointer type B -> B::f
    A& r = b;
    r.f();          // reference type A -> A::f
    cout << endl;
}`, out: 'A B A', explain: ["Without `virtual`, the compiler decides which `f` to call from the **declared type** of `p`, `q`, `r`, even though all three refer to the same object `b`.", "This surprise is exactly what `virtual` fixes in the next topic."] },
    { t: 'h3', text: 'Assignment and inheritance (a quick check)' },
    { t: 'p', text: "The compiler-made `operator=` of a derived class **also** calls the base's `operator=` for the base part. But if you write your own `operator=` in the derived class and forget to call the base one, the base part is **not assigned**, just like with the copy constructor." },
    { t: 'code', title: 'Which assignment runs?', code: `class A {
public:
    A& operator=(const A&) { cout << "A= "; return *this; }
};
class B : public A { public: int x; };       // generated operator=
class C : public A {
public:
    C& operator=(const C&) { cout << "C= "; return *this; }
};
int main() {
    B b1, b2;
    b1 = b2;
    cout << endl;
    C c1, c2;
    c1 = c2;
    cout << endl;
}`, out: 'A= \nC=', explain: ["`B` has no user-written assignment, so the generated one calls `A::operator=` for the A part.", "`C` replaced it with its own and never calls `A::operator=`, so only `C=` appears: the A part was skipped."] },

    { t: 'h', text: 'Multiple inheritance and the diamond problem' },
    { t: 'p', text: "A class can have **more than one** base: `class R : public P, public Q`. It then contains a sub-object of each base. That is useful (a `Teaching Assistant` is both a `Student` and an `Employee`), but it creates a new kind of trouble: **ambiguity**." },
    { t: 'code', title: 'Same function name in two bases', code: `class P { public: void who() { cout << "P "; } };
class Q { public: void who() { cout << "Q "; } };
class R : public P, public Q {
public:
    void who() { P::who(); Q::who(); cout << "R "; }
};
int main() {
    R r;
    r.who();          // R's own version
    r.P::who();       // choose explicitly
    cout << endl;
}`, out: 'P Q R P', explain: ["If `R` had **no** `who()` of its own, `r.who()` would be an error: \"member who found in multiple base classes\". The compiler refuses to guess.", "The cure is to qualify the name (`r.P::who()`), or write a `who()` in `R` that decides, like the one above."] },
    { t: 'p', text: "The big trouble is the **diamond**. Suppose `B` and `C` both inherit from `A`, and then `D` inherits from **both** `B` and `C`. Drawn on paper, the four classes form a diamond." },
    { t: 'diagram', kind: 'tree', title: 'The diamond: A is reached by two paths', caption: "D inherits A once through B and once through C. The tree draws A twice because D really contains two A sub-objects.", root: { v: 'D', tone: 'r', ch: [{ v: 'B', tone: 'b', ch: [{ v: 'A', tone: 'y', note: 'copy 1' }] }, { v: 'C', tone: 'b', ch: [{ v: 'A', tone: 'y', note: 'copy 2' }] }] } },
    { t: 'p', text: "Because `D` is built from `B` **and** `C`, and each of them contains its own `A`, a `D` object holds **two complete copies of A**. Three problems follow:" },
    { t: 'list', items: ["**Duplicate data**: the data members of `A` exist twice, so the object is bigger.", "**Ambiguity**: `d.a` could mean either copy, so the compiler gives an error.", "**Duplicate construction**: `A`'s constructor and destructor run **twice** for one `D` object."] },
    { t: 'code', title: 'The diamond in action', code: `class A { public: int a; A(){ cout << "A "; } };
class B : public A { public: int b; B(){ cout << "B "; } };
class C : public A { public: int c; C(){ cout << "C "; } };
class D : public B, public C {
public:
    int d;
    D() { cout << "D "; }
};
int main() {
    D o;
    cout << endl;
    o.B::a = 10;
    o.C::a = 100;      // a different variable!
    cout << o.B::a << " " << o.C::a << " " << sizeof(D) << endl;
}`, out: 'A B A C D \n10 100 20', explain: ["`A` is constructed **twice**: once for the `B` branch, once for the `C` branch: `A B A C D`.", "There are two independent `a` variables, 10 and 100. Plain `o.a = 5;` would not compile: \"non-static member a found in multiple base-class subobjects\".", "`sizeof(D)` is 20: `a, b` (8) + `a, c` (8) + `d` (4)."] },
    { t: 'diagram', kind: 'memory', title: 'Memory layout of D without virtual inheritance', caption: "Two copies of A's data: one inside the B part and one inside the C part.", cells: [{ name: 'B::A::a', val: '10', addr: 'offset 0', tone: 'y' }, { name: 'B::b', val: '1', addr: 'offset 4', tone: 'b' }, { name: 'C::A::a', val: '100', addr: 'offset 8', tone: 'y' }, { name: 'C::c', val: '2', addr: 'offset 12', tone: 'b' }, { name: 'D::d', val: '3', addr: 'offset 16', tone: 'g' }] },
    { t: 'h3', text: 'Solution: virtual inheritance' },
    { t: 'p', text: "Write the word `virtual` where `B` and `C` inherit from `A`. This tells the compiler: \"if a more-derived class collects me from several paths, keep **only one shared A**.\" Now `D` contains a single `A` sub-object that both `B` and `C` share." },
    { t: 'code', title: 'virtual base class: one shared A', code: `class A { public: int a; A(){ cout << "A "; } };
class B : virtual public A { public: int b; B(){ cout << "B "; } };
class C : virtual public A { public: int c; C(){ cout << "C "; } };
class D : public B, public C {
public:
    int d;
    D() { cout << "D "; }
};
int main() {
    D o;
    o.a = 5;                  // no ambiguity any more
    cout << o.a << " " << o.B::a << endl;
}`, out: 'A B C D 5 5', explain: ["`A` is now built **once**, first, then `B`, `C`, `D`.", "`o.a`, `o.B::a` and `o.C::a` all name the same single variable: no ambiguity.", "The price: the compiler adds hidden pointers (like a vptr) so `B` and `C` can find the shared `A`, making the object slightly larger and access slightly slower."] },
    { t: 'diagram', kind: 'memory', title: 'Memory layout of D with virtual inheritance', caption: "B and C each carry a hidden link (vbptr) to the single shared A at the end. The exact order is compiler-dependent; the idea is one A.", cells: [{ name: 'B part', val: 'vbptr, b', addr: '', tone: 'b' }, { name: 'C part', val: 'vbptr, c', addr: '', tone: 'b' }, { name: 'D::d', val: '4', addr: '', tone: 'g' }, { name: 'shared A', val: 'a = 5', addr: 'only one', tone: 'y' }], arrows: [{ from: 0, to: 3, label: 'B finds A' }, { from: 1, to: 3, label: 'C finds A', cls: 'dash' }] },
    { t: 'p', text: "One special rule: with a virtual base, the **most derived class** (here `D`) is responsible for constructing `A`. If `A` has no default constructor, `D`'s initializer list must name it directly, and the `A(...)` calls from `B` and `C` are ignored." },
    { t: 'code', title: 'The most-derived class builds the virtual base', code: `class A {
public:
    A(int x) { cout << "A(" << x << ") "; }
    A()      { cout << "A() "; }
};
class B : virtual public A { public: B() : A(1) { cout << "B "; } };
class C : virtual public A { public: C() : A(2) { cout << "C "; } };
class D : public B, public C {
public:
    D() : A(9) { cout << "D "; }
};
int main() {
    D o;
    cout << endl;
}`, out: 'A(9) B C D', explain: ["Only `D`'s call `A(9)` is used. The `A(1)` in `B` and `A(2)` in `C` are ignored when they are built as part of a `D`.", "If `D` did not name `A`, the compiler would call `A()`: the default constructor, not `A(1)`."] },
    { t: 'trap', title: "Two ways to fix the diamond, two different results", text: "**Scope resolution** (`o.B::a`) only removes the ambiguity: the object **still has two copies** of A, and A's constructor still runs twice. **virtual inheritance** removes the duplicate itself: one A, one construction. A question that asks \"how many copies of `a` does `D` have\" has the answer **2** without `virtual` and **1** with it." },

    { t: 'h', text: 'Association, composition and aggregation: the has-a relationship' },
    { t: 'p', text: "Inheritance models **is-a**. A different relationship is **has-a**: a Car **has an** Engine. You do not inherit here; you simply put an object of one class **inside** another as a data member. This general idea is called **association**." },
    { t: 'compare', cols: [{ title: 'Inheritance (is-a)', tone: 'b', items: ['`class Car : public Vehicle`', 'A Car **is a** Vehicle.', 'Derived gets base members as its own.', 'Use when one type is a **kind of** another.'] }, { title: 'Association (has-a)', tone: 'g', items: ['`class Car { Engine e; };`', 'A Car **has an** Engine.', 'Engine is a **part**, reached as `e`.', 'Use when one thing is **made of** another.'] }] },
    { t: 'p', text: "Association has two stronger forms, depending on **who owns the lifetime** of the part." },
    { t: 'table', head: ['Form', 'Meaning', 'Lifetime', 'Example'], rows: [['**Composition**', 'The part **cannot exist** without the whole', 'Part is born and dies with the whole (tight coupling)', 'Human has a Heart; Car has an Engine built inside it'], ['**Aggregation**', 'The part **can exist** on its own', 'Part outlives the whole (loose coupling)', 'Department has Faculty; the faculty still exist if the department closes']] },
    { t: 'p', text: "In code, composition usually stores the part **by value** as a member, so the compiler creates and destroys it with the whole. Aggregation usually stores a **pointer or reference** to a part that was created somewhere else." },
    { t: 'code', title: 'Composition versus aggregation in code', code: `class Engine {
public:
    Engine() { cout << "Engine "; }
    ~Engine() { cout << "~Engine "; }
};
class Faculty {
public:
    Faculty() { cout << "Faculty "; }
    ~Faculty() { cout << "~Faculty "; }
};
class Car {
    Engine e;                    // composition: member by value
public:
    Car() { cout << "Car "; }
    ~Car() { cout << "~Car "; }
};
class Dept {
    Faculty* f;                  // aggregation: points outside
public:
    Dept(Faculty* f) : f(f) { cout << "Dept "; }
    ~Dept() { cout << "~Dept "; }
};
int main() {
    Faculty fac;                 // lives on its own
    { Dept d(&fac); cout << "| "; }      // dept closes
    cout << "| ";
    { Car c; cout << "| "; }    // car and engine die together
    cout << endl;
}`, out: 'Faculty Dept | ~Dept | Engine Car | ~Car ~Engine \n~Faculty', explain: ["The `Dept` was destroyed (`~Dept`), but `fac` was **not**: aggregation does not own the part. `~Faculty` appears only at the very end of `main`.", "The `Car` builds its `Engine` first, and when the car is destroyed the engine goes with it (`~Car ~Engine`): composition.", "So the question to ask is: \"if I destroy the whole, does the part also die?\" Yes means composition, no means aggregation."] },
    { t: 'diagram', kind: 'flow', title: 'Choosing a relationship', caption: 'Use this three-question check in an exam.', dir: 'v', nodes: [{ t: 'Is X a kind of Y?', sub: 'Student is a Person', tone: 'b' }, { t: 'Yes: inheritance', sub: 'class X : public Y', tone: 'g', in: 'yes' }, { t: 'No: does X have a Y inside it?', sub: 'Car has an Engine', tone: 'y', in: 'no' }, { t: 'Y dies with X? composition (member by value). Y lives on? aggregation (pointer)', tone: 'p', in: 'yes' }] },

    { t: 'h', text: 'Slicing, upcasting and what a base can hold' },
    { t: 'p', text: "Because every `Derived` object **is a** `Base` object (it starts with the Base part), C++ lets a derived object stand in for a base one. The reverse is not true: a base object has no derived part, so it cannot fill in for a derived one." },
    { t: 'table', head: ['Statement', 'Allowed?', 'Why'], rows: [['`Base b = d;` (copy a derived object into a base object)', 'Yes, but **slices**', 'Only the Base part is copied; the extra members are lost'], ['`Base* p = &d;` or `Base& r = d;`', 'Yes (**upcasting**)', 'A Derived always contains a Base'], ['`Derived d = b;`', '**No**', 'The Base object lacks the Derived part'], ['`Derived* p = new Base;`', '**No**', 'Pointer would think a Base is a Derived']] },
    { t: 'code', title: 'Slicing: the derived part is cut off', code: `class Base { public: int b = 1; };
class Der : public Base { public: int d = 2; };
int main() {
    Der d;
    Base b = d;                    // copies only the Base part
    cout << sizeof(b) << " " << sizeof(d) << " " << b.b << endl;
    Base* p = &d;                  // upcast: no copy, no cut
    Der* q = static_cast<Der*>(p); // downcast back
    cout << q->d << endl;
}`, out: '4 8 1\n2', explain: ["`b` has only 4 bytes (the Base part); the `d = 2` member has nowhere to live in a `Base`. That is **slicing**.", "A pointer keeps pointing at the full 8-byte object, so nothing is lost. Casting it back with `static_cast` works here because we know the pointer really points at a `Der`."] },
    { t: 'diagram', kind: 'memory', title: 'Base b = d; copies only the first part', caption: "The object d has two parts. The copy b receives the Base part only; the Der part is sliced off.", cells: [{ name: 'd: Base part', val: 'b = 1', addr: 'copied', tone: 'g' }, { name: 'd: Der part', val: 'd = 2', addr: 'NOT copied', tone: 'r' }, { name: 'b: Base part', val: 'b = 1', addr: 'new object', tone: 'g' }], arrows: [{ from: 0, to: 2, label: 'copy' }] },
    { t: 'trap', title: "Deleting a derived object through a base pointer", text: "`Base* q = new Der; delete q;` where `Base` has a **non-virtual** destructor runs only `~Base`: the `Der` destructor is skipped, so anything `Der` owns leaks. I ran it: output was `Base ~Base`, with no `~Der`. The cure (a `virtual` destructor) is explained in the next topic. For now remember: a base pointer sees only the base." },
    { t: 'exam', text: "CCAT likes four things here: (1) **Order of calls**: write constructors top-down and destructors bottom-up, putting member objects (in declaration order) after the base and before the class's own body. (2) **Access**: use the table; the mode can only tighten; private is never accessible; default mode for `class` is private. (3) **Hiding**: same name in the derived class hides all base overloads, and without `virtual` a base pointer calls the base version. (4) **Diamond**: count copies (2 without `virtual`, 1 with) and count constructor calls. Under time pressure, write the class names in a column and tick each call as you go." },
    { t: 'quiz', items: [
      { q: '`class A { A(){cout<<"A ";} ~A(){cout<<"~A ";} }; class B : A {...prints B / ~B}; class C : B {...prints C / ~C}`. All constructors and destructors are public. `C c;` then the block ends. The output is:', options: ['C B A ~A ~B ~C', 'A B C ~C ~B ~A', 'A B C ~A ~B ~C', 'C B A ~C ~B ~A'], answer: 1, why: 'Constructors run from the most-base class down: A, B, C. Destructors run in exact reverse: ~C, ~B, ~A. Verified by running it.' },
      { q: '`class B { public: int pu; };  class D : protected B {};  int main() { D d; d.pu = 1; }`', options: ['Compiles: pu is public', 'Error: pu became protected in D', 'Error: pu became private in D', 'Compiles but gives a warning'], answer: 1, why: 'Under protected inheritance the public members of the base become protected members of the derived class, so `main` cannot access them. Verified: the compiler reports an access error.' },
      { q: 'How many copies of `a` does a `D` object contain if `B` and `C` inherit from `A` normally and `D` inherits from both?', options: ['One', 'Two', 'Three', 'Zero, since a is not inherited'], answer: 1, why: 'Each of B and C carries its own A sub-object, so D has two copies; `o.a` is ambiguous. Making the inheritance `virtual` reduces it to one. Verified by sizeof (20 bytes).' },
      { q: '`class Base { public: int b=1; }; class Der : public Base { public: int d=2; };` `Der d; Base b = d; cout << sizeof(b) << " " << sizeof(d);`', options: ['8 8', '4 4', '4 8', '8 4'], answer: 2, why: '`Base b = d;` copies only the Base part (slicing), so `b` is 4 bytes while `d` remains 8.' },
      { q: '`class A { public: void show(){} void show(int x){} }; class B : public A { public: void show(){} }; B b; b.show(3);`', options: ['Calls A::show(int)', 'Calls B::show with 3', 'Compile error', 'Prints nothing at run time'], answer: 2, why: '`B::show` hides **all** `show` overloads of `A`, so only the zero-argument version is visible: "too many arguments". Fix with `using A::show;` or `b.A::show(3)`.' },
      { q: '`class A { public: A(int){} }; class B : public A { public: B(){} };` What happens?', options: ['A(0) is called automatically', 'Compile error: no default constructor for A', 'Run-time exception', 'Compiles, A is left unconstructed'], answer: 1, why: 'The compiler tries to call `A()`, which does not exist; you must write `B() : A(0) {}`. Verified by compiling.' },
      { q: 'Class `Car` contains an `Engine e;` member and derives from `Veh`. The constructor order for `Car c;` is:', options: ['Car, Veh, Engine', 'Veh, Engine, Car', 'Engine, Veh, Car', 'Engine, Car, Veh'], answer: 1, why: 'Base class first, then the members in declaration order, then the body of the constructor of the class itself. Destruction is the exact reverse. Verified by running it.' },
      { q: 'In which case does the object get destroyed together with the whole that contains it?', options: ['Aggregation, held by a pointer', 'Composition, held as a member by value', 'Association through a reference', 'Inheritance through a base pointer'], answer: 1, why: 'Composition is the case where the part cannot outlive the whole. It is usually a plain member object, so the compiler destroys it with the owner. In aggregation the part lives on independently.' }
    ] },
    { t: 'recap', items: ["**Inheritance** is the is-a relationship: the derived class contains the base part first, then its own members. Constructors, destructors, copy operations and friends are **not** inherited.", "Name lookup goes from the **innermost** scope outward and stops at the first match; `::x` forces the global one; `Base::x` forces the base's.", "The **mode** (`public`, `protected`, `private`) can only **tighten** access to inherited members. Private base members are never accessible by name. Default: `class` -> private, `struct` -> public.", "**Construction order**: base class, then member objects (in declaration order), then own body. Destruction is the exact reverse. With several bases, the order on the class line decides.", "To pick a base constructor use the initializer list `Der(int x) : Base(x)`; otherwise the base **default** constructor is called, and if it does not exist the code does not compile.", "A same-named member in the derived class **hides** every base overload; reach the base one with `Base::name` or `using Base::name;`. Without `virtual`, a base pointer calls the **base** function.", "**Diamond problem**: `D` gets two copies of `A`, ambiguity and double construction. `virtual` inheritance (`B : virtual public A`) gives one shared `A`, built by the most-derived class.", "**Has-a** relations: composition (part dies with the whole, member by value) and aggregation (part lives on, pointer or reference).", "**Slicing**: `Base b = derived;` keeps only the base part. Pointers and references to the base keep the whole object, and deleting through a non-virtual base pointer skips the derived destructor."] }
  ]
};
