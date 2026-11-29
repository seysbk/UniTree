from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("academic", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="academicnode",
            name="image",
            field=models.ImageField(blank=True, null=True, upload_to="university_images/"),
        ),
    ]
