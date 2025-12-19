from django.urls import path

from . import views


urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("kabinet/", views.cabinet, name="cabinet"),
    path("signup/", views.signup, name="signup"),
    path("books/", views.book_list, name="book_list"),
    path("books/add/", views.book_create, name="book_add"),
    path("books/<int:pk>/", views.book_detail, name="book_detail"),
    path("books/<int:pk>/edit/", views.book_edit, name="book_edit"),
]
