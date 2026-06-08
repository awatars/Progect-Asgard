import { BasePage } from "./BasePage.js";
import {
  createProductCardHTML,
  createEmptyStateHTML,
  createErrorHTML,
} from "../components/ProductCard.js";

/**
 * CatalogPage — базовый класс для страниц мужского/женского каталога.
 * Реализует: фильтры, пагинацию, погоду, загрузку товаров.
 *
 * Подклассы задают:
 *  - get apiEndpoint()   → строка URL API ("/api/mens-wear" или "/api/womens-wear")
 *  - get containerId()   → ID контейнера ("mens-wear-container" или "womens-wear-container")
 *
 * Функциональные методы:
 *  - map()     → рендер карточек
 *  - forEach() → привязка фильтров и пагинации
 *  - find()    → категория из URL
 */
export class CatalogPage extends BasePage {
  constructor() {
    super();
    this._currentPage = 1;
    this._totalPages = 1;
    this._weatherTemp = null;
  }

  // Подклассы переопределяют эти геттеры
  get apiEndpoint() {
    throw new Error("Implement apiEndpoint");
  }
  get containerId() {
    throw new Error("Implement containerId");
  }

  async init() {
    this._mountCommon();
    this._initFilters();
    this._initPagination();
    this._initWeather();
    this._applyUrlCategory();
    await this._loadProducts();
  }

  // ── Загрузка товаров
  async _loadProducts() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    try {
      const url = new URL(this.apiEndpoint, window.location.origin);

      // forEach() — добавляем параметры фильтров
      [
        ["size", document.getElementById("sizeFilter")?.value],
        ["category", document.getElementById("categoryFilter")?.value],
        ["price", document.getElementById("priceFilter")?.value],
      ].forEach(([key, val]) => {
        if (val) url.searchParams.append(key, val);
      });

      url.searchParams.append("page", this._currentPage);

      const wt = document.getElementById("weatherToggle");
      if (wt?.checked && this._weatherTemp !== null) {
        url.searchParams.append("temp", this._weatherTemp);
        console.log("[Weather] Sending temp:", this._weatherTemp, "URL:", url.toString());
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Сетевая ошибка");

      const data = await res.json();
      const products = data.products;
      const currency = this.currencyDropdown.currentCurrency;

      if (!products.length) {
        container.innerHTML = createEmptyStateHTML();
      } else {
        // map() — создаём HTML-карточки
        container.innerHTML = products
          .map((p) => createProductCardHTML(p, currency, this._weatherTemp))
          .join("");
      }

      // Пагинация
      this._totalPages = Math.ceil(data.totalCount / data.limit) || 1;
      this._updatePagination();
    } catch (err) {
      console.error("Ошибка загрузки товаров:", err);
      const container = document.getElementById(this.containerId);
      if (container) container.innerHTML = createErrorHTML();
    }
  }

  _updatePagination() {
    const indicator = document.getElementById("pageIndicator");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const paginationContainer = document.querySelector(".pagination-container");

    if (indicator)
      indicator.textContent = `${this._currentPage} / ${this._totalPages}`;
    if (prevBtn) prevBtn.disabled = this._currentPage === 1;
    if (nextBtn) nextBtn.disabled = this._currentPage >= this._totalPages;
    if (paginationContainer) {
      paginationContainer.style.display =
        this._totalPages <= 1 ? "none" : "flex";
    }
  }

