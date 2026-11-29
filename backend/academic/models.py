import uuid

from django.core.validators import MinLengthValidator
from django.db import models


class AcademicNode(models.Model):
    """One persisted node in UniTree's adjacency-list hierarchy."""

    NODE_TYPES = (
        ("university", "University"), ("college", "College"),
        ("faculty", "Faculty"), ("school", "School"),
        ("department", "Department"), ("programme", "Programme"),
        ("level", "Level"), ("semester", "Semester"), ("course", "Course"),
    )
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, validators=[MinLengthValidator(1)])
    node_type = models.CharField(max_length=20, choices=NODE_TYPES)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="children")
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("created_at", "id")
        constraints = [models.UniqueConstraint(fields=("parent", "name"), name="unique_academic_sibling_name")]

    def __str__(self):
        return f"{self.name} ({self.node_type})"
