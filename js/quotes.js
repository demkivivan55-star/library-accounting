// Цитата дня завантажується через мережу або з резервного списку
window.QuoteApp = {
  localQuotes: [
    { quote:"Книга — це дзеркало, яке лише показує тому, що дивиться в нього.", author:"Вольтер" },
    { quote:"Хто читає, той живе багато життів.", author:"Українська народна мудрість" },
    { quote:"Книги — це кораблі думки, що мандрують хвилями часу.", author:"Френсіс Бекон" },
    { quote:"Читання додає людині мудрості.", author:"Леонардо да Вінчі" }
  ],

  showLocal(index) {
    const item = this.localQuotes[index % this.localQuotes.length];
    document.getElementById("quote-text").textContent = item.quote;
    document.getElementById("quote-author").textContent = item.author;
  },

  async load() {
    const text = document.getElementById("quote-text");
    const author = document.getElementById("quote-author");
    text.textContent = "Завантаження…";
    author.textContent = "";
    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      if (!response.ok) throw new Error("Помилка мережі");
      const data = await response.json();
      text.textContent = data.quote;
      author.textContent = data.author;
    } catch (error) {
      this.showLocal(Math.floor(Math.random() * this.localQuotes.length));
    }
  },

  init() {
    document.getElementById("quote-next").addEventListener("click", () => this.load());
  }
};
