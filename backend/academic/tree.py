"""Independent N-ary tree implementation used by UniTree.

This module deliberately has no Django or database dependencies.  The API layer
can load database rows into this tree, perform and validate an operation, and
then persist the result separately.
"""

from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field
from typing import Any, Iterable
from uuid import uuid4


DEFAULT_PARENT_CHILD_RULES = {
    "university": {"college", "faculty", "school", "department"},
    "college": {"faculty", "school", "department"},
    "faculty": {"college", "school", "department"},
    "school": {"department"},
    "department": {"programme"},
    "programme": {"level"},
    "level": {"semester"},
    "semester": {"course"},
    "course": set(),
}


class TreeError(Exception):
    """Base exception for invalid tree operations."""


class DuplicateNodeError(TreeError):
    """Raised when a sibling with the same name already exists."""


class InvalidRelationshipError(TreeError):
    """Raised when a parent-child relationship is not allowed."""


@dataclass
class TreeNode:
    """A node in an N-ary tree."""

    name: str
    node_type: str
    metadata: dict[str, Any] = field(default_factory=dict)
    id: str = field(default_factory=lambda: str(uuid4()))
    parent: TreeNode | None = field(default=None, repr=False)
    children: list[TreeNode] = field(default_factory=list, repr=False)

    def __post_init__(self) -> None:
        self.name = self.name.strip()
        self.node_type = self.node_type.strip().lower()
        if not self.name:
            raise ValueError("Node name cannot be empty.")
        if not self.node_type:
            raise ValueError("Node type cannot be empty.")


class NaryTree:
    """An independently testable, manually managed N-ary tree."""

    def __init__(self, parent_child_rules: dict[str, Iterable[str]] | None = None):
        rules = parent_child_rules or DEFAULT_PARENT_CHILD_RULES
        self.parent_child_rules = {
            parent.strip().lower(): {child.strip().lower() for child in children}
            for parent, children in rules.items()
        }
        self.root: TreeNode | None = None
        self._nodes: dict[str, TreeNode] = {}

    @property
    def is_empty(self) -> bool:
        return self.root is None

    def create_root(
        self,
        name: str,
        node_type: str = "university",
        metadata: dict[str, Any] | None = None,
        node_id: str | None = None,
    ) -> TreeNode:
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
        parent = self.search_node(parent_id)
        if parent is None:
            raise TreeError(f"Parent node '{parent_id}' does not exist.")
        child_type = node_type.strip().lower()
        allowed_children = self.parent_child_rules.get(parent.node_type, set())
        if child_type not in allowed_children:
            raise InvalidRelationshipError(
                f"A {parent.node_type} cannot contain a {child_type}."
            )
        if any(child.name.casefold() == name.strip().casefold() for child in parent.children):
            raise DuplicateNodeError(
                f"A sibling named '{name.strip()}' already exists under '{parent.name}'."
            )
        child = TreeNode(name, child_type, metadata or {}, id=node_id or str(uuid4()))
        if child.id in self._nodes:
            raise TreeError(f"A node with id '{child.id}' already exists.")
        child.parent = parent
        parent.children.append(child)
        self._nodes[child.id] = child
        return child

    def search_node(self, node_id: str) -> TreeNode | None:
        return self._nodes.get(str(node_id))

    def search_by_name(self, name: str) -> list[TreeNode]:
        target = name.strip().casefold()
        return [node for node in self.preorder() if node.name.casefold() == target]

    def search_nodes(self, query: str) -> list[TreeNode]:
        """Return nodes whose name or course code matches query via preorder traversal."""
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
        node = self._require_node(node_id)
        new_name = node.name if name is None else name.strip()
        new_type = node.node_type if node_type is None else node_type.strip().lower()
        if not new_name:
            raise ValueError("Node name cannot be empty.")
        if node.parent is None and new_type != "university":
            raise InvalidRelationshipError("The root node must be a university.")
        if node.parent is not None:
            self._validate_relationship(node.parent, new_type)
            if any(
                sibling is not node and sibling.name.casefold() == new_name.casefold()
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
        node = self._require_node(node_id)
        if node.parent is None:
            raise TreeError("The university root cannot be deleted.")
        node.parent.children.remove(node)
        deleted = list(self.preorder(node))
        for descendant in deleted:
            self._nodes.pop(descendant.id, None)
            descendant.parent = None
        return deleted

    def preorder(self, start: TreeNode | None = None) -> list[TreeNode]:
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
        start = self.root if start is None else start
        if start is None:
            return []
        result: list[TreeNode] = []
        queue = deque([start])
        while queue:
            node = queue.popleft()
            result.append(node)
            queue.extend(node.children)
        return result

    def find_path(self, node_id: str) -> list[TreeNode]:
        node = self._require_node(node_id)
        path: list[TreeNode] = []
        while node is not None:
            path.append(node)
            node = node.parent
        return list(reversed(path))

    def count(self, node_type: str | None = None) -> int:
        nodes = self.preorder()
        if node_type is None:
            return len(nodes)
        target = node_type.strip().lower()
        return sum(node.node_type == target for node in nodes)

    def get_subtree(self, node_id: str) -> list[TreeNode]:
        return self.preorder(self._require_node(node_id))

    def _require_node(self, node_id: str) -> TreeNode:
        node = self.search_node(node_id)
        if node is None:
            raise TreeError(f"Node '{node_id}' does not exist.")
        return node

    def _validate_relationship(self, parent: TreeNode, child_type: str) -> None:
        self._validate_relationship_type(parent.node_type, child_type)

    def _validate_relationship_type(self, parent_type: str, child_type: str) -> None:
        if child_type.strip().lower() not in self.parent_child_rules.get(parent_type, set()):
            raise InvalidRelationshipError(
                f"A {parent_type} cannot contain a {child_type}."
            )
