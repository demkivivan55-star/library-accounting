// Сховище даних бібліотеки
window.LibraryStorage = {
  keys: {
    books: "library_books",
    visitors: "library_visitors",
    cards: "library_cards",
    games: "library_games"
  },

  get(key) {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : [];
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  nextId(list) {
    return Math.max(0, ...list.map(item => item.id)) + 1;
  },

  seed() {
    if (!localStorage.getItem(this.keys.books)) {
      this.set(this.keys.books, [
        { id:1, title:"Кобзар", author:"Тарас Шевченко", year:1840, publisher:"Основи", pages:320, copies:3, isDeleted:false },
        { id:2, title:"Лісова пісня", author:"Леся Українка", year:1911, publisher:"А-БА-БА-ГА-ЛАМА-ГА", pages:176, copies:2, isDeleted:false },
        { id:3, title:"Місто", author:"Валер'ян Підмогильний", year:1929, publisher:"Фоліо", pages:280, copies:2, isDeleted:false },
        { id:4, title:"Тигролови", author:"Іван Багряний", year:1944, publisher:"Клуб сімейного дозвілля", pages:256, copies:4, isDeleted:false },
        { id:5, title:"Захар Беркут", author:"Іван Франко", year:1883, publisher:"Ранок", pages:300, copies:2, isDeleted:false },
        { id:6, title:"Сліпий музикант", author:"Короленко", year:1886, publisher:"Веселка", pages:220, copies:0, isDeleted:false }
      ]);
    }

    if (!localStorage.getItem(this.keys.visitors)) {
      this.set(this.keys.visitors, [
        { id:1, fullName:"Ірина Коваленко", phone:"+380 67 123-45-67" },
        { id:2, fullName:"Олег Петренко", phone:"050 555 12 12" },
        { id:3, fullName:"Марія Бондар", phone:"063-111-22-33" },
        { id:4, fullName:"Андрій Савченко", phone:"097 000 10 20" }
      ]);
    }

    if (!localStorage.getItem(this.keys.cards)) {
      this.set(this.keys.cards, [
        { id:1, visitorId:1, bookId:1, borrowDate:"2026-01-10T10:00:00.000Z", returnDate:"2026-02-02T12:00:00.000Z" },
        { id:2, visitorId:1, bookId:2, borrowDate:"2026-02-15T09:30:00.000Z", returnDate:null },
        { id:3, visitorId:2, bookId:1, borrowDate:"2026-03-01T11:00:00.000Z", returnDate:"2026-03-20T15:00:00.000Z" },
        { id:4, visitorId:3, bookId:3, borrowDate:"2026-03-18T14:20:00.000Z", returnDate:"2026-04-10T10:00:00.000Z" },
        { id:5, visitorId:3, bookId:1, borrowDate:"2026-04-12T08:00:00.000Z", returnDate:null },
        { id:6, visitorId:4, bookId:4, borrowDate:"2026-04-20T16:00:00.000Z", returnDate:null }
      ]);
    }

    if (!localStorage.getItem(this.keys.games)) {
      this.set(this.keys.games, { memory: null, quiz: null, guess: 0 });
    }
  },

  books() { return this.get(this.keys.books); },
  visitors() { return this.get(this.keys.visitors); },
  cards() { return this.get(this.keys.cards); },
  games() { return this.get(this.keys.games); }
};

LibraryStorage.seed();
