// Статистика бібліотеки та діаграми
window.StatisticsApp = {
  charts:[],

  destroyCharts(){
    this.charts.forEach(chart=>chart.destroy());
    this.charts=[];
  },

  render() {
    const root=document.getElementById("tab-statistics");
    root.innerHTML=`
      <h2>Статистика</h2>
      <div class="chart-grid">
        <div class="chart-card"><h3>Топ-5 популярних книг</h3><ol id="popular-list" class="top-list"></ol><div id="popular-chart-box" class="chart-box"><canvas id="popular-chart"></canvas></div></div>
        <div class="chart-card"><h3>Топ-5 активних відвідувачів</h3><ol id="active-list" class="top-list"></ol><div id="active-chart-box" class="chart-box"><canvas id="active-chart"></canvas></div></div>
        <div class="chart-card full"><h3>Статус фонду</h3><div id="fund-chart-box" class="chart-box"><canvas id="fund-chart"></canvas></div></div>
      </div>`;
    this.destroyCharts();
    this.renderPopular();
    this.renderActive();
    this.renderFund();
  },

  popularBooks(){
    const cards=LibraryStorage.cards(), books=LibraryStorage.books(), counts={};
    cards.forEach(card=>{counts[card.bookId]=(counts[card.bookId]||0)+1;});
    return Object.entries(counts).map(([id,count])=>{
      const book=books.find(b=>b.id===Number(id));
      return {name:book?.title||"Книга видалена",count};
    }).sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,"uk")).slice(0,5);
  },

  activeVisitors(){
    const cards=LibraryStorage.cards(), visitors=LibraryStorage.visitors(), counts={};
    cards.forEach(card=>{counts[card.visitorId]=(counts[card.visitorId]||0)+1;});
    return Object.entries(counts).map(([id,count])=>{
      const visitor=visitors.find(v=>v.id===Number(id));
      return {name:visitor?.fullName||"Невідомий відвідувач",count};
    }).sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,"uk")).slice(0,5);
  },

  renderPopular(){
    const data=this.popularBooks();
    document.getElementById("popular-list").innerHTML=data.length?data.map(item=>`<li>${item.name}: ${item.count}</li>`).join(""):"<li>Даних ще немає</li>";
    if(!data.length){
      document.getElementById("popular-chart-box").innerHTML='<p class="empty-chart">Даних ще немає</p>';
      return;
    }
    if(typeof Chart==="undefined")return;
    this.charts.push(new Chart(document.getElementById("popular-chart"),{
      type:"bar",
      data:{labels:data.map(i=>i.name),datasets:[{label:"Кількість видач",data:data.map(i=>i.count),backgroundColor:"#315a8a"}]},
      options:{indexAxis:"y",maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{precision:0}},y:{ticks:{precision:0}}}}
    }));
  },

  renderActive(){
    const data=this.activeVisitors();
    document.getElementById("active-list").innerHTML=data.length?data.map(item=>`<li>${item.name}: ${item.count}</li>`).join(""):"<li>Даних ще немає</li>";
    if(!data.length){
      document.getElementById("active-chart-box").innerHTML='<p class="empty-chart">Даних ще немає</p>';
      return;
    }
    if(typeof Chart==="undefined")return;
    this.charts.push(new Chart(document.getElementById("active-chart"),{
      type:"bar",
      data:{labels:data.map(i=>i.name),datasets:[{label:"Карток",data:data.map(i=>i.count),backgroundColor:"#d8a84e"}]},
      options:{indexAxis:"x",maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}
    }));
  },

  renderFund(){
    const available=LibraryStorage.books().filter(b=>!b.isDeleted).reduce((sum,b)=>sum+b.copies,0);
    const borrowed=LibraryStorage.cards().filter(card=>card.returnDate===null).length;
    if(typeof Chart==="undefined"){document.getElementById("fund-chart-box").innerHTML='<p class="empty-chart">Діаграма недоступна</p>';return;}
    if(available===0&&borrowed===0){document.getElementById("fund-chart-box").innerHTML='<p class="empty-chart">Даних ще немає</p>';return;}
    this.charts.push(new Chart(document.getElementById("fund-chart"),{
      type:"doughnut",
      data:{labels:["У бібліотеці","На руках"],datasets:[{data:[available,borrowed],backgroundColor:["#315a8a","#d8a84e"]}]},
      options:{maintainAspectRatio:false,plugins:{legend:{position:"bottom"}}}
    }));
  },

  init(){this.render();}
};
