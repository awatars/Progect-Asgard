import { formatPrice } from "../constants/currencies.js";

/**
 * Создаёт HTML карточки товара для каталога / главной страницы.
 * Использует map() на массиве товаров при вызове снаружи.
 *
 * @param {Object} product - объект товара из API
 * @param {{ rate: number, symbol: string }} currency - текущая валюта
 * @param {number|null} weatherTemp - текущая температура (или null если выключено)
 * @returns {string} HTML-строка
 */
export function createProductCardHTML(product, currency, weatherTemp = null) {
  const hoverImgHtml = product.hover_image_url
    ? `<img class="hover-img" src="${product.hover_image_url}" alt="${product.title} hover" />`
    : "";
  const hoverClass = product.hover_image_url ? "has-hover" : "";
  const rubPrice = parseFloat(product.price);
  const priceStr = formatPrice(rubPrice, currency);

  const weatherMatch =
    weatherTemp !== null &&
    product.temp_min <= weatherTemp &&
    weatherTemp <= product.temp_max;

  const weatherBadge = weatherMatch
    ? '<span class="weather-match-badge">☀️ Подходит</span>'
    : "";

  return `
    <a class="OneOfThePopylarWear ${hoverClass}" href="product.html?id=${product.id}"
       style="cursor:pointer;text-decoration:none;color:inherit;display:block">
      <div class="product-image-wrapper">
        <img class="main-img" src="${product.image_url}" alt="${product.title}" />
        ${hoverImgHtml}
        ${weatherBadge}
      </div>
      <div class="product-info">
        <div class="brand-row">
          <span class="product-brand">${product.brand || "Asgard Clothiers"}</span>
          <span class="product-rating">${product.rating || "5.0"} &#9733;</span>
        </div>
        <h3 class="product-title">${product.title}</h3>
        <p class="product-price" data-price-rub="${rubPrice}">${priceStr}</p>
      </div>
    </a>
  `;
}

/**
 * Создаёт HTML строки результата поиска.
 * @param {Object} product
 * @param {{ rate: number, symbol: string }} currency
 * @returns {string}
 */
export function createSearchResultHTML(product, currency) {
  return `
    <a class="sg-result-item" href="product.html?id=${product.id}">
      <img class="sg-result-img" src="${product.image_url}" alt="${product.title}"
           onerror="this.style.background='#eee'" />
      <div class="sg-result-info">
        <div class="sg-result-title">${product.title}</div>
        <div class="sg-result-cat">${product.category}</div>
        <div class="sg-result-price">${formatPrice(product.price, currency)}</div>
      </div>
      <span class="sg-result-arrow">›</span>
    </a>
  `;
}

/**
 * HTML для пустого состояния каталога.
 * @returns {string}
 */
export function createEmptyStateHTML() {
  return `
    <div class="no-products-message" style="grid-column:1/-1;text-align:center;padding:40px;color:var(--stone-gray)">
      <h3>К сожалению, товаров с выбранными параметрами не найдено.</h3>
      <p>Попробуйте сбросить фильтры или выбрать другие параметры.</p>
    </div>
  `;
}

/**
 * HTML для ошибки загрузки.
 * @returns {string}
 */
export function createErrorHTML() {
  return `
    <div class="error-message" style="grid-column:1/-1;text-align:center;padding:40px;color:#e53e3e">
      <h3>Произошла ошибка при загрузке товаров.</h3>
      <p>Пожалуйста, попробуйте обновить страницу позже.</p>
    </div>
  `;
}
