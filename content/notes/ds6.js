const C = String.raw;
export default {
  id: 'ds6',
  title: 'Doubly linked lists and stacks',
  kicker: 'Data Structures · Day 6',
  tagline: 'Give every node a second pointer and the list can walk backwards. Then take the simplest rule in computing - last in, first out - and watch it run brackets, recursion and calculators.',
  minutes: 30,
  blocks: [
    { t: 'h', text: 'Why a second pointer, and why a stack?' },
    { t: 'p', text: 'A **singly linked list** node knows only the node **after** it. That is like a one-way street: you can drive forward, but to go back one house you must return to the start of the street and drive again. Three real problems follow from this.' },
    { t: 'list', items: ['**You cannot reach the previous node.** If you hold a pointer to node X and want to delete X, you need the node before it - and the only way to find it is to walk from `head`, which is O(n).', '**You can only walk forward.** Reading the list backwards is impossible without extra work.', '**Adding or deleting at the last node is slow** unless you keep a separate tail pointer.'] },
    { t: 'analogy', title: 'Think of the coaches of a train', text: 'In a goods train every coach is hooked to the coach in front **and** the coach behind. A guard standing in any coach can walk to the engine or to the tail. A singly linked list is a rope where each coach holds only the hand of the one in front: you can only walk toward the end.', map: [['node', 'one coach'], ['`next` pointer', 'the hook to the coach behind'], ['`prev` pointer', 'the hook to the coach in front'], ['`head`', 'the engine']] },
    { t: 'p', text: 'The second half of today is the **stack**. A stack is not a new memory layout; it is a **rule** about how you are allowed to add and remove things: only at one end, and the thing added last must leave first. The rule is so useful that your computer runs on it - every function call you ever make uses one.' },
    { t: 'analogy', title: 'Think of a stack of plates at a wedding buffet', text: 'Clean plates are placed on top, and guests pick from the top. You cannot pull a plate from the middle without the pile falling. The plate put **last** is taken **first**.', map: [['push', 'put a plate on top'], ['pop', 'take the top plate'], ['peek', 'look at the top plate without taking it'], ['top', 'the only plate you can touch']] },

    { t: 'h', text: 'The doubly linked list: three parts per node' },
    { t: 'p', text: 'In a **doubly linked list** every node has **three** parts: the data, a `next` pointer to the node after it, and a `prev` pointer to the node before it. The `head` pointer holds the address of the first node. In the plain (linear) version the `prev` of the first node and the `next` of the last node are both `NULL`.' },
    { t: 'code', title: 'The node in C', noRun: true, code: C`struct node {
    int data;
    struct node *prev;   /* address of the node before */
    struct node *next;   /* address of the node after  */
};`, explain: ['Each node costs one more pointer than a singly linked node: 8 bytes extra on a 64-bit machine.', 'This is the price we pay for walking in both directions.'] },
    { t: 'diagram', kind: 'linked', title: 'A doubly linear linked list', caption: 'Each node box is split into three parts: prev | data | next. The two NULLs sit at the two ends.', double: true, nodes: [{ v: 10, label: '0x100' }, { v: 20, label: '0x200' }, { v: 30, label: '0x300' }], head: 'head', tail: 'tail' },
    { t: 'p', text: 'Look at the arrows between two neighbours: there are **two** of them, one pointing forward and one pointing back. This is the whole idea, and also the whole source of trouble: whenever you add or remove a node, **both** arrows on **both** sides must be fixed. Forget one and the list is silently corrupted.' },
    { t: 'h3', text: 'The three flavours you must know' },
    { t: 'table', head: ['Type', 'Where the ends point', 'Best for'], rows: [['Singly linear', 'last `next` = NULL', 'simple forward lists'], ['Doubly linear (DLLL)', 'first `prev` = NULL, last `next` = NULL', 'walk both ways, O(1) delete of a known node'], ['Doubly circular (DCLL)', 'first `prev` = last node, last `next` = first node', 'O(1) add/delete at **both** ends']] },
    { t: 'diagram', kind: 'linked', title: 'A doubly circular linked list (DCLL)', caption: 'The last node\'s next points back to the first, and the first node\'s prev points to the last. There is no NULL anywhere.', double: true, circular: true, nodes: [{ v: 10 }, { v: 20 }, { v: 30 }, { v: 40 }], head: 'head' },
    { t: 'p', text: 'Why is the circular version special? In a doubly linear list, adding or deleting at the **last** node means first **walking** to the last node - O(n) - unless you keep a tail pointer. In a DCLL the last node is simply `head->prev`. You reach it in one step, so `add_first`, `add_last`, `delete_first` and `delete_last` are **all O(1)**.' },
    { t: 'remember', title: 'Must-know facts about the three lists', items: ['Doubly linear: `prev` of first = NULL and `next` of last = NULL.', 'Doubly circular: `head->prev` is the last node and `last->next` is `head`.', 'DCLL gives O(1) at both ends without a separate tail pointer.', 'A doubly linked node needs **more memory** (two pointers) but gives easier deletion.'] },

    { t: 'h', text: 'Pointer surgery: inserting into a doubly linked list' },
    { t: 'p', text: 'Inserting a node into a **singly** list needs two pointer changes. In a **doubly** list inserting in the middle needs **four**. The safe method is always the same: first set the **new node\'s own two pointers**, then fix the two neighbours. If you touch the neighbours first you may lose the only address you needed.' },
    { t: 'steps', items: ['Create the new node `n` and fill its data.', '`n->prev = p;` (the new node looks back at `p`).', '`n->next = p->next;` (the new node looks forward at the old successor).', 'If a successor exists, `p->next->prev = n;` (the successor now looks back at the new node).', '`p->next = n;` (finally `p` looks forward at the new node).'] },
    { t: 'diagram', kind: 'linked', title: 'Before: we hold p = node 10', caption: 'We want to put a new node 20 between 10 and 30. The new node is floating, not yet connected.', double: true, nodes: [{ v: 10, label: 'p' }, { v: 30 }, { v: 40 }], head: 'head' },
    { t: 'diagram', kind: 'linked', title: 'After: all four pointers fixed', caption: 'Four arrows changed: n->prev, n->next, 30->prev and 10->next. Fix the new node\'s two pointers first.', double: true, nodes: [{ v: 10, label: 'p', tone: 'g' }, { v: 20, label: 'new', tone: 'y' }, { v: 30 }, { v: 40 }], head: 'head' },
    { t: 'trap', title: 'Do the surgery in the wrong order and you lose the list', text: 'If you write `p->next = n;` **first**, you have overwritten the only pointer that remembered the old successor. The node 30 and everything after it is now unreachable (a memory leak) and `n->next = p->next` would just point to `n` itself. Always make the new node point **outwards** first, and only then redirect the old nodes.' },
    { t: 'h3', text: 'Insert at the front' },
    { t: 'p', text: 'At the front there is no `p`. The new node becomes the head: its `next` is the old head, its `prev` is NULL, and the old head must now look back at it. If the list was empty there is no old head to fix - so we guard that line with `if (head)`.' },
    { t: 'code', title: 'add_first, add_after and printing both ways', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int data; struct node *prev, *next; };
struct node *head = NULL;
struct node *make(int v) {
    struct node *n = malloc(sizeof *n);
    n->data = v; n->prev = n->next = NULL;
    return n;
}
void add_first(int v) {
    struct node *n = make(v);
    n->next = head;
    if (head) head->prev = n;
    head = n;
}
void add_after(struct node *p, int v) {
    struct node *n = make(v);
    n->prev = p;  n->next = p->next;
    if (p->next) p->next->prev = n;
    p->next = n;
}
void show(void) {
    struct node *t = head, *last = NULL;
    printf("fwd:");
    for (; t; last = t, t = t->next) printf(" %d", t->data);
    printf("\nbwd:");
    for (t = last; t; t = t->prev) printf(" %d", t->data);
    printf("\n");
}
int main(void) {
    add_first(30); add_first(10);
    add_after(head, 20);
    show();
    return 0;
}`, out: 'fwd: 10 20 30\nbwd: 30 20 10', explain: ['`add_first(30)` then `add_first(10)` builds 10 -> 30, because each call puts the new node in front.', '`add_after(head, 20)` inserts between 10 and 30 with the four-pointer surgery.', 'The backward loop works only because every `prev` pointer is correct. If it printed wrongly, a pointer was missed during insertion.'] },

    { t: 'h', text: 'Pointer surgery: deleting from a doubly linked list' },
    { t: 'p', text: 'This is where the doubly list wins. In a singly list you must have a pointer to the **previous** node to delete a node, which costs O(n) to find. In a doubly list the node **carries** that address in its own `prev` field. If you hold a pointer `x` to the node, you can delete it in **O(1)**.' },
    { t: 'steps', items: ['If `x->prev` exists, `x->prev->next = x->next;` (the left neighbour jumps over `x`). Otherwise `x` was the head, so `head = x->next;`.', 'If `x->next` exists, `x->next->prev = x->prev;` (the right neighbour looks back over `x`).', '`free(x);` - give the memory back, but only after both lines above.'] },
    { t: 'diagram', kind: 'linked', title: 'Deleting the node 20', caption: 'Node 20 (red) is bypassed: 10->next jumps to 30 and 30->prev jumps back to 10. Then 20 is freed.', double: true, nodes: [{ v: 10, tone: 'g' }, { v: 20, tone: 'r', label: 'x' }, { v: 30, tone: 'g' }, { v: 40 }], head: 'head' },
    { t: 'code', title: 'Delete a node whose address we hold', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int data; struct node *prev, *next; };
struct node *head = NULL;
void add_last(int v) {
    struct node *n = malloc(sizeof *n), *t = head;
    n->data = v; n->next = NULL;
    if (!head) { n->prev = NULL; head = n; return; }
    while (t->next) t = t->next;
    t->next = n; n->prev = t;
}
void del(struct node *x) {
    if (x->prev) x->prev->next = x->next;
    else head = x->next;
    if (x->next) x->next->prev = x->prev;
    free(x);
}
void show(void) {
    for (struct node *t = head; t; t = t->next)
        printf("%d ", t->data);
    printf("\n");
}
int main(void) {
    for (int i = 1; i <= 5; i++) add_last(i * 10);
    show();
    del(head->next->next);   /* delete 30 */
    del(head);               /* delete 10 (the head) */
    show();
    return 0;
}`, out: '10 20 30 40 50 \n20 40 50', explain: ['`add_last` walks to the end - O(n). A circular doubly list would avoid that walk.', 'Deleting 30 (a middle node) uses both neighbour fixes.', 'Deleting 10 (the head) takes the `else` branch: the head pointer itself moves.'] },
    { t: 'trap', title: 'Deleting the first or last node: the NULL check', text: 'For the first node `x->prev` is NULL, and for the last node `x->next` is NULL. Writing `x->prev->next = ...` on a NULL pointer crashes the program. Every textbook deletion therefore has an `if` for each neighbour. Also never use a node after `free(x)` - reading `x->next` afterwards is undefined behaviour.' },

    { t: 'h', text: 'Array versus linked list - the comparison table' },
    { t: 'p', text: 'Exam questions often ask which structure is better for a given job. The answer comes from one fact: an array is **one block** of neighbours in memory, a linked list is **scattered nodes joined by pointers**.' },
    { t: 'table', head: ['Point', 'Array', 'Linked list'], rows: [['Size', 'Fixed (static) once created', 'Grows and shrinks (dynamic)'], ['Insert / delete in the middle', 'O(n) - elements must shift', 'O(1) once you hold the node (pointer surgery)'], ['Access the i-th element', 'O(1) - random access `*(arr+i)`', 'O(n) - sequential access, walk from head'], ['Extra memory', 'None - the compiler keeps the order', 'One or two pointers per node'], ['Searching', 'Binary search possible if sorted', 'Binary search not possible - must walk'], ['Where it lives', 'Contiguous block (stack or static memory)', 'Nodes in the heap, via `malloc`'], ['Typical use', 'Fixed tables, lookups by index', 'Lists whose size keeps changing; kernels and OS lists']] },
    { t: 'tip', title: 'Speed rule for exam MCQs', text: 'Ask yourself: "Do I mostly **jump to position i** or mostly **add and remove**?" Jumping to a position: array. Adding and removing, especially at the ends or at a known node: linked list. "Binary search" in the question? Array.' },

    { t: 'h', text: 'The stack ADT: push, pop, peek' },
    { t: 'p', text: 'An **ADT** (abstract data type) is a promise about **what you can do**, not how it is stored. The stack ADT promises a collection where elements go in and come out at **one end only**, called the **top**. The element added last is deleted first, so the stack is a **LIFO** (last in, first out) list, also written **FILO**.' },
    { t: 'table', head: ['Operation', 'What it does', 'Time'], rows: [['`push(x)`', 'add `x` on the top', 'O(1)'], ['`pop()`', 'remove and return the top element', 'O(1)'], ['`peek()`', 'read the top element, change nothing', 'O(1)'], ['`isEmpty()`, `isFull()`', 'check the two limits', 'O(1)']] },
    { t: 'diagram', kind: 'stack', title: 'The stack after push(10), push(20), push(30)', caption: 'The first item drawn is the top. A pop() now returns 30, the last thing that went in.', topLabel: 'TOP', items: [{ t: '30', sub: 'pushed last, leaves first' }, { t: '20' }, { t: '10', sub: 'pushed first, leaves last' }] },
    { t: 'h3', text: 'Overflow and underflow - the two failure words' },
    { t: 'list', items: ['**Stack overflow:** you `push` onto a stack that is **full**. Only happens in a fixed-size (array) stack, or when recursion goes too deep.', '**Stack underflow:** you `pop` or `peek` from a stack that is **empty**. There is nothing to give.'] },
    { t: 'p', text: 'By concept a stack is dynamic, but the easy way to build one is an array of fixed size plus an integer `top` that stores the **index** of the top element. When the stack is empty, `top` is `-1` (index -1 means "before the first cell").' },
    { t: 'table', head: ['Condition', 'Test (array of size SIZE)', 'Why'], rows: [['Empty', '`top == -1`', 'nothing pushed yet, or all popped'], ['Full', '`top == SIZE - 1`', 'the last index is occupied'], ['Push', '`++top`, then store', 'move up first, then write'], ['Pop', 'read, then `top--`', 'we only forget the element']] },
    { t: 'diagram', kind: 'memory', title: 'Array stack of size 5 after three pushes', caption: 'top = 2. The cells at index 3 and 4 are free. Popping does not erase 30, it just moves top down.', cells: [{ name: 'arr[0]', val: '10', tone: 'g' }, { name: 'arr[1]', val: '20', tone: 'g' }, { name: 'arr[2]', val: '30', tone: 'y' }, { name: 'arr[3]', val: '', tone: 'n' }, { name: 'arr[4]', val: '', tone: 'n' }, { name: 'top', val: '2', tone: 'p' }], arrows: [{ from: 5, to: 2, label: 'top = index 2' }] },
    { t: 'code', title: 'A complete array stack', code: C`#include <stdio.h>
#define SIZE 4
int arr[SIZE];
int top = -1;
void push(int v) {
    if (top == SIZE - 1) { printf("overflow\n"); return; }
    arr[++top] = v;
}
int pop(void) {
    if (top == -1) { printf("underflow\n"); return -1; }
    return arr[top--];
}
int peek(void) { return arr[top]; }
int main(void) {
    for (int i = 1; i <= 5; i++) push(i * 10);
    printf("peek=%d\n", peek());
    printf("%d ", pop());
    printf("%d ", pop());
    printf("%d\n", peek());
    return 0;
}`, out: 'overflow\npeek=40\n40 30 20', explain: ['Pushes 10, 20, 30, 40 fill the four cells. The fifth push prints `overflow`.', '`peek()` shows 40 and leaves `top` alone.', 'Two pops return 40 and then 30 (LIFO). The last peek shows what is on top now: 20.'] },
    { t: 'trap', title: '`arr[++top]` versus `arr[top++]`', text: 'In a push you must **move top first** and then store: `arr[++top] = v;`. Writing `arr[top++] = v;` stores at the old top (overwriting the current top element) and then moves. In pop it is the other way round: `arr[top--]` reads first, then moves. Many output questions are built on exactly this order.' },

    { t: 'h', text: 'A stack made from a linked list' },
    { t: 'p', text: 'The array stack overflows when the array is full. A **dynamic stack** uses a linked list, so it is full only when the computer runs out of memory. The question is: which end of the list is the "top"? The answer is decided by speed.' },
    { t: 'compare', cols: [{ title: 'Top = FIRST node', tone: 'g', items: ['`push` = `add_first()`', '`pop` = `delete_first()`', 'Both O(1) with just `head`.', 'This is the choice everyone makes.'] }, { title: 'Top = LAST node', tone: 'r', items: ['`push` = `add_last()`', '`pop` = `delete_last()`', 'In a singly list both must walk to the end: O(n).', 'Only fast in a doubly circular list.'] }] },
    { t: 'diagram', kind: 'linked', title: 'Linked stack: head IS the top', caption: 'push makes a new node that points to the old head, and then head moves to it. pop moves head forward by one.', nodes: [{ v: 30, label: 'top', tone: 'y' }, { v: 20 }, { v: 10 }], head: 'head = top' },
    { t: 'code', title: 'Push and pop on a linked stack', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int data; struct node *next; };
struct node *top = NULL;
void push(int v) {
    struct node *n = malloc(sizeof *n);
    n->data = v;
    n->next = top;       /* new node points to the old top */
    top = n;             /* top now moves to the new node  */
}
int pop(void) {
    struct node *t = top;
    int v = t->data;
    top = t->next;
    free(t);
    return v;
}
int main(void) {
    push(10); push(20); push(30);
    printf("%d ", pop());
    push(40);
    printf("%d ", pop());
    printf("%d ", pop());
    printf("%d\n", pop());
    return 0;
}`, out: '30 40 20 10', explain: ['After three pushes the list reads 30 -> 20 -> 10 with `top` at 30.', 'pop gives 30. push(40) makes the list 40 -> 20 -> 10.', 'The next pops give 40, 20, 10 in that order.'] },

    { t: 'h', text: 'Where stacks hide: undo, function calls and recursion' },
    { t: 'p', text: 'Whenever a program must "remember where it was and come back later, in reverse order", a stack appears. The text editor **undo** button is a stack of your last actions. The browser **back** button is a stack of pages. And the CPU itself uses a stack to run function calls.' },
    { t: 'p', text: 'When `main` calls `f`, the machine pushes a **frame** holding f\'s local variables and the return address. When `f` calls `g`, another frame goes on top. When `g` finishes, its frame is popped and execution returns to `f`. This is why a function must return to its caller in reverse order of the calls. **Recursion is just a stack of frames.**' },
    { t: 'diagram', kind: 'stack', title: 'The call stack while computing fact(3)', caption: 'Each call to fact waits for the one above it. The top frame (n = 1) answers first, then the frames below are popped one by one.', topLabel: 'TOP', items: [{ t: 'fact(1)', sub: 'returns 1 (base case)', tone: 'y' }, { t: 'fact(2)', sub: 'waits: 2 * fact(1)' }, { t: 'fact(3)', sub: 'waits: 3 * fact(2)' }, { t: 'main()', sub: 'calls fact(3)', tone: 'g' }] },
    { t: 'code', title: 'Recursion shown by prints', code: C`#include <stdio.h>
int fact(int n) {
    if (n == 1) { printf("base\n"); return 1; }
    printf("down %d\n", n);
    int r = n * fact(n - 1);
    printf("up %d = %d\n", n, r);
    return r;
}
int main(void) {
    printf("result %d\n", fact(3));
    return 0;
}`, out: 'down 3\ndown 2\nbase\nup 2 = 2\nup 3 = 6\nresult 6', explain: ['"down" lines print while frames are being **pushed** (3, then 2).', '`base` prints when the top frame (n = 1) is reached.', '"up" lines print while frames are being **popped**, innermost first: 2 before 3. That reversed order is the LIFO rule at work.'] },
    { t: 'trap', title: 'Infinite recursion is a stack overflow', text: 'A recursive function with no base case, or one that never reaches it, keeps pushing frames until the stack memory is exhausted. The program then crashes with a "stack overflow" (a segmentation fault on Linux). If a CCAT question shows recursion without a stopping condition, the answer is a crash, not an infinite loop of output.' },

    { t: 'h', text: 'Balanced brackets: the textbook stack problem' },
    { t: 'p', text: 'Given a string of `(`, `)`, `[`, `]`, `{`, `}`, is every opening bracket closed by the **right type**, in the **right order**? "Right order" is the clue: the bracket opened **last** must be closed **first**. That is LIFO, so use a stack.' },
    { t: 'steps', items: ['Scan the string from left to right.', 'If the character is an **opening** bracket, push it.', 'If it is a **closing** bracket: if the stack is empty, or the top is not its matching opener, the string is **not balanced**. Otherwise pop.', 'At the end the string is balanced only if the stack is **empty**.'] },
    { t: 'diagram', kind: 'stack', title: 'Checking "{[()]}" - the deepest point', caption: 'After reading { [ ( the stack holds three openers. Then ")" matches the top "(", "]" matches "[", "}" matches "{". The stack ends empty: balanced.', topLabel: 'TOP', items: [{ t: '(', sub: 'pushed 3rd' }, { t: '[', sub: 'pushed 2nd' }, { t: '{', sub: 'pushed 1st' }] },
    { t: 'diagram', kind: 'stack', title: 'Checking "([)]" - the moment it fails', caption: 'The stack holds ( and [ when ")" arrives. The top is "[", not "(", so it fails at once. Every bracket has a partner, but the order is wrong.', topLabel: 'TOP', items: [{ t: '[', sub: 'top is [ but ) needs (', tone: 'r' }, { t: '(' }] },
    { t: 'code', title: 'Balanced-bracket checker', code: C`#include <stdio.h>
#include <string.h>
int balanced(const char *s) {
    char st[100]; int top = -1;
    for (; *s; s++) {
        char c = *s;
        if (c == '(' || c == '[' || c == '{') st[++top] = c;
        else {
            if (top == -1) return 0;
            char o = st[top--];
            if ((c == ')' && o != '(') ||
                (c == ']' && o != '[') ||
                (c == '}' && o != '{')) return 0;
        }
    }
    return top == -1;
}
int main(void) {
    printf("%d ", balanced("{[()]}"));
    printf("%d ", balanced("([)]"));
    printf("%d ", balanced("(()"));
    printf("%d\n", balanced("())"));
    return 0;
}`, out: '1 0 0 0', explain: ['`{[()]}` is nested properly: 1.', '`([)]` fails on the type check: 0.', '`(()` ends with one opener left on the stack: 0 (stack not empty).', '`())` hits `)` while the stack is empty: 0.'] },

    { t: 'h', text: 'Infix, prefix and postfix expressions' },
    { t: 'p', text: 'An **expression** is operands (values) joined by operators. We humans write the operator **between** the operands: `a+b`. This is **infix**. It needs priorities (`*` before `+`) and brackets to be unambiguous, which is hard for a machine.' },
    { t: 'table', head: ['Name', 'Operator position', 'Example for a+b', 'Example for (a+b)*c'], rows: [['Infix', 'between', '`a+b`', '`(a+b)*c`'], ['Prefix (Polish)', 'before', '`+ab`', '`*+abc`'], ['Postfix (reverse Polish)', 'after', '`ab+`', '`ab+c*`']] },
    { t: 'p', text: 'Prefix and postfix need **no brackets and no priority rules**: the order of symbols already tells you which operator works on which operands. That is why compilers convert your infix formula to postfix first, and then a simple stack evaluates it.' },
    { t: 'h3', text: 'Quick manual conversion (the exam method)' },
    { t: 'p', text: 'Put invisible brackets around every operation in priority order, leftmost first when priorities are equal. Then, for each bracket, pull the operator **to the right end** (postfix) or **to the left end** (prefix).' },
    { t: 'example', title: 'Convert a+b*c-d by hand', q: 'Write the postfix and prefix forms of `a+b*c-d`.', steps: ['Priorities: `*` is higher than `+` and `-`. `+` and `-` are equal, so `+` goes first (left to right).', 'Bracket it: `((a+(b*c))-d)`.', 'Postfix: inside out, move each operator after its two operands: `b*c` -> `bc*`; `a+bc*` -> `abc*+`; then `-d` -> `abc*+d-`.', 'Prefix: move each operator before its operands: `b*c` -> `*bc`; `a+*bc` -> `+a*bc`; then `-` -> `-+a*bcd`.'], answer: 'Postfix `abc*+d-`, prefix `-+a*bcd`.' },
    { t: 'tip', title: 'Same operand order in all three forms', text: 'Operands `a b c d` always appear in the **same left-to-right order** in infix, prefix and postfix. Only the operators move. This is a perfect elimination trick: any option that shuffles the letters is wrong.' },

    { t: 'h', text: 'Infix to postfix with a stack' },
    { t: 'p', text: 'A stack holds the operators that are **waiting** until their right operand is complete. The rule: an operator may only wait on top of operators that are **weaker** than itself. If the one on top is as strong or stronger, it has to go to the output first.' },
    { t: 'steps', items: ['Scan the infix string left to right. Keep an empty output and an empty operator stack.', 'If the symbol is an **operand**, append it straight to the output.', 'If it is an **operator**: while the stack is not empty and the top has **priority >= the current one**, pop the top to the output. Then push the current operator.', 'If it is `(`, push it. If it is `)`, pop to the output until the `(` appears, then discard both brackets.', 'At the end, pop everything left on the stack to the output.'] },
    { t: 'table', title: 'Operator priorities', head: ['Operator', 'Priority', 'Note'], rows: [['`^`', 'highest', 'right-to-left (a^b^c = a^(b^c))'], ['`*` `/`', 'middle', 'left-to-right'], ['`+` `-`', 'lowest', 'left-to-right'], ['`(`', 'lowest while on the stack', 'never popped by an operator']] },
    { t: 'table', title: 'Trace: a*b/c*d+e*f-g*h', head: ['Symbol', 'Stack after (bottom to top)', 'Output so far'], rows: [['`a`', '(empty)', 'a'], ['`*`', '*', 'a'], ['`b`', '*', 'ab'], ['`/`', '/ (pops * first)', 'ab*'], ['`c`', '/', 'ab*c'], ['`*`', '* (pops / first)', 'ab*c/'], ['`d`', '*', 'ab*c/d'], ['`+`', '+ (pops *)', 'ab*c/d*'], ['`e`', '+', 'ab*c/d*e'], ['`*`', '+ *', 'ab*c/d*e'], ['`f`', '+ *', 'ab*c/d*ef'], ['`-`', '- (pops *, then +)', 'ab*c/d*ef*+'], ['`g`', '-', 'ab*c/d*ef*+g'], ['`*`', '- *', 'ab*c/d*ef*+g'], ['`h`', '- *', 'ab*c/d*ef*+gh'], ['end', 'pop all: *, then -', 'ab*c/d*ef*+gh*-']] },
    { t: 'p', text: 'Notice the `/` step: the stack held `*` and the new operator was `/`. Their priorities are **equal**, and we pop on `>=`, so `*` leaves first. That is exactly what makes `a*b/c` mean `(a*b)/c` and not `a*(b/c)`.' },
    { t: 'diagram', kind: 'stack', title: 'The operator stack just after e is read', caption: 'The stack holds only + : the earlier *s were popped because + is weaker. When the next * arrives it will sit on top of +, because * is stronger.', topLabel: 'TOP', items: [{ t: '+', sub: 'waiting for its right operand', tone: 'y' }] },
    { t: 'h3', text: 'Brackets in the same algorithm' },
    { t: 'table', title: 'Trace: a+b*(c-d)/e', head: ['Symbol', 'Stack after', 'Output so far'], rows: [['`a`', '(empty)', 'a'], ['`+`', '+', 'a'], ['`b`', '+', 'ab'], ['`*`', '+ *', 'ab'], ['`(`', '+ * (', 'ab'], ['`c`', '+ * (', 'abc'], ['`-`', '+ * ( -', 'abc'], ['`d`', '+ * ( -', 'abcd'], ['`)`', '+ * (pop -, discard bracket)', 'abcd-'], ['`/`', '+ / (pops *)', 'abcd-*'], ['`e`', '+ /', 'abcd-*e'], ['end', '(empty)', 'abcd-*e/+']] },
    { t: 'trap', title: 'Equal priority: pop or not pop?', text: 'For infix to **postfix** you pop while top priority is **greater than or equal** (`>=`). Use `>` and `a-b-c` becomes `abc--`, which means a-(b-c), a wrong answer. For infix to **prefix** the scan runs right to left and the pop test is a strict `>`. Mixing the two tests is the most common reason for a wrong conversion.' },
    { t: 'code', title: 'Infix to postfix in C (reproduces both traces above)', code: C`#include <stdio.h>
int prio(char c) {
    if (c == '^') return 3;
    if (c == '*' || c == '/') return 2;
    if (c == '+' || c == '-') return 1;
    return 0;
}
void post(const char *s, char *out) {
    char st[50]; int t = -1, k = 0;
    for (; *s; s++) {
        char c = *s;
        if (c >= 'a' && c <= 'z') out[k++] = c;
        else if (c == '(') st[++t] = c;
        else if (c == ')') {
            while (st[t] != '(') out[k++] = st[t--];
            t--;
        } else {
            while (t >= 0 && st[t] != '(' &&
                   prio(st[t]) >= prio(c)) out[k++] = st[t--];
            st[++t] = c;
        }
    }
    while (t >= 0) out[k++] = st[t--];
    out[k] = 0;
}
int main(void) {
    char o[50];
    post("a*b/c*d+e*f-g*h", o); puts(o);
    post("a+b*(c-d)/e", o);     puts(o);
    return 0;
}`, out: 'ab*c/d*ef*+gh*-\nabcd-*e/+', explain: ['Operands go directly to `out`; operators wait on the stack `st`.', 'The `while` loop is the ">= priority" pop rule; the extra `st[t] != \'(\'` check stops it from popping past a bracket.', 'On `)` we pop to the matching `(`, then `t--` throws the bracket away.'] },
    { t: 'h3', text: 'Infix to prefix and prefix to postfix' },
    { t: 'p', text: 'For **infix to prefix**: scan the infix string from **right to left**, run the same algorithm with a strict `>` pop test, and at the end **reverse** the output. For `a*b/c*d+e*f-g*h` the answer is `-+*/*abcd*ef*gh`. To convert **prefix to postfix**, scan right to left, push operands as strings, and at each operator pop two strings and push back `op1 + op2 + operator`, where the **first popped is op1**.' },
    { t: 'example', title: 'Prefix to postfix', q: 'Convert the prefix expression `-+ab*cd` to postfix.', steps: ['Scan from the right. `d` and `c` are operands: push both. Stack (top first): c, d.', '`*`: pop c (op1) and d (op2), form `cd*`, push it. Stack: cd*.', '`b` and `a`: push. Stack (top first): a, b, cd*.', '`+`: pop a, then b: form `ab+`, push. Stack (top first): ab+, cd*.', '`-`: pop `ab+` (op1), then `cd*` (op2): form `ab+cd*-`. Push. The single item left is the answer.'], answer: 'Postfix: `ab+cd*-` (this is (a+b)-(c*d)).' },

    { t: 'h', text: 'Evaluating a postfix expression' },
    { t: 'p', text: 'This is the payoff of postfix: no brackets, no priorities, just one scan and a stack of **numbers**. Operands are pushed. When an operator arrives, the **two most recent numbers** are the ones it works on.' },
    { t: 'steps', items: ['Scan the postfix string from left to right.', 'Operand: push its value.', 'Operator: pop **twice**. The **first** popped value is the **second** operand (`op2`); the second popped value is the first operand (`op1`). Compute `op1 operator op2` and push the result.', 'When the scan ends, the stack holds exactly one value: the answer.'] },
    { t: 'table', title: 'Evaluate 4 5 * 8 / 6 * 3 - 7 + (integer arithmetic)', head: ['Symbol', 'Action', 'Stack after (bottom to top)'], rows: [['4', 'push', '4'], ['5', 'push', '4 5'], ['*', '4*5 = 20', '20'], ['8', 'push', '20 8'], ['/', '20/8 = 2', '2'], ['6', 'push', '2 6'], ['*', '2*6 = 12', '12'], ['3', 'push', '12 3'], ['-', '12-3 = 9', '9'], ['7', 'push', '9 7'], ['+', '9+7 = 16', '16']] },
    { t: 'diagram', kind: 'stack', title: 'Right before the final +', caption: 'The stack holds 9 and 7. The + pops 7 (op2), then 9 (op1), computes 9+7 and pushes 16.', topLabel: 'TOP', items: [{ t: '7', sub: 'popped first = op2', tone: 'y' }, { t: '9', sub: 'popped second = op1', tone: 'p' }] },
    { t: 'code', title: 'Postfix evaluation (single-digit operands)', code: C`#include <stdio.h>
int eval(const char *s) {
    int st[50], t = -1;
    for (; *s; s++) {
        char c = *s;
        if (c == ' ') continue;
        if (c >= '0' && c <= '9') st[++t] = c - '0';
        else {
            int b = st[t--];      /* first popped = op2 */
            int a = st[t--];      /* second popped = op1 */
            int r = 0;
            if (c == '+') r = a + b;
            if (c == '-') r = a - b;
            if (c == '*') r = a * b;
            if (c == '/') r = a / b;
            st[++t] = r;
        }
    }
    return st[t];
}
int main(void) {
    printf("%d\n", eval("4 5 * 8 / 6 * 3 - 7 +"));
    printf("%d\n", eval("9 3 - 2 *"));
    printf("%d\n", eval("5 6 2 + * 9 3 / -"));
    return 0;
}`, out: '16\n12\n37', explain: ['The first expression is the traced one: 16.', '`9 3 - 2 *` is (9-3)*2 = 12.', '`5 6 2 + * 9 3 / -`: 6+2 = 8, 5*8 = 40, 9/3 = 3, 40-3 = 37. This simple evaluator reads one digit per operand.'] },
    { t: 'trap', title: 'The operand order for - and /', text: 'For `+` and `*` the order of the two popped values does not matter, so students become careless. For `-` and `/` it does. In `8 2 -` the stack holds 8 then 2 (2 on top). The first popped value, 2, is the **second** operand, so the answer is 8-2 = 6, never 2-8. For **prefix** evaluation (scan right to left) the order flips: the first popped value is the **first** operand.' },

    { t: 'exam', text: 'This topic gives CCAT four question families. (1) **Stack operation trace**: a sequence of push/pop, and you must write what pops - draw the stack after each step. (2) **Infix to postfix or prefix**: use the bracket-and-move method, then check that the letters kept their order. (3) **Postfix evaluation**: write the stack after every symbol, and remember the `op1 op2` order. (4) **Linked-list pointer questions**: how many pointers change in an insert or delete, and what is the time complexity. Memorise: DLL middle insert changes 4 pointers, delete changes 2; stack operations are O(1); stack top starts at -1; full when top = SIZE-1.' },
    { t: 'quiz', items: [
      { q: 'Operations on an empty stack: push 1, push 2, push 3, pop, push 4, pop, pop. What are the values popped, in order?', options: ['3, 4, 2', '3, 2, 1', '1, 2, 3', '3, 4, 1'], answer: 0, why: 'After push 1,2,3 the stack is [1 2 3] with 3 on top. pop gives 3 -> [1 2]. push 4 -> [1 2 4]. pop gives 4 -> [1 2]. pop gives 2. So 3, 4, 2. Option 3,2,1 forgets the push of 4.' },
      { q: 'What is the postfix form of `a+b*c-d`?', options: ['`ab+c*d-`', '`abc*+d-`', '`abcd*+-`', '`-+a*bcd`'], answer: 1, why: 'b*c first: `bc*`; then a plus that: `abc*+`; then minus d: `abc*+d-`. Option 4 is the prefix form. Option 1 wrongly does a+b first.' },
      { q: 'Evaluate the postfix expression `5 6 2 + * 9 3 / -` (all single digits).', options: ['37', '29', '8', '43'], answer: 0, why: '6+2 = 8; 5*8 = 40; 9/3 = 3; 40-3 = 37. Option 43 comes from adding 3 instead of subtracting; 8 is only the first sum.' },
      { q: 'In an array stack with SIZE = 5, `top` is 4. What does the next `push` cause?', options: ['It succeeds, top becomes 5', 'Stack underflow', 'Stack overflow', 'The first element is deleted'], answer: 2, why: 'The stack is full when top == SIZE-1 = 4. Pushing onto a full stack is an overflow. Underflow is the opposite error, popping from an empty stack.' },
      { q: 'How many pointer assignments are needed to insert a new node between two existing nodes of a doubly linked list (counting the new node\'s own two pointers)?', options: ['2', '3', '4', '6'], answer: 2, why: 'new->prev, new->next, the left neighbour\'s next and the right neighbour\'s prev: 4 assignments. A singly list needs only 2.' },
      { q: 'Which string is NOT balanced?', options: ['`{[()]}`', '`([{}])`', '`([)]`', '`()[]{}`'], answer: 2, why: 'In `([)]` the closing `)` meets `[` on top of the stack, so the order of closing is wrong, even though every bracket has a partner. The other three are properly nested or properly side by side.' },
      { q: 'Which is TRUE about deleting a node X in a doubly linked list when you already hold a pointer to X?', options: ['It takes O(n) because we must find the previous node', 'It takes O(1) because X->prev gives the previous node', 'It is impossible without the head', 'It needs a stack'], answer: 1, why: 'The previous node\'s address is stored inside X itself. Two pointer fixes and a `free` are enough: O(1). In a singly list the same job is O(n).' },
      { q: 'Prefix form of `a*(b+c)` is:', options: ['`*a+bc`', '`+*abc`', '`abc+*`', '`*+abc`'], answer: 0, why: 'Bracket first: b+c -> `+bc`; then a times that -> `*a+bc`. Option 3 is the postfix form. Option 4 would mean (a+b)*c.' }
    ] },
    { t: 'recap', items: ['A doubly linked node has `prev`, `data`, `next`; linear lists end in NULL on both ends, circular lists have none.', 'Middle insertion changes 4 pointers (fix the new node first); deletion of a known node is O(1) because `prev` is stored in the node.', 'DCLL gives O(1) add/delete at both ends: the last node is `head->prev`.', 'Array: fast index access, slow insert/delete; linked list: the opposite, with extra pointer memory.', 'Stack is LIFO with push, pop and peek in O(1); `top = -1` means empty, `top = SIZE-1` means full.', 'Overflow = push on full; underflow = pop on empty. A linked stack uses `add_first`/`delete_first` so all moves stay O(1).', 'Function calls and recursion run on a stack of frames: the last call made is the first to return.', 'Balanced brackets: push openers, match closers against the top, balanced only if the stack ends empty.', 'Infix to postfix: operand to output, operator pops while top priority >= current; evaluation pops op2 first, then op1.'] }
  ]
};
