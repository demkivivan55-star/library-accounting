// Розділ «Відвідувачі»
window.VisitorsApp = {
  search:"", sortField:"id", sortDir:"asc",

  escape(value) {
    return String(value).replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
  },

  render() {
    document.getElementById("tab-visitors").innerHTML=`
      <h2>Відвідувачі</h2>
      <div class="toolbar">
        <button id="visitor-add" class="btn" type="button">Додати відвідувача</button>
        <input id="visitor-search" type="search" placeholder="Пошук за ПІБ або телефоном" value="${this.escape(this.search)}">
        <select id="visitor-sort-field"><option value="id" ${this.sortField==="id"?"selected":""}>ID</option><option value="fullName" ${this.sortField==="fullName"?"selected":""}>ПІБ</option></select>
        <select id="visitor-sort-dir"><option value="asc" ${this.sortDir==="asc"?"selected":""}>За зростанням</option><option value="desc" ${this.sortDir==="desc"?"selected":""}>За спаданням</option></select>
      </div>
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>ПІБ</th><th>Телефон</th><th>Дії</th></tr></thead><tbody id="visitor-rows"></tbody></table></div>`;
    document.getElementById("visitor-add").addEventListener("click",()=>this.openForm());
    document.getElementById("visitor-search").addEventListener("input",event=>{this.search=event.target.value;this.renderRows();});
    document.getElementById("visitor-sort-field").addEventListener("change",event=>{this.sortField=event.target.value;this.renderRows();});
    document.getElementById("visitor-sort-dir").addEventListener("change",event=>{this.sortDir=event.target.value;this.renderRows();});
    this.renderRows();
  },

  renderRows() {
    const query=this.search.trim().toLowerCase();
    let visitors=LibraryStorage.visitors().filter(v=>!query || v.fullName.toLowerCase().includes(query) || v.phone.toLowerCase().includes(query));
    const dir=this.sortDir==="asc"?1:-1;
    visitors.sort((a,b)=>{
      if(this.sortField==="id") return (a.id-b.id)*dir;
      return a.fullName.localeCompare(b.fullName,"uk")*dir;
    });
    document.getElementById("visitor-rows").innerHTML=visitors.map(v=>`
      <tr><td>${v.id}</td><td>${this.escape(v.fullName)}</td><td>${this.escape(v.phone)}</td>
      <td><button class="btn" type="button" data-edit="${v.id}">Змінити</button></td></tr>`).join("");
    document.querySelectorAll("#tab-visitors [data-edit]").forEach(button=>button.addEventListener("click",()=>this.openForm(Number(button.dataset.edit))));
  },

  openForm(id) {
    const visitor=id?LibraryStorage.visitors().find(v=>v.id===id):null;
    openModal(id?"Змінити відвідувача":"Додати відвідувача",`
      <form id="visitor-form" novalidate>
        <div class="form-field"><label for="visitor-fullName">ПІБ</label><input id="visitor-fullName" name="fullName" value="${this.escape(visitor?.fullName||"")}"><div id="visitor-fullName-error" class="field-error"></div></div>
        <div class="form-field"><label for="visitor-phone">Телефон</label><input id="visitor-phone" name="phone" value="${this.escape(visitor?.phone||"")}"><div id="visitor-phone-error" class="field-error"></div></div>
        <div class="modal-actions"><button class="btn" type="submit">Зберегти</button><button class="btn btn-secondary" type="button" data-close>Скасувати</button></div>
      </form>`);
    document.querySelector("[data-close]").addEventListener("click",closeModal);
    document.getElementById("visitor-form").addEventListener("submit",event=>this.save(event,id));
  },

  save(event,id) {
    event.preventDefault();
    const form=new FormData(event.target), fullName=String(form.get("fullName")).trim(), phone=String(form.get("phone")).trim();
    document.getElementById("visitor-fullName-error").textContent="";
    document.getElementById("visitor-phone-error").textContent="";
    let valid=true;
    if(!fullName){document.getElementById("visitor-fullName-error").textContent="Поле обов'язкове";valid=false;}
    if(!phone){document.getElementById("visitor-phone-error").textContent="Поле обов'язкове";valid=false;}
    else if(!/^(?=.*\d)[\d -]+$/.test(phone)){document.getElementById("visitor-phone-error").textContent="Введіть коректний телефон";valid=false;}
    if(!valid)return;
    const visitors=LibraryStorage.visitors();
    if(id){const visitor=visitors.find(v=>v.id===id);Object.assign(visitor,{fullName,phone});}
    else visitors.push({id:LibraryStorage.nextId(visitors),fullName,phone});
    LibraryStorage.set(LibraryStorage.keys.visitors,visitors);
    closeModal();this.render();
  },

  init(){this.render();}
};
