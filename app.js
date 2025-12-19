const storeKey = "booknest-library";

const form = document.querySelector("#bookForm");
const grid = document.querySelector("#bookGrid");
const statusEl = document.querySelector("#status");
const totalBooksEl = document.querySelector("#totalBooks");
const totalBooksPanelEl = document.querySelector("#totalBooksPanel");
const latestTitleEl = document.querySelector("#latestTitle");
const focusButton = document.querySelector("#focusForm");
const clearAllButton = document.querySelector("#clearAll");
const searchInput = document.querySelector("#searchInput");

const defaultBooks = [
  {
    id: `book-${Date.now()}-1`,
    title: "Alkimyogar",
    author: "Paulo Koelho",
    pages: 372,
    cover: "",
    addedAt: Date.now() - 100000,
  },
  {
    id: `book-${Date.now()}-2`,
    title: "Ufq sari",
    author: "Odil Yoqubov",
    pages: 443,
    cover: "",
    addedAt: Date.now() - 50000,
  },
];

const loadBooks = () => {
  const raw = localStorage.getItem(storeKey);
  if (!raw) {
    return [...defaultBooks];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveBooks = (books) => {
  localStorage.setItem(storeKey, JSON.stringify(books));
};

const formatNumber = (value) => {
  if (!Number.isFinite(value)) {
    return "0";
  }
  return value.toLocaleString();
};

const updateStats = (books) => {
  const totalBooks = books.length;
  const latest = books
    .slice()
    .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))[0];

  totalBooksEl.textContent = formatNumber(totalBooks);
  if (totalBooksPanelEl) {
    totalBooksPanelEl.textContent = formatNumber(totalBooks);
  }
  if (latestTitleEl) {
    latestTitleEl.textContent = latest ? latest.title : "-";
  }
};

const renderBooks = (books, searchTerm = "") => {
  grid.innerHTML = "";
  if (!books.length) {
    const message = searchTerm
      ? "Qidiruv bo'yicha kitob topilmadi."
      : "Hozircha kitob yo'q. Yuqoridan birinchi kitobingizni qo'shing.";
    grid.innerHTML =
      `<div class="panel" style="grid-column: 1 / -1;">${message}</div>`;
    return;
  }

  books
    .slice()
    .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))
    .forEach((book) => {
      const card = document.createElement("article");
      card.className = "card";

      const cover = document.createElement("div");
      cover.className = "cover";
      if (book.cover) {
        const img = document.createElement("img");
        img.src = book.cover;
        img.alt = `${book.title} muqovasi`;
        img.loading = "lazy";
        cover.appendChild(img);
      } else {
        cover.textContent = book.title ? book.title.charAt(0).toUpperCase() : "B";
      }

      const body = document.createElement("div");
      body.className = "card-body";
      body.innerHTML = `
        <h3 class="card-title">${book.title || "Nomsiz"}</h3>
        <p class="card-meta">${book.author || "Muallif ko'rsatilmagan"}</p>
        <div class="card-actions">
          <span class="tag">${book.pages ? `${book.pages} sahifa` : "Sahifa yo'q"}</span>
          <button class="delete" data-id="${book.id}" type="button">O'chirish</button>
        </div>
      `;

      card.appendChild(cover);
      card.appendChild(body);
      grid.appendChild(card);
    });
};

const setStatus = (message, tone = "info") => {
  statusEl.textContent = message;
  statusEl.style.color = tone === "error" ? "#b13b23" : "#4a55a5";
};

let books = loadBooks().map((book, index) => ({
  id: book.id || `book-${Date.now()}-${index}`,
  ...book,
}));
saveBooks(books);
updateStats(books);
renderBooks(books);

const applyFilter = () => {
  if (!searchInput) {
    renderBooks(books);
    return;
  }
  const term = (searchInput.value || "").trim().toLowerCase();
  if (!term) {
    renderBooks(books);
    return;
  }
  const filtered = books.filter((book) => {
    const title = (book.title || "").toLowerCase();
    const author = (book.author || "").toLowerCase();
    return title.includes(term) || author.includes(term);
  });
  renderBooks(filtered, term);
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const title = (formData.get("title") || "").toString().trim();
  const author = (formData.get("author") || "").toString().trim();
  const pagesValue = Number.parseInt(formData.get("pages"), 10);
  const cover = (formData.get("cover") || "").toString().trim();

  if (!title) {
    setStatus("Iltimos, kitob nomini kiriting.", "error");
    return;
  }

  const pages = Number.isFinite(pagesValue) && pagesValue > 0 ? pagesValue : 0;

  books = [
    ...books,
    {
      id: `book-${Date.now()}`,
      title,
      author,
      pages,
      cover,
      addedAt: Date.now(),
    },
  ];

  saveBooks(books);
  updateStats(books);
  applyFilter();
  setStatus("Kitob javonga qo'shildi.");
  form.reset();
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".delete");
  if (!button) {
    return;
  }
  const id = button.dataset.id;
  if (!id) {
    return;
  }
  books = books.filter((book) => book.id !== id);
  saveBooks(books);
  updateStats(books);
  applyFilter();
  setStatus("Kitob o'chirildi.");
});

focusButton.addEventListener("click", () => {
  document.querySelector("#title").focus();
});

clearAllButton.addEventListener("click", () => {
  if (!books.length) {
    return;
  }
  const proceed = window.confirm("Butun javonni tozalaysizmi?");
  if (!proceed) {
    return;
  }
  books = [];
  saveBooks(books);
  updateStats(books);
  applyFilter();
  setStatus("Javon tozalandi.");
});

if (searchInput) {
  searchInput.addEventListener("input", applyFilter);
  searchInput.addEventListener("search", applyFilter);
  searchInput.addEventListener("keyup", applyFilter);
}
