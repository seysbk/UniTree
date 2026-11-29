import uuid

from django.core.validators import MinLengthValidator
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="AcademicNode",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=255, validators=[MinLengthValidator(1)])),
                ("node_type", models.CharField(choices=[("university", "University"), ("college", "College"), ("faculty", "Faculty"), ("school", "School"), ("department", "Department"), ("programme", "Programme"), ("level", "Level"), ("semester", "Semester"), ("course", "Course")], max_length=20)),
                ("metadata", models.JSONField(blank=True, default=dict)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("parent", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name="children", to="academic.academicnode")),
            ],
            options={"ordering": ("created_at", "id")},
        ),
        migrations.AddConstraint(
            model_name="academicnode",
            constraint=models.UniqueConstraint(fields=("parent", "name"), name="unique_academic_sibling_name"),
        ),
    ]
