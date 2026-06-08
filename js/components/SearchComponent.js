import { createSearchResultHTML } from "./ProductCard.js";

/**
 * SearchComponent — управляет боковой панелью поиска.
 * Реализует дебаунс, fetch к /api/search, рендер результатов (map).
 */
export class SearchComponent {
  /**
   * @param {import("./CartComponent.js").CartComponent} cartComponent
   */
  constructor(cartComponent) {
    this._cart = cartComponent;
    this._debounceTimer = null;
  }

  // ── Панель
  open() {
    const panel = document.getElementById("sgSearchPanel");
    const overlay = document.getElementById("sgOverlay");
    if (panel) panel.classList.add("open");
    if (overlay) overlay.classList.add("active");
    setTimeout(() => {
      const input = document.getElementById("sgSearchInput");
      if (input) input.focus();
    }, 300);
  }

  close() {
    const panel = document.getElementById("sgSearchPanel");
    const overlay = document.getElementById("sgOverlay");
    if (panel) panel.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
    const input = document.getElementById("sgSearchInput");
    if (input) input.value = "";
    this._showPlaceholder();
  }

  // ── Поиск 
  _showPlaceholder() {
    const results = document.getElementById("sgSearchResults");
    if (!results) return;
    results.innerHTML = `
      <div class="sg-search-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>Начните вводить название товара</span>
      </div>`;
  }

  /**
   * Выполняет запрос к API и рендерит результаты (map).
   * @param {string} q
   */
  async _doSearch(q) {
    const results = document.getElementById("sgSearchResults");
    if (!results) return;
    results.innerHTML = `<div class="sg-searching">Ищем...</div>`;

    // Получаем текущую валюту
    let currency = { rate: 1, symbol: "РУБ" };
    try {
      const code = localStorage.getItem("asgard_currency") || "ru";
      const CURRENCIES = { ru: { rate: 1, symbol: "РУБ" }, au: { rate: 0.0165, symbol: "AUD $" }, at: { rate: 0.0101, symbol: "EUR €" }, be: { rate: 0.0101, symbol: "EUR €" }, bg: { rate: 0.0101, symbol: "EUR €" }, ca: { rate: 0.0148, symbol: "CAD $" } };
      currency = CURRENCIES[code] || currency;
    } catch (_) {}

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const items = await res.json();
      if (!items.length) {
        results.innerHTML = `<div class="sg-no-results">По запросу «${q}» ничего не найдено</div>`;
        return;
      }
      // map() — генерируем HTML для каждого результата
      results.innerHTML = items.map((p) => createSearchResultHTML(p, currency)).join("");
    } catch (_) {
      results.innerHTML = `<div class="sg-no-results">Ошибка поиска. Попробуйте позже.</div>`;
    }
  }

  // ── Инициализация 
  init() {
    const input = document.getElementById("sgSearchInput");
    const closeBtn = document.getElementById("sgSearchClose");

    if (input) {
      input.addEventListener("input", () => {
        clearTimeout(this._debounceTimer);
        const q = input.value.trim();
        if (!q) { this._showPlaceholder(); return; }
        this._debounceTimer = setTimeout(() => this._doSearch(q), 280);
      });
    }

    if (closeBtn) closeBtn.addEventListener("click", () => this.close());
  }
}
