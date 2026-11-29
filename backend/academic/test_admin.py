from django.contrib.auth import get_user_model
from django.test import TestCase


class DjangoAdminTests(TestCase):
    def test_superuser_can_manage_users(self):
        user = get_user_model().objects.create_superuser(
            username="owner", password="owner-password", email="owner@example.com"
        )
        self.assertTrue(self.client.login(username=user.username, password="owner-password"))
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Django administration")

    def test_staff_user_cannot_open_django_admin(self):
        user = get_user_model().objects.create_user(
            username="structure-admin", password="admin-password", is_staff=True
        )
        self.assertTrue(self.client.login(username=user.username, password="admin-password"))
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login/", response["Location"])
