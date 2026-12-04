"""Independent N-ary tree implementation used by UniTree."""

from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field
from typing import Any, Iterable
from uuid import uuid4

from .academic_rules import DEFAULT_PARENT_CHILD_RULES
from .exceptions import DuplicateNodeError, InvalidRelationshipError, TreeError


@dataclass
class TreeNode:
    """One university item, such as a department or a course.

    ``parent`` points to the item directly above it. ``children`` lists the
    items directly below it. The other fields hold its name, type, ID and
    extra details.
    """

    name: str
    node_type: str
    metadata: dict[str, Any] = field(default_factory=dict)
    id: str = field(default_factory=lambda: str(uuid4()))
    parent: TreeNode | None = field(default=None, repr=False)
    children: list[TreeNode] = field(default_factory=list, repr=False)

    def __post_init__(self) -> None:
        """Clean the name and type, then make sure both were provided."""
        self.name = self.name.strip()
        self.node_type = self.node_type.strip().lower()
        if not self.name:
            raise ValueError("Node name cannot be empty.")
        if not self.node_type:
            raise ValueError("Node type cannot be empty.")


class NaryTree:
    """The full academic tree for one university."""

    def __init__(self, parent_child_rules: dict[str, Iterable[str]] | None = None):
        """Set up the tree's rules, root and node lookup."""
        # Use lowercase names so capitalization does not change a rule.
        rules = (
            DEFAULT_PARENT_CHILD_RULES
            if parent_child_rules is None
            else parent_child_rules
        )
        self.parent_child_rules = {
            parent.strip().lower(): {child.strip().lower() for child in children}
            for parent, children in rules.items()
        }
        # Start without a root. This dictionary makes ID searches quick.
        self.root: TreeNode | None = None
        self._nodes: dict[str, TreeNode] = {}

    @property
    def is_empty(self) -> bool:
        """Return True until the university root is created."""
        return self.root is None

    def create_root(
        self,
        name: str,
        node_type: str = "university",
        metadata: dict[str, Any] | None = None,
        node_id: str | None = None,
    ) -> TreeNode:
        """Start the tree with its university node."""
        if self.root is not None:
            raise TreeError("A tree can only have one root node.")
        if node_type.strip().lower() != "university":
            raise InvalidRelationshipError("The root node must be a university.")
        root = TreeNode(name, node_type, metadata or {}, id=node_id or str(uuid4()))
        self.root = root
        self._nodes[root.id] = root
        return root

    def insert_node(
        self,
        parent_id: str,
        name: str,
        node_type: str,
        metadata: dict[str, Any] | None = None,
        node_id: str | None = None,
    ) -> TreeNode:
        """Add a node below an existing parent."""
        # Find the parent by ID.
        parent = self.search_node(parent_id)
        if parent is None:
            raise TreeError(f"Parent node '{parent_id}' does not exist.")

        # Check the allowed child type and avoid duplicate sibling names.
        child_type = node_type.strip().lower()
        allowed_children = self.parent_child_rules.get(parent.node_type, set())
        if child_type not in allowed_children:
            raise InvalidRelationshipError(
                f"A {parent.node_type} cannot contain a {child_type}."
            )
        if any(
            child.name.casefold() == name.strip().casefold()
            for child in parent.children
        ):
            raise DuplicateNodeError(
                f"A sibling named '{name.strip()}' already exists under '{parent.name}'."
            )
        child = TreeNode(name, child_type, metadata or {}, id=node_id or str(uuid4()))
        if child.id in self._nodes:
            raise TreeError(f"A node with id '{child.id}' already exists.")

        # Link parent and child, then save the child's ID for later searches.
        child.parent = parent
        parent.children.append(child)
        self._nodes[child.id] = child
        return child

    def search_node(self, node_id: str) -> TreeNode | None:
        """Find a node quickly using its ID."""
        return self._nodes.get(str(node_id))

    def search_by_name(self, name: str) -> list[TreeNode]:
        """Look through the tree and return nodes with this exact name."""
        target = name.strip().casefold()
        return [node for node in self.preorder() if node.name.casefold() == target]

    def search_nodes(self, query: str) -> list[TreeNode]:
        """Find nodes whose names or course codes include the search text."""
        target = query.strip().casefold()
        if not target:
            return []
        matches: list[TreeNode] = []
        for node in self.preorder():
            code = str(node.metadata.get("code", "")).casefold()
            if target in node.name.casefold() or (code and target in code):
                matches.append(node)
        return matches

    def update_node(
        self,
        node_id: str,
        *,
        name: str | None = None,
        node_type: str | None = None,
        metadata: dict[str, Any] | None = None,
    ) -> TreeNode:
        """Change a node without breaking its place in the tree."""
        node = self._require_node(node_id)
        new_name = node.name if name is None else name.strip()
        new_type = node.node_type if node_type is None else node_type.strip().lower()
        if not new_name:
            raise ValueError("Node name cannot be empty.")

        # Check the changes first, so a rejected edit leaves the node untouched.
        if node.parent is None and new_type != "university":
            raise InvalidRelationshipError("The root node must be a university.")
        if node.parent is not None:
            self._validate_relationship(node.parent, new_type)
            if any(
                sibling is not node
                and sibling.name.casefold() == new_name.casefold()
                for sibling in node.parent.children
            ):
                raise DuplicateNodeError(f"A sibling named '{new_name}' already exists.")
        if new_type != node.node_type:
            for child in node.children:
                self._validate_relationship_type(new_type, child.node_type)
        node.name = new_name
        node.node_type = new_type
        if metadata is not None:
            node.metadata = dict(metadata)
        return node

    def delete_node(self, node_id: str) -> list[TreeNode]:
        """Remove a node and its whole branch, then return the removed nodes."""
        node = self._require_node(node_id)
        if node.parent is None:
            raise TreeError("The university root cannot be deleted.")

        # Unlink this branch and remove its IDs so searches no longer find it.
        node.parent.children.remove(node)
        node.parent = None
        deleted = list(self.preorder(node))
        for descendant in deleted:
            self._nodes.pop(descendant.id, None)
        return deleted

    def preorder(self, start: TreeNode | None = None) -> list[TreeNode]:
        """Visit each node first, then repeat the same steps for its children."""
        start = self.root if start is None else start
        if start is None:
            return []
        result: list[TreeNode] = []

        def visit(node: TreeNode) -> None:
            result.append(node)
            for child in node.children:
                visit(child)
        visit(start)
        return result

    def postorder(self, start: TreeNode | None = None) -> list[TreeNode]:
        """Visit a node's children first, then visit the node itself."""
        start = self.root if start is None else start
        if start is None:
            return []
        result: list[TreeNode] = []

        def visit(node: TreeNode) -> None:
            for child in node.children:
                visit(child)
            result.append(node)
        visit(start)
        return result

    def level_order(self, start: TreeNode | None = None) -> list[TreeNode]:
        """Visit every node at one level before moving down."""
        start = self.root if start is None else start
        if start is None:
            return []
        result: list[TreeNode] = []
        # The queue holds nodes waiting for their turn.
        queue = deque([start])
        while queue:
            node = queue.popleft()
            result.append(node)
            queue.extend(node.children)
        return result

    def find_path(self, node_id: str) -> list[TreeNode]:
        """Follow parents back to the university, then return the path downward."""
        node = self._require_node(node_id)
        path: list[TreeNode] = []
        while node is not None:
            path.append(node)
            node = node.parent
        return list(reversed(path))

    def count(self, node_type: str | None = None) -> int:
        """Count every node, or only nodes of the chosen type."""
        nodes = self.preorder()
        if node_type is None:
            return len(nodes)
        target = node_type.strip().lower()
        return sum(node.node_type == target for node in nodes)

    def get_subtree(self, node_id: str) -> list[TreeNode]:
        """Return a node and everything below it."""
        return self.preorder(self._require_node(node_id))

    def _require_node(self, node_id: str) -> TreeNode:
        """Find a node by ID, or raise an error if it is missing."""
        node = self.search_node(node_id)
        if node is None:
            raise TreeError(f"Node '{node_id}' does not exist.")
        return node

    def _validate_relationship(self, parent: TreeNode, child_type: str) -> None:
        """Check whether this parent can have this kind of child."""
        self._validate_relationship_type(parent.node_type, child_type)

    def _validate_relationship_type(self, parent_type: str, child_type: str) -> None:
        """Use the rules to check a parent and child type."""
        allowed_children = self.parent_child_rules.get(parent_type, set())
        if child_type.strip().lower() not in allowed_children:
            raise InvalidRelationshipError(
                f"A {parent_type} cannot contain a {child_type}."
            )
