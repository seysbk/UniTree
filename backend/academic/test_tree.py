from django.test import SimpleTestCase

from .exceptions import (
    DuplicateNodeError,
    InvalidRelationshipError,
    TreeError,
)
from .tree import NaryTree


class NaryTreeTests(SimpleTestCase):
    def setUp(self):
        self.tree = NaryTree()
        self.root = self.tree.create_root("UniTree University")
        self.department = self.tree.insert_node(
            self.root.id, "Computer Science", "department"
        )
        self.programme = self.tree.insert_node(
            self.department.id, "BSc Computer Science", "programme"
        )

    def test_root_creation_and_empty_tree(self):
        empty_tree = NaryTree()
        self.assertTrue(empty_tree.is_empty)
        root = empty_tree.create_root("University")
        self.assertFalse(empty_tree.is_empty)
        self.assertEqual(empty_tree.root, root)
        with self.assertRaises(TreeError):
            empty_tree.create_root("Another University")

    def test_root_must_be_a_university(self):
        with self.assertRaises(InvalidRelationshipError):
            NaryTree().create_root("Computer Science", "department")

    def test_custom_relationship_rules_are_used(self):
        tree = NaryTree(parent_child_rules={})
        root = tree.create_root("University")
        with self.assertRaises(InvalidRelationshipError):
            tree.insert_node(root.id, "Department", "department")

    def test_insertion_sets_parent_and_rejects_invalid_relationship(self):
        level = self.tree.insert_node(self.programme.id, "Level 100", "level")
        self.assertIs(level.parent, self.programme)
        self.assertIn(level, self.programme.children)
        with self.assertRaises(InvalidRelationshipError):
            self.tree.insert_node(self.root.id, "A Course", "course")

    def test_node_ids_and_metadata_are_preserved(self):
        course = self.tree.insert_node(
            self.programme.id,
            "Level 100",
            "level",
            metadata={"year": 1},
            node_id="level-100",
        )
        self.assertEqual(course.id, "level-100")
        self.assertEqual(course.metadata, {"year": 1})
        self.assertIs(self.tree.search_node("level-100"), course)
        with self.assertRaises(TreeError):
            self.tree.insert_node(
                self.programme.id,
                "Another Level",
                "level",
                node_id="level-100",
            )

    def test_duplicate_siblings_are_rejected_case_insensitively(self):
        with self.assertRaises(DuplicateNodeError):
            self.tree.insert_node(self.root.id, "computer science", "department")

    def test_search_by_id_and_name(self):
        self.assertIs(self.tree.search_node(self.department.id), self.department)
        self.assertEqual(self.tree.search_by_name("bsc computer science"), [self.programme])
        self.assertIsNone(self.tree.search_node("missing"))

    def test_traversals(self):
        level = self.tree.insert_node(self.programme.id, "Level 100", "level")
        semester = self.tree.insert_node(level.id, "Semester 1", "semester")
        self.tree.insert_node(semester.id, "Data Structures", "course")
        self.assertEqual(
            [node.node_type for node in self.tree.preorder()],
            ["university", "department", "programme", "level", "semester", "course"],
        )
        self.assertEqual(
            [node.node_type for node in self.tree.postorder()],
            ["course", "semester", "level", "programme", "department", "university"],
        )
        self.assertEqual(
            [node.node_type for node in self.tree.level_order()],
            ["university", "department", "programme", "level", "semester", "course"],
        )

    def test_path_and_subtree(self):
        level = self.tree.insert_node(self.programme.id, "Level 100", "level")
        self.assertEqual(
            [node.name for node in self.tree.find_path(level.id)],
            ["UniTree University", "Computer Science", "BSc Computer Science", "Level 100"],
        )
        self.assertEqual(self.tree.get_subtree(self.department.id), self.tree.preorder(self.department))

    def test_update_preserves_position_and_validates_changes(self):
        updated = self.tree.update_node(self.programme.id, name="BSc Software Engineering")
        self.assertIs(updated.parent, self.department)
        self.assertEqual(updated.name, "BSc Software Engineering")
        with self.assertRaises(InvalidRelationshipError):
            self.tree.update_node(self.programme.id, node_type="course")

    def test_delete_removes_entire_subtree(self):
        level = self.tree.insert_node(self.programme.id, "Level 100", "level")
        semester = self.tree.insert_node(level.id, "Semester 1", "semester")
        course = self.tree.insert_node(semester.id, "Data Structures", "course")
        deleted = self.tree.delete_node(level.id)
        self.assertEqual(deleted, [level, semester, course])
        self.assertIsNone(self.tree.search_node(course.id))
        self.assertNotIn(level, self.programme.children)
        self.assertIsNone(level.parent)
        self.assertIs(semester.parent, level)
        self.assertIn(semester, level.children)
        with self.assertRaises(TreeError):
            self.tree.delete_node(self.root.id)

    def test_counts_and_empty_operations(self):
        self.assertEqual(self.tree.count(), 3)
        self.assertEqual(self.tree.count("PROGRAMME"), 1)
        empty_tree = NaryTree()
        self.assertEqual(empty_tree.preorder(), [])
        self.assertEqual(empty_tree.postorder(), [])
        self.assertEqual(empty_tree.level_order(), [])
        self.assertEqual(empty_tree.count(), 0)
        with self.assertRaises(TreeError):
            empty_tree.find_path("missing")

    def test_search_nodes_matches_name_and_course_code(self):
        level = self.tree.insert_node(self.programme.id, "Level 200", "level")
        semester = self.tree.insert_node(level.id, "Semester 1", "semester")
        course = self.tree.insert_node(
            semester.id, "Data Structures", "course", metadata={"code": "CSC 201"}
        )
        self.assertEqual(self.tree.search_nodes("csc 201"), [course])
        self.assertEqual(self.tree.search_nodes("data"), [course])
        self.assertEqual(self.tree.search_nodes("   "), [])

