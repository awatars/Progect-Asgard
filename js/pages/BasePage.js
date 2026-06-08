import { CartComponent } from "../components/CartComponent.js";
import { SearchComponent } from "../components/SearchComponent.js";
import { AuthComponent } from "../components/AuthComponent.js";
import { CurrencyDropdown } from "../components/CurrencyDropdown.js";
import { SharedUI } from "../shared/SharedUI.js";
import { loadSavedCurrency, formatPrice } from "../constants/currencies.js";

/**
 * BasePage — базовый класс для всех страниц.
 *
 * Создаёт единственные экземпляры компонентов, которые
 * переиспользуются на каждой странице (SharedUI, Cart, Currency).
 *
 * Подклассы ОБЯЗАНЫ реализовать метод init().
 */
export class BasePage {
  constructor() {
    this.cart     = new CartComponent();
    this.search   = new SearchComponent(this.cart);
    this.auth     = new AuthComponent();
    this.sharedUI = new SharedUI(this.cart, this.search, this.auth);
    this.currencyDropdown = new CurrencyDropdown(
      (newCurrency) => this.onCurrencyChange(newCurrency)
    );
  }

  /**
   * Вызывается при смене валюты пользователем.
   * По умолчанию обновляет все цены на странице.
   * Подклассы могут переопределить для дополнительной логики.
   * @param {{ rate: number, symbol: string }} currency
   */
  onCurrencyChange(currency) {
    // forEach() — обновляем все элементы с ценой
    document.querySelectorAll(".product-price[data-price-rub]").forEach((el) => {
      const rubPrice = parseFloat(el.dataset.priceRub);
      el.textContent = formatPrice(rubPrice, currency);
    });
  }

  /**
   * Монтирует SharedUI и инициализирует CurrencyDropdown.
   * Вызывается из run() подклассами.
   */
  _mountCommon() {
    this.sharedUI.mount();
    this.currencyDropdown.init();
  }

  /**
   * Абстрактный метод — должен быть реализован в подклассе.
   * @returns {Promise<void>}
   */
  async init() {
    throw new Error(`${this.constructor.name} должен реализовать метод init()`);
  }

  /**
   * Запускает страницу после загрузки DOM.
   */
  run() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.init());
    } else {
      this.init();
    }
  }
}
