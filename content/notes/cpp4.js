export default {
  id: 'cpp4',
  title: 'Overloading and default arguments',
  kicker: 'C++ Programming · Day 4',
  tagline: 'One function name, many versions - and the compiler picks the right one by looking at your arguments. Learn the exact picking rules, the ambiguity traps, default arguments and the secret renaming (name mangling) that makes it all possible.',
  minutes: 26,
  blocks: [
    { t: 'h', text: 'Why do we need overloading and default arguments?' },
    { t: 'p', text: 'In C every function needs a **unique name**. If you want to add two ints, two doubles and three ints, you must invent `addInt`, `addDouble`, `addThree`. The names pile up and callers must remember all of them, even though the idea ("add") is the same.' },
    { t: 'p', text: 'C++ lets you use **one name** for all of them, as long as the parameter lists differ. This is **function overloading**. The compiler looks at the arguments of each call and picks the matching version. A second tool, **default arguments**, lets a caller leave out trailing arguments that nearly always have the same value.' },
    { t: 'analogy', title: 'Think of the word "book"', text: 'You say "book a ticket", "book a table", "book a cab". Same word, but the listener decides what you mean from what follows: ticket, table or cab. Overloading is the same: `print(int)`, `print(double)` and `print(string)` share a word and the compiler decides from the argument. Default arguments are like a chai-wallah who sees you daily: "the usual?" - you only mention what is different today.', map: [['the word "book"', 'the function name'], ['ticket / table / cab', 'the argument types'], ['listener picking the meaning', 'compiler resolving the call'], ['"the usual"', 'default argument']] },
    { t: 'h3', text: 'Quick refresher: declaration, definition, call' },
    { t: 'list', items: ['**Declaration (prototype / signature):** `int add(int a, int b);` - tells the compiler the name, parameters and return type.', '**Definition:** the same header followed by a `{ body }`.', '**Call:** `r = add(3, 4);` - the arguments are matched with the parameters.', 'A function can return **at most one value**; it may take zero or more arguments.'] },

    { t: 'h', text: 'Function overloading: the rules' },
    { t: 'p', text: 'Two functions in the same scope with the same name are **overloads** if their **signatures** differ. The signature is the name plus the **parameter list** - the number of parameters, their types, and their order.' },
    { t: 'table', title: 'What counts and what does not', head: ['Difference', 'Valid overload?', 'Example'], rows: [['Different number of parameters', 'Yes', '`sum(int,int)` and `sum(int,int,int)`'], ['Different parameter types', 'Yes', '`sum(int,int)` and `sum(float,float)`'], ['Different order of types', 'Yes', '`f(int,double)` and `f(double,int)`'], ['Only the **return type**', '**No**', '`int f(int)` and `double f(int)`'], ['Only parameter **names**', 'No', '`f(int a)` and `f(int b)` are the same function'], ['`T` vs `T&` for the same T', 'Ambiguous when called', '`f(int)` and `f(int&)`'], ['Top-level `const` on a by-value parameter', 'No (same function)', '`f(int)` and `f(const int)`'], ['Pointer/reference to const vs non-const', 'Yes', '`f(int&)` and `f(const int&)`']] },
    { t: 'code', title: 'Three overloads of sum', code: `int sum(int a, int b)          { return a + b; }
float sum(float a, float b)    { return a + b; }
int sum(int a, int b, int c)   { return a + b + c; }

int main() {
    cout << sum(2, 3) << endl;
    cout << sum(1.5f, 2.5f) << endl;
    cout << sum(1, 2, 3) << endl;
    return 0;
}`, out: '5\n4\n6', explain: ['`sum(2, 3)`: two ints, so the (int, int) version runs.', '`sum(1.5f, 2.5f)`: two floats, so the float version runs; 1.5 + 2.5 = 4 and prints as `4`.', '`sum(1, 2, 3)`: three arguments, so the three-parameter version runs.'] },
    { t: 'trap', title: 'The return type is NOT part of the signature', text: '`int f(int x);` and `double f(int x);` cannot coexist: the call `f(5)` looks identical for both, so the compiler could not choose, and it reports a redefinition error. Many students think "different return type = different function". It is not. Expect this in CCAT as "which pair is a valid overload?"' },
    { t: 'code', title: 'Errors you must be able to spot (not run)', code: `int f(int a);
double f(int a);          // ERROR: only return type differs
void g(int a);
void g(int b);            // ERROR: redefinition, names do not matter
void h(int a);
void h(const int a);      // ERROR: top-level const is ignored`, noRun: true, explain: ['This block is deliberately wrong and is not compiled.', 'All three pairs have the **same signature** from the compiler\'s point of view.'] },

    { t: 'h', text: 'How the compiler picks: overload resolution' },
    { t: 'p', text: 'When you call an overloaded function, the compiler tries to match each argument to each candidate, and ranks the matches from best to worst. It chooses the function that is the **best match for every argument**. The order of preference is:' },
    { t: 'steps', items: ['**Exact match** - types are identical (or only trivially different, such as array to pointer).', '**Promotion** - small types widen to the natural type: `char`, `short`, `bool` to `int`; `float` to `double`.', '**Standard conversion** - `int` to `double`, `double` to `int`, `int` to `long`, pointer to `bool`, etc.', '**User-defined conversion** - through a converting constructor or conversion operator.', '**Ellipsis** (`...`) - the last resort.'] },
    { t: 'diagram', kind: 'flow', title: 'The compiler chooses a function', dir: 'h', cols: 5, nodes: [{ t: 'Call f(arg)', tone: 'b' }, { t: 'Exact match?', sub: 'use it', tone: 'g', in: '1st' }, { t: 'Promotion?', sub: 'char->int, float->double', tone: 'y', in: '2nd' }, { t: 'Conversion?', sub: 'int->double ...', tone: 'p', in: '3rd' }, { t: 'None / tie', sub: 'compile error', tone: 'r', in: 'else' }] },
    { t: 'code', title: 'Which f is called?', code: `void f(int)    { cout << "int ";    }
void f(double) { cout << "double "; }
void f(char)   { cout << "char ";   }
void f(long)   { cout << "long ";   }

int main() {
    f(1);              // exact: int
    f(1.5);            // exact: double
    f('a');            // exact: char
    f(1L);             // exact: long
    f(1.5f);           // float -> double is a promotion
    f((short)1);       // short -> int is a promotion
    cout << endl;
    return 0;
}`, out: 'int double char long double int', explain: ['Literal `1` is an `int`, `1.5` a `double`, `\'a\'` a `char`, `1L` a `long`: each has an exact match.', '`1.5f` is a `float`; there is no `f(float)`, but promotion to `double` beats conversion to `int`, so `f(double)` runs.', 'A `short` is promoted to `int`, so `f(int)` runs - not `f(char)` or `f(long)`, which would need conversions.'] },
    { t: 'diagram', kind: 'layers', title: 'Ranking of matches (best at the top)', width: 440, layers: [{ t: '1. Exact match', sub: 'f(int) for an int argument', tone: 'g', note: 'best' }, { t: '2. Promotion', sub: 'char, short, bool -> int; float -> double', tone: 'b' }, { t: '3. Standard conversion', sub: 'int <-> double, int -> long, pointer -> bool', tone: 'y' }, { t: '4. User-defined conversion', sub: 'constructor or conversion operator', tone: 'p' }, { t: '5. Ellipsis ...', sub: 'worst', tone: 'r', note: 'last resort' }] },
    { t: 'h3', text: 'Ambiguity: when the compiler gives up' },
    { t: 'p', text: 'If two candidates are equally good (each is better for one argument, or both need the same kind of conversion), the call is **ambiguous** and does not compile. The compiler never guesses.' },
    { t: 'code', title: 'Ambiguous calls (not run: compile errors)', code: `void a(long x);
void a(double x);
void g(int, double);
void g(double, int);

a(1);          // ERROR: int->long and int->double are both conversions
g(1, 2);       // ERROR: g(int,double) better for arg 1, g(double,int)
               //        better for arg 2 - tie
a(1L);         // fine: exact match with long`, noRun: true, explain: ['This block is deliberately wrong and is not compiled.', 'For `a(1)` the `int` argument needs a conversion for **both** candidates, and neither conversion outranks the other.', 'For `g(1, 2)` each candidate wins one argument and loses the other: a tie.'] },
    { t: 'code', title: 'A case that is NOT ambiguous', code: `void g(int a, double b)  { cout << "id "; }
void g(double a, int b)  { cout << "di "; }
void k(float x)          { cout << "float "; }
void k(int x, int y = 0) { cout << "int2 "; }

int main() {
    g(1, 2.0);         // exact for both args of the first
    g(1.0, 2);         // exact for both args of the second
    k(1);              // k(int,int=0) exact; k(float) needs conversion
    k(1.0f);
    cout << endl;
    return 0;
}`, out: 'id di int2 float', explain: ['`g(1, 2.0)` matches the first overload exactly in both positions; the second would need two conversions.', '`k(1)` picks `k(int, int)` using its default for `y`, because an exact match beats the conversion needed by `k(float)`.', '`k(1.0f)` is exact for `k(float)`; the other would need float->int.'] },
    { t: 'h3', text: 'Pointers, references and const' },
    { t: 'code', title: 'Overloading on reference and const', code: `void r(int &x)       { cout << "ref ";  }
void r(const int &x) { cout << "cref "; }
void m(int *p)       { cout << "ptr ";  }
void m(int x)        { cout << "int ";  }

int main() {
    int a = 1;
    const int b = 2;
    r(a);              // non-const variable: int & is the better match
    r(b);              // const variable: only const int & can bind
    r(5);              // temporary: only const int & can bind
    m(0);              // literal 0 is an int -> exact match
    m(nullptr);        // null pointer -> pointer version
    cout << endl;
    return 0;
}`, out: 'ref cref cref int ptr', explain: ['`int &` and `const int &` are different parameter types, so both can exist. A modifiable variable prefers the non-const reference; a const variable or a temporary can only use the const one.', 'The literal `0` is an `int`, so `m(0)` chooses the int version even though 0 can also mean "null pointer". Use `nullptr` for the pointer version.'] },
    { t: 'trap', title: 'string literal and bool', text: 'A pointer converts to `bool`, so a call like `n("hi")` with overloads `n(const char *)` and `n(bool)` picks the pointer version: an exact match beats a conversion. But if only `n(bool)` and `n(std::string)` exist, a string literal chooses `bool` (standard conversion beats the user-defined conversion to `string`) - a famous surprise. If an answer option says "calls the string version", suspect the trap.' },

    { t: 'h', text: 'Name mangling: how overloading works inside' },
    { t: 'p', text: 'The **linker** that joins your program together knows only plain names. In C there is one `sum`, so no problem. In C++ there are three functions called `sum`. How can the linker tell them apart?' },
    { t: 'p', text: 'The C++ compiler **renames** every function, adding the parameter types into the name. This is called **name mangling**, and the result is the **mangled name**. After mangling, the three `sum` functions have three different names, and everything else (linker, loader) works as before. That is the real reason overloading is possible - and the real reason the **return type is ignored**: it is not encoded in the name of an ordinary function.' },
    { t: 'diagram', kind: 'flow', title: 'Overloads get unique names behind the scenes', dir: 'h', cols: 4, nodes: [{ t: 'f(int)', sub: 'what you wrote', tone: 'b' }, { t: '_Z1fi', sub: 'mangled name', tone: 'g', in: 'compile' }, { t: 'f(double)', sub: 'what you wrote', tone: 'b' }, { t: '_Z1fd', sub: 'mangled name', tone: 'g', in: 'compile' }] },
    { t: 'table', title: 'How GCC / Clang mangle (Itanium style)', head: ['You write', 'Mangled name', 'Reading it'], rows: [['`void f(int)`', '`_Z1fi`', '`_Z` + length 1 + name `f` + `i` for int'], ['`void f(double)`', '`_Z1fd`', '`d` for double'], ['`void f(int, char)`', '`_Z1fic`', '`i` then `c`: the parameter order is encoded']] },
    { t: 'p', text: 'These names were taken from a real compiler output. You will never have to produce one in the exam, but you should know: (1) the mangled name contains the **class name, function name and parameter types**, (2) it does **not** contain the return type for ordinary functions, and (3) C does not mangle, so C++ code that calls a C library must mark it `extern "C"` to turn mangling off for those declarations.' },
    { t: 'code', title: 'extern "C" turns mangling off (syntax only)', code: `extern "C" int cAdd(int a, int b) { return a + b; }

int main() {
    cout << cAdd(2, 3) << endl;
    return 0;
}`, out: '5', explain: ['`extern "C"` tells the compiler: use the plain C name `cAdd`, no mangling, so a C library or C object file can find it.', 'A function with `extern "C"` linkage cannot be overloaded, because the overloads would all have the same plain name.'] },

    { t: 'h', text: 'Default arguments' },
    { t: 'p', text: 'A **default argument** is a value written in the function\'s declaration. If the caller leaves that argument out, the compiler inserts the default. The caller may still supply a value, which overrides the default.' },
    { t: 'code', title: 'sum with optional extras', code: `int sum(int a, int b, int c = 0, int d = 0) {
    return a + b + c + d;
}

int main() {
    cout << sum(10, 20) << endl;
    cout << sum(10, 20, 40) << endl;
    cout << sum(10, 20, 30, 40) << endl;
    return 0;
}`, out: '30\n70\n100', explain: ['`sum(10, 20)` becomes `sum(10, 20, 0, 0)`: 30.', '`sum(10, 20, 40)` becomes `sum(10, 20, 40, 0)`: 70.', 'With all four arguments no default is used: 100.'] },
    { t: 'h3', text: 'The rules' },
    { t: 'list', items: ['Defaults are filled **from the right**: once a parameter has a default, every parameter after it must also have one. `void f(int a = 1, int b);` is an error.', 'When calling, arguments are matched **left to right**. You cannot skip a middle one: to give `d` you must also give `c`.', 'Write the default **once**: in the declaration (usually the header), not again in the definition.', 'Defaults are **evaluated at the call**, so a default may be an expression or a global variable, not only a literal.', 'A default must be visible at the point of the call (the compiler fills it in, not the function).'] },
    { t: 'code', title: 'Defaults are filled in at the call', code: `int dv = 5;
int fd(int x = dv) { return x; }

void h(int a, int b = 2, int c = 3) {
    cout << a << b << c << " ";
}

int main() {
    h(1);
    h(1, 9);
    h(1, 9, 8);
    dv = 9;
    cout << fd() << endl;   // default evaluated now: dv is 9
    return 0;
}`, out: '123 193 198 9', explain: ['`h(1)` becomes `h(1, 2, 3)` and prints 123; `h(1, 9)` becomes `h(1, 9, 3)` -> 193; `h(1, 9, 8)` -> 198.', 'The default for `fd` is the **variable** `dv`, read at each call. After `dv = 9`, `fd()` returns 9.'] },
    { t: 'diagram', kind: 'seq', title: 'What the compiler does with h(1, 9)', actors: ['Your call', 'Compiler', 'h(a, b=2, c=3)'], step: 46, msgs: [{ from: 0, to: 1, t: 'h(1, 9)', note: '2 arguments given' }, { from: 1, to: 1, t: 'c missing: use default 3' }, { from: 1, to: 2, t: 'h(1, 9, 3)' }, { from: 2, to: 0, t: 'prints 193', dashed: true }] },
    { t: 'trap', title: 'Default arguments and overloading can clash', text: '`void p(int a);` together with `void p(int a, int b = 0);` is legal to declare but **ambiguous to call**: `p(5)` fits both equally well. The compiler reports an error at the call, not at the declaration. Any question that mixes defaults with overloads is probably testing this.' },
    { t: 'example', title: 'Is this call legal?', q: 'Given `void f(int a, int b = 2, int c = 3);` which calls are valid: `f()`, `f(1)`, `f(1, 5)`, `f(1, , 7)`?', steps: ['`f()` - `a` has no default, so a value is required. **Invalid.**', '`f(1)` - becomes `f(1, 2, 3)`. Valid.', '`f(1, 5)` - becomes `f(1, 5, 3)`. Valid.', '`f(1, , 7)` - you cannot leave a gap; arguments are positional. **Invalid syntax.**'], answer: '`f(1)` and `f(1, 5)` are valid.' },

    { t: 'h', text: 'Overloading vs overriding' },
    { t: 'p', text: 'These two words look alike and CCAT puts them side by side. **Overloading** happens in **one scope** (one class or namespace): same name, **different parameters**. **Overriding** happens between a **parent and a child class**: the child provides its own version of a parent function with the **same signature**. (The `virtual` mechanism that makes overriding work at run time is covered in a later topic.)' },
    { t: 'compare', cols: [
      { title: 'Overloading', tone: 'b', items: ['Same scope (e.g. one class).', 'Same name, **different** parameter list.', 'Resolved by the **compiler**, so compile-time (static) polymorphism.', 'Return type may differ but is not used for choosing.'] },
      { title: 'Overriding', tone: 'g', items: ['Parent and child classes.', 'Same name, **same** parameter list.', 'With `virtual`, chosen **at run time** (dynamic polymorphism).', 'Needs inheritance.'] }
    ] },
    { t: 'code', title: 'A child function hides the parent\'s overloads', code: `class A {
public:
    void p()      { cout << "A::p "; }
    void p(int x) { cout << "A::p(int) "; }
};
class B : public A {
public:
    void p() { cout << "B::p "; }     // hides BOTH A::p versions
};

int main() {
    B b;
    b.p();             // B's version
    b.A::p(1);         // must name the parent explicitly
    // b.p(1);         // ERROR: B::p hides A::p(int)
    cout << endl;
    return 0;
}`, out: 'B::p A::p(int)', explain: ['Overloads are searched **per scope**. Once `B` declares any function called `p`, the compiler stops looking in `A`, so `b.p(1)` fails.', '`b.A::p(1)` uses the scope resolution operator to reach the parent version.', 'This is called **name hiding**; it is not overloading and not overriding.'] },

    { t: 'h', text: 'Inline functions and overloading together' },
    { t: 'p', text: 'You can combine `inline` with overloading: each overload is its own function and may be inlined separately. Remember that `inline` is a **request** to paste the function body into the call site at compile time - it removes the call overhead for tiny functions and, unlike a macro, is type-checked. An inline overload set is common in math helpers such as `square(int)` and `square(double)`.' },
    { t: 'code', title: 'Inline overloads', code: `inline int sq(int x)       { return x * x; }
inline double sq(double x) { return x * x; }

int main() {
    cout << sq(4) << " " << sq(1.5) << endl;
    return 0;
}`, out: '16 2.25', explain: ['`sq(4)` is an exact match for the int version: 16.', '`sq(1.5)` is an exact match for the double version: 2.25.', 'No macro could do this safely: it would not know the types and would not protect `sq(i++)` from double evaluation.'] },

    { t: 'exam', text: 'Overloading questions in CCAT fall in a few moulds. (1) **Which call is made?** - list each overload, then apply exact > promotion > conversion for every argument. Remember `1.5` is double, `1.5f` float, `\'a\'` char, `1L` long. (2) **Is it a valid overload?** - only parameter number, type or order may differ; return type and parameter names never count. (3) **Ambiguous / error?** - tie between two conversions, or defaults clashing with another overload. (4) **Default argument rules** - right-to-left, no gaps, defaults written once. (5) **Definitions** - overloading is compile-time polymorphism achieved through name mangling; overriding needs inheritance. Speed method: write the type of every actual argument first, then test candidates one by one.' },
    { t: 'quiz', items: [
      { q: 'Which pair CANNOT be overloaded in the same scope?', options: ['`int f(int)` and `int f(double)`', '`int f(int)` and `double f(int)`', '`void f(int, char)` and `void f(char, int)`', '`void f(int)` and `void f(int, int)`'], answer: 1, why: 'The two functions differ only in return type, so they have the same signature and the call `f(1)` could not choose. All the other pairs differ in type, order or number of parameters.' },
      { q: 'With overloads `f(int)`, `f(double)`, `f(char)`, which one does `f(1.5f)` call?', options: ['`f(int)`', '`f(double)`', '`f(char)`', 'Ambiguous: compile error'], answer: 1, why: '`float` is promoted to `double` (a promotion), which outranks the conversions float->int and float->char. So `f(double)` is called.' },
      { q: 'Given `void f(int a, int b = 2, int c = 3);` which declaration or call is INVALID?', options: ['`f(1)`', '`f(1, 5)`', '`f(1, 5, 9)`', '`void g(int a = 1, int b);`'], answer: 3, why: 'Defaults must be given from the right: after one parameter has a default, all later ones need one. `g(int a = 1, int b)` breaks this rule. The three calls to `f` are all fine.' },
      { q: 'With `void a(long)` and `void a(double)`, what happens with `a(1);`?', options: ['Calls `a(long)`', 'Calls `a(double)`', 'Compile error: ambiguous call', 'Calls whichever was declared first'], answer: 2, why: 'The int argument needs a standard conversion to either type and neither is ranked better, so the call is ambiguous.' },
      { q: '`int sum(int a, int b, int c = 0) { return a + b + c; }` What does `cout << sum(1, 2) << sum(1, 2, 3);` print?', options: ['36', '33', '63', '6'], answer: 0, why: '`sum(1, 2)` uses c = 0 and returns 3; `sum(1, 2, 3)` returns 6. The two numbers are printed together: 36.' },
      { q: 'The mechanism that lets the linker tell overloaded functions apart is:', options: ['Function pointers', 'Name mangling', 'Inline expansion', 'Late binding'], answer: 1, why: 'The compiler encodes the parameter types into each function\'s name (name mangling), giving every overload a unique symbol such as `_Z1fi` and `_Z1fd`.' },
      { q: 'Which statement distinguishes overriding from overloading?', options: ['Overriding uses different parameters in one class', 'Overloading needs a parent and child class', 'Overriding keeps the same signature in a child class; overloading changes the parameters in one scope', 'They are two names for the same thing'], answer: 2, why: 'Overloading: same scope, different parameters, resolved at compile time. Overriding: derived class redefines a base function with the same signature, resolved at run time when virtual.' },
      { q: 'With `void m(int *p)` and `void m(int x)`, the call `m(0);` invokes:', options: ['the pointer version', 'the int version', 'both', 'neither: error'], answer: 1, why: 'The literal 0 has type `int`, which is an exact match for `m(int)`. Converting it to a null pointer would be a conversion, which ranks lower. Use `nullptr` to get the pointer version.' }
    ] },
    { t: 'recap', items: ['**Overloading** = same name, different parameter list (number, types or order) in one scope; return type and parameter names never count.', 'The compiler ranks matches: **exact > promotion > standard conversion > user-defined conversion > ellipsis**; equal best matches give an **ambiguity error**.', '`char`/`short`/`bool` promote to `int` and `float` promotes to `double`; `1.5` is double, `1.5f` float, `\'a\'` char, `0` is an int.', 'Overloading works through **name mangling**: the compiler encodes parameter types into the symbol (`_Z1fi` for `f(int)`); `extern "C"` switches mangling off.', '**Default arguments** are given right to left, cannot skip a middle argument, are written once (in the declaration) and are evaluated at each call.', 'Defaults plus overloads can be ambiguous: `p(int)` and `p(int, int = 0)` clash on `p(5)`.', '**Overloading** (compile time, one scope) is not **overriding** (run time with virtual, parent vs child, same signature). A child function of the same name **hides** all parent overloads.', 'An **inline** function is a compile-time request to paste the body at the call; it is type-safe, unlike a macro, and can be overloaded.'] }
  ]
};
