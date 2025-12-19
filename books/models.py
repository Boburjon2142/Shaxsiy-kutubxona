from io import BytesIO

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.core.files.base import ContentFile
from PIL import Image


class Book(models.Model):
    STATUS_UNREAD = "unread"
    STATUS_READING = "reading"
    STATUS_DONE = "done"

    STATUS_CHOICES = [
        (STATUS_UNREAD, "O'qilmagan"),
        (STATUS_READING, "O'qilmoqda"),
        (STATUS_DONE, "O'qilgan"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="books",
        null=True,
        blank=True,
    )
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_UNREAD)
    rating = models.PositiveSmallIntegerField(
        blank=True,
        null=True,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    cover = models.ImageField(upload_to="covers/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - muallifi {self.author}"

    def save(self, *args, **kwargs):
        if self.cover and hasattr(self.cover, "file"):
            try:
                image = Image.open(self.cover)
                if image.mode not in ("RGB", "L"):
                    image = image.convert("RGB")
                max_width = 1200
                if image.width > max_width:
                    ratio = max_width / float(image.width)
                    new_height = int(image.height * ratio)
                    image = image.resize((max_width, new_height), Image.LANCZOS)
                buffer = BytesIO()
                image.save(buffer, format="JPEG", quality=82, optimize=True)
                buffer.seek(0)
                self.cover.save(
                    f"{self.cover.name.rsplit('.', 1)[0]}.jpg",
                    ContentFile(buffer.read()),
                    save=False,
                )
            except Exception:
                pass
        super().save(*args, **kwargs)
