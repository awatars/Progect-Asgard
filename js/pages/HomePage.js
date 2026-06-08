import { BasePage } from "./BasePage.js";
import { createProductCardHTML } from "../components/ProductCard.js";

/**
 * HomePage — главная страница.
 * Наследует BasePage (SharedUI + корзина + валюта).
 *
 * Функциональные методы:
 *  - map()     → рендер карточек товаров
 *  - forEach() → инициализация FAQ-элементов
 */
class HomePage extends BasePage {
  async init() {
    this._mountCommon();
    await this._loadPopularWear();
    this._initFAQ();
  }

  // ── Популярные товары 
  async _loadPopularWear() {
    const container = document.getElementById("popular-wear-container");
    if (!container) return;

    try {
      const response = await fetch("/api/popular-wear");
      if (!response.ok) throw new Error("Сетевая ошибка");

      const products = await response.json();
      const currency = this.currencyDropdown.currentCurrency;

      // map() — создаём HTML для каждого товара
      container.innerHTML = products
        .map((p) => createProductCardHTML(p, currency))
        .join("");

      // Обновляем цены согласно текущей валюте
      this.onCurrencyChange(currency);
    } catch (err) {
      console.error("Ошибка при загрузке популярных товаров:", err);
      container.innerHTML = "<p>Не удалось загрузить товары.</p>";
    }
  }

  // ── FAQ 
  _initFAQ() {
    // forEach() — добавляем обработчик клика каждому вопросу
    document.querySelectorAll(".faq-question").forEach((question) => {
      question.addEventListener("click", () => {
        question.parentElement.classList.toggle("active");
      });
    });
  }
}

// Запускаем страницу
new HomePage().run();
