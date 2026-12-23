// Цитата дня завантажується через мережу або з резервного списку
window.QuoteApp = {
  canvas:null,
  context:null,
  particles:[],
  pointer:{x:-1000,y:-1000,active:false},
  animationId:null,

  localQuotes:[
    {quote:"Книга — це дзеркало, яке лише показує тому, що дивиться в нього.",author:"Вольтер"},
    {quote:"Хто читає, той живе багато життів.",author:"Українська народна мудрість"},
    {quote:"Книги — це кораблі думки, що мандрують хвилями часу.",author:"Френсіс Бекон"},
    {quote:"Читання додає людині мудрості.",author:"Леонардо да Вінчі"}
  ],

  showLocal(index){
    const item=this.localQuotes[index%this.localQuotes.length];
    document.getElementById("quote-text").textContent=item.quote;
    document.getElementById("quote-author").textContent=item.author;
    this.drawQuote(item.quote);
  },

  drawQuote(text){
    const canvas=document.getElementById("quote-canvas");
    if(!canvas)return;
    canvas.setAttribute("aria-label",text);
    this.canvas=canvas;
    this.context=canvas.getContext("2d");
    this.buildParticles(text);
  },

  buildParticles(text){
    const canvas=this.canvas;
    const rect=canvas.getBoundingClientRect();
    const ratio=Math.max(1,window.devicePixelRatio||1);
    canvas.width=Math.max(300,Math.floor(rect.width*ratio));
    canvas.height=Math.max(86,Math.floor((rect.height||86)*ratio));

    const ctx=this.context;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.font="600 18px Arial, Helvetica, sans-serif";
    ctx.textAlign="left";
    ctx.textBaseline="middle";

    const width=rect.width;
    const words=text.split(" ");
    const lines=[];
    let line="";
    words.forEach(word=>{
      const test=line?line+" "+word:word;
      if(ctx.measureText(test).width<=width-28){
        line=test;
      }else{
        if(line)lines.push(line);
        line=word;
      }
    });
    if(line)lines.push(line);
    lines.splice(3);

    const lineHeight=30;
    const startY=Math.max(20,(86-lines.length*lineHeight)/2+lineHeight/2);
    this.particles=[];
    let charIndex=0;
    lines.forEach((lineText,lineIndex)=>{
      const lineWidth=ctx.measureText(lineText).width;
      let x=Math.max(14,(width-lineWidth)/2);
      const y=startY+lineIndex*lineHeight;
      for(const char of lineText){
        const charWidth=ctx.measureText(char).width;
        if(char!==" "){
          this.particles.push({
            char,
            tx:x+charWidth/2,
            ty:y,
            x:x+charWidth/2+(Math.random()-0.5)*width*0.7,
            y:y+(Math.random()-0.5)*70,
            vx:0,
            vy:0,
            index:charIndex++
          });
        }
        x+=charWidth;
      }
    });

    if(this.animationId)cancelAnimationFrame(this.animationId);
    this.animate();
  },

  animate(){
    const ctx=this.context;
    const canvas=this.canvas;
    if(!ctx||!canvas)return;

    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.font="600 18px Arial, Helvetica, sans-serif";
    ctx.textAlign="center";
    ctx.textBaseline="middle";

    this.particles.forEach(particle=>{
      if(this.pointer.active){
        const dx=this.pointer.x-particle.x;
        const dy=this.pointer.y-particle.y;
        const distance=Math.sqrt(dx*dx+dy*dy);
        if(distance<170&&distance>1){
          const force=(170-distance)/170;
          particle.vx+=dx/distance*force*1.7;
          particle.vy+=dy/distance*force*1.7;
        }
      }

      particle.vx+=(particle.tx-particle.x)*0.018;
      particle.vy+=(particle.ty-particle.y)*0.018;
      particle.vx*=0.86;
      particle.vy*=0.86;
      particle.x+=particle.vx;
      particle.y+=particle.vy;

      ctx.fillStyle="#315a8a";
      ctx.fillText(particle.char,particle.x,particle.y);
    });

    this.animationId=requestAnimationFrame(()=>this.animate());
  },

  updatePointer(event){
    const rect=this.canvas.getBoundingClientRect();
    this.pointer.x=event.clientX-rect.left;
    this.pointer.y=event.clientY-rect.top;
    this.pointer.active=true;
  },

  async load(){
    document.getElementById("quote-text").textContent="Завантаження…";
    document.getElementById("quote-author").textContent="";
    this.drawQuote("Завантаження…");
    try{
      const response=await fetch("https://dummyjson.com/quotes/random");
      if(!response.ok)throw new Error("Помилка мережі");
      const data=await response.json();
      document.getElementById("quote-text").textContent=data.quote;
      document.getElementById("quote-author").textContent=data.author;
      this.drawQuote(data.quote);
    }catch(error){
      this.showLocal(Math.floor(Math.random()*this.localQuotes.length));
    }
  },

  init(){
    const canvas=document.getElementById("quote-canvas");
    document.getElementById("quote-next").addEventListener("click",()=>this.load());
    canvas.addEventListener("pointermove",event=>this.updatePointer(event));
    canvas.addEventListener("pointerleave",()=>this.pointer.active=false);
    window.addEventListener("resize",()=>{
      const text=document.getElementById("quote-text").textContent;
      this.drawQuote(text);
    });
  }
};
