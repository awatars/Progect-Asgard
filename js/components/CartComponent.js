import { formatPrice } from "../constants/currencies.js";

const CART_KEY = "asgard_cart";

/**
 * CartComponent — управляет состоянием корзины (localStorage)
 * и рендерит панель корзины.
 *
 * Применяемые методы функционального программирования:
 *  - find()    → addItem (поиск существующего товара)
 *  - filter()  → removeItem (удаление по id)
 *  - map()     → render (генерация HTML из массива)
 *  - reduce()  → getTotal (подсчёт суммы)
 *  - forEach() → привязка событий
 */
export class CartComponent {
  // ── Данные 
  getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  /**
   * Добавляет товар в корзину. Если уже есть — увеличивает qty.
   * @param {{ id, title, category, price, image_url }} product
   */
  addItem(product) {
    const cart = this.getCart();
    const existing = cart.find((i) => i.id === product.id);
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    this.saveCart(cart);
    this.updateBadge();
    this.animateBadge();
  }

  /**
   * Удаляет товар по id (filter).
   * @param {number} id
   */
  removeItem(id) {
    const cart = this.getCart().filter((i) => i.id !== id);
    this.saveCart(cart);
    this.updateBadge();
    this.render();
  }

  /**
   * Изменяет количество товара (+1 или -1). Если qty <= 0 — удаляет.
   * @param {number} id
   * @param {"plus"|"minus"} action
   */
  updateQty(id, action) {
    const cart = this.getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    if (action === "plus") {
      item.qty = (item.qty || 1) + 1;
    } else {
      item.qty = (item.qty || 1) - 1;
      if (item.qty <= 0) {
        this.removeItem(id);
        return;
      }
    }
    this.saveCart(cart);
    this.updateBadge();
    this.render();
  }

  /**
   * Возвращает суммарную стоимость корзины в рублях (reduce).
   * @returns {number}
   */
  getTotal() {
    return this.getCart().reduce(
      (sum, item) => sum + parseFloat(item.price) * (item.qty || 1),
      0
    );
  }

  /**
   * Суммарное количество товаров (reduce).
   * @returns {number}
   */
  getTotalQty() {
    return this.getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  // ── UI 

  updateBadge() {
    const badge = document.getElementById("sgCartBadge");
    if (!badge) return;
    const total = this.getTotalQty();
    badge.textContent = total;
    badge.classList.toggle("visible", total > 0);
  }

  animateBadge() {
    const badge = document.getElementById("sgCartBadge");
    if (!badge) return;
    badge.style.transform = "scale(1.5)";
    setTimeout(() => { badge.style.transform = ""; }, 200);
  }

  /**
   * Получает текущую валюту из localStorage (ленивая загрузка).
   * @returns {{ rate: number, symbol: string }}
   */
  _getCurrency() {
    try {
      const code = localStorage.getItem("asgard_currency") || "ru";
      const { CURRENCIES } = { CURRENCIES: { ru: { rate: 1, symbol: "РУБ" }, au: { rate: 0.0165, symbol: "AUD $" }, at: { rate: 0.0101, symbol: "EUR €" }, be: { rate: 0.0101, symbol: "EUR €" }, bg: { rate: 0.0101, symbol: "EUR €" }, ca: { rate: 0.0148, symbol: "CAD $" } } };
      return CURRENCIES[code] || CURRENCIES["ru"];
    } catch (_) {
      return { rate: 1, symbol: "РУБ" };
    }
  }

  /**
   * Рендерит список товаров в панели корзины (map).
   */
  render() {
    const cart = this.getCart();
    const container = document.getElementById("sgCartItems");
    const footer = document.getElementById("sgCartFooter");
    const countLabel = document.getElementById("sgCartCountLabel");
    const totalEl = document.getElementById("sgCartTotal");
    if (!container) return;

    const totalQty = this.getTotalQty();
    if (countLabel) countLabel.textContent = totalQty ? `(${totalQty})` : "";

    if (!cart.length) {
      container.innerHTML = `
        <div class="sg-cart-empty">
          <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span>Корзина пуста</span>
          <small>Добавьте товары и они появятся здесь</small>
        </div>`;
      if (footer) footer.style.display = "none";
      return;
    }

    if (footer) footer.style.display = "block";
    const currency = this._getCurrency();

    // map() — создаём HTML для каждого элемента корзины
    container.innerHTML = cart.map((item) => `
      <div class="sg-cart-item" data-id="${item.id}">
        <div class="sg-cart-item-img-wrap">
          <img class="sg-cart-item-img" src="${item.image_url}" alt="${item.title}"
               onerror="this.style.background='#eee'" />
        </div>
        <div class="sg-cart-item-info">
          <div class="sg-cart-item-title">${item.title}</div>
          <div class="sg-cart-item-cat">${item.category}</div>
          <div class="sg-qty-controls">
            <button class="sg-qty-btn" data-id="${item.id}" data-action="minus">−</button>
            <span class="sg-qty-value">${item.qty || 1}</span>
            <button class="sg-qty-btn" data-id="${item.id}" data-action="plus">+</button>
          </div>
          <div class="sg-cart-item-price">${formatPrice(parseFloat(item.price) * (item.qty || 1), currency)}</div>
        </div>
        <button class="sg-remove-btn" data-id="${item.id}" title="Удалить">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    `).join("");

    // Кнопка «Посмотреть совместимость» — если 2+ товаров
    if (totalQty >= 2) {
      const oeBtn = document.createElement("button");
      oeBtn.className = "oe-cart-btn";
      oeBtn.id = "sgOutfitEditorBtn";
      oeBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2C9 2 7 4 7 7v1H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V10a2 2 0 00-2-2h-2V7c0-3-2-5-5-5z"/>
          <circle cx="12" cy="15" r="2"/>
        </svg>
        Посмотреть совместимость
      `;
      oeBtn.addEventListener("click", () => {
        document.dispatchEvent(new CustomEvent("openOutfitEditor"));
      });
      container.appendChild(oeBtn);
    }

    // forEach() — привязываем события удаления
    container.querySelectorAll(".sg-remove-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.removeItem(parseInt(btn.dataset.id));
      });
    });

    // forEach() — привязываем кнопки +/-
    container.querySelectorAll(".sg-qty-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.updateQty(parseInt(btn.dataset.id), btn.dataset.action);
      });
    });

    // reduce() — итоговая сумма
    if (totalEl) totalEl.textContent = formatPrice(this.getTotal(), currency);
  }
}
