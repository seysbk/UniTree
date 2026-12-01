from __future__ import annotations

from uuid import UUID

from django.db import transaction

from .exceptions import TreeError
from .models import AcademicNode
from .tree import NaryTree


class TreePersistenceError(Exception):
    """Raised when database rows cannot form a valid academic tree."""


def reconstruct_tree(university_id: UUID | str) -> NaryTree:
    """Load a university's rows and rebuild the independent N-ary tree."""
    try:
        root = AcademicNode.objects.get(pk=university_id)
    except AcademicNode.DoesNotExist as exc:
        raise TreePersistenceError("University does not exist.") from exc
    if root.parent_id is not None or root.node_type != "university":
        raise TreePersistenceError("The requested node is not a university root.")

    rows = list(AcademicNode.objects.all())
    row_by_id = {row.id: row for row in rows}
    descendants = {root.id: root}
    changed = True
    while changed:
        changed = False
        for row in rows:
            if row.id not in descendants and row.parent_id in descendants:
                descendants[row.id] = row
                changed = True

    tree = NaryTree()
    tree.create_root(root.name, root.node_type, dict(root.metadata), node_id=str(root.id))
    pending = {row.id: row for row in descendants.values() if row.id != root.id}
    while pending:
        inserted = []
        for row_id, row in pending.items():
            if row.parent_id not in row_by_id or row.parent_id not in descendants:
                raise TreePersistenceError(f"Node '{row.id}' has an invalid parent.")
            if tree.search_node(str(row.parent_id)) is None:
                continue
            try:
                tree.insert_node(
                    str(row.parent_id), row.name, row.node_type,
                    dict(row.metadata), node_id=str(row.id)
                )
            except TreeError as exc:
                raise TreePersistenceError(str(exc)) from exc
            inserted.append(row_id)
        if not inserted:
            raise TreePersistenceError("The academic hierarchy contains a cycle.")
        for row_id in inserted:
            pending.pop(row_id)
    return tree


def root_for_node(node: AcademicNode) -> AcademicNode:
    current = node
    seen = set()
    while current.parent_id is not None:
        if current.id in seen:
            raise TreePersistenceError("A cycle exists in the academic hierarchy.")
        seen.add(current.id)
        current = current.parent
    return current


@transaction.atomic
def create_academic_node(name, node_type, *, parent=None, metadata=None, node_id=None):
    """Validate through NaryTree, then persist one node transactionally."""
    if parent is None:
        tree = NaryTree()
        tree.create_root(name, node_type, metadata, node_id=str(node_id) if node_id else None)
        return AcademicNode.objects.create(
            id=node_id, name=name.strip(), node_type=node_type.strip().lower(),
            metadata=metadata or {}
        )

    parent = AcademicNode.objects.select_for_update().get(pk=parent.pk)
    root = root_for_node(parent)
    tree = reconstruct_tree(root.id)
    tree.insert_node(str(parent.id), name, node_type, metadata)
    return AcademicNode.objects.create(
        id=node_id, name=name.strip(), node_type=node_type.strip().lower(),
        parent=parent, metadata=metadata or {}
    )


@transaction.atomic
def update_academic_node(node_id, *, name=None, node_type=None, metadata=None):
    node = AcademicNode.objects.select_for_update().get(pk=node_id)
    root = root_for_node(node)
    tree = reconstruct_tree(root.id)
    tree.update_node(str(node.id), name=name, node_type=node_type, metadata=metadata)
    if name is not None:
        node.name = name.strip()
    if node_type is not None:
        node.node_type = node_type.strip().lower()
    if metadata is not None:
        node.metadata = metadata
    node.save()
    return node


@transaction.atomic
def delete_academic_node(node_id):
    node = AcademicNode.objects.select_for_update().get(pk=node_id)
    root = root_for_node(node)
    tree = reconstruct_tree(root.id)
    deleted_ids = [UUID(item.id) for item in tree.delete_node(str(node.id))]
    return AcademicNode.objects.filter(pk__in=deleted_ids).delete()[0]
