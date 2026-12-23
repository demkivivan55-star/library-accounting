// Розділ «Картки»
window.CardsApp = {
  search:"", sortField:"id", sortDir:"desc",

  escape(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));},

  render() {
    document.getElementById("tab-cards").innerHTML=`
      <h2>Картки</h2>
      <div class="toolbar">
        <button id="card-borrow" class="btn" type="button">Видати книгу</button>
        <input id="card-search" type="search" placeholder="Пошук за відвідувачем або назвою книги" value="${this.escape(this.search)}">
        <select id="card-sort-field"><option value="id" ${this.sortField==="id"?"selected":""}>ID картки</option><option value="borrowDate" ${this.sortField==="borrowDate"?"selected":""}>Дата видачі</option></select>
        <select id="card-sort-dir"><option value="asc" ${this.sortDir==="asc"?"selected":""}>За зростанням</option><option value="desc" ${this.sortDir==="desc"?"selected":""}>За спаданням</option></select>
      </div>
      <div class="table-wrap"><table><thead><tr><th>ID картки</th><th>Відвідувач</th><th>Книга</th><th>Дата видачі</th><th>Дата повернення</th><th>Дія</th></tr></thead><tbody id="card-rows"></tbody></table></div>`;
    document.getElementById("card-borrow").addEventListener("click",()=>this.openBorrow());
    document.getElementById("card-search").addEventListener("input",event=>{this.search=event.target.value;this.renderRows();});
    document.getElementById("card-sort-field").addEventListener("change",event=>{this.sortField=event.target.value;this.renderRows();});
    document.getElementById("card-sort-dir").addEventListener("change",event=>{this.sortDir=event.target.value;this.renderRows();});
    this.renderRows();
  },

  formatDate(value){return value?new Date(value).toLocaleString("uk-UA",{dateStyle:"short",timeStyle:"short"}):"—";},

  renderRows() {
    const visitors=LibraryStorage.visitors(), books=LibraryStorage.books();
    const query=this.search.trim().toLowerCase();
    let cards=LibraryStorage.cards().filter(card=>{
      const visitor=visitors.find(v=>v.id===card.visitorId);
      const book=books.find(b=>b.id===card.bookId);
      return !query || String(visitor?.fullName||"").toLowerCase().includes(query) || String(book?.title||"").toLowerCase().includes(query);
    });
    const dir=this.sortDir==="asc"?1:-1;
    cards.sort((a,b)=>this.sortField==="id"?(a.id-b.id)*dir:String(a.borrowDate).localeCompare(String(b.borrowDate))*dir);
    document.getElementById("card-rows").innerHTML=cards.map(card=>{
      const visitor=visitors.find(v=>v.id===card.visitorId), book=books.find(b=>b.id===card.bookId);
      return `<tr><td>${card.id}</td><td>${this.escape(visitor?.fullName||"Невідомо")}</td><td>${this.escape(book?.title||"Невідомо")}</td>
        <td>${this.formatDate(card.borrowDate)}</td><td>${this.formatDate(card.returnDate)}</td>
        <td>${card.returnDate===null?`<button class="btn" type="button" data-return="${card.id}">Забрати</button>`:""}</td></tr>`;
    }).join("");
    document.querySelectorAll("#tab-cards [data-return]").forEach(button=>button.addEventListener("click",()=>this.returnCard(Number(button.dataset.return))));
  },

  openBorrow() {
    const visitors=LibraryStorage.visitors();
    const books=LibraryStorage.books().filter(book=>!book.isDeleted && book.copies>0);
    if(!visitors.length||!books.length){alert("Для видачі потрібні відвідувач і хоча б одна доступна книга.");return;}
    openModal("Видати книгу",`
      <form id="card-form" novalidate>
        <div class="form-field"><label for="card-visitor">Відвідувач</label><select id="card-visitor" name="visitorId">${visitors.map(v=>`<option value="${v.id}">${this.escape(v.fullName)}</option>`).join("")}</select></div>
        <div class="form-field"><label for="card-book">Книга</label><select id="card-book" name="bookId">${books.map(b=>`<option value="${b.id}">${this.escape(b.title)} (${b.copies})</option>`).join("")}</select></div>
        <div class="modal-actions"><button class="btn" type="submit">Зберегти</button><button class="btn btn-secondary" type="button" data-close>Скасувати</button></div>
      </form>`);
    document.querySelector("[data-close]").addEventListener("click",closeModal);
    document.getElementById("card-form").addEventListener("submit",event=>{
      event.preventDefault();
      const data=new FormData(event.target), cards=LibraryStorage.cards(), books=LibraryStorage.books();
      const book=books.find(b=>b.id===Number(data.get("bookId")));
      if(!book||book.copies<=0)return;
      cards.push({id:LibraryStorage.nextId(cards),visitorId:Number(data.get("visitorId")),bookId:book.id,borrowDate:new Date().toISOString(),returnDate:null});
      book.copies-=1;
      LibraryStorage.set(LibraryStorage.keys.cards,cards);LibraryStorage.set(LibraryStorage.keys.books,books);
      closeModal();this.render();
    });
  },

  returnCard(id) {
    const cards=LibraryStorage.cards(), card=cards.find(item=>item.id===id);
    if(!card||card.returnDate!==null)return;
    card.returnDate=new Date().toISOString();
    const books=LibraryStorage.books(), book=books.find(item=>item.id===card.bookId);
    if(book)book.copies+=1;
    LibraryStorage.set(LibraryStorage.keys.cards,cards);LibraryStorage.set(LibraryStorage.keys.books,books);
    this.render();
  },

  init(){this.render();}
};
