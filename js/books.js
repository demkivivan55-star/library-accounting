// Розділ «Книги»
window.BooksApp = {
  search:"",
  sortField:"title",
  sortDir:"asc",

  escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
  },

  render() {
    const root = document.getElementById("tab-books");
    root.innerHTML = `
      <h2>Книги</h2>
      <div class="toolbar">
        <button id="book-add" class="btn" type="button">Додати книгу</button>
        <input id="book-search" type="search" placeholder="Пошук за назвою, автором або видавництвом" value="${this.escape(this.search)}">
        <select id="book-sort-field" aria-label="Сортувати за">
          <option value="title" ${this.sortField==="title"?"selected":""}>Назва</option>
          <option value="author" ${this.sortField==="author"?"selected":""}>Автор</option>
          <option value="copies" ${this.sortField==="copies"?"selected":""}>Примірники</option>
        </select>
        <select id="book-sort-dir" aria-label="Напрям сортування">
          <option value="asc" ${this.sortDir==="asc"?"selected":""}>За зростанням</option>
          <option value="desc" ${this.sortDir==="desc"?"selected":""}>За спаданням</option>
        </select>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Назва</th><th>Автор</th><th>Рік</th><th>Видавництво</th><th>Сторінки</th><th>Примірники</th><th>Дії</th></tr></thead>
        <tbody id="book-rows"></tbody>
      </table></div>`;

    document.getElementById("book-add").addEventListener("click", () => this.openForm());
    document.getElementById("book-search").addEventListener("input", event => { this.search=event.target.value; this.renderRows(); });
    document.getElementById("book-sort-field").addEventListener("change", event => { this.sortField=event.target.value; this.renderRows(); });
    document.getElementById("book-sort-dir").addEventListener("change", event => { this.sortDir=event.target.value; this.renderRows(); });
    this.renderRows();
  },

  renderRows() {
    const query = this.search.trim().toLowerCase();
    let books = LibraryStorage.books().filter(book =>
      !book.isDeleted && (!query || [book.title, book.author, book.publisher].some(value =>
        String(value).toLowerCase().includes(query)))
    );
    const dir = this.sortDir === "asc" ? 1 : -1;
    books.sort((a,b) => {
      let av=a[this.sortField], bv=b[this.sortField];
      if (this.sortField==="copies") return (av-bv)*dir;
      return String(av).localeCompare(String(bv),"uk")*dir;
    });

    document.getElementById("book-rows").innerHTML = books.map(book => `
      <tr>
        <td>${this.escape(book.title)}</td><td>${this.escape(book.author)}</td><td>${book.year}</td>
        <td>${this.escape(book.publisher)}</td><td>${book.pages}</td><td>${book.copies}</td>
        <td><div class="actions">
          <button class="btn" type="button" data-edit="${book.id}">Змінити</button>
          <button class="btn btn-danger" type="button" data-delete="${book.id}">Видалити</button>
        </div></td>
      </tr>`).join("");

    document.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => this.openForm(Number(button.dataset.edit))));
    document.querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => this.deleteBook(Number(button.dataset.delete))));
  },

  openForm(id) {
    const book = id ? LibraryStorage.books().find(item => item.id===id) : null;
    openModal(id ? "Змінити книгу" : "Додати книгу", `
      <form id="book-form" novalidate>
        ${this.field("title","Назва","text",book?.title || "")}
        ${this.field("author","Автор","text",book?.author || "")}
        ${this.field("year","Рік","number",book?.year || "")}
        ${this.field("publisher","Видавництво","text",book?.publisher || "")}
        ${this.field("pages","Сторінки","number",book?.pages || "")}
        ${this.field("copies","Примірники","number",book?.copies ?? "")}
        <div class="modal-actions"><button class="btn" type="submit">Зберегти</button><button class="btn btn-secondary" type="button" data-close>Скасувати</button></div>
      </form>`);
    document.querySelector("[data-close]").addEventListener("click", closeModal);
    document.getElementById("book-form").addEventListener("submit", event => this.save(event, id));
  },

  field(name,label,type,value) {
    return `<div class="form-field"><label for="book-${name}">${label}</label><input id="book-${name}" name="${name}" type="${type}" value="${this.escape(value)}"><div id="book-${name}-error" class="field-error"></div></div>`;
  },

  save(event,id) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target).entries());
    let valid=true;
    ["title","author","year","publisher","pages","copies"].forEach(name => {
      document.getElementById(`book-${name}-error`).textContent="";
    });
    ["title","author","publisher"].forEach(name => {
      if (!values[name].trim()) { document.getElementById(`book-${name}-error`).textContent="Поле обов'язкове"; valid=false; }
    });
    const year=Number(values.year), pages=Number(values.pages), copies=Number(values.copies);
    if (!values.year.trim() || !Number.isInteger(year) || year<0 || year>new Date().getFullYear()) { document.getElementById("book-year-error").textContent="Введіть коректний рік"; valid=false; }
    if (!values.pages.trim() || !Number.isInteger(pages) || pages<=0) { document.getElementById("book-pages-error").textContent="Введіть ціле число більше 0"; valid=false; }
    if (!values.copies.trim() || !Number.isInteger(copies) || copies<0) { document.getElementById("book-copies-error").textContent="Введіть невід'ємне ціле число"; valid=false; }
    if (!valid) return;

    const books=LibraryStorage.books();
    if (id) {
      const item=books.find(book=>book.id===id);
      Object.assign(item,{ title:values.title.trim(), author:values.author.trim(), year, publisher:values.publisher.trim(), pages, copies });
    } else {
      books.push({ id:LibraryStorage.nextId(books), title:values.title.trim(), author:values.author.trim(), year, publisher:values.publisher.trim(), pages, copies, isDeleted:false });
    }
    LibraryStorage.set(LibraryStorage.keys.books,books);
    closeModal();
    this.render();
  },

  deleteBook(id) {
    const unreturned=LibraryStorage.cards().some(card=>card.bookId===id && card.returnDate===null);
    if (unreturned) { alert("Книгу не можна видалити: вона зараз на руках у відвідувача."); return; }
    if (!confirm("Видалити цю книгу?")) return;
    const books=LibraryStorage.books();
    const book=books.find(item=>item.id===id);
    if (book) book.isDeleted=true;
    LibraryStorage.set(LibraryStorage.keys.books,books);
    this.render();
  },

  init() { this.render(); }
};
