from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import AcademicNode
from .services import create_academic_node


class AcademicApiTests(APITestCase):
    def setUp(self):
        self.admin = get_user_model().objects.create_user(
            username="admin", password="safe-password", is_staff=True
        )
        self.university = create_academic_node("API University", "university")
        self.department = create_academic_node(
            "Computing", "department", parent=self.university
        )
        self.programme = create_academic_node(
            "BSc Computing", "programme", parent=self.department
        )

    def login(self):
        response = self.client.post(
            "/api/auth/login/", {"username": "admin", "password": "safe-password"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {response.data['token']}")

    def test_public_university_and_tree_endpoints(self):
        response = self.client.get("/api/universities/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        response = self.client.get(f"/api/universities/{self.university.id}/tree/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["children"][0]["name"], "Computing")

        response = self.client.get(f"/api/nodes/{self.programme.id}/path/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 3)

    def test_public_search_statistics_and_children(self):
        response = self.client.get("/api/search/?q=computing")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

        response = self.client.get(f"/api/universities/{self.university.id}/statistics/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["department"], 1)
        self.assertEqual(response.data["programme"], 1)

        response = self.client.get(f"/api/nodes/{self.university.id}/children/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["id"], str(self.department.id))

    def test_write_endpoints_require_administrator_token(self):
        response = self.client.post(
            "/api/nodes/",
            {"name": "Level 100", "node_type": "level", "parent_id": str(self.programme.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_authenticated_non_staff_user_receives_forbidden(self):
        user = get_user_model().objects.create_user(username="student", password="student-password")
        response = self.client.post(
            "/api/auth/login/", {"username": "student", "password": "student-password"}, format="json"
        )
        self.assertEqual(response.status_code, 401)
        self.client.force_authenticate(user=user)
        response = self.client.post(
            "/api/nodes/",
            {"name": "Level 100", "node_type": "level", "parent_id": str(self.programme.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 403)

    def test_administrator_can_create_update_and_delete(self):
        self.login()
        response = self.client.post(
            "/api/nodes/",
            {"name": "Level 100", "node_type": "level", "parent_id": str(self.programme.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        level_id = response.data["id"]

        response = self.client.patch(
            f"/api/nodes/{level_id}/", {"name": "Level 100 Updated"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Level 100 Updated")

        response = self.client.delete(f"/api/nodes/{level_id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["deleted"], 1)
        self.assertFalse(AcademicNode.objects.filter(pk=level_id).exists())

    def test_invalid_parent_child_relationship_returns_bad_request(self):
        self.login()
        response = self.client.post(
            "/api/nodes/",
            {"name": "Invalid Course", "node_type": "course", "parent_id": str(self.university.id)},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_public_traversals_and_tree_search(self):
        level = create_academic_node("Level 100", "level", parent=self.programme)
        semester = create_academic_node("Semester 1", "semester", parent=level)
        create_academic_node(
            "Data Structures",
            "course",
            parent=semester,
            metadata={"code": "CSC 201", "credits": 3, "category": "Core"},
        )

        preorder = self.client.get(f"/api/universities/{self.university.id}/traversals/?order=preorder")
        self.assertEqual(preorder.status_code, 200)
        self.assertEqual([item["name"] for item in preorder.data["nodes"]], [
            "API University", "Computing", "BSc Computing", "Level 100", "Semester 1", "Data Structures"
        ])

        postorder = self.client.get(f"/api/universities/{self.university.id}/traversals/?order=postorder")
        self.assertEqual(postorder.status_code, 200)
        self.assertEqual(postorder.data["nodes"][0]["name"], "Data Structures")
        self.assertEqual(postorder.data["nodes"][-1]["name"], "API University")

        invalid = self.client.get(f"/api/universities/{self.university.id}/traversals/?order=invalid")
        self.assertEqual(invalid.status_code, 400)

        code_search = self.client.get("/api/search/?q=csc+201")
        self.assertEqual(code_search.status_code, 200)
        self.assertEqual(len(code_search.data), 1)
        self.assertEqual(code_search.data[0]["university_id"], str(self.university.id))
        self.assertEqual(code_search.data[0]["path"][-1], "Data Structures")

    def test_complete_academic_workflow_survives_refresh_and_deletion(self):
        self.login()
        parent_id = self.programme.id
        created_ids = []
        for name, node_type, metadata in (
            ("Level 100", "level", {}),
        ):
            response = self.client.post(
                "/api/nodes/",
                {"name": name, "node_type": node_type, "parent_id": str(parent_id), "metadata": metadata},
                format="json",
            )
            self.assertEqual(response.status_code, 201)
            parent_id = response.data["id"]
            created_ids.append(parent_id)
        for name, node_type in (("Semester 1", "semester"), ("Data Structures", "course")):
            response = self.client.post(
                "/api/nodes/",
                {"name": name, "node_type": node_type, "parent_id": str(parent_id)},
                format="json",
            )
            self.assertEqual(response.status_code, 201)
            parent_id = response.data["id"]
            created_ids.append(parent_id)

        # Public reads do not depend on the admin token and represent a browser refresh.
        self.client.credentials()
        tree_response = self.client.get(f"/api/universities/{self.university.id}/tree/")
        self.assertEqual(tree_response.status_code, 200)
        self.assertEqual(tree_response.data["children"][0]["children"][0]["children"][0]["name"], "Level 100")
        search_response = self.client.get("/api/search/?q=data+structures")
        self.assertEqual(search_response.status_code, 200)
        course_id = created_ids[-1]
        path_response = self.client.get(f"/api/nodes/{course_id}/path/")
        self.assertEqual(path_response.status_code, 200)
        self.assertEqual(path_response.data[-1]["name"], "Data Structures")

        self.login()
        delete_response = self.client.delete(f"/api/nodes/{created_ids[0]}/")
        self.assertEqual(delete_response.status_code, 200)
        self.assertEqual(delete_response.data["deleted"], 3)
        self.client.credentials()
        refreshed_tree = self.client.get(f"/api/universities/{self.university.id}/tree/")
        self.assertEqual(refreshed_tree.status_code, 200)
        self.assertNotIn("Data Structures", str(refreshed_tree.data))
