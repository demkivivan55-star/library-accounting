// Три інтерактивні ігри, що працюють офлайн
window.GamesApp={
  init(){this.showList();},

  showList(){
    const scores=LibraryStorage.games();
    document.getElementById("tab-games").innerHTML=`
      <h2>Ігри</h2>
      <div class="games-grid">
        <article class="game-card"><h3>Знайди пару</h3><p>Кращий результат: ${scores.memory??"ще немає"} ходів</p><button class="btn" type="button" data-game="memory">Грати</button></article>
        <article class="game-card"><h3>Вікторина книголюба</h3><p>Кращий результат: ${scores.quiz??"ще немає"} з 5</p><button class="btn" type="button" data-game="quiz">Грати</button></article>
        <article class="game-card"><h3>Вгадай книгу</h3><p>Загалом перемог: ${scores.guess||0}</p><button class="btn" type="button" data-game="guess">Грати</button></article>
      </div>`;
    document.querySelectorAll("[data-game]").forEach(button=>button.addEventListener("click",()=>{
      if(button.dataset.game==="memory")this.memory();
      if(button.dataset.game==="quiz")this.quiz();
      if(button.dataset.game==="guess")this.guess();
    }));
  },

  gameShell(content){
    return `<div class="game-actions"><button id="game-restart" class="btn" type="button">Спочатку</button><button id="game-back" class="btn btn-secondary" type="button">До списку ігор</button></div>${content}`;
  },

  memory(){
    const start=()=>{
      const symbols=["📚","📖","✒️","🖋️","🔖","🏛️","📝","🔍"];
      const cards=[...symbols,...symbols].sort(()=>Math.random()-0.5);
      let open=[],locked=false,moves=0,seconds=0,matched=0;
      const root=document.getElementById("tab-games");
      root.innerHTML=this.gameShell(`<h2>Знайди пару</h2><p>Ходи: <span id="memory-moves">0</span> | Час: <span id="memory-time">0</span> с</p><div id="memory-board" class="memory-board"></div><p id="memory-result"></p>`);
      document.getElementById("game-restart").addEventListener("click",start);
      document.getElementById("game-back").addEventListener("click",()=>this.showList());
      const board=document.getElementById("memory-board");
      cards.forEach((symbol,index)=>{
        const card=document.createElement("button");
        card.type="button";card.className="memory-card";card.textContent=symbol;card.dataset.symbol=symbol;card.dataset.index=index;
        board.appendChild(card);
      });
      const timer=setInterval(()=>{seconds++;document.getElementById("memory-time").textContent=seconds;},1000);
      board.addEventListener("click",event=>{
        const card=event.target.closest(".memory-card");
        if(!card||locked||card.classList.contains("open")||card.classList.contains("matched"))return;
        card.classList.add("open");open.push(card);
        if(open.length===2){
          moves++;document.getElementById("memory-moves").textContent=moves;
          if(open[0].dataset.symbol===open[1].dataset.symbol){
            open.forEach(item=>item.classList.add("matched"));open=[];matched+=2;
            if(matched===16){
              clearInterval(timer);
              const scores=LibraryStorage.games();
              if(scores.memory===null||moves<scores.memory){scores.memory=moves;LibraryStorage.set(LibraryStorage.keys.games,scores);}
              document.getElementById("memory-result").textContent=`Успіх за ${moves} ходів і ${seconds} с!`;
            }
          }else{
            locked=true;
            setTimeout(()=>{open.forEach(item=>item.classList.remove("open"));open=[];locked=false;},1000);
          }
        }
      });
    };
    start();
  },

  quiz(){
    const questions=[
      {q:"Хто написав «Кобзар»?",options:["Іван Франко","Тарас Шевченко","Ліна Костенко","Пантелеймон Куліш"],answer:1},
      {q:"Авторка «Лісової пісні»?",options:["Леся Українка","Марія Заньковецька","Ольга Кобилянська","Наталка Сняданко"],answer:0},
      {q:"Хто створив образ Захара Беркута?",options:["Іван Франко","Іван Нечуй-Левицкий","Павло Тичина","Михайло Коцюбинський"],answer:0},
      {q:"Який роман написав Валер'ян Підмогильний?",options:["Тигролови","Місто","Хіба ревуть воли","Чорна рада"],answer:1},
      {q:"Хто автор «Тигроловів»?",options:["Іван Багряний","Остап Вишня","Юрій Яновський","Григорій Тютюнник"],answer:0}
    ];
    let index=0,score=0;
    const root=document.getElementById("tab-games");
    const render=()=>{
      if(index>=questions.length){
        const scores=LibraryStorage.games();
        if(score>(scores.quiz||0)){scores.quiz=score;LibraryStorage.set(LibraryStorage.keys.games,scores);}
        root.innerHTML=this.gameShell(`<h2>Вікторина</h2><p>Ваш результат: ${score} з ${questions.length}</p>`);
        document.getElementById("game-restart").addEventListener("click",()=>{index=0;score=0;render();});
        document.getElementById("game-back").addEventListener("click",()=>this.showList());
        return;
      }
      const item=questions[index];
      root.innerHTML=this.gameShell(`
        <h2>Вікторина книголюба</h2><p>Питання ${index+1} з ${questions.length}</p><h3>${item.q}</h3>
        <div class="quiz-options">${item.options.map((option,i)=>`<button class="btn quiz-option" type="button" data-answer="${i}">${option}</button>`).join("")}</div>
        <p id="quiz-feedback" class="quiz-feedback"></p>`);
      document.getElementById("game-restart").addEventListener("click",()=>{index=0;score=0;render();});
      document.getElementById("game-back").addEventListener("click",()=>this.showList());
      document.querySelectorAll("[data-answer]").forEach(button=>button.addEventListener("click",()=>{
        const selected=Number(button.dataset.answer);
        const feedback=document.getElementById("quiz-feedback");
        document.querySelectorAll("[data-answer]").forEach(option=>option.disabled=true);
        if(selected===item.answer){score++;feedback.textContent="Правильно!";feedback.style.color="#2d7b45";}
        else{feedback.textContent=`Неправильно. Правильна відповідь: ${item.options[item.answer]}`;feedback.style.color="#b83b3b";}
        setTimeout(()=>{index++;render();},900);
      }));
    };
    render();
  },

  guess(){
    const library=LibraryStorage.books().filter(b=>!b.isDeleted);
    const fallback=[{title:"Кобзар",author:"Тарас Шевченко"}];
    const source=library.length?library:fallback;
    let book=source[Math.floor(Math.random()*source.length)], guesses=[],attempts=6,ended=false;
    const root=document.getElementById("tab-games");
    const normalize=value=>value.toUpperCase().replace(/[^А-ЯІЇЄҐA-Z0-9 ]/g,"");
    book={title:normalize(book.title),author:book.author};
    const render=()=>{
      const shown=book.title.split("").map(char=>char===" "?" ":guesses.includes(char)?" "+char+" ":" _ ").join("");
      root.innerHTML=this.gameShell(`
        <h2>Вгадай книгу</h2><p>Підказка автора: ${book.author}</p>
        <p id="guess-word" class="guess-word">${shown}</p><p>Спроб залишилось: ${attempts}</p>
        ${ended?"":'<form id="guess-form" class="guess-form"><input id="guess-letter" maxlength="1" autocomplete="off" aria-label="Буква"><button class="btn" type="submit">Перевірити</button></form>'}
        <p id="guess-result"></p>`);
      document.getElementById("game-restart").addEventListener("click",()=>this.guess());
      document.getElementById("game-back").addEventListener("click",()=>this.showList());
      if(ended)return;
      document.getElementById("guess-form").addEventListener("submit",event=>{
        event.preventDefault();
        const input=document.getElementById("guess-letter"), letter=normalize(input.value).trim();
        if(!letter||guesses.includes(letter)){input.select();return;}
        guesses.push(letter);
        if(!normalize(book.title).includes(letter))attempts--;
        const finished=!normalize(book.title).split("").some(char=>char!== " "&&!guesses.includes(char));
        if(finished||attempts<=0){
          ended=true;
          if(finished){
            const scores=LibraryStorage.games();scores.guess=(scores.guess||0)+1;LibraryStorage.set(LibraryStorage.keys.games,scores);
            document.getElementById("guess-result").textContent=`Перемога! Це «${book.title}»`;
          }else document.getElementById("guess-result").textContent=`Спроби вичерпано. Це «${book.title}»`;
          if(finished)document.getElementById("guess-word").textContent=book.title;
          document.getElementById("guess-form").remove();
        }else render();
      });
    };
    render();
  }
};
