from django.contrib import admin

from .models import Book


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "user", "status", "rating", "created_at")
    list_filter = ("status", "user")
    search_fields = ("title", "author", "user__username")
