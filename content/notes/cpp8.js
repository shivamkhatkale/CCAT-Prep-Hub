export default {
  id: 'cpp8',
  title: 'Operator overloading',
  kicker: 'C++ Programming · Day 8',
  tagline: "How `a + b` can work for your own classes, why `cout << x` must be a friend, why `++` has two faces, and which operators the language refuses to let you touch.",
  minutes: 26,
  blocks: [
    { t: 'h', text: 'What is operator overloading, and why do we need it?' },
    { t: 'p', text: "For built-in types, operators just work: `3 + 4` is 7 and `a < b` compares two numbers. The compiler knows how, because the rules for `int`, `double` and so on are built into the language. But for a class **you** wrote, like `Point` or `Fraction`, the compiler has no idea what `+` should mean." },
    { t: 'p', text: "**Operator overloading** lets you tell the compiler: \"when `+` is used on two `Point` objects, run this function.\" You are **not** inventing new operators. You are giving an existing symbol an extra meaning for your own type. The meaning is written as a normal function with a special name: the word `operator` followed by the symbol, such as `operator+`." },
    { t: 'analogy', title: 'Think of the word "charge"', text: "The word **charge** means different things depending on the situation: charge your phone, charge a customer, the police charge a suspect, cavalry charge. The word is the same, the **context** decides the meaning. Operators work the same way. `+` between two ints adds numbers; `+` between two strings joins them; `+` between two `Point` objects can add their coordinates. The type of the operands is the context.", map: [['the symbol `+`', 'the word "charge"'], ['int + int', 'charge a phone'], ['string + string', 'charge a customer'], ['Point + Point', 'a meaning you define yourself']] },
    { t: 'p', text: "Why bother? Compare `p3 = p1.add(p2);` with `p3 = p1 + p2;`. The second reads like maths and is much easier to follow. That is the entire purpose: **cleaner, more natural code** for user-defined types. It is not about speed or saving memory." },
    { t: 'diagram', kind: 'flow', title: 'What the compiler does with p1 + p2', caption: 'Operator syntax is just a disguise for a function call.', dir: 'h', cols: 4, nodes: [{ t: 'p3 = p1 + p2;', sub: 'what you write', tone: 'y' }, { t: 'Find operator+', sub: 'for (Point, Point)', tone: 'b', in: 'look up' }, { t: 'Call it', sub: 'p1.operator+(p2) or operator+(p1,p2)', tone: 'g', in: 'call' }, { t: 'p3 = result', sub: 'a new Point is stored', tone: 'y', in: 'then' }] },

    { t: 'h', text: 'Your first overloaded operator: operator+' },
    { t: 'p', text: "Take a `Point` with x and y. We want `a + b` to produce a **new** point whose coordinates are the sums. As a **member function**, `operator+` takes **one** parameter: the right-hand operand. The left-hand operand is the object itself, reached through `this`." },
    { t: 'code', title: 'operator+ as a member function', code: `class Point {
    int x, y;
public:
    Point(int x = 0, int y = 0) : x(x), y(y) {}
    Point operator+(const Point& o) const {
        return Point(x + o.x, y + o.y);   // a brand-new Point
    }
    void show() const { cout << "(" << x << "," << y << ")" << endl; }
};
int main() {
    Point a(10, 20), b(30, 40);
    Point c = a + b;                 // operator syntax
    c.show();
    Point d = a.operator+(b);        // the same call, written out
    d.show();
}`, out: '(40,60)\n(40,60)', explain: ["`a + b` is turned into `a.operator+(b)`. Inside, `x` means `a.x` and `o.x` means `b.x`.", "The function returns a **new** `Point` **by value**, because the sum is a new thing. It does not change `a` or `b`, which is why the function is `const`.", "The explicit call `a.operator+(b)` is legal and gives the identical result. It proves that the operator is only a function with a funny name."] },
    { t: 'p', text: "The parameter is `const Point&` for two reasons. A **reference** avoids copying the object. **const** promises we will not change the right-hand operand, and also lets us pass temporary objects. The member function is marked `const` at the end because it also does not change the left operand." },
    { t: 'h3', text: 'Member function or non-member function?' },
    { t: 'p', text: "An operator function can live in two places. As a **member**, the left operand is `*this`, so a binary operator has **one** parameter. As a **non-member** (a global function), nothing is hidden, so a binary operator has **two** parameters." },
    { t: 'compare', cols: [{ title: 'Member function', tone: 'b', items: ['`Point operator+(const Point& o)`', '`a + b` becomes `a.operator+(b)`', 'Left operand **must be an object of this class**.', 'Can touch private data directly.'] }, { title: 'Non-member function', tone: 'g', items: ['`Point operator+(const Point& a, const Point& b)`', '`a + b` becomes `operator+(a, b)`', 'Left operand can be **any type** (needs the right constructor).', 'Needs `friend` to read private data.'] }] },
    { t: 'code', title: 'The non-member (friend) form', code: `class Point {
    int x, y;
public:
    Point(int x = 0, int y = 0) : x(x), y(y) {}
    friend Point operator+(const Point& a, const Point& b);
    int sum() const { return x + y; }
};
Point operator+(const Point& a, const Point& b) {
    return Point(a.x + b.x, a.y + b.y);   // reads private x, y
}
int main() {
    Point a(1, 2), b(3, 4);
    cout << (a + b).sum() << endl;
}`, out: '10', explain: ["The function is outside the class, so it has two parameters. It is a friend only so it may read the private `x` and `y`.", "The sum is (1+3) + (2+4) = 10."] },
    { t: 'p', text: "Why does the choice matter? Think about `Point + int`, and then `int + Point`. With a **member** `operator+(const Point&)`, the call `a + 3` works, because `3` can convert into a `Point` through the constructor. But `3 + a` fails: the compiler needs `int.operator+(Point)`, and `int` is not a class, so there is no such member. With a **non-member** version, both orders work, because the left side can also be converted." },
    { t: 'code', title: 'Member vs non-member with a mixed expression', code: `class Pt {
public:
    int x;
    Pt(int x = 0) : x(x) {}    // lets an int become a Pt
};
Pt operator+(const Pt& a, const Pt& b) { return Pt(a.x + b.x); }
int main() {
    Pt a(5);
    Pt b = a + 3;       // 3 becomes Pt(3)
    cout << b.x << endl;
    Pt c = 3 + a;       // works: left side converts too
    cout << c.x << endl;
}`, out: '8\n8', explain: ["Because `operator+` is a non-member, both arguments are eligible for implicit conversion, so `Pt(3)` is created in either order.", "If the same operator were a member (`Pt operator+(const Pt&) const`), `3 + a` would **not compile**: \"invalid operands to binary expression int and Pt\". (Verified: that is the compiler's message.)"] },
    { t: 'remember', title: 'Rule of thumb for choosing', items: ["Operators that **change the object** (`=`, `+=`, `++`, `[]`) are best as **members**.", "Symmetric binary operators (`+`, `-`, `==`) that should accept a conversion on the left are best as **non-members**.", "`<<` and `>>` for streams must be **non-members** (next sections).", "`=`, `[]`, `()` and `->` are **only allowed as members**."] },

    { t: 'h', text: 'Which operators can and cannot be overloaded' },
    { t: 'p', text: "Almost every operator can be overloaded. A small group is **forbidden**, because they do jobs that need the compiler's own knowledge, not a function call that you control. A second small group may be overloaded, but **only as member functions**." },
    { t: 'diagram', kind: 'venn', title: 'Operators and where they can be overloaded', sets: ['Member only', 'Non-member OK'], labels: { a: '= [ ] ( ) ->', b: '<< >> + - * / == < !=', ab: '++  --  +=  unary -  !' } },
    { t: 'table', title: 'Cannot be overloaded at all', head: ['Operator', 'Name', 'Why it is protected'], rows: [['`.`', 'member selection (dot)', 'The language needs it to reach members, so it must keep one meaning'], ['`.*`', 'pointer-to-member selection', 'Same reason'], ['`::`', 'scope resolution', 'It works on names, not on objects'], ['`?:`', 'ternary conditional', 'Takes three operands; no overloading mechanism for that'], ['`sizeof`', 'size operator', 'Evaluated by the compiler at compile time'], ['`typeid`', 'type information', 'Compiler/runtime feature'], ['`static_cast`, `dynamic_cast`, `const_cast`, `reinterpret_cast`', 'casting operators', 'They are named keywords, not function-like operators']] },
    { t: 'table', title: 'Overloadable only as a member function', head: ['Operator', 'Name', 'Why a non-member is not allowed'], rows: [['`=`', 'assignment', 'It is tied to the object being assigned to, and the compiler already supplies a default one'], ['`[]`', 'subscript', 'Must be tied to one object so that `a[i]` means "inside a"'], ['`()`', 'function call', 'Same reason: `obj(args)` calls the object itself'], ['`->`', 'arrow', 'Same reason']] },
    { t: 'code', title: 'Compile errors you can recognise', noRun: true, code: `// (1) at least one operand must be a class or enum type
int operator+(int a, int b) { return a - b; }   // ERROR

// (2) cannot change the number of operands: + takes 1 or 2 only
class P { public: P operator+(P a, P b); };      // ERROR (3 params)

// (3) = must be a member
class Q { };
Q operator=(Q& a, const Q& b);                    // ERROR`, explain: ["This block is deliberately wrong, so it is marked `noRun`. I compiled each line: the compiler says \"must have at least one parameter of class or enumeration type\", \"must be a unary or binary operator\" and \"must be a non-static member function\".", "These three rules cover most \"which of these is illegal\" questions."] },
    { t: 'remember', title: 'Rules that can never be broken', items: ["You cannot **invent** new operator symbols (no `**` or `<>`).", "You cannot change the **number of operands**: binary stays binary.", "You cannot change **precedence or associativity**: `a + b * c` still multiplies first.", "You cannot overload operators for **built-in types only** (int + int); one operand must be a user-defined type.", "Overloading **does not** make related operators appear automatically: overloading `+` does not give `+=`, and `==` does not give `!=`."] },
    { t: 'code', title: 'Precedence does not change', code: `class C {
public:
    int v;
    C(int v) : v(v) {}
    C operator+(const C& o) const { cout << "+ "; return C(v + o.v); }
    C operator*(const C& o) const { cout << "* "; return C(v * o.v); }
};
int main() {
    C a(2), b(3), c(4);
    C r = a + b * c;          // * still binds tighter than +
    cout << r.v << endl;
}`, out: '* + 14', explain: ["The multiplication `b * c` happens first (prints `*`), giving 12. Then `a + 12` prints `+` and gives 14.", "Your functions can do anything, but the **order** in which they are called is fixed by the language's normal precedence."] },

    { t: 'h', text: 'Unary operators, comparison, and the assignment family' },
    { t: 'p', text: "A **unary** operator has one operand, such as `-x`, `!x`, `++x`. As a member, it takes **no** parameters at all, because the one operand is `*this`. Comparison operators return `bool`." },
    { t: 'code', title: 'Unary minus, not, equality and less-than', code: `class M {
public:
    int v;
    M(int v) : v(v) {}
    bool operator==(const M& o) const { return v == o.v; }
    bool operator<(const M& o) const { return v < o.v; }
    M operator-() const { return M(-v); }      // unary: no parameter
    bool operator!() const { return v == 0; }
};
int main() {
    M a(3), b(3), c(0);
    cout << (a == b) << (a < b) << (-a).v << (!c) << (!a) << endl;
}`, out: '10-310', explain: ["`a == b` is 1, `a < b` is 0, `(-a).v` is -3, `!c` is 1 (v is 0), `!a` is 0.", "Printed together the digits and the minus sign give `10-310`. In an exam, split such a line into pieces and evaluate one by one."] },
    { t: 'h3', text: 'Compound assignment: operator+= and reusing it' },
    { t: 'p', text: "`a += b` changes `a` itself, so it is naturally a member that returns `*this` by reference. A nice trick is to write `+` **using** `+=`: copy the left operand, add the right one into the copy, and return the copy. This keeps the logic in one place." },
    { t: 'code', title: '+= returns a reference, + returns a value', code: `class P {
public:
    int v;
    P(int v) : v(v) {}
    P& operator+=(const P& o) { v += o.v; return *this; }
    P operator+(const P& o) const {
        P t(*this);          // copy of the left side
        t += o;
        return t;            // a new object
    }
};
int main() {
    P a(1), b(2);
    (a += b) += b;           // a changes twice: 1+2+2
    cout << a.v << " " << (a + b).v << " " << a.v << endl;
}`, out: '5 7 5', explain: ["`(a += b)` returns a reference to `a` itself, so the second `+= b` also hits `a`: 1 + 2 + 2 = 5.", "`a + b` builds a temporary with value 7 and **leaves `a` unchanged**, so the last value is still 5."] },
    { t: 'h3', text: 'Assignment operator and chaining' },
    { t: 'p', text: "`x = y = z;` is read as `x = (y = z);` because assignment goes **right to left**. For that to work, `y = z` must **produce a value** that the outer assignment can use. So `operator=` returns `*this` as a reference. (The copy-assignment details, including the self-assignment check, were covered in the previous topic.)" },
    { t: 'code', title: 'Why operator= returns *this', code: `class V {
public:
    int a;
    V(int a = 0) : a(a) {}
    V& operator=(const V& o) {
        cout << "assign ";
        a = o.a;
        return *this;        // lets the chain continue
    }
};
int main() {
    V x(1), y(2), z(3);
    x = y = z;
    cout << x.a << y.a << z.a << endl;
}`, out: 'assign assign 333', explain: ["The inner assignment `y = z` runs first (prints `assign`), and returns `y`.", "Then `x = y` runs (second `assign`). All three end up with 3."] },
    { t: 'trap', title: "Overloading && or || kills short-circuiting", text: "Built-in `a && b` does **not evaluate b** when `a` is false. Once you overload `&&` for your class, it becomes an ordinary function call, so **both sides are evaluated** before the call. The same is true of `||` and the comma operator. Good practice is not to overload them at all. If a question shows an overloaded `&&` with a side effect on the right side, the side effect **does** happen." },

    { t: 'h', text: 'Prefix and postfix ++ and --' },
    { t: 'p', text: "There is a puzzle: `++` can appear **before** (`++c`) or **after** (`c++`) the variable, but both are written as `operator++`. They differ in meaning, so C++ needs a way to tell the two apart. The rule is a small trick: the **postfix** version takes **one dummy `int` parameter**. The dummy is never used. It exists only to give the two functions different signatures." },
    { t: 'table', head: ['Form', 'Signature (member)', 'Does', 'Returns'], rows: [['`++c` (prefix)', '`Cnt& operator++()`', 'Increment first', 'The **same object**, by reference'], ['`c++` (postfix)', '`Cnt operator++(int)`', 'Save old value, increment', 'The **old copy**, by value']] },
    { t: 'code', title: 'Both flavours of ++', code: `class Cnt {
    int n;
public:
    Cnt(int n = 0) : n(n) {}
    Cnt& operator++() { ++n; return *this; }        // prefix
    Cnt operator++(int) {                           // postfix
        Cnt old = *this;     // remember the old state
        ++n;
        return old;          // hand back the old value
    }
    int get() const { return n; }
};
int main() {
    Cnt c(5);
    Cnt a = ++c;     // c becomes 6, a gets the new value
    Cnt b = c++;     // b gets 6 (old), c becomes 7
    cout << a.get() << " " << b.get() << " " << c.get() << endl;
}`, out: '6 6 7', explain: ["`++c` increments to 6 and returns the object itself, so `a` is 6.", "`c++` copies the object (n = 6), increments `c` to 7, and returns the copy, so `b` is 6.", "Final values: a = 6, b = 6, c = 7."] },
    { t: 'diagram', kind: 'seq', title: 'What c++ does, step by step', caption: "The postfix form must create a copy. That is why it is slower than the prefix form for big objects.", actors: ['caller', 'operator++(int)', 'object c'], step: 48, msgs: [{ from: 0, to: 1, t: 'c++', note: 'dummy int passed' }, { from: 1, to: 1, t: 'old = copy of c  (n = 6)' }, { from: 1, to: 2, t: '++n  (n becomes 7)' }, { from: 1, to: 0, t: 'return old  (6)', dashed: true }] },
    { t: 'p', text: "Why does prefix return a **reference** but postfix a **value**? Prefix hands back the **actual object**, so something like `++(++b)` increments the same object twice. Postfix returns a **temporary copy**, which is a different object, so applying `++` twice to it changes the temporary and not the original." },
    { t: 'code', title: 'Reference return versus value return', code: `class C {
public:
    int v;
    C(int v = 0) : v(v) {}
    C operator++(int) { C t(*this); v++; return t; }
    C& operator++() { v++; return *this; }
};
int main() {
    C a(1);
    int r1 = (a++).v;     // old value 1; a is now 2
    int r2 = (++a).v;     // new value 3; a is now 3
    cout << r1 << r2 << a.v << endl;
    C b(10);
    ++(++b);              // hits b twice
    cout << b.v << endl;
    C d(10);
    (d++)++;              // second ++ hits a temporary
    cout << d.v << endl;
}`, out: '133\n12\n11', explain: ["`r1` is 1 (old), `r2` is 3 (new), final `a.v` is 3: printed `133`.", "`++(++b)` works on `b` twice: 12.", "`(d++)++` increments `d` once and then the temporary copy, so `d` is only 11."] },
    { t: 'trap', title: "The int in operator++(int) is not a value", text: "Students think `c++` passes the number 1 or that `c++5` is possible. The `int` is a **dummy tag** and is always 0 when the compiler supplies it; you never use it. Another favourite: writing `Cnt operator++(Cnt)` or `Cnt operator++(void)` for postfix. Only the version with a single unnamed `int` is the postfix one. For `--` the same rule applies." },

    { t: 'h', text: 'Stream operators << and >> must be friends' },
    { t: 'p', text: "We want `cout << p` to print a `Point`. Look at the **left** operand: it is `cout`, an object of type `ostream`, and **not** our class. A member `operator<<` would have to be defined **inside `ostream`**, a library class that we cannot edit. So the function **must be a non-member** with the stream as the first parameter." },
    { t: 'p', text: "To read the private `x` and `y`, it is declared a `friend` inside our class. The function takes the stream **by reference** (streams cannot be copied), and **returns that same stream by reference**, so that `cout << a << b` can chain." },
    { t: 'code', title: 'operator<< as a friend', code: `class Point {
    int x, y;
public:
    Point(int x = 0, int y = 0) : x(x), y(y) {}
    friend ostream& operator<<(ostream& os, const Point& p);
};
ostream& operator<<(ostream& os, const Point& p) {
    return os << "(" << p.x << "," << p.y << ")";
}
int main() {
    Point a(1, 2), b(3, 4);
    cout << a << b << endl;       // chain: ((cout << a) << b) << endl
    cout << "start " << a << endl;
}`, out: '(1,2)(3,4)\nstart (1,2)', explain: ["`cout << a` calls `operator<<(cout, a)`, prints `(1,2)`, and **returns `cout`**. The next `<< b` then works on that returned `cout`.", "If the function returned `void`, `cout << a << b` would fail to compile (that is a common exam question).", "The `friend` line gives access to `x` and `y`; the definition outside does not repeat the word `friend`."] },
    { t: 'diagram', kind: 'seq', title: 'cout << a << b  as two function calls', actors: ['main', 'operator<<', 'cout'], step: 46, msgs: [{ from: 0, to: 1, t: 'operator<<(cout, a)' }, { from: 1, to: 2, t: 'writes "(1,2)"', dashed: true }, { from: 1, to: 0, t: 'returns cout&', dashed: true }, { from: 0, to: 1, t: 'operator<<(cout, b)', note: 'on the returned cout' }, { from: 1, to: 2, t: 'writes "(3,4)"', dashed: true }] },
    { t: 'p', text: "`operator>>` for input follows the same pattern, with `istream&` as the first parameter and **a non-const reference** to the object, because reading must change it." },
    { t: 'code', title: 'operator>> reads into the object (input 21)', code: `class P {
public:
    int v;
    P(int v) : v(v) {}
};
istream& operator>>(istream& is, P& p) {
    return is >> p.v;       // reads straight into p
}
int main() {
    P p(0);
    cin >> p;               // the input is: 21
    cout << p.v * 2 << endl;
}`, noRun: true, explain: ["This block reads keyboard input, so the automatic checker cannot feed it a number; it is marked `noRun`. I ran it separately with input 21 and the output is `42`.", "`P& p` is **non-const**, because the function must write into it. Using `const P&` here is an error."] },
    { t: 'trap', title: "A member operator<< reverses the order", text: "If you write `void operator<<(ostream& os) const` **inside** the class, it compiles, but you must call it as `p << cout;` with the object on the **left**. That is backwards and breaks every chain. And if a non-member `operator<<` returns `void`, `cout << p << q` fails. Remember the pattern: **friend, stream first, stream out**." },

    { t: 'h', text: 'Subscript [], call () and arrow ->' },
    { t: 'p', text: "These four operators (`=`, `[]`, `()`, `->`) are the **member-only** group. They are the building blocks of classes that behave like arrays, functions and pointers." },
    { t: 'h3', text: 'operator[] : make an object behave like an array' },
    { t: 'p', text: "To allow both reading and writing (`a[1] = 77;`), the function must **return a reference** to the element. If it returned by value, you would be assigning to a temporary copy and the original would not change. A second, `const` version lets constant objects be read." },
    { t: 'diagram', kind: 'flow', title: 'a[1] = 77 is really a function call that returns a box', dir: 'h', cols: 3, nodes: [{ t: 'a[1] = 77', sub: 'what you write', tone: 'y' }, { t: 'a.operator[](1)', sub: 'returns int& to d[1]', tone: 'b', in: 'compiler' }, { t: 'd[1] now 77', sub: 'real element changed', tone: 'g', in: 'assign' }] },
    { t: 'code', title: 'An array wrapper with operator[]', code: `class Arr {
    int d[3];
public:
    Arr() { for (int i = 0; i < 3; i++) d[i] = i * 10; }
    int& operator[](int i) { return d[i]; }              // read/write
    const int& operator[](int i) const { return d[i]; }  // read only
};
int main() {
    Arr a;
    a[1] = 77;                // works because we return a reference
    cout << a[0] << " " << a[1] << " " << a[2] << endl;
    const Arr c;
    cout << c[2] << endl;     // picks the const version
}`, out: '0 77 20\n20', explain: ["`a[1] = 77` becomes `a.operator[](1) = 77`. The call returns `d[1]` as a reference, and the assignment writes into the real element.", "For the const object `c`, the compiler picks the const overload, which returns a read-only reference."] },
    { t: 'h3', text: 'operator() : the function-call operator' },
    { t: 'p', text: "An object with `operator()` can be **called like a function**. Such an object is called a **functor** (function object). Unlike a plain function, it can **remember state** in its data members. It also accepts any number of parameters, which is why `m(1, 0)` is a neat way to index a 2-D matrix." },
    { t: 'code', title: 'A functor that remembers a number', code: `class Adder {
    int k;
public:
    Adder(int k) : k(k) {}
    int operator()(int v) const { return v + k; }
};
int main() {
    Adder add5(5);
    cout << add5(10) << " " << Adder(1)(1) << endl;
}`, out: '15 2', explain: ["`add5(10)` is `add5.operator()(10)`: 10 + 5 = 15.", "`Adder(1)(1)` builds a temporary `Adder` with k = 1 and calls it with 1, giving 2."] },
    { t: 'h3', text: 'operator-> : the smart pointer trick' },
    { t: 'p', text: "Overloading `->` and `*` lets an object **act like a pointer**. This is how smart pointers such as `unique_ptr` work: they hold a raw pointer inside, and `->` hands it out so that `sp->show()` reaches the real object." },
    { t: 'code', title: 'A tiny pointer-like wrapper', code: `struct Data {
    int v;
    void show() { cout << "v=" << v << endl; }
};
class Ptr {
    Data* p;
public:
    Ptr(Data* p) : p(p) {}
    Data* operator->() { return p; }     // sp-> uses this
    Data& operator*() { return *p; }     // *sp uses this
};
int main() {
    Data d{42};
    Ptr sp(&d);
    sp->show();
    (*sp).v = 7;
    sp->show();
}`, out: 'v=42\nv=7', explain: ["`sp->show()` first calls `sp.operator->()`, which returns the raw `Data*`. The arrow is then applied to that pointer.", "`*sp` returns a reference to the `Data`, so we can assign `7` into its `v`."] },
    { t: 'h3', text: 'Conversion operators (bonus)' },
    { t: 'p', text: "A special member function with **no return type** and the name `operator int()` converts your object **into** an `int` whenever the compiler needs one. This is the reverse of a one-argument constructor, which converts an `int` **into** your class." },
    { t: 'code', title: 'operator int()', code: `class T {
public:
    int v;
    T(int v) : v(v) {}
    operator int() const { return v; }   // no return type written
};
int main() {
    T t(8);
    int x = t + 2;        // t is converted to int, then added
    cout << x << endl;
}`, out: '10', explain: ["There is no `operator+` for `T`, so the compiler converts `t` to `int` (8) and uses the built-in `+`.", "Be careful: implicit conversions can make a program do surprising things, so mark them `explicit` in real code."] },

    { t: 'h', text: 'Return by value or by reference? A decision table' },
    { t: 'p', text: "A common source of bugs and of exam questions is the return type. The rule is simple once you ask: **does the operator produce a new object, or give back an existing one?**" },
    { t: 'table', head: ['Operator', 'Return type', 'Reason'], rows: [['`+  -  *  /` (arithmetic)', '`T` (by value)', 'Produces a **new** object; returning a reference to a local would dangle'], ['`=  +=  -=` (assignment family)', '`T&` (reference to `*this`)', 'Gives back the **same** object, allows chains'], ['prefix `++ --`', '`T&`', 'Same object, after the change'], ['postfix `++ --`', '`T` (by value)', 'The **old** value, a copy'], ['`[]`', '`T&` / `const T&`', 'So the caller can write to the element'], ['`<<  >>`', '`ostream&` / `istream&`', 'Same stream, so the chain continues'], ['`==  <  !=`', '`bool`', 'A yes or no answer']] },
    { t: 'code', title: 'Which operations copy? (counting K)', code: `class S {
public:
    int v;
    S(int v) : v(v) {}
    S(const S& o) : v(o.v) { cout << "K "; }
    S operator+(S o) { return S(v + o.v); }          // by value
    S operator-(const S& o) { return S(v - o.v); }   // by reference
};
int main() {
    S a(5), b(2);
    S c = a + b;           // the parameter 'o' is copied
    cout << "| ";
    S d = a - b;           // no copy needed
    cout << endl;
}`, out: 'K |', explain: ["`operator+(S o)` takes its parameter **by value**, so the argument `b` is copied: one `K`.", "`operator-` takes `const S&`, so no copy occurs. (The returned objects are built directly in `c` and `d` by the compiler; since C++17 that elision is guaranteed.)", "Rule: take operands by `const T&`, so large objects are not copied needlessly."] },
    { t: 'trap', title: "Returning a reference to a local variable", text: "`Point& operator+(const Point& o) { Point t(...); return t; }` compiles and may even seem to work, but `t` dies when the function ends and the reference **dangles**. Arithmetic operators must return **by value**. A question that shows `T& operator+` returning a local object is asking for \"undefined behaviour\"." },

    { t: 'h', text: 'Templates: writing code once for many types' },
    { t: 'p', text: "Operator overloading is about reusing a **symbol** for many types. **Templates** solve the matching problem for **code**: how to write a `swap` or a `biggest` function once and have it work for `int`, `double` and `string`. Without them you would copy and paste the same function with a different type name each time." },
    { t: 'analogy', title: 'Think of a cookie cutter', text: "A cookie cutter has a **shape** (the logic). You can press it into chocolate, ginger or plain dough (the **type**). The cutter is written once. A template is the cutter; each time you use it with a new type, the compiler presses out a ready-made copy for that type.", map: [['template<class T>', 'the cutter'], ['`T`', 'the dough, chosen at the time of use'], ['`biggest<int>`', 'a cookie cut from int dough'], ['instantiation', 'the compiler making the cookie']] },
    { t: 'p', text: "A template begins with `template<typename T>` (or `template<class T>`, which means exactly the same). `T` is a **type parameter**: a placeholder for a type to be named later. The compiler **generates** a real function for every type you use it with. This happens at compile time, so templates do not make the program shorter or faster. They save the **programmer's** effort." },
    { t: 'diagram', kind: 'flow', title: 'One template, many real functions', caption: 'The compiler stamps out a separate function for each type you actually use.', dir: 'h', cols: 4, nodes: [{ t: 'template<class T> T biggest(T,T)', sub: 'the pattern', tone: 'y' }, { t: 'int biggest(int,int)', sub: 'biggest(3, 9)', tone: 'g', in: 'T = int' }, { t: 'double biggest(double,double)', sub: 'biggest(2.5, 1.5)', tone: 'b', in: 'T = double' }, { t: 'char biggest(char,char)', sub: "biggest('a','z')", tone: 'p', in: 'T = char' }] },
    { t: 'code', title: 'A function template', code: `template<class T>
void swap_number(T &o1, T &o2) {
    T temp = o1;
    o1 = o2;
    o2 = temp;
}
template<typename T>
T biggest(T a, T b) { return a > b ? a : b; }

int main() {
    int a = 10, b = 20;
    swap_number<int>(a, b);          // type given explicitly
    cout << a << " " << b << endl;
    string s1 = "Pune", s2 = "Karad";
    swap_number(s1, s2);             // type deduced from arguments
    cout << s1 << " " << s2 << endl;
    cout << biggest(3, 9) << biggest(2.5, 1.5)
         << biggest('a', 'z') << endl;
}`, out: '20 10\nKarad Pune\n92.5z', explain: ["`swap_number<int>` names the type argument. The second call has no `<>`, and the compiler **deduces** `T = string` from the arguments.", "`biggest` was instantiated three times, for `int`, `double` and `char`; each is a separate real function.", "References (`T &`) are used so the swap changes the caller's variables."] },
    { t: 'p', text: "Templates can also be **classes**. Here `T` is the element type of an array wrapper. You must always write the type in angle brackets when you make an object, because there is no argument from which to deduce it (until C++17 added limited deduction)." },
    { t: 'code', title: 'A class template', code: `template<class T>
class Array {
    int size;
    T* arr;
public:
    Array(int n) : size(n), arr(new T[n]) {}
    ~Array() { delete[] arr; }
    T& operator[](int i) { return arr[i]; }
    int len() const { return size; }
};
int main() {
    Array<char> c(3);
    c[0] = 'C'; c[1] = '+'; c[2] = '+';
    for (int i = 0; i < c.len(); i++) cout << c[i];
    cout << endl;
    Array<int> n(2);
    n[0] = 4; n[1] = 5;
    cout << n[0] + n[1] << endl;
}`, out: 'C++\n9', explain: ["`Array<char>` and `Array<int>` are two different classes made from one template. They are unrelated to each other.", "Here the template and operator overloading meet: `operator[]` returns `T&`, so it works for every element type."] },
    { t: 'trap', title: "Template argument deduction does not mix types", text: "`biggest(3, 2.5)` does **not** compile with a single `T`: one argument says `int`, the other says `double`, and the compiler will not choose for you (\"deduced conflicting types for parameter T\"). Fix it with `biggest<double>(3, 2.5)` (prints 3) or two type parameters. Another trap: a template that uses `a + b` fails for a class that has no `operator+`, and the error is reported when you **use** it, not when you write it." },

    { t: 'exam', text: "CCAT asks operator overloading in four ways: (1) **Which is illegal?** Check the lists: `. .* :: ?: sizeof typeid` and the cast operators cannot be overloaded; `= [] () ->` must be members; `<<` must be a non-member. (2) **Trace** `a + b * c` or `x = y = z`: precedence is unchanged; assignment is right to left. (3) **Prefix vs postfix**: the dummy `int` means postfix; postfix returns the old value, a copy. (4) **Return type**: new object means by value; same object (`=`, `+=`, `++x`, `<<`) means by reference. Check each answer by asking \"would a chain such as `a = b = c` or `cout << a << b` still work?\"" },
    { t: 'quiz', items: [
      { q: 'Which operator CANNOT be overloaded in C++?', options: ['`[]`', '`->`', '`::`', '`()`'], answer: 2, why: 'The scope resolution operator `::` (like `.`, `.*`, `?:`, `sizeof`, `typeid` and the cast operators) is not overloadable. `[]`, `->` and `()` can be, but only as members.' },
      { q: '`Cnt c(5); Cnt a = ++c; Cnt b = c++;` with the usual prefix (return `*this`) and postfix (return old copy) operators. What are a, b, c at the end?', options: ['6, 7, 7', '6, 6, 7', '5, 6, 7', '6, 6, 6'], answer: 1, why: '`++c` makes c 6 and a gets that 6. `c++` returns the old value 6 (b) and then makes c 7. Verified by running it.' },
      { q: 'A class has `Pt(int x = 0)` and a **member** `Pt operator+(const Pt&) const`. Which statement is true for `Pt a(5); Pt b = a + 3; Pt c = 3 + a;`?', options: ['Both lines compile', 'Only the first line compiles', 'Only the second line compiles', 'Neither compiles'], answer: 1, why: '`a + 3` is `a.operator+(Pt(3))`. For `3 + a` the left operand is an `int`, which has no member operator+, and member operators never convert the left operand. Verified: the compiler says invalid operands int and Pt. A non-member operator would accept both.' },
      { q: 'Why must `operator<<` for `cout << obj` be a non-member function?', options: ['Because members cannot return references', 'Because the left operand is an ostream, not our class', 'Because it needs the `this` pointer', 'Because `<<` is a keyword'], answer: 1, why: 'For a member function the left operand must be an object of the class itself. Here the left operand is `cout`, of the library class `ostream`, which we cannot modify. So the function is a friend or other non-member.' },
      { q: '`V x(1), y(2), z(3); x = y = z;` where `operator=` prints "assign " and returns `*this` by reference. What is printed with the values (x.a y.a z.a)?', options: ['assign 333', 'assign assign 333', 'assign assign 123', 'assign assign 321'], answer: 1, why: 'The chain is `x = (y = z)`, two assignments, so "assign " is printed twice. All three values become 3.' },
      { q: 'What is the output? `C a(2), b(3), c(4); C r = a + b * c;` with `operator+` printing "+ " and `operator*` printing "* ", then `cout << r.v`, where the functions add and multiply the values.', options: ['+ * 20', '* + 14', '+ * 14', '* + 20'], answer: 1, why: 'Overloading does not change precedence: `b * c` runs first (prints `*`, value 12), then `a + 12` (prints `+`, value 14).' },
      { q: 'Which return type is correct for the postfix `operator++(int)` of class `T`?', options: ['`T&`', '`T`', '`void`', '`T*`'], answer: 1, why: 'Postfix must return the value **before** the increment. That is a temporary copy, so it must be returned by value. Returning a reference to the object would show the new value, and a reference to the local copy would dangle.' },
      { q: '`template<class T> T biggest(T a, T b){ return a > b ? a : b; }`. Which call fails to compile?', options: ['`biggest(3, 9)`', '`biggest(2.5, 1.5)`', '`biggest(3, 2.5)`', '`biggest<double>(3, 2.5)`'], answer: 2, why: 'With one type parameter, `3` deduces T = int and `2.5` deduces T = double, which conflict. Naming the type explicitly, as in the last option, makes it legal and it prints 3.' }
    ] },
    { t: 'recap', items: ["Operator overloading gives an existing symbol a meaning for your own class by defining a function named `operator` plus the symbol. It improves **readability** only; it cannot create new operators or change precedence, associativity or operand count.", "`a + b` means `a.operator+(b)` (member, **one** parameter) or `operator+(a, b)` (non-member, **two** parameters).", "Cannot be overloaded: `. .* :: ?: sizeof typeid` and the four cast operators. Member-only: `= [] () ->`. At least one operand must be a user-defined type.", "Arithmetic operators return a **new object by value**; `=`, `+=`, prefix `++` return `*this` by reference; `[]` returns a reference so it can be written to.", "Prefix `++` is `T& operator++()`; postfix is `T operator++(int)` with a dummy `int`, and it returns the **old** value as a copy.", "`<<` and `>>` for streams are **friend / non-member** functions taking and returning the stream by reference, so that chains like `cout << a << b` work.", "`operator()` makes functors, `operator[]` makes array-like objects, and `operator->` with `operator*` makes pointer-like objects (smart pointers).", "Overloaded `&&`, `||` and `,` lose their built-in short-circuit and ordering guarantees; avoid them.", "A **template** is a compile-time pattern: `template<class T>` creates a separate real function or class for each type used. It saves programmer effort, not run time or code size, and mixed-type arguments cannot be deduced together."] }
  ]
};
