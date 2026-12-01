from django.test import TestCase

from .exceptions import InvalidRelationshipError
from .models import AcademicNode
from .services import (
    TreePersistenceError,
    create_academic_node,
    delete_academic_node,
    reconstruct_tree,
    update_academic_node,
)


class AcademicPersistenceTests(TestCase):
    def setUp(self):
        self.university = create_academic_node("Test University", "university")
        self.department = create_academic_node(
            "Computer Science", "department", parent=self.university
        )
        self.programme = create_academic_node(
            "BSc Computer Science", "programme", parent=self.department
        )

    def test_model_stores_adjacency_list_and_metadata(self):
        course_parent = create_academic_node("Level 100", "level", parent=self.programme)
        self.assertEqual(course_parent.parent_id, self.programme.id)
        self.assertEqual(AcademicNode.objects.count(), 4)

    def test_reconstruct_tree_preserves_ids_and_relationships(self):
        level = create_academic_node("Level 100", "level", parent=self.programme)
        semester = create_academic_node("Semester 1", "semester", parent=level)
        course = create_academic_node(
            "Data Structures", "course", parent=semester, metadata={"credits": 3}
        )
        tree = reconstruct_tree(self.university.id)
        tree_course = tree.search_node(str(course.id))
        self.assertIsNotNone(tree_course)
        self.assertEqual(tree_course.metadata, {"credits": 3})
        self.assertEqual([node.id for node in tree.find_path(str(course.id))], [
            str(self.university.id), str(self.department.id), str(self.programme.id),
            str(level.id), str(semester.id), str(course.id),
        ])

    def test_invalid_relationship_is_rejected_before_persistence(self):
        with self.assertRaises(InvalidRelationshipError):
            create_academic_node("Invalid Course", "course", parent=self.university)
        self.assertEqual(AcademicNode.objects.count(), 3)

    def test_update_is_persisted_through_tree_validation(self):
        update_academic_node(self.programme.id, name="BSc Software Engineering")
        self.programme.refresh_from_db()
        self.assertEqual(self.programme.name, "BSc Software Engineering")

    def test_delete_removes_database_subtree(self):
        level = create_academic_node("Level 100", "level", parent=self.programme)
        semester = create_academic_node("Semester 1", "semester", parent=level)
        create_academic_node("Data Structures", "course", parent=semester)
        deleted_count = delete_academic_node(level.id)
        self.assertEqual(deleted_count, 3)
        self.assertEqual(AcademicNode.objects.count(), 3)

    def test_reconstruction_rejects_non_university_root(self):
        with self.assertRaises(TreePersistenceError):
            reconstruct_tree(self.department.id)
