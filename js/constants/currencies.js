/**
 * Курсы валют — единственный источник правды для всего приложения.
 * Ключ = код страны из URL флага (ru, au, at, be, bg, ca).
 * Базовая валюта: RUB (rate = 1).
 */
export const CURRENCIES = {
  ru: { code: "RUB", symbol: "РУБ", rate: 1 },
  au: { code: "AUD", symbol: "AUD $", rate: 0.0165 },
  at: { code: "EUR", symbol: "EUR €", rate: 0.0101 },
  be: { code: "EUR", symbol: "EUR €", rate: 0.0101 },
  bg: { code: "EUR", symbol: "EUR €", rate: 0.0101 },
  ca: { code: "CAD", symbol: "CAD $", rate: 0.0148 },
};

export const DEFAULT_CURRENCY_CODE = "ru";

/**
 * Форматирует цену в рублях в строку с учётом текущей валюты.
 * @param {number} rubPrice - цена в рублях
 * @param {{ rate: number, symbol: string }} currency
 * @returns {string}
 */
export function formatPrice(rubPrice, currency) {
  const converted = parseFloat(rubPrice) * currency.rate;
  return `${converted.toFixed(2).replace(".", ",")} ${currency.symbol}`;
}

/**
 * Загружает сохранённую валюту из localStorage.
 * @returns {{ code: string, symbol: string, rate: number }}
 */
export function loadSavedCurrency() {
  try {
    const code = localStorage.getItem("asgard_currency") || DEFAULT_CURRENCY_CODE;
    return CURRENCIES[code] || CURRENCIES[DEFAULT_CURRENCY_CODE];
  } catch (_) {
    return CURRENCIES[DEFAULT_CURRENCY_CODE];
  }
}

/**
 * Сохраняет код валюты в localStorage.
 * @param {string} code - ключ из объекта CURRENCIES
 */
export function saveCurrencyCode(code) {
  try {
    localStorage.setItem("asgard_currency", code);
  } catch (_) {}
}