  // ── Фильтры
  _initFilters() {
    const reload = () => {
      this._currentPage = 1;
      this._loadProducts();
    };
    // forEach() — вешаем событие смены на каждый фильтр
    ["sizeFilter", "categoryFilter", "priceFilter"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", reload);
    });
  }

  // ── Разбивка большого массива данных
  _initPagination() {
    const container = document.getElementById(this.containerId);

    document.getElementById("prevPageBtn")?.addEventListener("click", () => {
      if (this._currentPage > 1) {
        this._currentPage--;
        this._loadProducts();
        container?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    document.getElementById("nextPageBtn")?.addEventListener("click", () => {
      if (this._currentPage < this._totalPages) {
        this._currentPage++;
        this._loadProducts();
        container?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // ── Категория из URL
  _applyUrlCategory() {
    const category = new URLSearchParams(window.location.search).get(
      "category",
    );
    if (!category) return;
    const select = document.getElementById("categoryFilter");
    if (!select) return;
    // find() — ищем нужный option
    const opt = Array.from(select.options).find((o) => o.value === category);
    if (opt) {
      select.value = category;
      setTimeout(() => {
        document
          .querySelector(".filters-bar")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
    }
  }

  _initWeather() {
    const toggle = document.getElementById("weatherToggle");
    if (!toggle) return;

    toggle.addEventListener("change", () => {
      if (toggle.checked) {
        sessionStorage.removeItem("asgard_weather");
        this._fetchWeather();
      } else {
        this._weatherTemp = null;
        const bar = document.getElementById("weatherInfoBar");
        if (bar) bar.classList.remove("visible");
        this._loadProducts();
      }
    });
  }

  _getWeatherIcon(code) {
    if (code === 0) return { emoji: "☀️", desc: "Ясно" };
    if (code <= 3) return { emoji: "⛅", desc: "Переменная облачность" };
    if (code <= 48) return { emoji: "🌫️", desc: "Туман" };
    if (code <= 67) return { emoji: "🌧️", desc: "Дождь" };
    if (code <= 77) return { emoji: "❄️", desc: "Снег" };
    if (code <= 82) return { emoji: "🌦️", desc: "Ливень" };
    return { emoji: "⛈️", desc: "Гроза" };
  }

  _getOrCreateWeatherToast() {
    let toast = document.getElementById("weatherInfoBar");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "weatherInfoBar";
      toast.className = "weather-info-bar";
      toast.innerHTML = `
        <span class="weather-emoji" id="weatherEmoji">☀️</span>
        <div class="weather-toast-text">
          <span class="weather-temp-display" id="weatherTempDisplay">—</span>
          <span class="weather-desc" id="weatherDesc">Определяем...</span>
        </div>
      `;
      document.body.appendChild(toast);
    }
    return toast;
  }

  _showWeatherUI(temp, code) {
    const { emoji, desc } = this._getWeatherIcon(code);
    const bar = this._getOrCreateWeatherToast();
    const em  = document.getElementById("weatherEmoji");
    const tmp = document.getElementById("weatherTempDisplay");
    const dsc = document.getElementById("weatherDesc");
    if (em)  em.textContent  = emoji;
    if (tmp) tmp.textContent = `${temp > 0 ? "+" : ""}${Math.round(temp)}\u00b0C`;
    if (dsc) dsc.textContent = desc;
    bar.classList.add("visible");
  }

  async _fetchWeather() {
    const bar = this._getOrCreateWeatherToast();
    const dsc = document.getElementById("weatherDesc");
    const em  = document.getElementById("weatherEmoji");
    const tmp = document.getElementById("weatherTempDisplay");

    bar.classList.add("visible");
    if (dsc) dsc.textContent = "Определяем геолокацию...";
    if (em) em.textContent = "📍";
    if (tmp) tmp.textContent = "";

    try {
      let latitude, longitude;

      try {
        const position = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 }),
        );
        latitude  = position.coords.latitude;
        longitude = position.coords.longitude;
      } catch (geoErr) {
        console.warn("[Weather] Геолокация недоступна, используем IP:", geoErr.message);
        if (dsc) dsc.textContent = "Определяем по IP...";
        const ipRes  = await fetch("https://ipapi.co/json/");
        const ipData = await ipRes.json();
        latitude  = ipData.latitude;
        longitude = ipData.longitude;
      }

      if (dsc) dsc.textContent = "Загружаем погоду...";

      const r = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius`,
      );
      const data = await r.json();
      const w = data.current_weather;
      this._weatherTemp = w.temperature;

      console.log("[Weather] Температура получена:", this._weatherTemp, "°C");

      sessionStorage.setItem(
        "asgard_weather",
        JSON.stringify({
          temp: w.temperature,
          code: w.weathercode,
          ts: Date.now(),
        }),
      );
      this._showWeatherUI(w.temperature, w.weathercode);
      this._loadProducts();
    } catch (err) {
      console.error("[Weather] Ошибка:", err.message, err);
      if (em) em.textContent = "⚠️";
      if (tmp) tmp.textContent = "";
      if (dsc) dsc.textContent = "Не удалось определить погоду";
    }
  }


  // ── Смена валюты
  onCurrencyChange(currency) {
    super.onCurrencyChange(currency);
    // При смене валюты перезагружаем, чтобы пересчитать
    this._loadProducts();
  }
}
