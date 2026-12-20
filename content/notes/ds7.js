const C = String.raw;
export default {
  id: 'ds7',
  title: 'Queues and circular buffers',
  kicker: 'Data Structures · Day 7',
  tagline: 'First come, first served - the rule behind every ticket counter, printer and CPU scheduler. Learn why a plain array queue wastes space and how one tiny % operator fixes it.',
  minutes: 28,
  blocks: [
    { t: 'h', text: 'What is a queue and why do we need it?' },
    { t: 'p', text: 'Whenever many requests arrive faster than they can be served, someone has to decide **who goes next**. The fairest rule ever invented is: **the one who came first is served first**. A data structure that follows this rule is called a **queue**.' },
    { t: 'analogy', title: 'Think of the railway ticket counter', text: 'People join the line at the **back**. The clerk serves the person at the **front**. Nobody may jump into the middle and nobody may leave from the back (in a polite country). The person who joined first leaves first.', map: [['enqueue', 'a new person joins at the back (rear)'], ['dequeue', 'the person at the front gets the ticket and leaves'], ['front', 'the next person to be served'], ['rear', 'the last person in the line']] },
    { t: 'p', text: 'Formally, a **queue** is a list of similar items where elements are **added at one end** (the **rear**) and **removed from the other end** (the **front**). The first element in is the first element out, so it is called **FIFO** (first in, first out), or sometimes **LILO** (last in, last out - the same thing said backwards).' },
    { t: 'compare', cols: [{ title: 'Stack (LIFO)', tone: 'b', items: ['One open end: the top.', 'Last in, first out.', 'Plate pile, undo, recursion.'] }, { title: 'Queue (FIFO)', tone: 'g', items: ['Two ends: rear to add, front to remove.', 'First in, first out.', 'Ticket line, printer, CPU ready queue.'] }] },
    { t: 'p', text: 'The two basic operations are **enqueue** (add at the rear) and **dequeue** (remove from the front). Both must run in **O(1)** time. Reading the front element without removing it is called **peek** or **front**.' },
    { t: 'diagram', kind: 'queue', title: 'A queue holding 10, 20, 30', caption: 'dequeue() removes 10 from the front; enqueue(40) will add after 30 at the rear.', items: ['10', '20', '30'], front: 0, rear: 2, index: true },

    { t: 'h', text: 'The linear queue built on an array' },
    { t: 'p', text: 'The easiest way to build a queue is an array plus **two index variables**: `front` (position of the next element to serve) and `rear` (position of the last element added). We treat these as moving markers. Elements themselves never move; the markers do.' },
    { t: 'table', head: ['Item', 'Value / rule'], rows: [['Array', '`arr[SIZE]`'], ['Empty queue', '`front = -1` and `rear = -1` (or `front > rear` after some dequeues)'], ['Full queue', '`rear == SIZE - 1`'], ['enqueue(x)', 'check not full, `rear++`, `arr[rear] = x`, and if `front == -1` set `front = 0`'], ['dequeue()', 'check not empty, read `arr[front]`, `front++`']] },
    { t: 'p', text: 'Notice that dequeue does **not** erase anything - it just moves `front` to the right, like the clerk calling out the next token number. The old cell is left behind and is never used again. That is the seed of a serious problem.' },
    { t: 'code', title: 'A linear (array) queue with SIZE 5', code: C`#include <stdio.h>
#define N 5
int q[N], f = -1, r = -1;
int enq(int v) {
    if (r == N - 1) { printf("full "); return 0; }
    if (f == -1) f = 0;
    q[++r] = v;
    return 1;
}
int deq(void) {
    if (f == -1 || f > r) { printf("empty "); return -1; }
    return q[f++];
}
int main(void) {
    for (int i = 1; i <= 5; i++) enq(i * 10);
    deq(); deq(); deq();
    printf("f=%d r=%d\n", f, r);
    enq(60);
    printf("\n");
    return 0;
}`, out: 'f=3 r=4\nfull', explain: ['After five enqueues the queue is full: `f = 0`, `r = 4`.', 'Three dequeues move `f` to 3. Cells 0, 1, 2 are now empty but unusable.', 'Yet `enq(60)` prints `full`, because the test `r == N-1` still sees `r = 4`.'] },
    { t: 'diagram', kind: 'queue', title: 'The linear queue problem: "full" with 3 empty cells', caption: 'Cells 0-2 are free but rear is already at the last index, so enqueue says full. Space is wasted forever.', items: ['', '', '', '40', '50'], front: 3, rear: 4, index: true },
    { t: 'trap', title: 'A linear queue can be "full" and still mostly empty', text: 'This is the classic exam point. In a linear array queue, once `rear` reaches `SIZE-1` no more insertion is possible, **even if every cell before `front` is vacant**. Those cells are never reused. If a CCAT question asks the drawback of a linear queue, the answer is "wastage of memory / vacant places cannot be reused", never "slow dequeue".' },
    { t: 'tip', title: 'Two ways to patch it - and why neither is good', text: 'You could **shift** all elements left after each dequeue (O(n), too slow) or **reset** front and rear when the queue becomes empty (helps only in that single case). The elegant fix is to let the array **wrap around**: the circular queue.' },

    { t: 'h', text: 'The circular queue: wrapping around with %' },
    { t: 'p', text: 'Imagine the array bent into a **ring**, so that cell `SIZE-1` is followed by cell `0`. When `rear` reaches the end, the next enqueue goes into cell 0 if it is vacant. No space is ever wasted by the markers moving ahead.' },
    { t: 'analogy', title: 'Think of a round conveyor sushi belt', text: 'The belt loops forever. A plate placed at the end of the belt simply continues around to the start. The chef puts plates at one spot (rear) and you pick from another (front); the belt is only "full" when the chef\'s spot catches up with yours.', map: [['belt slots', 'array cells 0 to SIZE-1'], ['chef\'s spot', 'rear'], ['your spot', 'front'], ['going round', 'the % SIZE operation']] },
    { t: 'p', text: 'To move a marker one step in a ring, we use the **modulo** operator. `x % SIZE` gives the remainder after dividing by SIZE, so it always lands between 0 and SIZE-1.' },
    { t: 'table', title: '(i + 1) % 5 - the wrap-around in action', head: ['i', '(i+1)', '(i+1) % 5', 'Meaning'], rows: [['0', '1', '1', 'normal step'], ['1', '2', '2', 'normal step'], ['2', '3', '3', 'normal step'], ['3', '4', '4', 'last cell reached'], ['4', '5', '0', 'wrapped to the start']] },
    { t: 'remember', title: 'Circular queue formulas (SIZE = n)', items: ['Move rear: `rear = (rear + 1) % n`', 'Move front: `front = (front + 1) % n`', 'Full: `front == (rear + 1) % n`  (rear is just behind front)', 'Empty: `front == -1` (using the -1 marker) or `count == 0`', 'Number of elements: `(rear - front + n) % n + 1`'] },
    { t: 'diagram', kind: 'queue', title: 'Circular queue, SIZE 5: the markers have wrapped', caption: 'Elements 30, 40, 50 were added first; 70 and 80 went into cells 0 and 1 after rear wrapped. front = 2, rear = 1.', items: ['70', '80', '30', '40', '50'], front: 2, rear: 1, index: true },
    { t: 'diagram', kind: 'flow', title: 'Enqueue into a circular queue', dir: 'h', cols: 4, nodes: [{ t: 'Full?', sub: 'front == (rear+1) % n', tone: 'y' }, { t: 'No: advance', sub: 'rear = (rear+1) % n', tone: 'b', in: 'no' }, { t: 'Store', sub: 'arr[rear] = x', tone: 'g' }, { t: 'First item?', sub: 'if front == -1, front = 0', tone: 'p' }] },
    { t: 'h3', text: 'How do we tell full from empty?' },
    { t: 'p', text: 'In a ring, a full queue and an empty queue can look alike: in both cases `front` and `rear` sit next to each other. Textbooks fix this in one of three ways, and CCAT may use any of them, so know all three.' },
    { t: 'table', head: ['Method', 'Empty test', 'Full test', 'Usable cells'], rows: [['Marker -1 (used here)', '`front == -1`', '`front == (rear+1) % n`', 'all n'], ['Sacrifice one cell', '`front == rear`', '`front == (rear+1) % n`', 'n - 1'], ['Keep a `count`', '`count == 0`', '`count == n`', 'all n']] },
    { t: 'trap', title: 'Capacity depends on the method', text: 'If the question says "a circular queue implemented in an array of size n using front == rear for empty", the queue holds at most **n-1** elements. If it keeps a count or uses the -1 marker, it holds **n**. Read how empty is detected before answering the capacity question.' },
    { t: 'code', title: 'Circular queue trace in C', code: C`#include <stdio.h>
#define N 5
int q[N], f = -1, r = -1;
int enq(int v) {
    if ((r + 1) % N == f) { printf("full "); return 0; }
    if (f == -1) f = 0;
    r = (r + 1) % N;
    q[r] = v;
    return 1;
}
int deq(void) {
    if (f == -1) { printf("empty "); return -1; }
    int v = q[f];
    if (f == r) f = r = -1;
    else f = (f + 1) % N;
    return v;
}
int main(void) {
    for (int i = 1; i <= 6; i++) enq(i * 10);
    printf("f=%d r=%d\n", f, r);
    int a = deq(), b = deq();
    printf("%d %d\n", a, b);
    printf("f=%d r=%d\n", f, r);
    enq(70); enq(80);
    printf("f=%d r=%d\n", f, r);
    enq(90);
    printf("\n");
    while (f != -1) printf("%d ", deq());
    printf("\n");
    return 0;
}`, out: 'full f=0 r=4\n10 20\nf=2 r=4\nf=2 r=1\nfull \n30 40 50 70 80', explain: ['Six enqueues: the first five fit (`f=0, r=4`), the sixth prints `full` because `(4+1)%5 == 0 == f`.', 'Two dequeues return 10 and 20; `f` becomes 2.', '`enq(70)` wraps rear to 0, `enq(80)` puts it at 1. Now `f=2, r=1`.', '`enq(90)` fails: `(1+1)%5 == 2 == f`. The final loop drains the ring in FIFO order, wrap-around included.'] },
    { t: 'p', text: 'Compare with the linear queue: the same sequence of operations that got stuck at `full` now keeps working, because after `enq(70)` the freed cell 0 is reused. That one `% N` is the entire difference.' },

    { t: 'h', text: 'Trace tables: following front and rear' },
    { t: 'p', text: 'CCAT loves queue traces: "after these operations what are `front` and `rear`?" The method is to write the state after each operation. Here is a full trace on a circular queue of size 5, starting empty (`front = -1, rear = -1`).' },
    { t: 'table', title: 'Operation by operation (n = 5)', head: ['Step', 'Operation', 'Array [0 1 2 3 4]', 'front', 'rear'], rows: [['1', 'enq A', 'A . . . .', '0', '0'], ['2', 'enq B', 'A B . . .', '0', '1'], ['3', 'enq C', 'A B C . .', '0', '2'], ['4', 'deq (A)', '. B C . .', '1', '2'], ['5', 'enq D', '. B C D .', '1', '3'], ['6', 'enq E', '. B C D E', '1', '4'], ['7', 'enq F', 'F B C D E', '1', '0'], ['8', 'enq G', 'full: (0+1)%5 == 1', '1', '0']] },
    { t: 'diagram', kind: 'queue', title: 'State after step 7 (rear wrapped to cell 0)', caption: 'Five elements B C D E F in FIFO order: reading from front = 1 gives B, C, D, E, then wraps to cell 0 for F. Queue is full.', items: ['F', 'B', 'C', 'D', 'E'], front: 1, rear: 0, index: true },
    { t: 'example', title: 'Count the elements from front and rear', q: 'A circular queue has SIZE 8. front = 6 and rear = 1. How many elements are stored, and which cells?', steps: ['Rear is smaller than front, so the queue has wrapped around.', 'Cells in order from front: 6, 7, 0, 1.', 'Formula: (rear - front + n) % n + 1 = (1 - 6 + 8) % 8 + 1 = 3 + 1 = 4.'], answer: '4 elements, in cells 6, 7, 0, 1.' },
    { t: 'tip', title: 'The one-line rule for counting', text: 'If `rear >= front`: count = `rear - front + 1`. If `rear < front` (wrapped): count = `rear - front + n + 1`. The single formula `(rear - front + n) % n + 1` covers both.' },

    { t: 'h', text: 'Queue using a linked list (dynamic queue)' },
    { t: 'p', text: 'A linked queue has no fixed size, so it is never "full" until memory runs out. The question is: which end of the list is the front? Both choices work, but one needs a tail pointer to keep the operations O(1).' },
    { t: 'compare', cols: [{ title: 'enqueue = add_last, dequeue = delete_first', tone: 'g', items: ['Rear is the **tail**, front is the **head**.', 'Keep a `tail` pointer so add_last is O(1).', 'delete_first is O(1) anyway.', 'This is the standard choice.'] }, { title: 'enqueue = add_first, dequeue = delete_last', tone: 'y', items: ['Front is the tail, rear is the head.', 'delete_last in a singly list needs the node before the tail: O(n).', 'Fine only in a doubly circular list.'] }] },
    { t: 'diagram', kind: 'linked', title: 'Linked queue: head = front, tail = rear', caption: 'enqueue attaches a node after the tail and moves tail. dequeue removes the head node and moves head.', nodes: [{ v: 10, label: 'front', tone: 'y' }, { v: 20 }, { v: 30, label: 'rear', tone: 'g' }], head: 'front', tail: 'rear' },
    { t: 'code', title: 'Linked queue with head and tail', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int data; struct node *next; };
struct node *front = NULL, *rear = NULL;
void enq(int v) {
    struct node *n = malloc(sizeof *n);
    n->data = v; n->next = NULL;
    if (rear) rear->next = n; else front = n;
    rear = n;
}
int deq(void) {
    struct node *t = front;
    int v = t->data;
    front = t->next;
    if (!front) rear = NULL;
    free(t);
    return v;
}
int main(void) {
    enq(10); enq(20); enq(30);
    printf("%d ", deq());
    enq(40);
    printf("%d ", deq());
    printf("%d ", deq());
    printf("%d\n", deq());
    return 0;
}`, out: '10 20 30 40', explain: ['The first dequeue removes 10 (first in).', '`enq(40)` joins behind 30.', 'The remaining dequeues give 20, 30, 40 - exactly the order of arrival.', 'When the last node leaves, `rear` is set to NULL too, so the queue is cleanly empty.'] },
    { t: 'trap', title: 'Forgetting rear when the queue empties', text: 'When the last node is dequeued, `front` becomes NULL but `rear` still points to the freed node. The next `enqueue` then writes `rear->next` into freed memory. Whenever `front` becomes NULL, set `rear = NULL` too. This is a favourite "find the bug" question.' },

    { t: 'h', text: 'Priority queue and deque' },
    { t: 'p', text: 'Plain queues serve by arrival time. Real systems often need something different: an ambulance should be served before a scooter at a toll gate. Two cousins of the queue handle this.' },
    { t: 'h3', text: 'Priority queue' },
    { t: 'p', text: 'In a **priority queue** each element carries a priority. Elements may be **added in any order** (no checking), but the one with the **highest priority leaves first**. If two have the same priority, the one that came first goes first.' },
    { t: 'analogy', title: 'Think of the hospital casualty ward', text: 'Patients arrive in any order, but the doctor always sees the most critical patient first, no matter who arrived earlier. A person with a fever waits while a heart-attack patient is taken in.', map: [['patient', 'element'], ['seriousness', 'priority'], ['doctor calls next', 'dequeue (highest priority first)']] },
    { t: 'table', head: ['Implementation', 'enqueue', 'dequeue', 'Remark'], rows: [['Unsorted list/array', 'O(1)', 'O(n) - scan for the maximum', 'simple'], ['Sorted list', 'O(n) - find the place', 'O(1)', 'priority order kept'], ['Binary heap', 'O(log n)', 'O(log n)', 'the efficient, standard choice']] },
    { t: 'h3', text: 'Double-ended queue (deque)' },
    { t: 'p', text: 'A **deque** (pronounced "deck") allows adding **and** removing at **both** ends. So it has four O(1) operations: `push_front`, `push_back`, `pop_front`, `pop_back`. A doubly circular linked list gives all four in O(1). A deque can behave as a stack (use only one end) or as a queue (add at the back, remove from the front).' },
    { t: 'diagram', kind: 'layers', title: 'Which structure allows what', width: 440, layers: [{ t: 'Stack', sub: 'add and remove at ONE end (top)', tone: 'b' }, { t: 'Queue', sub: 'add at rear, remove at front', tone: 'g' }, { t: 'Priority queue', sub: 'add anywhere, remove the highest priority', tone: 'y' }, { t: 'Deque', sub: 'add and remove at BOTH ends', tone: 'p' }] },

    { t: 'h', text: 'Stack from queues, queue from stacks' },
    { t: 'p', text: 'A very popular interview-style question: "build a queue using only stacks." The idea is that a stack **reverses** order, and reversing twice restores the original order.' },
    { t: 'h3', text: 'Queue using two stacks' },
    { t: 'steps', items: ['**enqueue(x):** simply `push(x)` on stack `S1`.', '**dequeue():** if `S2` is empty, pop everything from `S1` and push it on `S2` (this reverses it, so the oldest element now sits on top of `S2`). Then pop from `S2`.', 'If `S2` is not empty, just pop from it - do not touch `S1` yet.'] },
    { t: 'diagram', kind: 'stack', title: 'S1 after enqueue 1, 2, 3 (newest on top)', caption: 'S1 has 3 on top. If we popped here we would get 3, which is wrong for a queue (1 should leave first).', topLabel: 'S1 top', items: [{ t: '3', sub: 'newest' }, { t: '2' }, { t: '1', sub: 'oldest, at the bottom' }] },
    { t: 'diagram', kind: 'stack', title: 'After moving everything to S2', caption: 'Pouring S1 into S2 reverses the order. Now the oldest element, 1, is on top of S2 and dequeue() returns 1.', topLabel: 'S2 top', items: [{ t: '1', sub: 'oldest, now on top', tone: 'y' }, { t: '2' }, { t: '3' }] },
    { t: 'code', title: 'Queue built from two stacks', code: C`#include <stdio.h>
int s1[10], t1 = -1, s2[10], t2 = -1;
void enq(int v) { s1[++t1] = v; }
int deq(void) {
    if (t2 == -1)
        while (t1 != -1) s2[++t2] = s1[t1--];
    return s2[t2--];
}
int main(void) {
    enq(1); enq(2); enq(3);
    printf("%d ", deq());
    enq(4);
    printf("%d ", deq());
    printf("%d ", deq());
    printf("%d\n", deq());
    return 0;
}`, out: '1 2 3 4', explain: ['Three enqueues put 1, 2, 3 in S1. The first dequeue pours S1 into S2 and returns 1.', '`enq(4)` goes to S1 only; S2 still holds 3 and 2.', 'The next two dequeues come from S2 (2, 3). Only when S2 is empty does 4 get moved over and returned.', 'Output order 1 2 3 4 is FIFO.'] },
    { t: 'tip', title: 'Cost to remember', text: 'Each element is moved from S1 to S2 at most once, so the average cost per operation is O(1) (amortised), even though a single dequeue can cost O(n).' },
    { t: 'h3', text: 'Stack using queues' },
    { t: 'p', text: 'The reverse is also possible. Use one queue `Q`: to `push(x)`, enqueue x, then **rotate** the queue by dequeuing the older `n` elements and enqueuing them again behind x. The newest element ends up at the front, so `pop` is a simple dequeue. Push becomes O(n) while pop stays O(1). A two-queue version exists too; the idea is the same - use queue operations to bring the newest element to the front.' },

    { t: 'h', text: 'Where queues are used' },
    { t: 'list', items: ['**CPU scheduling:** the OS keeps a **ready queue** of processes waiting for the CPU; FCFS (first come first served) scheduling is literally a queue, and priority scheduling uses a priority queue.', '**Printers and I/O:** documents wait in a **print queue**; keyboard keystrokes wait in a buffer queue.', '**Messages:** the kernel and servers use **message queues** and **job queues**.', '**Graph and tree algorithms:** **BFS** (breadth first search) uses a queue; level-order tree traversal also uses a queue.', '**Real life:** call-centre waiting lists, ticket booking, WhatsApp message delivery order.'] },
    { t: 'diagram', kind: 'flow', title: 'A print queue in action', dir: 'h', cols: 4, nodes: [{ t: 'Doc A', sub: 'arrives first', tone: 'g' }, { t: 'Doc B', sub: 'arrives second', tone: 'b', in: 'queue' }, { t: 'Doc C', sub: 'arrives third', tone: 'y', in: 'queue' }, { t: 'Printer', sub: 'prints A, then B, then C', tone: 'p', in: 'FIFO' }] },
    { t: 'p', text: 'The data structure exists so that the program can **absorb bursts**: when producers (users sending documents) are faster than the consumer (the printer), the queue holds the extra work in the arrival order. Such a holding area is also called a **buffer**, and the circular array version is the **circular buffer** used inside keyboards, network cards and audio players.' },

    { t: 'h', text: 'Comparing the queue types in one table' },
    { t: 'table', head: ['Type', 'Insert', 'Remove', 'Special point'], rows: [['Linear queue (array)', 'rear++', 'front++', 'wastes vacated cells'], ['Circular queue', '(rear+1) % n', '(front+1) % n', 'reuses cells; full when front == (rear+1)%n'], ['Linked queue', 'add_last (tail)', 'delete_first (head)', 'no fixed size; dynamic'], ['Priority queue', 'anywhere', 'highest priority first', 'heap is the efficient version'], ['Deque', 'both ends', 'both ends', 'push/pop at front and back']] },
    { t: 'exam', text: 'Queue questions in CCAT come in four flavours. (1) **FIFO trace**: after enqueues and dequeues, what is the first/last element? Just list the elements in arrival order and cross off from the left. (2) **Front/rear after wrap-around**: simulate `(x+1) % n` step by step. (3) **Capacity and full condition**: which formula, and do they sacrifice a cell? (4) **Definition-type**: drawback of linear queue, which structure is used for BFS/CPU scheduling, which is used for DFS/recursion (stack). Quick check: if an option mentions "LIFO" for a queue, it is wrong. Never spend more than 40 seconds: draw a row of cells and mark F and R.' },
    { t: 'quiz', items: [
      { q: 'A circular queue of size 6 has front = 4 and rear = 5 (two elements). After 3 more enqueues, what is rear?', options: ['2', '3', '8', '1'], answer: 0, why: 'rear goes 5 -> (5+1)%6 = 0 -> 1 -> 2. After the three enqueues rear = 2. Option 8 forgets the wrap-around.' },
      { q: 'In a circular queue of size n using the test `front == (rear+1) % n` for full, front = 0. At what value of rear is the queue full?', options: ['0', 'n - 1', 'n', '1'], answer: 1, why: '(rear+1) % n == 0 only when rear+1 = n, i.e. rear = n-1. So with front at 0 the queue is full when rear is at the last cell.' },
      { q: 'Which data structure is used for breadth first search (BFS)?', options: ['Stack', 'Queue', 'Priority queue only', 'Hash table'], answer: 1, why: 'BFS visits neighbours level by level in the order they were discovered, which is FIFO - a queue. A stack gives DFS.' },
      { q: 'A queue is implemented using two stacks. Elements 5, 6, 7 are enqueued, then one dequeue is done. What does it return?', options: ['7', '6', '5', 'Stack overflow'], answer: 2, why: 'Elements go on S1 (7 on top). On dequeue S2 is empty, so S1 is poured into S2, making 5 the top. The pop returns 5 - the first element enqueued.' },
      { q: 'A circular queue of size 8 has front = 6 and rear = 1. How many elements does it hold?', options: ['4', '5', '3', '-5'], answer: 0, why: '(1 - 6 + 8) % 8 + 1 = 3 + 1 = 4: cells 6, 7, 0, 1. A plain rear-front+1 would give the negative -4, which signals the wrap.' },
      { q: 'What is the main disadvantage of a linear array queue?', options: ['Dequeue takes O(n)', 'Vacated cells at the front cannot be reused', 'It cannot store integers', 'It is always full'], answer: 1, why: 'Dequeue only moves `front` forward (O(1)). Once rear reaches the last index no insertion is possible, even if cells before front are empty.' },
      { q: 'A priority queue holds (name, priority) = (A,2), (B,5), (C,1), (D,5) added in that order; larger number = higher priority, ties broken by arrival. What is the order of removal?', options: ['A, B, C, D', 'B, D, A, C', 'D, B, A, C', 'C, A, B, D'], answer: 1, why: 'Highest priority 5 first: B and D tie, B arrived earlier so B then D. Then priority 2 (A), then priority 1 (C). So B, D, A, C.' },
      { q: 'In an array circular queue of size 5 that uses `front == rear` to mean EMPTY (and no count), what is the maximum number of elements it can hold?', options: ['5', '4', '6', '3'], answer: 1, why: 'If it could hold all 5 then a full queue would also have front == rear, which looks empty. One cell is sacrificed, so the capacity is n-1 = 4.' }
    ] },
    { t: 'recap', items: ['A queue is FIFO: enqueue at the rear, dequeue at the front, both in O(1).', 'A linear array queue only moves its markers right, so vacated cells are never reused and it reports "full" while half empty.', 'A circular queue wraps with `% n`: `rear = (rear+1) % n`, `front = (front+1) % n`.', 'Full test: `front == (rear+1) % n`; the capacity is n with a -1 marker or a count, but n-1 if `front == rear` means empty.', 'Elements in a wrapped queue = `(rear - front + n) % n + 1`.', 'A linked queue uses head as front and tail as rear (add_last / delete_first); remember to reset rear when it empties.', 'Priority queue serves the highest priority first (heap = efficient); a deque works at both ends.', 'A queue can be built from two stacks (pour S1 into S2 to reverse), and a stack from queues by rotating.', 'Queues drive BFS, CPU ready queues, print queues and circular buffers; stacks drive DFS and recursion.'] }
  ]
};
