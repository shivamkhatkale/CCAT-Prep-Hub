export default {
  id: 'cpp3',
  title: 'Classes and member access',
  kicker: 'C++ Programming · Day 3',
  tagline: 'A class is the blueprint, an object is the building. Learn who may enter which room (public, private, protected), how a member function knows which object called it (this), and what really sits in memory.',
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What is a class and why do we need it?' },
    { t: 'p', text: 'You already know that a `struct` can bundle variables and functions. A **class** is the same bundle, designed for one purpose: to describe a **kind of thing** in your program - a Student, a BankAccount, a Complex number - together with the rules about who may touch its insides.' },
    { t: 'p', text: 'A class has two kinds of members. **Data members** are the variables (they describe the state: roll number, balance). **Member functions** (also called methods) are the actions (they describe the behaviour: deposit, print). The class is a **logical** idea: it uses no memory by itself. An **object** is a real thing made from it, and it gets memory.' },
    { t: 'analogy', title: 'Think of a house plan', text: 'An architect draws one plan. The plan itself is paper: nobody can live in it. A builder uses it to construct ten flats. Each flat has its own furniture (data) but all follow the same layout and have the same switches (functions). Painting flat 3 red does not paint flat 4.', map: [['house plan', 'class (logical, no memory)'], ['each flat', 'object (real, own memory)'], ['furniture in a flat', 'data members (state)'], ['switches and taps', 'member functions (behaviour)'], ['locked rooms vs. hall', 'private vs. public members']] },
    { t: 'code', title: 'A class with data and a function', code: `class Student {
    int roll;                 // data member (private by default)
public:
    void setRoll(int r) { roll = r; }
    void show() { cout << "Roll = " << roll << endl; }
};

int main() {
    Student s1, s2;
    s1.setRoll(11);
    s2.setRoll(22);
    s1.show();
    s2.show();
    return 0;
}`, out: 'Roll = 11\nRoll = 22', explain: ['`roll` has no label, and in a class that means **private**: `main` cannot write `s1.roll = 5;`.', '`public:` opens the section below it: `setRoll` and `show` can be called from anywhere.', 'Both objects use the same functions but keep separate `roll` values.'] },
    { t: 'p', text: 'Classes are also stand-alone components: once written and tested, you can ship them as a library and other programmers use them through the public functions without reading your code. That is the practical reason for hiding the rest.' },

    { t: 'h', text: 'Access specifiers: who can see what' },
    { t: 'p', text: 'An **access specifier** is a label that decides where a member may be used. There are three. A label stays in force until the next label, so one class can have several blocks of each.' },
    { t: 'table', title: 'The three access specifiers', head: ['Specifier', 'Same class', 'Derived (child) class', 'Outside (e.g. main)', 'Typical use'], rows: [['`private` (-)', 'yes', 'no', 'no', 'data members'], ['`protected` (#)', 'yes', 'yes', 'no', 'members meant for child classes'], ['`public` (+)', 'yes', 'yes', 'yes', 'member functions (the interface)']] },
    { t: 'analogy', title: 'Think of a flat in a society', text: 'The living room door is open to guests (public). The bedroom is for the family only (private). The store-room key is shared with your children when they grow up, but still not with guests (protected). A good flat has few public doors and many private rooms.', map: [['living room', 'public'], ['bedroom', 'private'], ['store-room shared with children', 'protected'], ['guest', 'code outside the class']] },
    { t: 'diagram', kind: 'layers', title: 'Visibility from the outside', width: 460, layers: [{ t: 'public', sub: 'main() and everyone can use it', tone: 'g', note: '+' }, { t: 'protected', sub: 'the class itself and its child classes', tone: 'y', note: '#' }, { t: 'private', sub: 'only the class itself (and friends)', tone: 'r', note: '-' }], arrows: true },
    { t: 'p', text: 'The usual design is: **data members private, member functions public**. Outside code then cannot put the object into an invalid state, because every change goes through a function that can check the value first.' },
    { t: 'code', title: 'Private data, public door', code: `class Account {
    int balance;
public:
    Account() { balance = 0; }
    void deposit(int amt) {
        if (amt > 0) balance += amt;
    }
    int getBalance() { return balance; }
};

int main() {
    Account a;
    a.deposit(100);
    a.deposit(-40);                // refused by the check
    cout << a.getBalance() << endl;
    // a.balance = 1000000;       // ERROR: balance is private
    return 0;
}`, out: '100', explain: ['The `-40` deposit is silently ignored by the `if`, so the balance stays 100.', 'The commented-out line would not compile. A compile-time error is far better than a silent bug at run time.'] },
    { t: 'trap', title: 'class vs struct default', text: 'Members of a **class** are private by default; members of a **struct** are public by default. That is the only difference between the two keywords. So `class A { int x; };` followed by `A a; a.x = 1;` is a compile error, while the same code with `struct` works. This single fact appears in CCAT in many disguises.' },
    { t: 'code', title: 'Same body, different default', code: `struct S { int a; };      // a is public
class  C { int a; };      // a is private

int main() {
    S s; s.a = 5;           // fine
    cout << s.a << " " << sizeof(S) << sizeof(C) << endl;
    // C c; c.a = 5;        // ERROR: a is private
    return 0;
}`, out: '5 44', explain: ['`s.a = 5` compiles because struct members are public by default.', 'The two types still have the same size, 4 each: access control is only a compile-time rule and does not change memory.'] },

    { t: 'h', text: 'Defining member functions outside the class' },
    { t: 'p', text: 'Writing every function body inside the class makes it long and messy. The usual style is: **declare** the function inside the class (just the header and a semicolon) and **define** it outside, using the **scope resolution operator `::`** to say which class it belongs to. Think of it as writing the full address: `Complex::show` means "the `show` that belongs to `Complex`".' },
    { t: 'code', title: 'Declaration inside, definition outside', code: `class Complex {
    int real, imag;
public:
    Complex();                     // declaration only
    void accept(int r, int i);
    void show() const;
};

Complex::Complex() { real = imag = 0; }
void Complex::accept(int r, int i) { real = r; imag = i; }
void Complex::show() const {
    cout << real << "+" << imag << "i" << endl;
}

int main() {
    Complex c;
    c.show();
    c.accept(3, 4);
    c.show();
    return 0;
}`, out: '0+0i\n3+4i', explain: ['`Complex::Complex()` is the constructor defined outside: the part before `::` is the class, the part after is the function name.', 'Without `Complex::` the compiler would treat `accept` as an ordinary global function and complain that `real` does not exist.', 'The constructor set both fields to 0, so the first `show` prints `0+0i`.'] },
    { t: 'h3', text: 'The many jobs of ::' },
    { t: 'list', items: ['**Define a member outside its class:** `void Complex::show() { ... }`.', '**Reach a global name hidden by a local one:** `::x` (nothing on the left means "global").', '**Reach a member of a namespace:** `std::cout`, `Ravi::add(2, 3)`.', '**Resolve an ambiguity** when two classes or namespaces have the same member name.'] },
    { t: 'diagram', kind: 'flow', title: 'How the compiler reads Complex::show()', dir: 'h', cols: 4, nodes: [{ t: 'Complex', sub: 'which class?', tone: 'p' }, { t: '::', sub: 'belongs to', tone: 'y', in: 'scope' }, { t: 'show()', sub: 'which member?', tone: 'g', in: 'name' }, { t: 'Inside the class scope', sub: 'real, imag visible', tone: 'b', in: 'body' }] },
    { t: 'h3', text: 'Kinds of member functions' },
    { t: 'p', text: 'Programmers name member functions by what they do. These names are used in exams and interviews.' },
    { t: 'table', head: ['Kind', 'Job', 'Example'], rows: [['Constructor', 'initialises a new object', '`Student()`'], ['Destructor', 'cleans up when the object dies', '`~Student()`'], ['Mutator / setter', 'changes the state', '`setRoll(int)`'], ['Inspector / getter', 'only reads the state, never changes it', '`getRoll() const`'], ['Facilitator', 'provides a service such as input/output', '`display()`, `accept()`']] },

    { t: 'h', text: 'The this pointer: how a function knows its object' },
    { t: 'p', text: 'Here is a puzzle. Two objects `s1` and `s2` share **one** copy of `show()`. When `show()` prints `roll`, how does it know whether to print s1\'s roll or s2\'s?' },
    { t: 'p', text: 'The answer is a hidden extra parameter. When you write `s1.show()`, the compiler quietly turns it into `show(&s1)`, and inside every non-static member function there is a constant pointer called **`this`** that holds the address of the object that made the call. Plain `roll` inside the function really means `this->roll`.' },
    { t: 'diagram', kind: 'seq', title: 's1.setRoll(11) as the compiler sees it', actors: ['main()', 'setRoll (one copy)', 's1 object'], step: 46, msgs: [{ from: 0, to: 1, t: 'setRoll(&s1, 11)', note: 'hidden 1st argument' }, { from: 1, to: 1, t: 'this = &s1' }, { from: 1, to: 2, t: 'this->roll = 11' }, { from: 1, to: 0, t: 'return', dashed: true }] },
    { t: 'p', text: 'You may write `this->` yourself. It is needed in three situations: when a parameter has the **same name** as a data member, when you want to **return the object itself**, and when you pass the object to another function.' },
    { t: 'code', title: 'Why this-> is needed for shadowed names', code: `class T {
    int x;
public:
    T() { x = -1; }
    void bad(int x)  { x = x; }          // sets the parameter to itself
    void good(int x) { this->x = x; }    // member = parameter
    int get() const { return x; }
};

int main() {
    T t;
    t.bad(5);
    cout << t.get() << endl;
    t.good(5);
    cout << t.get() << endl;
    return 0;
}`, out: '-1\n5', explain: ['In `bad`, the parameter `x` **hides** the member `x`, so `x = x` just assigns the parameter to itself. The object is untouched: still -1.', 'In `good`, `this->x` names the member explicitly, so the object becomes 5.'] },
    { t: 'code', title: 'Returning *this lets calls chain', code: `class Counter {
    int n;
public:
    Counter() { n = 0; }
    Counter &add(int k) { n += k; return *this; }
    int get() const { return n; }
};

int main() {
    Counter c;
    c.add(1).add(2).add(3);   // each call returns c itself
    cout << c.get() << endl;
    return 0;
}`, out: '6', explain: ['`*this` is the object itself, and the return type `Counter &` hands back a reference to it - not a copy.', 'So `c.add(1)` evaluates to `c`, and `.add(2)` is called on the same object. This style is called **method chaining** and `cout << a << b` works the same way.'] },
    { t: 'remember', title: 'Facts about this', items: ['`this` exists only inside **non-static member functions**. Static functions have no object, so no `this`.', 'Its type is `ClassName *const`: you cannot make it point elsewhere. Inside a const member function it is `const ClassName *const`.', '`*this` is the object; `this->x` is the same as `(*this).x` and as plain `x` when there is no name clash.'] },

    { t: 'h', text: 'const member functions and static members' },
    { t: 'h3', text: 'const member functions (inspectors)' },
    { t: 'p', text: 'Putting `const` after the parameter list, `int get() const`, is a promise: "this function will not change any data member of the object." The compiler enforces it. The benefit is that a **const object** can only call const functions - which makes sense, because a const object must not change.' },
    { t: 'code', title: 'A const object calls only const functions', code: `class Pt {
    int x;
public:
    Pt(int a) { x = a; }
    int get() const { return x; }       // promises not to modify
    void set(int a) { x = a; }          // modifies, so NOT const
};

int main() {
    const Pt p(7);
    cout << p.get() << endl;
    // p.set(9);          // ERROR: set() is not a const function
    Pt q(1);
    q.set(2);
    cout << q.get() << endl;
    return 0;
}`, out: '7\n2', explain: ['`p` is a const object, so only `get()` is allowed on it.', '`p.set(9)` would be rejected at compile time, because it could modify `p`.', 'Rule: if a member function does not change the object, mark it `const`. Getters and display functions should always be const.'] },
    { t: 'trap', title: 'const goes AFTER the brackets', text: '`const int get();` returns a constant int; it says nothing about the object. `int get() const;` is the const **member function**. Mixing these up is a favourite CCAT trick. Also, `mutable` data members are the one exception: they may change even inside a const function (used for things like a cache counter).' },
    { t: 'h3', text: 'static data members and static functions' },
    { t: 'p', text: 'Normally every object has its own copy of each data member. A **static data member** is different: there is only **one copy for the whole class**, shared by all objects, even if there are zero objects. It is perfect for facts about the class as a whole, such as "how many objects exist".' },
    { t: 'analogy', title: 'Think of the notice board in the society lobby', text: 'Every flat has its own letterbox (normal data member), but there is a single notice board in the lobby (static member). Whoever updates it, all residents see the same notice.', map: [['letterbox in each flat', 'ordinary data member (one per object)'], ['single lobby notice board', 'static data member (one per class)'], ['updating the board', 'any object changes the shared value']] },
    { t: 'code', title: 'Counting objects with a static member', code: `class Item {
    int id;
    static int count;          // declaration
public:
    Item() { count++; id = count; }
    int getId() const { return id; }
    static int getCount() { return count; }
};
int Item::count = 0;           // definition (needed, outside)

int main() {
    cout << Item::getCount() << endl;
    Item a, b, c;
    cout << Item::getCount() << " " << c.getId() << endl;
    cout << sizeof(Item) << endl;
    return 0;
}`, out: '0\n3 3\n4', explain: ['`static int count;` inside the class only **declares** it. It must also be **defined** once outside: `int Item::count = 0;`. Forget that and the linker complains.', 'A static function is called with the class name, `Item::getCount()`, and needs no object. It can touch only static members (it has no `this`).', '`sizeof(Item)` is 4: only the non-static `id` lives inside an object. The static `count` is stored separately, once.'] },
    { t: 'diagram', kind: 'memory', title: 'Three Item objects, one shared counter', caption: 'Each object holds only its own id. The single static count lives outside all objects.', cells: [{ name: 'a.id', val: '1', addr: '0x100', tone: 'g' }, { name: 'b.id', val: '2', addr: '0x104', tone: 'g' }, { name: 'c.id', val: '3', addr: '0x108', tone: 'g' }, { name: 'Item::count', val: '3', addr: 'static area', tone: 'y' }], arrows: [{ from: 0, to: 3, label: 'all share count' }, { from: 1, to: 3, cls: 'dash' }, { from: 2, to: 3, cls: 'dash' }] },

    { t: 'h', text: 'Objects in memory: size, padding and the shared code' },
    { t: 'p', text: 'We said that only data members take space inside an object. Here are the precise rules, because CCAT asks for `sizeof` of classes a lot.' },
    { t: 'list', items: ['Data members are laid out **in the order they are declared**, one after another.', 'Member functions are **not** inside the object. One copy of each sits in the code area, and all objects use it.', 'Static data members are **not** inside the object either.', 'Access specifiers do not change the layout or the size.', 'The compiler may insert **padding bytes** so each member sits at an address that suits its type (an `int` likes addresses divisible by 4).', 'An empty class has size **1**.'] },
    { t: 'code', title: 'Padding depends on declaration order', code: `class K1 { char c; int i; char d; };   // c, pad, i, d, pad
class K2 { int i; char c; char d; };   // i, c, d, pad

int main() {
    cout << sizeof(K1) << " " << sizeof(K2) << endl;
    return 0;
}`, out: '12 8', explain: ['`K1`: `c` (1 byte) + 3 padding bytes so `i` can start at a multiple of 4, then `i` (4), then `d` (1) + 3 padding bytes at the end so arrays of K1 stay aligned = 12.', '`K2`: `i` (4) + `c` (1) + `d` (1) + 2 bytes padding = 8.', 'Same three members, different order, different size. Declare the biggest members first to save space.'] },
    { t: 'diagram', kind: 'memory', title: 'K1 laid out byte by byte (char, int, char)', caption: 'Grey cells are padding. K1 is 12 bytes, K2 (int, char, char) is only 8.', cells: [{ name: 'c', val: 'c', addr: '0', tone: 'g' }, { name: 'pad', val: '-', addr: '1', tone: 'n' }, { name: 'pad', val: '-', addr: '2', tone: 'n' }, { name: 'pad', val: '-', addr: '3', tone: 'n' }, { name: 'i', val: 'i0', addr: '4', tone: 'b' }, { name: 'i', val: 'i1', addr: '5', tone: 'b' }, { name: 'i', val: 'i2', addr: '6', tone: 'b' }, { name: 'i', val: 'i3', addr: '7', tone: 'b' }, { name: 'd', val: 'd', addr: '8', tone: 'y' }, { name: 'pad', val: '-', addr: '9', tone: 'n' }, { name: 'pad', val: '-', addr: '10', tone: 'n' }, { name: 'pad', val: '-', addr: '11', tone: 'n' }] },
    { t: 'p', text: 'Each object also has its **own address**. When you create `Student s1, s2;` they sit side by side, each `sizeof(Student)` bytes long, and `this` in a call on `s2` equals `&s2`. An array of objects is just that: objects one after another.' },
    { t: 'code', title: 'this is the object\'s address', code: `class Q {
public:
    int v;
    bool isMe(Q *p) { return this == p; }
};

int main() {
    Q a, b;
    cout << a.isMe(&a) << a.isMe(&b) << endl;
    Q arr[2];
    cout << ((char *)&arr[1] - (char *)&arr[0]) << endl;
    return 0;
}`, out: '10\n4', explain: ['Inside `a.isMe(&a)`, `this` equals `&a`, so the comparison is true (1). With `&b` it is false (0).', 'Two consecutive Q objects are `sizeof(Q)` = 4 bytes apart because Q holds a single int.'] },
    { t: 'h3', text: 'Getters and setters: the controlled door' },
    { t: 'p', text: 'Since data is private, the outside world needs a way to read and change it. A **getter** (inspector) returns a value; a **setter** (mutator) changes it after checking. This is how encapsulation looks in code.' },
    { t: 'compare', cols: [
      { title: 'Public data member', tone: 'r', items: ['`s.age = -5;` compiles and breaks the object.', 'No place to add a rule later.', 'Every user of the class depends on the field.'] },
      { title: 'Private data + setter', tone: 'g', items: ['`s.setAge(-5);` can refuse the value.', 'Rule lives in **one** function.', 'The inner representation can change without breaking callers.'] }
    ] },
    { t: 'code', title: 'A setter that protects the rule', code: `class Person {
    int age;
public:
    Person() { age = 0; }
    void setAge(int a) {
        if (a >= 0 && a <= 120) age = a;
    }
    int getAge() const { return age; }
};

int main() {
    Person p;
    p.setAge(25);
    p.setAge(-5);
    p.setAge(200);
    cout << p.getAge() << endl;
    return 0;
}`, out: '25', explain: ['The first call stores 25.', 'The next two calls fail the range check, so the age stays 25.'] },
    { t: 'trap', title: 'Calling a function on a null object pointer', text: 'A non-static member function that does not touch any data member may appear to work even through a null pointer (`Q *p = 0; p->who();`), because the call only needs the function address. It is still **undefined behaviour** by the language rules, and the moment the function reads a data member the program crashes (the hidden `this` is null). In an exam, answer "undefined behaviour"; never "works fine".' },

    { t: 'example', title: 'Trace the object', q: 'class Box { int w; static int n; public: Box(int a){ w=a; n++; } int get() const { return w; } static int total(){ return n; } }; int Box::n = 0;  main: Box a(5), b(7); cout << Box::total() << a.get() + b.get();', steps: ['Creating `a` runs the constructor: w = 5, shared n becomes 1.', 'Creating `b`: w = 7, shared n becomes 2.', '`Box::total()` returns 2.', '`a.get() + b.get()` = 5 + 7 = 12.', '`cout` prints 2, then 12, with no space.'], answer: '`212`' },
    { t: 'exam', text: 'Class questions in CCAT are mostly about: (1) **access** - which line causes a compile error (private member used in `main`, struct vs class default); (2) **sizeof** - count only non-static data members, add padding, empty class = 1; (3) **static** - a shared counter, remember that `Class::count` needs an outside definition; (4) **const** - const object calling a non-const function is an error; (5) **this** - same name parameter, `return *this` chaining; (6) **scope resolution** - missing `Class::` on an outside definition. Method: read the class once, list each member with its access label, then check every line in `main` against that list.' },
    { t: 'quiz', items: [
      { q: 'What is the default access of members declared in a `class` (no label)?', options: ['public', 'private', 'protected', 'static'], answer: 1, why: 'Class members are private by default (struct members are public by default).' },
      { q: '`class A { int x; char c; };` On a typical machine with 4-byte int, `sizeof(A)` is:', options: ['5', '8', '4', '1'], answer: 1, why: 'x takes 4 bytes, c takes 1, and 3 padding bytes are added at the end so arrays of A stay aligned for the int: total 8, not the naive 5.' },
      { q: 'For `class T { int x; public: void set(int x) { x = x; } int get() { return x; } };` `T t; t.set(9);` then `cout << t.get();` prints:', options: ['9', '0 always', 'An unpredictable value', 'Compile error'], answer: 2, why: 'The parameter hides the member, so `x = x` assigns the parameter to itself and the member stays uninitialised (garbage). `this->x = x;` would be needed. The output is unpredictable.' },
      { q: 'Which statement about static data members is correct?', options: ['Every object has its own copy', 'They add to sizeof of the object', 'Only one copy exists and it is shared by all objects', 'They can be used only after an object is created'], answer: 2, why: 'A static member belongs to the class, exists once, is not stored inside any object, and can be used even before any object exists (`Class::member`).' },
      { q: 'Given `class P { int x; public: int get() { return x; } };` and `const P p;`, what happens with `p.get();`?', options: ['Works normally', 'Compile error: get() is not const', 'Runtime error', 'Returns 0'], answer: 1, why: 'A const object may call only const member functions. `get()` should be declared `int get() const`. (Also, a const object of a class with no constructor needs initialising.)' },
      { q: 'What does `this` hold inside `a.show()` where `a` is an object?', options: ['The address of the class', 'The address of the function', 'The address of object `a`', 'The value of the first data member'], answer: 2, why: '`this` is a hidden pointer to the object that made the call, here `&a`. That is how one shared function body works on different objects.' },
      { q: 'Where must a function body be written with `Complex::` in front of the function name?', options: ['Always, for every function', 'When it is defined outside the class body', 'Only for constructors', 'Only for static functions'], answer: 1, why: 'The `Class::` prefix tells the compiler that a function defined outside the class belongs to that class. Inside the class body it is not needed.' },
      { q: 'Which member can a **static** member function use directly?', options: ['Any non-static data member', 'The `this` pointer', 'Static data members', 'Nothing at all'], answer: 2, why: 'A static function is not tied to an object, so it has no `this` and cannot touch non-static members directly. It can use static members and its own parameters.' }
    ] },
    { t: 'recap', items: ['A **class** is a logical blueprint (data members + member functions); an **object** is a real instance that gets memory.', 'Access specifiers: **private** (class only), **protected** (class + children), **public** (everyone). Class default = private, struct default = public.', 'Good design: private data, public functions; setters check values, getters are `const`.', 'A function declared inside the class can be defined outside with `ReturnType Class::name(...)`; `::` also reaches globals and namespace members.', '**this** is a hidden pointer to the calling object; use `this->x = x;` when a parameter shadows a member, and `return *this;` for chaining.', 'A **const member function** (`const` after the brackets) cannot modify the object; const objects may call only const functions.', '**static** data is one shared copy per class (define it outside); static functions have no `this`.', 'Object size = non-static data members in declaration order + padding; functions, static members and access labels add nothing; empty class = 1 byte.'] }
  ]
};
