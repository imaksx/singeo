from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("content", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="aboutindex",
            name="maintenance_mode",
            field=models.BooleanField(
                default=False,
                verbose_name="Режим технических работ",
                help_text="На всех публичных страницах появится сообщение о технических работах. Админка останется доступной.",
            ),
        ),
    ]
