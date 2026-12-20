const C = String.raw;
export default {
  id: 'ds8',
  title: 'Binary search trees and traversal',
  kicker: 'Data Structures · Day 8-9',
  tagline: 'Lists force you to walk one node at a time. A tree lets every step throw away half the data. Learn the vocabulary, the four traversals, and the three delete cases that CCAT keeps asking.',
  minutes: 32,
  blocks: [
    { t: 'h', text: 'What is a tree and why do we need it?' },
    { t: 'p', text: 'Arrays, linked lists, stacks and queues are all **linear**: one element after another, like beads on a thread. That is a poor fit for data that is naturally **hierarchical** - a company chart, folders inside folders, or a family tree. Searching a long linear list also means checking elements one by one: O(n).' },
    { t: 'p', text: 'A **tree** is a non-linear structure in which one special element, the **root**, sits at the top and every other element hangs below it in a parent-child relationship. Each element is called a **node**.' },
    { t: 'analogy', title: 'Think of a family tree', text: 'The eldest ancestor is at the top. Below are their children, below them the grandchildren. Everyone except the eldest has exactly **one parent**, and anyone may have several children. If you want to know whether Rahul belongs to this family, you do not read every name - you go down the right branches.', map: [['root', 'the eldest ancestor'], ['parent / child', 'father / son relationship'], ['siblings', 'brothers, children of the same parent'], ['leaf', 'a person with no children']] },
    { t: 'diagram', kind: 'tree', title: 'A general tree', caption: 'A is the root. B, C, D are siblings (children of A). E, F, G, H have no children, so they are leaves.', root: { v: 'A', ch: [{ v: 'B', ch: [{ v: 'E', tone: 'g' }, { v: 'F', tone: 'g' }] }, { v: 'C', ch: [{ v: 'G', tone: 'g' }] }, { v: 'D', ch: [{ v: 'H', tone: 'g' }] }] } },
    { t: 'p', text: 'Why do computers love trees? Because a tree built with a **rule** (like "smaller to the left, larger to the right") lets you find, insert and delete in about **log n** steps instead of n. For a million records that is about 20 steps instead of a million.' },

    { t: 'h', text: 'Tree vocabulary: the words CCAT uses' },
    { t: 'p', text: 'Almost every tree question starts with a definition. Learn these exactly. We use the common convention that the **root is at level 0** (some books start at 1; the question will say).' },
    { t: 'table', head: ['Term', 'Meaning', 'In the tree above'], rows: [['Root', 'the topmost node, no parent', 'A'], ['Parent / child', 'node directly above / below', 'B is the parent of E and F'], ['Siblings', 'children of the same parent', 'B, C, D'], ['Degree of a node', 'number of children it has', 'degree(A) = 3, degree(C) = 1'], ['Degree of a tree', 'the largest degree of any node', '3'], ['Leaf (terminal, external)', 'degree 0, no children', 'E, F, G, H'], ['Internal (non-terminal)', 'has at least one child', 'A, B, C, D'], ['Ancestors of a node', 'all nodes on the path from the root to it, excluding itself', 'ancestors of F: B, A'], ['Descendants of a node', 'all nodes reachable below it', 'descendants of A: everyone else'], ['Level of a node', 'level of parent + 1; root = 0', 'level(E) = 2'], ['Depth of a tree', 'the largest level of any node', '2'], ['Height of a node', 'longest downward path counted in nodes: max(left, right) + 1', 'leaf = 1 (node-count convention)']] },
    { t: 'trap', title: 'Level, depth and height are not the same word', text: 'The **level (depth) of a node** counts steps **down from the root** (root = 0). The **height of a node** counts steps **up from the deepest leaf below it**. With the node-counting rule used in this course, a **leaf has height 1** and `height = max(height of left, height of right) + 1`. Some books say a leaf has height 0, so a single node has height 0 or 1 depending on the book. Look at the question\'s own example before computing.' },
    { t: 'tip', title: 'Quick facts for any tree with n nodes', text: 'A tree with n nodes has exactly **n - 1 edges** (every node except the root has one parent edge). Sum of the degrees of all nodes is also n - 1. These two lines solve many "how many edges" questions in seconds.' },

    { t: 'h', text: 'Binary trees: at most two children' },
    { t: 'p', text: 'A **binary tree** is a tree in which every node has **0, 1 or 2** children, called the **left child** and the **right child**. Formally it is a finite set of nodes that is either empty, or consists of a root plus a left subtree and a right subtree (each of which may be empty).' },
    { t: 'p', text: 'The order matters: a node with only a left child is a different tree from the same node with only a right child. Binary trees are the base of searching (BST), heaps and expression trees.' },
    { t: 'diagram', kind: 'tree', title: 'A binary tree of height 3 (node-count convention)', caption: 'Level 0: 1 node, level 1: 2 nodes, level 2: 3 nodes (one place empty). Node 3 has only one child (6); nodes 4, 5 and 6 are leaves.', root: { v: 1, l: { v: 2, l: { v: 4, tone: 'g' }, r: { v: 5, tone: 'g' } }, r: { v: 3, r: { v: 6, tone: 'g' } } } },
    { t: 'h3', text: 'Formulas for binary trees' },
    { t: 'table', head: ['Fact', 'Formula', 'Check'], rows: [['Max nodes at level L (root = 0)', '2^L', 'level 3 -> 8 nodes'], ['Max nodes in a tree of height h (nodes counted)', '2^h - 1', 'h = 3 -> 7 nodes'], ['Min height of a tree with n nodes', 'ceil( log2(n + 1) )', 'n = 7 -> 3; n = 10 -> 4'], ['Max height with n nodes (a chain)', 'n', 'n = 5 -> 5'], ['Leaves vs degree-2 nodes', 'n0 = n2 + 1', '4 leaves -> 3 nodes with two children'], ['Edges', 'n - 1', '7 nodes -> 6 edges']] },
    { t: 'p', text: 'Why `n0 = n2 + 1`? Count edges in two ways. Edges = n - 1, where n = n0 + n1 + n2. Edges also equal n1 + 2*n2 (each degree-1 node sends out one edge, each degree-2 node sends two). So n0 + n1 + n2 - 1 = n1 + 2*n2, which simplifies to n0 = n2 + 1.' },
    { t: 'example', title: 'Leaves of a full tree', q: 'A binary tree has 15 nodes, and every node has either 0 or 2 children. How many leaves does it have?', steps: ['Let n0 = leaves, n2 = nodes with two children, n1 = 0.', 'n0 + n2 = 15 and n0 = n2 + 1.', 'Substitute: (n2 + 1) + n2 = 15, so 2*n2 = 14 and n2 = 7.', 'So n0 = 8.'], answer: '8 leaves (and 7 internal nodes).' },
    { t: 'table', head: ['Type', 'Meaning'], rows: [['Full (strict) binary tree', 'every node has 0 or 2 children'], ['Complete binary tree', 'all levels are full except possibly the last, which is filled from the left'], ['Perfect binary tree', 'all leaves at the same level and every internal node has 2 children; has exactly 2^h - 1 nodes'], ['Skewed tree', 'every node has only one child (a chain); height = n']] },

    { t: 'h', text: 'Binary search tree: the ordering rule' },
    { t: 'p', text: 'A **binary search tree (BST)** is a binary tree with a **rule at every node**: everything in the **left** subtree is **smaller** than the node, and everything in the **right** subtree is **greater than or equal** to it (many books say "strictly greater" and forbid duplicates; this course puts equal values on the right).' },
    { t: 'analogy', title: 'Think of the number game "guess my number"', text: 'You think of a number between 1 and 100. Your friend guesses 50 and you say "lower". He has now thrown away half of all possibilities in a single question. A BST does the same: at every node, one comparison tells you whether to go left or right, discarding a whole side of the tree.', map: [['node value', 'the guess'], ['go left', '"lower"'], ['go right', '"higher"'], ['null child', 'the number is not here']] },
    { t: 'diagram', kind: 'tree', title: 'A binary search tree', caption: 'Left of 50 everything is smaller (30, 20, 40, 35); right of 50 everything is bigger (70, 60, 80). The same rule holds inside every subtree.', root: { v: 50, l: { v: 30, l: { v: 20 }, r: { v: 40, l: { v: 35 } } }, r: { v: 70, l: { v: 60 }, r: { v: 80 } } } },
    { t: 'h3', text: 'Searching a BST' },
    { t: 'steps', items: ['Start at the root.', 'If the key equals the node: found.', 'If the key is smaller, go to the **left** child; if larger, go to the **right** child.', 'If you fall off the tree (NULL): the key is not present.'] },
    { t: 'p', text: 'Searching for **35** in the tree above: 35 < 50 go left; 35 > 30 go right; 35 < 40 go left; found 35 after **4 comparisons**. Searching for 65: 65 > 50 right; 65 < 70 left; 65 > 60 right; NULL, so not found.' },
    { t: 'h3', text: 'Inserting into a BST' },
    { t: 'p', text: 'A new key is always added as a **new leaf**. You search for it as if it were there; the place where the search falls off the tree is exactly where the new node belongs. No existing node ever moves.' },
    { t: 'table', title: 'Building a BST from 50, 30, 70, 20, 40, 60, 80, 35 (in this order)', head: ['Insert', 'Path taken', 'Placed as'], rows: [['50', '-', 'root'], ['30', '30 < 50: left', 'left child of 50'], ['70', '70 >= 50: right', 'right child of 50'], ['20', 'left of 50, left of 30', 'left child of 30'], ['40', 'left of 50, 40 > 30: right', 'right child of 30'], ['60', 'right of 50, 60 < 70: left', 'left child of 70'], ['80', 'right of 50, 80 > 70: right', 'right child of 70'], ['35', 'left, right (30), left (40)', 'left child of 40']] },
    { t: 'trap', title: 'The shape depends on the insertion order', text: 'The **same keys** inserted in a **different order** give a **different tree**. The first key inserted becomes the root. Inserting 10, 20, 30, 40, 50 (already sorted) gives a tree that is just a chain. Questions that say "construct the BST by inserting in the given order" are testing exactly this - never sort the keys first.' },
    { t: 'code', title: 'BST insert and search in C', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int d; struct node *l, *r; };
struct node *mk(int v) {
    struct node *n = malloc(sizeof *n);
    n->d = v; n->l = n->r = NULL;
    return n;
}
struct node *ins(struct node *t, int v) {
    if (!t) return mk(v);
    if (v < t->d) t->l = ins(t->l, v);
    else          t->r = ins(t->r, v);
    return t;
}
int search(struct node *t, int v) {
    int steps = 0;
    while (t) {
        steps++;
        if (v == t->d) return steps;
        t = (v < t->d) ? t->l : t->r;
    }
    return -steps;
}
int main(void) {
    int a[] = {50, 30, 70, 20, 40, 60, 80, 35};
    struct node *root = NULL;
    for (int i = 0; i < 8; i++) root = ins(root, a[i]);
    printf("%d %d %d\n", search(root, 35),
           search(root, 50), search(root, 65));
    return 0;
}`, out: '4 1 -3', explain: ['`ins` goes left for smaller keys and right otherwise, then attaches at the NULL it reaches.', '`search` returns the number of nodes visited. 35 needs 4, 50 (the root) needs 1.', 'For 65 the search visits 50, 70, 60 and then falls off: 3 nodes visited, printed as -3 to signal "not found".'] },

    { t: 'h', text: 'The four traversals' },
    { t: 'p', text: 'A **traversal** visits every node exactly once in a systematic order. Three of them are **depth-first** and differ only in **when the root is visited** compared to its two subtrees. The fourth is **breadth-first**, level by level.' },
    { t: 'table', head: ['Traversal', 'Order', 'Memory trick'], rows: [['Preorder', 'Root, Left, Right (NLR)', 'Pre = root BEFORE the children'], ['Inorder', 'Left, Root, Right (LNR)', 'In = root BETWEEN the children'], ['Postorder', 'Left, Right, Root (LRN)', 'Post = root AFTER the children'], ['Level order', 'level 0, then level 1, ...', 'left to right on each level (uses a queue)']] },
    { t: 'p', text: 'Left is always visited before right. Only the position of the root changes. Because the rule applies **to every subtree**, the definition is naturally **recursive**, and so is the code.' },
    { t: 'code', title: 'Three traversals in C', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int d; struct node *l, *r; };
struct node *mk(int v) {
    struct node *n = malloc(sizeof *n);
    n->d = v; n->l = n->r = NULL;
    return n;
}
struct node *ins(struct node *t, int v) {
    if (!t) return mk(v);
    if (v < t->d) t->l = ins(t->l, v);
    else          t->r = ins(t->r, v);
    return t;
}
void pre(struct node *t) {
    if (t) { printf("%d ", t->d); pre(t->l); pre(t->r); }
}
void in(struct node *t) {
    if (t) { in(t->l); printf("%d ", t->d); in(t->r); }
}
void post(struct node *t) {
    if (t) { post(t->l); post(t->r); printf("%d ", t->d); }
}
int main(void) {
    int a[] = {50, 30, 70, 20, 40, 60, 80, 35};
    struct node *root = NULL;
    for (int i = 0; i < 8; i++) root = ins(root, a[i]);
    printf("pre : "); pre(root);  printf("\n");
    printf("in  : "); in(root);   printf("\n");
    printf("post: "); post(root); printf("\n");
    return 0;
}`, out: 'pre : 50 30 20 40 35 70 60 80 \nin  : 20 30 35 40 50 60 70 80 \npost: 20 35 40 30 60 80 70 50', explain: ['Preorder prints the node first: 50, then the whole left subtree (30 20 40 35), then the right subtree (70 60 80).', 'Inorder prints the left subtree, then the node, then the right: the output is **sorted**.', 'Postorder prints both subtrees first and the node last, so the root 50 is the final value.'] },
    { t: 'remember', title: 'Golden fact', items: ['**Inorder traversal of a BST always gives the keys in ascending sorted order.**', 'Preorder: the **first** value is the root.', 'Postorder: the **last** value is the root.', 'Level order is the only one that needs a queue (the others use recursion, i.e. the call stack).'] },
    { t: 'h3', text: 'Tracing a traversal with a recursion stack' },
    { t: 'p', text: 'To do these by hand quickly, use the "flag" method: walk around the outside of the tree starting at the root, keeping the tree on your left. Write a node\'s value the **first** time you touch it for preorder, the **second** time (coming back from the left) for inorder, and the **third** time (leaving it) for postorder.' },
    { t: 'diagram', kind: 'tree', title: 'Preorder visiting order (numbers under nodes)', caption: 'Preorder: root first, then the left subtree entirely, then the right: 50 30 20 40 35 70 60 80.', root: { v: 50, note: '1', l: { v: 30, note: '2', l: { v: 20, note: '3' }, r: { v: 40, note: '4', l: { v: 35, note: '5' } } }, r: { v: 70, note: '6', l: { v: 60, note: '7' }, r: { v: 80, note: '8' } } } },
    { t: 'diagram', kind: 'tree', title: 'Inorder visiting order (numbers under nodes)', caption: 'Inorder gives a sorted list: 20 30 35 40 50 60 70 80. Each node is printed after its entire left subtree.', root: { v: 50, note: '5', l: { v: 30, note: '2', l: { v: 20, note: '1' }, r: { v: 40, note: '4', l: { v: 35, note: '3' } } }, r: { v: 70, note: '7', l: { v: 60, note: '6' }, r: { v: 80, note: '8' } } } },
    { t: 'diagram', kind: 'tree', title: 'Postorder visiting order (numbers under nodes)', caption: 'Postorder: children before parent: 20 35 40 30 60 80 70 50. The root is always last.', root: { v: 50, note: '8', l: { v: 30, note: '4', l: { v: 20, note: '1' }, r: { v: 40, note: '3', l: { v: 35, note: '2' } } }, r: { v: 70, note: '7', l: { v: 60, note: '5' }, r: { v: 80, note: '6' } } } },
    { t: 'h3', text: 'Level-order traversal with a queue' },
    { t: 'p', text: 'Put the root in a queue. Repeatedly **dequeue a node, print it, and enqueue its left and right children**. Because the queue is FIFO, all nodes of level k are printed before any node of level k+1. This is exactly the idea behind BFS on graphs.' },
    { t: 'table', title: 'Level order on the BST above', head: ['Step', 'Dequeue (print)', 'Queue after enqueuing children'], rows: [['1', '50', '30, 70'], ['2', '30', '70, 20, 40'], ['3', '70', '20, 40, 60, 80'], ['4', '20', '40, 60, 80'], ['5', '40', '60, 80, 35'], ['6', '60', '80, 35'], ['7', '80', '35'], ['8', '35', '(empty)']] },
    { t: 'p', text: 'So level order is **50 30 70 20 40 60 80 35**. Notice how it differs from every depth-first answer, and that the queue never holds more than one "frontier" of the tree.' },
    { t: 'code', title: 'Level order using an array queue', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int d; struct node *l, *r; };
struct node *mk(int v) {
    struct node *n = malloc(sizeof *n);
    n->d = v; n->l = n->r = NULL;
    return n;
}
struct node *ins(struct node *t, int v) {
    if (!t) return mk(v);
    if (v < t->d) t->l = ins(t->l, v);
    else          t->r = ins(t->r, v);
    return t;
}
void level(struct node *root) {
    struct node *q[50]; int f = 0, r = 0;
    q[r++] = root;
    while (f < r) {
        struct node *t = q[f++];
        printf("%d ", t->d);
        if (t->l) q[r++] = t->l;
        if (t->r) q[r++] = t->r;
    }
    printf("\n");
}
int main(void) {
    int a[] = {50, 30, 70, 20, 40, 60, 80, 35};
    struct node *root = NULL;
    for (int i = 0; i < 8; i++) root = ins(root, a[i]);
    level(root);
    return 0;
}`, out: '50 30 70 20 40 60 80 35', explain: ['`q`, `f`, `r` form a simple queue: `f` is front, `r` is rear.', 'Every node is dequeued once, printed, and its children are enqueued behind it.'] },
    { t: 'trap', title: 'Do not confuse preorder with level order', text: 'For a tree like 1 with children 2 and 3, and 2 having children 4 and 5, preorder is 1 2 4 5 3 (it dives down the left side first), while level order is 1 2 3 4 5. Students pick the level-order option because it "looks natural". Always check whether the question names the traversal.' },

    { t: 'h', text: 'Rebuilding a tree from two traversals' },
    { t: 'p', text: 'One traversal alone usually cannot rebuild a tree (many trees share one preorder). But **inorder plus either preorder or postorder** identifies the tree uniquely. Inorder is the key because it tells you what lies on the **left** and **right** of the root.' },
    { t: 'steps', items: ['The **first** value of the preorder (or the **last** value of the postorder) is the **root**.', 'Find that root in the inorder list. Everything **to its left** is the left subtree, everything **to its right** is the right subtree.', 'The left-subtree size tells you how many values of the preorder follow the root for the left part; the rest belong to the right part.', 'Repeat the same steps on each part.'] },
    { t: 'example', title: 'Rebuild from preorder and inorder', q: 'Preorder: 8 3 1 6 4 7 10 14 13.   Inorder: 1 3 4 6 7 8 10 13 14.   Draw the tree and write its postorder.', steps: ['Root = first of preorder = 8. In inorder, left of 8 is {1 3 4 6 7} (5 nodes) and right is {10 13 14} (3 nodes).', 'Left part: preorder slice is 3 1 6 4 7, so its root is 3. In inorder {1 3 4 6 7}: left of 3 is {1}, right is {4 6 7}.', 'Right of 3: preorder slice 6 4 7, root 6, inorder {4 6 7}: left {4}, right {7}.', 'Right part of 8: preorder slice 10 14 13, root 10. Inorder {10 13 14}: nothing left of 10, right {13 14}. Root 14 comes next in preorder with left child 13.', 'Postorder (left, right, root): 1 4 7 6 3 13 14 10 8.'], answer: 'Tree: 8 -> (3 -> (1, 6 -> (4, 7)), 10 -> (-, 14 -> (13, -))). Postorder: 1 4 7 6 3 13 14 10 8.' },
    { t: 'diagram', kind: 'tree', title: 'The tree rebuilt in the example', caption: 'Inorder of this tree is sorted (1 3 4 6 7 8 10 13 14) because it is also a BST. Height is 4 in node-count convention.', root: { v: 8, l: { v: 3, l: { v: 1 }, r: { v: 6, l: { v: 4 }, r: { v: 7 } } }, r: { v: 10, r: { v: 14, l: { v: 13 } } } } },
    { t: 'tip', title: 'Shortcut when the tree is a BST', text: 'If you are told the tree is a **binary search tree**, the inorder is simply the **sorted keys**, so a preorder or a postorder alone is enough to rebuild it. Insert the preorder keys one by one into an empty BST in the given order and you get the tree. For postorder, insert from right to left.' },
    { t: 'trap', title: 'Preorder + postorder is NOT enough', text: 'Preorder together with postorder cannot always identify a binary tree. For two nodes A and B, preorder `A B` and postorder `B A` fit both "B is the left child of A" and "B is the right child of A". Inorder is the compulsory partner in any rebuild question; if the options say a unique tree is possible from pre+post, be suspicious.' },

    { t: 'h', text: 'Deleting a node from a BST' },
    { t: 'p', text: 'Deletion is the hardest BST operation because removing a node must not break the ordering rule. There are exactly **three cases**, depending on how many children the node has.' },
    { t: 'compare', cols: [{ title: 'Case 1: leaf', tone: 'g', items: ['No children.', 'Just remove the node.', 'Parent\'s pointer becomes NULL.'] }, { title: 'Case 2: one child', tone: 'b', items: ['Replace the node by its only child.', 'Parent\'s pointer jumps over the deleted node.', 'Ordering is preserved automatically.'] }, { title: 'Case 3: two children', tone: 'y', items: ['Copy the **inorder successor** (smallest key in the right subtree) into the node.', 'Then delete that successor, which has at most one child.', 'The **inorder predecessor** (largest in the left subtree) works equally well.'] }] },
    { t: 'p', text: 'Why the inorder successor? In the sorted order the successor is the very next key. Putting it at the deleted position keeps everything on the left smaller and everything on the right larger or equal. The successor is the **left-most node** of the right subtree, so it never has a left child - which makes its own removal easy (case 1 or 2).' },
    { t: 'diagram', kind: 'tree', title: 'Case 1 - delete the leaf 20', caption: 'Node 20 is a leaf, so it is simply cut off. Nothing else changes.', root: { v: 50, l: { v: 30, l: { v: 20, tone: 'r', note: 'delete' }, r: { v: 40, l: { v: 35 } } }, r: { v: 70, l: { v: 60 }, r: { v: 80 } } } },
    { t: 'diagram', kind: 'tree', title: 'Case 2 - then delete 40, which has one child (35)', caption: 'Node 40 has only the child 35. Node 35 takes the place of 40 directly under 30.', root: { v: 50, l: { v: 30, r: { v: 40, tone: 'r', note: 'delete', l: { v: 35, tone: 'g' } } }, r: { v: 70, l: { v: 60 }, r: { v: 80 } } } },
    { t: 'diagram', kind: 'tree', title: 'Case 3 - then delete the root 50, which has two children', caption: 'The inorder successor of 50 is the smallest key of its right subtree: 60. Copy 60 into the root, then delete the old 60 (a leaf).', root: { v: 50, tone: 'r', note: 'delete', l: { v: 30, r: { v: 35 } }, r: { v: 70, l: { v: 60, tone: 'g', note: 'successor' }, r: { v: 80 } } } },
    { t: 'diagram', kind: 'tree', title: 'Result after all three deletions', caption: 'Preorder is now 60 30 35 70 80 and inorder is 30 35 60 70 80 - still sorted, so the BST rule survived.', root: { v: 60, l: { v: 30, r: { v: 35 } }, r: { v: 70, r: { v: 80 } } } },
    { t: 'code', title: 'BST delete covering all three cases', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int d; struct node *l, *r; };
struct node *mk(int v) {
    struct node *n = malloc(sizeof *n);
    n->d = v; n->l = n->r = NULL;
    return n;
}
struct node *ins(struct node *t, int v) {
    if (!t) return mk(v);
    if (v < t->d) t->l = ins(t->l, v);
    else          t->r = ins(t->r, v);
    return t;
}
void pre(struct node *t) {
    if (t) { printf("%d ", t->d); pre(t->l); pre(t->r); }
}
struct node *smallest(struct node *t) {
    while (t->l) t = t->l;
    return t;
}
struct node *del(struct node *t, int v) {
    if (!t) return NULL;
    if (v < t->d) t->l = del(t->l, v);
    else if (v > t->d) t->r = del(t->r, v);
    else {
        if (!t->l) { struct node *x = t->r; free(t); return x; }
        if (!t->r) { struct node *x = t->l; free(t); return x; }
        struct node *s = smallest(t->r);
        t->d = s->d;
        t->r = del(t->r, s->d);
    }
    return t;
}
int main(void) {
    int a[] = {50, 30, 70, 20, 40, 60, 80, 35};
    struct node *root = NULL;
    for (int i = 0; i < 8; i++) root = ins(root, a[i]);
    root = del(root, 20); pre(root); printf("\n");
    root = del(root, 40); pre(root); printf("\n");
    root = del(root, 50); pre(root); printf("\n");
    return 0;
}`, out: '50 30 40 35 70 60 80 \n50 30 35 70 60 80 \n60 30 35 70 80', explain: ['Deleting the leaf 20 leaves everything else in place.', 'Deleting 40 (one child) lifts 35 into its position.', 'Deleting the root 50 (two children): the smallest key in the right subtree, 60, is copied into the root and the old 60 is deleted.'] },
    { t: 'trap', title: 'Successor and predecessor - both are correct', text: 'If a question says "delete the root using the inorder successor" you copy the smallest key of the **right** subtree. If it says "inorder predecessor" you copy the largest key of the **left** subtree. If it does not say, the usual convention is the successor, and a good MCQ will list only one valid tree. Verify by checking that the final inorder is still sorted.' },

    { t: 'h', text: 'Height, worst case and the AVL idea' },
    { t: 'p', text: 'Every BST operation walks **one root-to-leaf path**, so its cost is proportional to the **height**. The question is how tall the tree can get.' },
    { t: 'compare', cols: [{ title: 'Best case: balanced', tone: 'g', items: ['Nodes spread evenly left and right.', 'Height about log2(n).', 'Search, insert, delete: **O(log n)**.', '1 million nodes -> about 20 steps.'] }, { title: 'Worst case: skewed', tone: 'r', items: ['Sorted or reverse-sorted insertions form a chain.', 'Height = n.', 'Search, insert, delete: **O(n)**.', '1 million nodes -> up to 1 million steps.'] }] },
    { t: 'diagram', kind: 'tree', title: 'Right-skewed BST: inserting 10, 20, 30, 40 in sorted order', caption: 'Every new key is larger than the last, so it always goes right. The tree is a linked list in disguise: height 4, search O(n). A left-skewed tree is the mirror image.', root: { v: 10, r: { v: 20, r: { v: 30, r: { v: 40 } } } } },
    { t: 'code', title: 'Same keys, different heights', code: C`#include <stdio.h>
#include <stdlib.h>
struct node { int d; struct node *l, *r; };
struct node *mk(int v) {
    struct node *n = malloc(sizeof *n);
    n->d = v; n->l = n->r = NULL;
    return n;
}
struct node *ins(struct node *t, int v) {
    if (!t) return mk(v);
    if (v < t->d) t->l = ins(t->l, v);
    else          t->r = ins(t->r, v);
    return t;
}
int ht(struct node *t) {
    if (!t) return 0;
    int a = ht(t->l), b = ht(t->r);
    return (a > b ? a : b) + 1;
}
int main(void) {
    int sorted[] = {10, 20, 30, 40, 50};
    int mixed[]  = {30, 20, 40, 10, 50};
    struct node *s = NULL, *m = NULL;
    for (int i = 0; i < 5; i++) {
        s = ins(s, sorted[i]);
        m = ins(m, mixed[i]);
    }
    printf("sorted order: height %d\n", ht(s));
    printf("mixed order : height %d\n", ht(m));
    return 0;
}`, out: 'sorted order: height 5\nmixed order : height 3', explain: ['`ht` returns 0 for an empty tree and `max(left, right) + 1` otherwise, so a leaf is height 1.', 'The same five keys give a chain (height 5) or a balanced tree (height 3) depending only on the insertion order.'] },
    { t: 'h3', text: 'Balance factor and AVL trees' },
    { t: 'p', text: 'To avoid the chain, we want a tree that **repairs itself** while keys are added or removed. Define the **balance factor** of a node as **height(left subtree) - height(right subtree)**. A node is **balanced** if this value is **-1, 0 or +1**. A BST is balanced only if **every** node is balanced.' },
    { t: 'p', text: 'A **self-balancing BST** checks the balance factor after every insertion and deletion and, when a node goes out of range, performs a small local rearrangement called a **rotation**. The first such tree, invented by Adelson-Velsky and Landis, is the **AVL tree**. It guarantees height O(log n), so every operation stays O(log n).' },
    { t: 'diagram', kind: 'tree', title: 'Balance factors on a small tree', caption: 'Node 20 has a left height 1 and right height 0, so BF = +1 (fine). The root 30 has left height 2 and right height 0: BF = +2, so the root is out of balance and a rotation is needed.', root: { v: 30, note: 'BF = +2', tone: 'r', l: { v: 20, note: 'BF = +1', l: { v: 10, note: 'BF = 0' } } } },
    { t: 'diagram', kind: 'tree', title: 'After one right rotation at the root', caption: 'Rotating 20 up and 30 down repairs the tree. All balance factors are now 0. Inorder is still 10 20 30.', root: { v: 20, note: 'BF = 0', tone: 'g', l: { v: 10, note: 'BF = 0' }, r: { v: 30, note: 'BF = 0' } } },
    { t: 'table', head: ['Imbalance', 'Where the extra height is', 'Fix'], rows: [['Left-Left', 'left child\'s left subtree', 'single right rotation'], ['Right-Right', 'right child\'s right subtree', 'single left rotation'], ['Left-Right', 'left child\'s right subtree', 'left rotation on the child, then right rotation'], ['Right-Left', 'right child\'s left subtree', 'right rotation on the child, then left rotation']] },
    { t: 'tip', title: 'What CCAT expects about AVL', text: 'Normally you are not asked to code rotations. You are asked: the **allowed balance factors** (-1, 0, +1), the **height bound** (O(log n)), the name of the inventors, that an AVL tree is a **BST first** (inorder still sorted), and the complexity of search/insert/delete (O(log n)). Remember that "balance factor" is left minus right in this course; some books reverse it.' },

    { t: 'exam', text: 'Tree questions in CCAT are mostly: (1) **Write a traversal** of a given tree - use the outline-walk method and write numbers beside nodes. (2) **Build a BST** from a key sequence and report the height or a traversal - insert in the stated order. (3) **Rebuild from pre/in or post/in** - root from preorder (first) or postorder (last), split by inorder. (4) **Formula**: max nodes 2^h-1, leaves = internal2 + 1, edges = n-1. (5) **Delete** a node and give the new preorder. (6) **Complexity**: BST average O(log n), worst O(n); AVL always O(log n). Speed tip: if inorder of a BST is asked, just **sort the keys** - no tree drawing needed.' },
    { t: 'quiz', items: [
      { q: 'Keys 45, 25, 65, 15, 35, 55, 75 are inserted into an empty BST in this order. What is the preorder traversal?', options: ['45 25 15 35 65 55 75', '15 25 35 45 55 65 75', '15 35 25 55 75 65 45', '45 25 65 15 35 55 75'], answer: 0, why: 'The tree is perfect: 45 root; 25 and 65 children; 15, 35, 55, 75 leaves. Preorder is root, left subtree, right subtree: 45, then 25 15 35, then 65 55 75. Option 2 is inorder, option 3 is postorder, option 4 is level order (and also the insertion order).' },
      { q: 'What is the postorder traversal of the BST in the previous question?', options: ['15 25 35 45 55 65 75', '15 35 25 55 75 65 45', '45 65 75 55 35 25 15', '25 15 35 65 55 75 45'], answer: 1, why: 'Postorder is left subtree, right subtree, then root: 15 35 25, then 55 75 65, then 45. The root is last.' },
      { q: 'A binary tree has 9 nodes with degree 2 and 3 nodes with degree 1 (all others are leaves). How many leaves does it have?', options: ['9', '10', '11', '12'], answer: 1, why: 'Leaves = nodes with two children + 1 = 9 + 1 = 10. Total nodes = 10 + 3 + 9 = 22 and edges = 21 = 3*1 + 9*2, which checks.' },
      { q: 'Maximum number of nodes in a binary tree of height 5 (a single node has height 1)?', options: ['31', '32', '63', '25'], answer: 0, why: 'Maximum is 2^h - 1 = 2^5 - 1 = 31. 32 would be the count if the root were height 0 and you included the extra level. 63 is for height 6.' },
      { q: 'Inorder of a binary tree is D B E A F C and preorder is A B D E C F. What is its postorder?', options: ['D E B F C A', 'D B E F C A', 'E D B F C A', 'D E B C F A'], answer: 0, why: 'Root = A. Inorder splits into left {D B E} and right {F C}. Left: preorder slice B D E, so B is the root with D left and E right. Right: preorder slice C F, so C is the root with F as its left child (F is left of C in inorder). Postorder: D E B, then F C, then A = D E B F C A.' },
      { q: 'Which traversal of a BST outputs the keys in sorted ascending order?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], answer: 1, why: 'Inorder visits left (smaller), node, right (larger) at every node, which is exactly the sorted order. The others do not guarantee sorted output.' },
      { q: 'A BST is built by inserting 10, 20, 30, 40, 50 in this order. What is its height (node-count convention) and the worst-case search cost?', options: ['3 and O(log n)', '5 and O(n)', '2 and O(1)', '5 and O(log n)'], answer: 1, why: 'Sorted insertions create a right-skewed chain: height 5 = n. A search may have to follow the whole chain, so O(n). The expected O(log n) holds only for balanced trees.' },
      { q: 'In the BST 50, 30, 70, 20, 40, 60, 80 the root 50 is deleted using its inorder successor. Which key becomes the new root?', options: ['40', '60', '70', '30'], answer: 1, why: 'The successor is the smallest key in the right subtree (70, 60, 80): that is 60. 40 is the inorder predecessor (largest in the left subtree), which would be used if the question said predecessor.' }
    ] },
    { t: 'recap', items: ['A tree is a hierarchy with one root; a tree of n nodes has n-1 edges; leaves have degree 0; level of the root is 0.', 'A binary tree allows at most 2 children per node. Max nodes at level L is 2^L; max nodes with height h is 2^h - 1; n0 = n2 + 1.', 'A BST keeps smaller keys on the left and larger-or-equal keys on the right at every node; the insertion order decides its shape.', 'Search and insert follow one root-to-leaf path; a new key always becomes a new leaf.', 'Preorder = root, left, right; inorder = left, root, right (sorted for a BST); postorder = left, right, root; level order uses a queue.', 'To rebuild a tree you need inorder plus preorder or postorder: preorder gives the root first, postorder gives it last, inorder splits left from right.', 'Delete has three cases: leaf (cut), one child (lift the child), two children (copy the inorder successor, then delete it).', 'Cost is proportional to height: balanced O(log n), skewed O(n) with height n.', 'Balance factor = height(left) - height(right) must be -1, 0 or +1 in an AVL tree, which repairs itself by rotations and keeps every operation O(log n).'] }
  ]
};
