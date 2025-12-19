import json

from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_cookie

from .forms import BookForm, SignUpForm
from .models import Book


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def dashboard(request):
    totals = Book.objects.filter(user=request.user).aggregate(
        total=Count("id"),
        read=Count("id", filter=Q(status=Book.STATUS_DONE)),
        reading=Count("id", filter=Q(status=Book.STATUS_READING)),
        unread=Count("id", filter=Q(status=Book.STATUS_UNREAD)),
    )
    recent_books = Book.objects.filter(user=request.user)[:6]
    chart_payload = {
        "labels": ["O'qilgan", "O'qilmoqda", "O'qilmagan"],
        "data": [totals["read"], totals["reading"], totals["unread"]],
    }
    context = {
        "totals": totals,
        "recent_books": recent_books,
        "chart_data": json.dumps(chart_payload),
    }
    return render(request, "dashboard.html", context)


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def book_list(request):
    query = request.GET.get("q", "").strip()
    status = request.GET.get("status", "").strip()
    books = Book.objects.filter(user=request.user)
    if query:
        books = books.filter(Q(title__icontains=query) | Q(author__icontains=query))
    if status:
        books = books.filter(status=status)
    context = {
        "books": books,
        "query": query,
        "active_status": status,
    }
    return render(request, "books/book_list.html", context)


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def book_detail(request, pk):
    book = get_object_or_404(Book, pk=pk, user=request.user)
    return render(request, "books/book_detail.html", {"book": book})


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def book_create(request):
    if request.method == "POST":
        form = BookForm(request.POST, request.FILES)
        if form.is_valid():
            book = form.save(commit=False)
            book.user = request.user
            book.save()
            return redirect("book_detail", pk=book.pk)
    else:
        form = BookForm()
    return render(request, "books/book_form.html", {"form": form, "mode": "add"})


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def book_edit(request, pk):
    book = get_object_or_404(Book, pk=pk, user=request.user)
    if request.method == "POST":
        form = BookForm(request.POST, request.FILES, instance=book)
        if form.is_valid():
            book = form.save()
            return redirect("book_detail", pk=book.pk)
    else:
        form = BookForm(instance=book)
    return render(
        request,
        "books/book_form.html",
        {"form": form, "mode": "edit", "book": book},
    )


@login_required
@vary_on_cookie
@cache_page(60 * 2)
def cabinet(request):
    totals = Book.objects.filter(user=request.user).aggregate(
        total=Count("id"),
        read=Count("id", filter=Q(status=Book.STATUS_DONE)),
        reading=Count("id", filter=Q(status=Book.STATUS_READING)),
        unread=Count("id", filter=Q(status=Book.STATUS_UNREAD)),
    )
    return render(request, "books/cabinet.html", {"totals": totals})


def signup(request):
    if request.user.is_authenticated:
        return redirect("dashboard")
    if request.method == "POST":
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect("dashboard")
    else:
        form = SignUpForm()
    return render(request, "registration/signup.html", {"form": form})
