// Головна навігація односторінкового сайту
window.openModal=function(title,html){
  document.getElementById("modal-title").textContent=title;
  document.getElementById("modal-body").innerHTML=html;
  document.getElementById("modal").classList.remove("hidden");
};

window.closeModal=function(){
  document.getElementById("modal").classList.add("hidden");
  document.getElementById("modal-body").innerHTML="";
};

const tabs=[
  {id:"books",label:"Книги"},
  {id:"visitors",label:"Відвідувачі"},
  {id:"cards",label:"Картки"},
  {id:"statistics",label:"Статистика"},
  {id:"games",label:"Ігри"}
];

function switchTab(tabId){
  tabs.forEach(tab=>{
    const section=document.getElementById(`tab-${tab.id}`);
    section.classList.toggle("hidden",tab.id!==tabId);
  });
  document.querySelectorAll(".nav-btn").forEach(button=>{
    button.classList.toggle("active",button.dataset.tab===tabId);
  });
  const gamesActive=tabId==="games";
  document.getElementById("main-nav").classList.toggle("hidden",gamesActive);
  document.getElementById("games-back").classList.toggle("hidden",!gamesActive);

  if(tabId==="statistics"){
    // Таб і canvas стають видимими перед малюванням діаграм
    requestAnimationFrame(()=>StatisticsApp.render());
  }
  if(tabId==="games")GamesApp.init();
  if(tabId==="cards")CardsApp.render();
  if(tabId==="visitors")VisitorsApp.render();
  if(tabId==="books")BooksApp.render();
}

tabs.forEach(tab=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="nav-btn";
  button.dataset.tab=tab.id;
  button.textContent=tab.label;
  button.addEventListener("click",()=>switchTab(tab.id));
  document.getElementById("main-nav").appendChild(button);
});

document.getElementById("games-back").addEventListener("click",()=>switchTab("books"));
document.getElementById("modal").addEventListener("click",event=>{
  if(event.target.id==="modal")closeModal();
});

QuoteApp.init();
QuoteApp.load();
BooksApp.init();
VisitorsApp.init();
CardsApp.init();
switchTab("books");
