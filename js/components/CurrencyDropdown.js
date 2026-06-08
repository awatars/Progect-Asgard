import {
  CURRENCIES,
  DEFAULT_CURRENCY_CODE,
  loadSavedCurrency,
  saveCurrencyCode,
} from "../constants/currencies.js";

/**
 * CurrencyDropdown — управляет дропдауном выбора валюты в шапке.
 * При выборе валюты вызывает callback и обновляет цены на странице.
 *
 * forEach() — применяется для перебора элементов дропдауна.
 * find()   — поиск сохранённого языка при инициализации.
 */
export class CurrencyDropdown {
  /**
   * @param {(currency: { code: string, rate: number, symbol: string }) => void} onChangeCb
   */
  constructor(onChangeCb) {
    this._onChange = onChangeCb || (() => {});
    this._current = loadSavedCurrency();
  }

  /** Возвращает текущий объект валюты. */
  get currentCurrency() {
    return this._current;
  }

  // ── Синхронизация кнопки с localStorage
  syncFromStorage() {
    const dropdownBtn  = document.getElementById("dropdownBtn");
    const dropdownMenu = document.getElementById("dropdownMenu");
    if (!dropdownBtn || !dropdownMenu) return;

    const code = localStorage.getItem("asgard_currency") || DEFAULT_CURRENCY_CODE;

    // find() — ищем нужный item
    const found = Array.from(dropdownMenu.querySelectorAll(".dropdown-item"))
      .find((item) => this._getCodeFromItem(item) === code);

    if (found) {
      this._updateButtonUI(dropdownBtn, found);
    }
  }

  _getCodeFromItem(item) {
    const flagEl = item.querySelector(".flag-icon");
    return flagEl?.src.match(/\/w40\/(\w+)\.png/)?.[1] || DEFAULT_CURRENCY_CODE;
  }

  _updateButtonUI(btn, item) {
    const flagEl = item.querySelector(".flag-icon");
    const spanEl = item.querySelector("span");
    const btnFlag = btn.querySelector(".flag-icon");
    const btnText = btn.querySelector(".currency-text");
    if (btnFlag && flagEl) btnFlag.src = flagEl.src;
    if (btnText && spanEl) {
      const m = spanEl.textContent.match(/\(([^)]+)\)/);
      btnText.textContent = m ? m[1] : spanEl.textContent;
    }
  }

  // ── Инициализация 
  init() {
    const dropdownBtn  = document.getElementById("dropdownBtn");
    const dropdownMenu = document.getElementById("dropdownMenu");
    const arrowIcon    = document.getElementById("arrowIcon");
    if (!dropdownBtn || !dropdownMenu) return;

    // Синхронизируем кнопку при загрузке
    this.syncFromStorage();

    // Открыть/закрыть
    dropdownBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdownMenu.classList.toggle("show");
      if (arrowIcon) {
        arrowIcon.textContent = dropdownMenu.classList.contains("show") ? "▲" : "▼";
      }
    });

    document.addEventListener("click", () => {
      dropdownMenu.classList.remove("show");
      if (arrowIcon) arrowIcon.textContent = "▼";
    });

    // forEach() — перебираем все пункты дропдауна
    dropdownMenu.querySelectorAll(".dropdown-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const code = this._getCodeFromItem(item);
        this._current = CURRENCIES[code] || CURRENCIES[DEFAULT_CURRENCY_CODE];
        saveCurrencyCode(code);
        this._updateButtonUI(dropdownBtn, item);
        this._onChange(this._current);
        dropdownMenu.classList.remove("show");
        if (arrowIcon) arrowIcon.textContent = "▼";
      });
    });
  }
}
