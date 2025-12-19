from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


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
