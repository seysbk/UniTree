# UniTree presentation guide

## 1. Project objective

UniTree applies a manually implemented N-ary Tree to a university academic hierarchy. A university is the root, and each academic unit is represented by a node with one parent and zero or more children.

## 2. Why an N-ary Tree?

Academic structures do not have a fixed number of branches. A university may contain colleges, faculties, schools or departments in different combinations. An N-ary Tree models this naturally because every node can have any number of children.

## 3. Node representation

Each `TreeNode` contains:

- A unique ID
- Name
- Node type
- Metadata
- Parent reference
- Child collection

The `NaryTree` owns the root and coordinates operations. It does not depend on Django, PostgreSQL or React.

## 4. Demonstration sequence

Use the application to demonstrate:

1. Browse a university without signing in.
2. Expand the hierarchy from university to department, programme, level, semester and course.
3. Select a course and show its academic path.
4. Sign in as a staff administrator.
5. Add a node and show that only valid child types are offered.
6. Refresh the browser and show that the node was persisted.
7. Search for the course.
8. Delete a subtree and show that its descendants disappear.

## 5. Core algorithms

- Insertion locates the parent, validates the relationship and attaches a new child.
- Search uses the tree's node index for IDs and preorder traversal for names.
- Deletion removes the node from its parent and recursively removes its descendants.
- Preorder visits node before children.
- Postorder visits children before node.
- Level-order uses a queue to visit one depth at a time.
- Path retrieval follows parent references from the target back to the root, then reverses the result.

## 6. Persistence and reconstruction

PostgreSQL stores rows using an adjacency list: each row stores its immediate parent's ID. When a tree is requested, Django loads the relevant rows and reconstructs a fresh `NaryTree`. Tree validation remains separate from database storage.

## 7. Complexity

For `n` nodes and height `h`:

| Operation | Complexity |
|---|---:|
| Insert with indexed parent lookup | O(1 + s) where `s` is sibling count |
| ID search | O(1) using the tree index |
| Name search | O(n) |
| Traversal | O(n) |
| Path retrieval | O(h) |
| Subtree deletion | O(k) for `k` deleted nodes |
| Node counting | O(n) |

The tree stores each node and reference once, so its space usage is O(n).

## 8. Architecture summary

```text
React explorer/admin UI
        -> Django REST API
        -> N-ary Tree validation and reconstruction
        -> AcademicNode persistence service
        -> PostgreSQL adjacency-list rows
```
