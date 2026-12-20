export default {
  id: 'cpp1',
  title: 'OOP principles',
  kicker: 'C++ Programming · Day 1',
  tagline: 'C++ is C plus a way of organising big programs like real life: things (objects) that own their data and know how to act. Learn the four ideas behind it and the first few new tools, and a large part of CCAT C++ becomes vocabulary you already understand.',
  minutes: 24,
  blocks: [
    { t: 'h', text: 'What is OOP and why do we need it?' },
    { t: 'p', text: 'In C you write **functions** and pass data to them. The data (variables, structures) sits in the open, and any function can change it. For a 200-line program that is fine. For a 2,00,000-line banking application with fifty programmers, it becomes a nightmare: somebody, somewhere, changes `balance` without checking, and nobody knows who.' },
    { t: 'p', text: '**Object Oriented Programming (OOP)** is a way of organising a program around **things** instead of **steps**. A thing (an object) keeps its own data private and offers a few well-defined actions to the outside world. Everyone else must go through those actions.' },
    { t: 'analogy', title: 'Think of an ATM', text: 'You cannot walk into the bank vault and take cash. You press buttons on the machine: "check balance", "withdraw", "deposit". The machine decides whether your request is allowed. The cash (data) is hidden inside; the buttons (functions) are the only way in. OOP builds software the same way.', map: [['the vault with cash', 'private data of the object'], ['buttons on the ATM', 'public member functions'], ['the ATM machine itself', 'an object'], ['the design drawing of an ATM', 'a class']] },
    { t: 'h3', text: 'The problems of plain C that OOP solves' },
    { t: 'list', items: ['**No data safety.** Any function that gets a pointer or a global variable can change anything.', '**Hard to maintain.** When a structure changes (say you add a field), you must hunt for every function that touches it.', '**Limited reuse.** Functions can be reused, but a whole bundle of data plus behaviour cannot be extended easily.', '**Programs grow in a tangle.** Thousands of functions, no natural grouping.'] },
    { t: 'diagram', kind: 'seq', title: 'OOP: outsiders talk to the object, never to its data', actors: ['main()', 'Account object', 'balance (private)'], step: 46, msgs: [{ from: 0, to: 1, t: 'withdraw(500)', note: 'a message' }, { from: 1, to: 2, t: 'is 500 <= balance ?' }, { from: 2, to: 1, t: 'yes', dashed: true }, { from: 1, to: 0, t: 'done / refused', dashed: true }] },
    { t: 'p', text: 'C++ was created by Bjarne Stroustrup at AT&T Bell Labs around 1979 under the name "C with Classes". It took the speed and low-level power of C and added the ideas of the language Simula (the first OOP language). It was renamed C++ in 1983 - the `++` is a joke: it is "C, incremented". Today C++ runs games, browsers, database servers, compilers, banking software and the tiny programs inside smart watches.' },
    { t: 'remember', title: 'Two facts that CCAT likes', items: ['OOP is **not a syntax**; it is a way of thinking (a methodology) for solving real-world problems. A language that supports abstraction, encapsulation, inheritance and polymorphism is called an OOP language.', 'C++ is derived from **C and Simula**. Simula is regarded as the first OOP language; C is a procedural language.'] },

    { t: 'h', text: 'Procedural (POP) vs object oriented (OOP) thinking' },
    { t: 'p', text: 'Procedural programming asks "what **steps** must happen?" and breaks the job into functions, top to bottom. OOP asks "what **things** exist, and how do they talk to each other?" and builds the program from small pieces upward. That is why POP is called **top-down** and OOP **bottom-up**.' },
    { t: 'compare', cols: [
      { title: 'Procedural (C, Pascal)', tone: 'b', items: ['Emphasis on **steps / algorithm**.', 'Program = functions calling functions.', 'Data is usually global or passed around; **no data hiding**.', 'Functions talk by passing **parameters**.', 'No inheritance, no access specifiers.', 'Top-down design.'] },
      { title: 'Object oriented (C++, Java)', tone: 'g', items: ['Emphasis on **data** and the things that own it.', 'Program = objects interacting.', 'Data is **hidden** with private / protected / public.', 'Objects talk by sending **messages** (member function calls).', 'Inheritance, overloading, virtual functions supported.', 'Bottom-up design.'] }
    ] },

    { t: 'h', text: 'Class and object: blueprint and building' },
    { t: 'p', text: 'A **class** is a plan. It says "every Student has a roll number and a name, and can print itself". A plan alone occupies no space on the plot. An **object** is a real thing built from that plan: it gets memory and holds real values. Making an object from a class is called **instantiation**.' },
    { t: 'analogy', title: 'Think of a cookie cutter', text: 'One cookie cutter (the class) can stamp out hundreds of cookies (objects). Each cookie is a separate piece of dough with its own sprinkles, but all have the same shape. Change the cutter and every future cookie changes; a cookie you already baked does not.', map: [['cookie cutter', 'class (logical, no memory)'], ['each baked cookie', 'object (real, has memory)'], ['shape of the cookie', 'data members (structure)'], ['"can be eaten"', 'member functions (behaviour)']] },
    { t: 'p', text: 'Every object has three things: **state** (the values of its data members right now), **behaviour** (the member functions it can perform) and **identity** (its own unique address in memory, so two objects with identical values are still two different objects).' },
    { t: 'code', title: 'Your first class', code: `class Student {
public:
    int roll;
    void show() {
        cout << "Roll " << roll << endl;
    }
};

int main() {
    Student a, b;      // two objects from one class
    a.roll = 1;
    b.roll = 2;
    a.show();
    b.show();
    return 0;
}`, out: 'Roll 1\nRoll 2', explain: ['`class Student { ... };` only describes the shape; no memory yet. Note the semicolon after the closing brace.', '`Student a, b;` creates two objects. Each gets its own `roll`.', '`a.show()` means "send the message show to object a". Inside `show`, `roll` refers to **a\'s** roll.'] },
    { t: 'p', text: 'There is a subtle point about memory. **Only data members take space inside an object.** Member functions are stored once in the code area of the program and all objects of the class share that single copy. So the size of an object is decided by its data members alone.' },
    { t: 'diagram', kind: 'memory', title: 'Two objects: separate data, shared function code', caption: 'a and b each own a roll number. The code of show() exists only once and both objects use it.', cells: [{ name: 'a.roll', val: '1', addr: '0x100', tone: 'g' }, { name: 'b.roll', val: '2', addr: '0x104', tone: 'b' }, { name: '', val: '', addr: '', tone: 'n' }, { name: 'show()', val: 'code', addr: 'code area', tone: 'y' }], arrows: [{ from: 0, to: 3, label: 'a.show() uses' }, { from: 1, to: 3, label: 'b.show() uses', cls: 'dash' }] },
    { t: 'code', title: 'Proof: functions do not add size', code: `class A { int x; int y; };
class B { int x; int y;
    void f() {}
    void g() {}
    void h() {} };
class E { };

int main() {
    cout << sizeof(A) << " " << sizeof(B) << " "
         << sizeof(E) << endl;
    return 0;
}`, out: '8 8 1', explain: ['`A` has two ints: 4 + 4 = 8 bytes.', '`B` has the same two ints plus three functions - still 8 bytes. Functions live in the code area.', '`E` is empty, yet its size is **1**: every object must have its own distinct address, so the compiler gives it one byte.'] },
    { t: 'trap', title: 'Size of an empty class', text: 'A common CCAT question: "What is `sizeof` of a class with no data members?" Careless answer: 0. Correct answer: **1** (one dummy byte so that two objects never share an address). Another trap: adding member functions never changes `sizeof`.' },

    { t: 'h', text: 'The four pillars of OOP' },
    { t: 'p', text: 'Everything in OOP stands on four ideas. Learn each with a real-life picture, because CCAT usually asks you to **match a definition to its name**.' },
    { t: 'h3', text: '1. Abstraction - show what, hide how' },
    { t: 'p', text: 'You drive a car using a steering wheel, accelerator and brake. You do not need to know how fuel burns in the engine. **Abstraction** means showing only the essential features of a thing and hiding the unnecessary details. It describes the **outside view** (what the object can do). In a program, writing `s.show();` in `main` is abstraction: the caller says what it wants, not how.' },
    { t: 'h3', text: '2. Encapsulation - bundle data and code together' },
    { t: 'p', text: '**Encapsulation** means binding data and the functions that work on it into one unit (the class), and protecting the data from outside access. Think of a medicine capsule: the powder is sealed inside a shell. It describes the **inside view** (how the job is actually done). The function call is abstraction; the function definition is encapsulation. Hiding the data using `private` is called **information hiding**.' },
    { t: 'compare', cols: [
      { title: 'Abstraction', tone: 'b', items: ['Question: **what** does it do?', 'Outer view / design level.', 'Example: pressing the lift button.', 'In code: the function call `a.show();`'] },
      { title: 'Encapsulation', tone: 'g', items: ['Question: **how** is it done and kept safe?', 'Inner view / implementation level.', 'Example: the motor and cables behind the panel.', 'In code: the class with private data and the function body.'] }
    ] },
    { t: 'h3', text: '3. Inheritance - reuse by "is-a"' },
    { t: 'p', text: 'A child gets features from parents without asking for them again. In C++, a new class (**derived** or child class) can take over everything from an existing class (**base** or parent class) and then add or change things. A `Car` **is a** `Vehicle`, so it already has wheels and speed; you only add what is special about cars. This gives code **reuse** and a natural hierarchy.' },
    { t: 'diagram', kind: 'tree', title: 'Inheritance: an "is-a" family tree', root: { v: 'Vehicle', tone: 'p', note: 'wheels, speed', ch: [{ v: 'Car', tone: 'b', note: 'adds AC', ch: [{ v: 'Taxi', tone: 'g' }] }, { v: 'Bike', tone: 'b', note: 'adds helmet' }, { v: 'Bus', tone: 'b', note: 'adds seats' }] } },
    { t: 'p', text: 'Do not confuse **is-a** with **has-a**. A `Car` has an `Engine` - that is **composition** (one object lives inside another). A `Car` is a `Vehicle` - that is inheritance. CCAT often disguises this with a sentence and asks which relation it describes.' },
    { t: 'h3', text: '4. Polymorphism - one name, many forms' },
    { t: 'p', text: 'The word means "many forms". The same message produces different behaviour depending on who receives it. Say "speak" to a dog and it barks; say it to a cat and it meows. In C++ there are two kinds.' },
    { t: 'table', title: 'Two kinds of polymorphism', head: ['', 'Compile-time (static)', 'Run-time (dynamic)'], rows: [['Decided', 'by the compiler, before the program runs', 'while the program is running'], ['Also called', 'early binding, static binding', 'late binding, dynamic binding'], ['Achieved by', 'function overloading, operator overloading', 'function **overriding** with `virtual` functions'], ['Speed', 'slightly faster', 'tiny extra cost (a table look-up)']] },
    { t: 'code', title: 'Same call, different behaviour', code: `class Animal {
public:
    virtual void speak() { cout << "..." << endl; }
};
class Dog : public Animal {
public:
    void speak() { cout << "Woof" << endl; }
};
class Cat : public Animal {
public:
    void speak() { cout << "Meow" << endl; }
};

int main() {
    Dog d; Cat c;
    Animal *p = &d;
    p->speak();
    p = &c;
    p->speak();
    return 0;
}`, out: 'Woof\nMeow', explain: ['`p` is an `Animal*`, yet it can hold the address of a `Dog` or a `Cat` (a Dog **is an** Animal).', '`speak` is `virtual`, so C++ decides **at run time** which version to call, using the real object, not the pointer type.', 'Without `virtual` both calls would print `...` (the Animal version). Virtual functions are studied in detail in a later topic.'] },
    { t: 'h3', text: 'Minor pillars you may be asked about' },
    { t: 'list', items: ['**Modularity** - splitting a program into small, simple modules (files / classes).', '**Hierarchy** - ranking of abstractions: inheritance (is-a), composition and aggregation (has-a), dependency (uses).', '**Concurrency** - problems when several threads use the same object at once; needs synchronisation.', '**Persistence** - an object keeping its state over time and place (saving to a file, sending over a network = serialisation).'] },
    { t: 'diagram', kind: 'layers', title: 'The four pillars at a glance', width: 440, layers: [{ t: 'Abstraction', sub: 'show only the essentials', tone: 'b', note: 'outer view' }, { t: 'Encapsulation', sub: 'data + functions in one capsule, data hidden', tone: 'g', note: 'inner view' }, { t: 'Inheritance', sub: 'child class reuses parent class', tone: 'y', note: 'is-a' }, { t: 'Polymorphism', sub: 'one name, many forms', tone: 'p', note: 'overload / override' }] },
    { t: 'trap', title: 'Abstraction vs encapsulation', text: 'Textbooks use similar words, so MCQs swap them. Remember the one-liners: **abstraction = hiding complexity (what)**, **encapsulation = binding data and code and hiding data (how)**. Function call = abstraction; function definition = encapsulation. "Information hiding" belongs with encapsulation and is done with access specifiers.' },

    { t: 'h', text: 'C and C++ side by side' },
    { t: 'p', text: 'C++ is almost a superset of C, but it is a different language with many extra tools and a few changed rules. This table is a favourite source of CCAT questions.' },
    { t: 'table', title: 'Main differences', head: ['Feature', 'C', 'C++'], rows: [['Paradigm', 'procedural', 'procedural + object oriented'], ['Input / output', '`printf`, `scanf`', '`cout <<`, `cin >>` (printf also works)'], ['Memory', '`malloc`, `free`', '`new`, `delete` (malloc also works)'], ['Boolean type', 'none (int is used; `_Bool` in C99)', 'built-in `bool`, `true`, `false`'], ['Struct', 'only data', 'data + functions + access control'], ['References', 'no', 'yes (`int &r = x;`)'], ['Function overloading', 'no', 'yes'], ['Default arguments', 'no', 'yes'], ['Namespaces', 'no', 'yes'], ['Type of a character literal', '`int` (sizeof = 4)', '`char` (sizeof = 1)'], ['`void *` to `int *`', 'allowed silently', 'needs an explicit cast'], ['Variables', 'declare at block start (old C)', 'declare anywhere'], ['Standard header', '`<stdio.h>`', '`<iostream>` (no `.h`)']] },
    { t: 'code', title: 'A small difference with a big trap', code: `int main() {
    cout << sizeof('A') << endl;
    cout << 'A' + 1 << endl;
    cout << (char)('A' + 1) << endl;
    return 0;
}`, out: '1\n66\nB', explain: ['In C++ a character literal is a `char`, so `sizeof(\'A\')` is 1 (in C it would be 4 because the literal is an `int`).', 'In `\'A\' + 1` the char is converted to an int first, so `cout` prints the **number** 66, not a letter.', 'The cast `(char)` tells `cout` to treat it as a character again: B.'] },

    { t: 'h', text: 'Namespaces: stopping name collisions' },
    { t: 'p', text: 'In a big project many people write functions called `print`, `add`, `init`. If two of them end up in the same program, the compiler cannot decide which is meant. A **namespace** is a named container that gives every name an address: `Ravi::add` and `Neha::add` are different things.' },
    { t: 'analogy', title: 'Think of two people named Amit', text: 'In a class with two Amits you say "Amit from Pune" and "Amit from Nagpur". The city is the namespace. The same name in different cities causes no confusion, and you can drop the city when only one Amit is in the room (the `using` directive).', map: [['Amit', 'a function or variable name'], ['Pune / Nagpur', 'namespace names'], ['"Amit from Pune"', '`Pune::Amit`'], ['`::`', '"belongs to" - the scope resolution operator']] },
    { t: 'code', title: 'Same name, two namespaces', code: `namespace Ravi { int add(int a, int b) { return a + b; } }
namespace Neha { int add(int a, int b) { return a * b; } }
int x = 3;                 // global variable

int main() {
    int x = 4;             // local variable hides the global
    cout << Ravi::add(2, 5) << " " << Neha::add(2, 5) << endl;
    cout << x << " " << ::x << endl;
    return 0;
}`, out: '7 10\n4 3', explain: ['`Ravi::add` and `Neha::add` coexist because each lives in its own namespace.', 'Plain `x` finds the **nearest** one: the local 4.', '`::x` with nothing on the left means "the global x": 3.'] },
    { t: 'h3', text: 'Rules about namespaces' },
    { t: 'list', items: ['Declared with the `namespace` keyword. A namespace cannot be instantiated (you cannot make an object of it).', 'It may contain variables, functions, types (struct / union / class), enums and even nested namespaces.', 'It cannot be defined **inside a function or a class**. `main` cannot be defined inside a namespace.', 'Two blocks with the same namespace name merge into one, so their member names must not clash.', 'Anything defined outside every namespace belongs to the **global namespace**; reach it with `::name`.', '`using namespace std;` imports every name from `std` so you can write `cout` instead of `std::cout`. `using std::cout;` imports just that name.'] },
    { t: 'p', text: 'Everything in the C++ standard library (`cout`, `cin`, `string`, `vector`) lives in the namespace `std`. In big programs it is better to write `std::cout` than `using namespace std;`, because the blanket import can bring in names that clash with yours.' },
    { t: 'code', title: 'Without the using directive', code: `#include <iostream>
int main() {
    int count = 3;
    std::cout << "count = " << count << std::endl;
    return 0;
}`, out: 'count = 3', explain: ['No `using namespace std;`, so every standard name carries its `std::` prefix.', 'This is the safe style used in large projects and header files.'] },

    { t: 'h', text: 'cin and cout: input and output' },
    { t: 'p', text: 'C++ replaces `printf` / `scanf` with **streams**: a stream is a pipe of characters. `cout` ("console out") is the pipe to the screen; `cin` ("console in") is the pipe from the keyboard. They are ready-made objects (of classes `ostream` and `istream`) declared in the header `<iostream>`, inside namespace `std`.' },
    { t: 'list', items: ['`cout << x;` uses the **insertion operator** `<<`: it "inserts" x into the output pipe.', '`cin >> x;` uses the **extraction operator** `>>`: it "extracts" a value from the keyboard pipe into x.', 'The arrows show the direction of the data: towards `cout`, away from `cin`.', 'They can be **chained**: `cout << a << " " << b << endl;`.', 'No `%d` or `&` is needed: the compiler picks the right conversion from the variable\'s type.'] },
    { t: 'diagram', kind: 'flow', title: 'Data flow with streams', dir: 'h', cols: 5, nodes: [{ t: 'Keyboard', tone: 'b' }, { t: 'cin', sub: 'istream object', tone: 'g', in: '>>' }, { t: 'Variable x', sub: 'in your program', tone: 'y', in: 'stored' }, { t: 'cout', sub: 'ostream object', tone: 'g', in: '<<' }, { t: 'Screen', tone: 'b', in: 'shown' }] },
    { t: 'code', title: 'Chaining and endl', code: `int main() {
    int a = 5, b = 7;
    cout << "Sum of " << a << " and " << b
         << " is " << a + b << endl;
    cout << "Next" << "\\n";
    cout << 10 / 4 << " " << 10.0 / 4 << endl;
    return 0;
}`, out: 'Sum of 5 and 7 is 12\nNext\n2 2.5', explain: ['Each `<<` returns `cout` itself, which is why the next `<<` can follow.', '`endl` ends the line **and flushes** the buffer; `"\\n"` only ends the line.', '`10 / 4` is integer division (2); `10.0 / 4` is a double (2.5). Same rule as C.'] },
    { t: 'h3', text: 'Manipulators: formatting the stream' },
    { t: 'p', text: 'A **manipulator** is a helper that changes how the stream behaves; it does not change your variable. Include `<iomanip>` for the ones with arguments.' },
    { t: 'table', head: ['Manipulator', 'Effect'], rows: [['`endl`', 'new line + flush'], ['`hex`, `oct`, `dec` (or `setbase(16/8/10)`)', 'print integers in base 16 / 8 / 10 (stays until changed)'], ['`setw(n)`', 'next item gets a field of width n (only the next item)'], ['`setfill(c)`', 'pad the field with character c'], ['`setprecision(n)`', 'n significant digits (with `fixed`: n digits after the point)'], ['`boolalpha`', 'print bool as true / false instead of 1 / 0']] },
    { t: 'code', code: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    cout << hex << 255 << " " << oct << 8 << " " << dec << 10 << endl;
    cout << setw(6) << setfill('*') << 42 << endl;
    cout << fixed << setprecision(2) << 3.14159 << endl;
    return 0;
}`, out: 'ff 10 10\n****42\n3.14', explain: ['`hex` prints 255 as ff; `oct` prints 8 as 10; `dec` returns to normal.', '`setw(6)` makes a 6-wide field and `setfill` fills the empty part with stars.', '`fixed` + `setprecision(2)` gives two digits after the decimal point.'] },
    { t: 'trap', title: 'Base manipulators stay on', text: '`hex` is "sticky": after `cout << hex << 255;` every later integer is also printed in hex until you write `dec`. `setw` is the opposite - it affects only the **next** item. A CCAT output question can hide this in two lines.' },

    { t: 'h', text: 'bool, data types and a first look at new / delete' },
    { t: 'h3', text: 'What a data type tells the compiler' },
    { t: 'p', text: 'A data type describes three things about a variable: **memory** (how many bytes), **nature** (what kind of values it can hold) and **operations** (what you may do with it). C++ keeps the C types (`int`, `char`, `float`, `double`, `void`) and the derived types (array, pointer, function, struct, union), and adds `bool` and a wider character type `wchar_t`.' },
    { t: 'h3', text: 'bool' },
    { t: 'p', text: '`bool` holds `true` or `false` and takes **1 byte**. Any non-zero value stored into a `bool` becomes `true` (printed as 1); zero becomes `false` (printed as 0). `true` converts to 1 and `false` to 0 in arithmetic.' },
    { t: 'code', code: `int main() {
    bool b = 7;
    bool z = 0;
    cout << b << z << sizeof(b) << endl;
    cout << (true + true) << endl;
    cout << (5 > 3) << (3 > 5) << !5 << endl;
    cout << boolalpha << b << endl;
    return 0;
}`, out: '101\n2\n100\ntrue', explain: ['`b = 7` is stored as `true`, printed as **1** (not 7). `z` is 0. `sizeof(b)` is 1 - so "101".', '`true + true` is 1 + 1 = 2 (booleans become ints in arithmetic).', 'Comparisons give 1 or 0; `!5` is 0 because 5 is true. So "1", "0", "0".', '`boolalpha` makes `cout` print the words.'] },
    { t: 'p', text: '`wchar_t` is a "wide character" meant for languages with thousands of letters (Hindi, Japanese). Its size depends on the compiler (2 or 4 bytes), so it is not portable. Wide literals are written `L\'x\'` and `L"text"`, and the wide streams are `wcout` / `wcin`.' },
    { t: 'h3', text: 'new and delete (overview)' },
    { t: 'p', text: 'C asks for heap memory with `malloc(size)` and gives it back with `free`. C++ adds the operators `new` and `delete`. They are easier because you name the **type** and the compiler works out the size, and they return the right pointer type without a cast. Later topics show that `new` also **calls the constructor**, which `malloc` never does.' },
    { t: 'code', code: `int main() {
    int *p = new int(5);          // one int, initial value 5
    int *a = new int[3]{1, 2, 3}; // array of 3 ints
    cout << *p << " " << a[0] + a[1] + a[2] << endl;
    delete p;                     // single object
    delete[] a;                   // array: use delete[]
    return 0;
}`, out: '5 6', explain: ['`new int(5)` allocates one int on the heap and sets it to 5.', '`new int[3]{...}` allocates an array of three ints.', 'Memory from `new` must be released with `delete`; memory from `new[]` with `delete[]`. Mixing them (or using `free` on `new` memory) is undefined behaviour.'] },
    { t: 'compare', cols: [
      { title: 'malloc / free (C)', tone: 'b', items: ['A **function** from `<stdlib.h>`.', 'You compute the byte size yourself.', 'Returns `void *`; C++ needs a cast.', 'Does **not** call constructors.'] },
      { title: 'new / delete (C++)', tone: 'g', items: ['An **operator** (keyword), no header needed.', 'You give the type; size is automatic.', 'Returns the correct pointer type.', 'Calls the constructor (`new`) and destructor (`delete`).'] }
    ] },

    { t: 'h', text: 'How a C++ program becomes a running program' },
    { t: 'p', text: 'You write source code in an editor; the **language tools** turn it into something the CPU can run. Knowing the order is a classic MCQ.' },
    { t: 'diagram', kind: 'flow', title: 'From source file to running program', dir: 'h', cols: 5, nodes: [{ t: 'Source', sub: 'hello.cpp', tone: 'b' }, { t: 'Preprocessor', sub: 'expands #include and macros', tone: 'p', in: 'text' }, { t: 'Compiler', sub: 'to assembly', tone: 'g', in: 'pure C++' }, { t: 'Assembler', sub: 'to machine code (.o)', tone: 'y', in: 'asm' }, { t: 'Linker', sub: 'joins libraries into .exe', tone: 'r', in: '.o' }] },
    { t: 'p', text: 'The **loader** (part of the operating system) then copies the program into memory and starts it. The operating system calls `main`, which is why `main` is called the **entry point** and can be seen as a callback function: you write it, the system calls it.' },
    { t: 'example', title: 'Which idea is it?', q: 'A project has `Pune::print()` and `Nagpur::print()`, a `Student` class with a private `marks` field and a public `getMarks()`, and a `Taxi` class that reuses everything from `Car`. Name the OOP idea in each case.', steps: ['Two functions with the same name kept apart by city names: **namespace** (name-collision control).', 'Private `marks` reachable only through `getMarks()`: **encapsulation** / information hiding.', 'Taxi reusing Car: **inheritance** (a Taxi is a Car).'], answer: 'namespace, encapsulation, inheritance' },

    { t: 'exam', text: 'CCAT C++ questions from this area are of three kinds. (1) **Definition matching** - "binding data and code together" is encapsulation, "showing only essentials" is abstraction, "one name many forms" is polymorphism, "is-a reuse" is inheritance. (2) **Tiny output questions** with `cout`, `bool`, `sizeof(\'A\')`, `::x` and manipulators. (3) **Difference questions** - "which of these is NOT in C++?" Speed method: spot the word that gives the idea away (hide / bind / reuse / many forms) and ignore the long story around it. For output questions, first decide whether any value is a `bool` or a `char` that will be converted before printing.' },
    { t: 'quiz', items: [
      { q: 'What does `cout << sizeof(\'A\');` print in C++?', options: ['4', '2', '1', '0'], answer: 2, why: 'In C++ a character literal has type `char`, so its size is 1. (In C the literal is an `int`, giving 4 - the careless answer.)' },
      { q: 'What is the output of `cout << \'A\' + 1;`?', options: ['A1', 'B', '66', '65'], answer: 2, why: '`\'A\'` is 65; adding 1 gives the **int** 66, and `cout` prints an int as a number. To get B you must cast: `(char)(\'A\' + 1)`.' },
      { q: '`bool b = 7; cout << b;` prints:', options: ['7', '1', 'true', 'Compile error'], answer: 1, why: 'Any non-zero value converts to `true`, which prints as 1 (words appear only with `boolalpha`).' },
      { q: 'With `int x = 3;` at global level and `int x = 4;` inside `main`, what does `cout << x << ::x;` print?', options: ['33', '44', '43', '34'], answer: 2, why: 'Plain `x` is the nearest (local) variable, 4. `::x` explicitly asks for the global one, 3. Output: 43.' },
      { q: 'Which statement correctly pairs the term with its meaning?', options: ['Encapsulation: showing only the essential features', 'Abstraction: binding data and code in one unit', 'Polymorphism: one interface with many forms', 'Inheritance: hiding data using private'], answer: 2, why: 'Showing only essentials is abstraction; binding data and code is encapsulation; hiding data is information hiding. Only the polymorphism definition is correct.' },
      { q: '`class A { int x; int y; void f(); void g(); };` What is `sizeof(A)` on a typical PC (4-byte int)?', options: ['16', '8', '4', '12'], answer: 1, why: 'Only data members occupy space inside an object: 4 + 4 = 8. Member functions are stored once in the code area and add nothing.' },
      { q: 'Which pair is a **has-a** relationship rather than is-a?', options: ['Car and Vehicle', 'Dog and Animal', 'Car and Engine', 'Taxi and Car'], answer: 2, why: 'A car contains an engine (composition = has-a). The other pairs are inheritance (is-a): a Car is a Vehicle, a Dog is an Animal, a Taxi is a Car.' },
      { q: 'Memory obtained with `int *a = new int[10];` must be released with:', options: ['`delete a;`', '`free(a);`', '`delete[] a;`', '`delete a[];`'], answer: 2, why: 'Memory from `new[]` is released with `delete[]`. `delete a` is for a single object, `free` is only for `malloc` memory and `delete a[]` is not valid syntax.' }
    ] },
    { t: 'recap', items: ['OOP organises a program around **objects** that own their data; it is a method of thinking, not a syntax. POP = top-down steps, OOP = bottom-up objects.', 'A **class** is a blueprint (no memory); an **object** is a real instance with state, behaviour and identity.', 'Only **data members** take space inside an object; functions are shared. Empty class size = 1.', '**Abstraction** hides complexity (what); **encapsulation** binds data+code and hides data (how); **inheritance** is is-a reuse; **polymorphism** is one name, many forms (compile-time = overloading, run-time = virtual overriding).', 'C++ adds bool, references, overloading, default arguments, namespaces, `cin`/`cout`, and `new`/`delete` to C. In C++ `sizeof(\'A\')` is 1.', '**Namespaces** stop name clashes; `::x` is the global x; `using namespace std;` imports the standard names.', '`cout <<` inserts, `cin >>` extracts; `hex/oct/dec` are sticky, `setw` affects only the next item.', '`new` pairs with `delete`, `new[]` with `delete[]`; `malloc` pairs with `free`. Never mix them.'] }
  ]
};
