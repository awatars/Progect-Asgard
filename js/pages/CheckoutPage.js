import { BasePage } from "./BasePage.js";
import { COUNTRY_CODES } from "../constants/country-codes.js";
import { SHIPPING_OPTIONS } from "../constants/shipping.js";
import { formatPrice } from "../constants/currencies.js";

const CART_KEY = "asgard_cart";

/**
 * CheckoutPage — страница оформления заказа.
 *
 * Функциональные методы:
 *  - map()    → рендер товаров в правой панели и вариантов доставки
 *  - reduce() → подсчёт итоговой суммы и кол-ва товаров
 *  - filter() → (внутри CartComponent)
 *  - forEach()→ привязка событий к кнопкам оплаты
 */
class CheckoutPage extends BasePage {
  constructor() {
    super();
    this._selectedShipping = null;
  }

  async init() {
    // Инициализируем SharedUI для внедрения футера и поддержки модальных окон
    this.sharedUI.mount();
    this._renderSummaryItems();
    this._initAddressWatcher();
    this._initCardMasks();
    this._initPaymentOptions();
    this._initBillingOptions();
    this._initDiscount();
    this._initPayButton();
    this._initDeliveryFilters();
    this._injectSpinnerStyle();
  }

  // ── Получение корзины 
  _getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (_) { return []; }
  }

  _getCurrency() {
    const code = localStorage.getItem("asgard_currency") || "ru";
    const map = { ru:{rate:1,symbol:"РУБ"}, au:{rate:0.0165,symbol:"AUD $"}, at:{rate:0.0101,symbol:"EUR €"}, be:{rate:0.0101,symbol:"EUR €"}, bg:{rate:0.0101,symbol:"EUR €"}, ca:{rate:0.0148,symbol:"CAD $"} };
    return map[code] || map["ru"];
  }

  // ── Правая панель: товары 
  _renderSummaryItems() {
    const cart      = this._getCart();
    const container = document.getElementById("coSummaryItems");
    const label     = document.getElementById("coSubtotalLabel");
    const subtotal  = document.getElementById("coSubtotal");
    const grand     = document.getElementById("coGrandTotal");
    const currency  = this._getCurrency();

    // reduce() — суммируем количество
    const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0);
    if (label) label.textContent = `Подытог · ${totalQty} ${this._pluralItems(totalQty)}`;

    if (!cart.length) {
      if (container) container.innerHTML = `<div class="co-empty-cart">Корзина пуста. <a href="index.html">Перейти в каталог</a></div>`;
      if (subtotal) subtotal.textContent = "—";
      if (grand) grand.textContent = "—";
      return;
    }

    // map() — создаём HTML для каждого товара
    if (container) {
      container.innerHTML = cart.map((item) => `
        <div class="co-summary-item">
          <div class="co-summary-img-wrap">
            <img class="co-summary-img" src="${item.image_url}" alt="${item.title}" onerror="this.style.background='#ddd'" />
            <span class="co-summary-qty-badge">${item.qty || 1}</span>
          </div>
          <div class="co-summary-info">
            <div class="co-summary-title">${item.title}</div>
            <div class="co-summary-cat">${item.category}</div>
          </div>
          <span class="co-summary-price">${formatPrice(parseFloat(item.price) * (item.qty || 1), currency)}</span>
        </div>
      `).join("");
    }

    // reduce() — суммируем стоимость
    const totalRub = cart.reduce((s, i) => s + parseFloat(i.price) * (i.qty || 1), 0);
    if (subtotal) subtotal.textContent = formatPrice(totalRub, currency);
    if (grand)    grand.textContent    = formatPrice(totalRub, currency);
  }

  _pluralItems(n) {
    if (n % 10 === 1 && n % 100 !== 11) return "товар";
    if ([2,3,4].includes(n % 10) && ![12,13,14].includes(n % 100)) return "товара";
    return "товаров";
  }

  // ── Варианты доставки 
  _renderShippingOptions() {
    const container = document.getElementById("coShippingOptions");
    if (!container) return;
    const currency = this._getCurrency();

    // map() — создаём HTML для каждого варианта доставки
    container.innerHTML = SHIPPING_OPTIONS.map((opt, i) => `
      <label class="co-shipping-option${i === 0 ? " selected" : ""}" id="ship_${opt.id}">
        <input type="radio" name="shipping" value="${opt.id}" ${i === 0 ? "checked" : ""} />
        <span class="co-ship-name">${opt.name}<br><small class="co-ship-time">${opt.time}</small></span>
        <span class="co-ship-price">${opt.price === 0 ? "Бесплатно" : formatPrice(opt.price, currency)}</span>
      </label>
    `).join("");

    this._selectedShipping = SHIPPING_OPTIONS[0];
    this._updateTotalsWithShipping();

    // forEach() — привязываем события выбора способа доставки
    container.querySelectorAll("input[type='radio']").forEach((radio) => {
      radio.addEventListener("change", () => {
        container.querySelectorAll(".co-shipping-option").forEach((el) => el.classList.remove("selected"));
        radio.closest(".co-shipping-option").classList.add("selected");
        this._selectedShipping = SHIPPING_OPTIONS.find((o) => o.id === radio.value);
        this._updateTotalsWithShipping();
      });
    });
  }

  _updateTotalsWithShipping() {
    const cart = this._getCart();
    if (!cart.length) return;
    const currency = this._getCurrency();
    // reduce() — итого
    const totalRub   = cart.reduce((s, i) => s + parseFloat(i.price) * (i.qty || 1), 0);
    const shippingRub = this._selectedShipping ? this._selectedShipping.price : 0;
    const shippingEl  = document.getElementById("coShipping");
    const grandEl     = document.getElementById("coGrandTotal");
    if (shippingEl) {
      shippingEl.textContent = shippingRub === 0 ? "Бесплатно" : formatPrice(shippingRub, currency);
      shippingEl.classList.remove("co-shipping-val");
    }
    if (grandEl) grandEl.textContent = formatPrice(totalRub + shippingRub, currency);
  }

  // ── Авто-показ доставки при заполнении адреса 
  _initAddressWatcher() {
    const fields = ["coAddress", "coCity", "coPostal"];
    let shown = false;
    const check = () => {
      // every() — все поля заполнены
      const filled = fields.every((id) => {
        const el = document.getElementById(id);
        return el && el.value.trim().length > 0;
      });
      if (filled && !shown) { shown = true; this._renderShippingOptions(); }
    };
    // forEach() — слушаем каждое поле адреса
    fields.forEach((id) => {
      document.getElementById(id)?.addEventListener("input", check);
    });
  }

  // ── Маски карты 
  _initCardMasks() {
    const cardNum = document.getElementById("coCardNum");
    if (cardNum) cardNum.addEventListener("input", () => {
      let val = cardNum.value.replace(/\D/g, "").slice(0, 16);
      cardNum.value = val.replace(/(.{4})/g, "$1 ").trim();
    });

    const cardExp = document.getElementById("coCardExp");
    if (cardExp) cardExp.addEventListener("input", () => {
      let val = cardExp.value.replace(/\D/g, "").slice(0, 4);
      if (val.length >= 3) val = val.slice(0, 2) + "/" + val.slice(2);
      cardExp.value = val;
    });

    const cardCvv = document.getElementById("coCardCvv");
    if (cardCvv) cardCvv.addEventListener("input", () => {
      cardCvv.value = cardCvv.value.replace(/\D/g, "").slice(0, 3);
    });
  }

  // ── Методы оплаты 
  _initPaymentOptions() {
    const options    = document.querySelectorAll(".co-payment-option");
    const cardFields = document.getElementById("coCardFields");
    // forEach() — привязываем клик
    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        options.forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        const radio = opt.querySelector("input[type='radio']");
        if (radio) radio.checked = true;
        if (cardFields) cardFields.style.display = radio?.value === "card" ? "block" : "none";
      });
    });
  }

  // ── Адрес счёта 
  _initBillingOptions() {
    const options = document.querySelectorAll(".co-billing-option");
    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        options.forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        const radio = opt.querySelector("input[type='radio']");
        if (radio) radio.checked = true;
      });
    });
  }

  // ── Промокод 
  _initDiscount() {
    document.getElementById("coApplyDiscount")?.addEventListener("click", () => {
      const code = document.getElementById("coDiscountCode")?.value.trim().toUpperCase();
      if (!code) return;
      this._notify(code === "ASGARD10" ? "✅ Промокод применён! Скидка 10%" : "❌ Промокод не найден",
                   code === "ASGARD10" ? "success" : "error");
    });
  }

  // ── Кнопка оплаты 
  _initPayButton() {
    const btn = document.getElementById("coPayBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const email     = document.getElementById("coEmail")?.value.trim();
      const firstName = document.getElementById("coFirstName")?.value.trim();
      const lastName  = document.getElementById("coLastName")?.value.trim();
      const address   = document.getElementById("coAddress")?.value.trim();
      const city      = document.getElementById("coCity")?.value.trim();

      if (!email)                  { this._notify("Введите e-mail", "error"); return; }
      if (!firstName || !lastName) { this._notify("Введите имя и фамилию", "error"); return; }
      if (!address || !city)       { this._notify("Введите адрес доставки", "error"); return; }
      if (!this._getCart().length) { this._notify("Корзина пуста", "error"); return; }

      btn.disabled = true;
      btn.innerHTML = `<svg viewBox="0 0 24 24" class="co-spinner"><circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2"/><path d="M12 2a10 10 0 0 1 10 10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg> Обработка...`;
      setTimeout(() => {
        localStorage.removeItem(CART_KEY);
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Оплатить сейчас`;
        this._showThanksModal(firstName);
      }, 2000);
    });
  }

  // ── Модальное окно «Спасибо за покупку» 
  _showThanksModal(name) {
    const overlay = document.createElement("div");
    overlay.id = "coThanksOverlay";
    overlay.style.cssText = `
      position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:9000;
      display:flex;align-items:center;justify-content:center;
      animation:coFadeIn .3s ease;`;

    overlay.innerHTML = `
      <div style="
        background:#fff;border-radius:20px;padding:52px 48px;max-width:480px;width:90%;
        text-align:center;position:relative;
        box-shadow:0 24px 80px rgba(0,0,0,.25);
        animation:coSlideUp .4s cubic-bezier(.34,1.56,.64,1);
      ">
        <div style="
          width:80px;height:80px;border-radius:50%;background:#f0f7f0;
          display:flex;align-items:center;justify-content:center;margin:0 auto 24px;
        ">
          <svg viewBox="0 0 24 24" style="width:40px;height:40px;stroke:#1a3622;fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 style="font-family:'Red Hat Display',sans-serif;font-size:26px;font-weight:800;color:#0b1a10;margin-bottom:12px">Спасибо за покупку!</h2>
        <p style="font-size:16px;color:#555;line-height:1.7;margin-bottom:8px">
          ${name ? `<strong>${name}</strong>, ваш` : "Ваш"} заказ успешно оформлен.
        </p>
        <p style="font-size:14px;color:#888;margin-bottom:32px">
          Мы отправим подтверждение на e-mail. Ожидайте доставку в ближайшее время.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a href="index.html" style="
            padding:14px 28px;background:#1a3622;color:#fff;border-radius:10px;
            font-weight:700;font-size:15px;text-decoration:none;
            font-family:'Work Sans',sans-serif;
            transition:background .2s;
          ">На главную</a>
          <a href="forHim.html" style="
            padding:14px 28px;background:#f0f0ed;color:#1a1a1a;border-radius:10px;
            font-weight:600;font-size:15px;text-decoration:none;
            font-family:'Work Sans',sans-serif;
          ">Продолжить покупки</a>
        </div>
      </div>`;

    const style = document.createElement("style");
    style.textContent = `
      @keyframes coFadeIn { from{opacity:0} to{opacity:1} }
      @keyframes coSlideUp { from{opacity:0;transform:translateY(40px) scale(.95)} to{opacity:1;transform:translateY(0) scale(1)} }
    `;
    document.head.appendChild(style);
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
        document.body.style.overflow = "";
      }
    });
  }

  // ── Фильтры полей доставки 
  _initDeliveryFilters() {
    const firstName    = document.getElementById("coFirstName");
    const lastName     = document.getElementById("coLastName");
    const phoneInput   = document.getElementById("coPhone");
    const countrySelect = document.getElementById("coCountry");

    // Только буквы в имени и фамилии
    if (firstName) firstName.addEventListener("input", () => {
      firstName.value = firstName.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s\-]/g, "");
    });
    if (lastName) lastName.addEventListener("input", () => {
      lastName.value = lastName.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s\-]/g, "");
    });

    // Телефон: автоматический код страны + только цифры
    if (phoneInput && countrySelect) {
      const applyCode = () => {
        const code = COUNTRY_CODES[countrySelect.value] || "";
        phoneInput.value = code;
      };
      if (!phoneInput.value) applyCode();
      countrySelect.addEventListener("change", applyCode);

      phoneInput.addEventListener("input", () => {
        const code = COUNTRY_CODES[countrySelect.value] || "";
        if (!phoneInput.value.startsWith(code)) {
          const digits = phoneInput.value.replace(/\D/g, "");
          const codeDigits = code.replace(/\D/g, "");
          phoneInput.value = code + (digits.startsWith(codeDigits) ? digits.substring(codeDigits.length) : digits);
        } else {
          phoneInput.value = code + phoneInput.value.substring(code.length).replace(/\D/g, "");
        }
      });

      phoneInput.addEventListener("keydown", (e) => {
        const code = COUNTRY_CODES[countrySelect.value] || "";
        if ((e.key === "Backspace" || e.key === "Delete") && phoneInput.selectionStart <= code.length) {
          e.preventDefault();
        }
      });
    }
  }

  // ── Уведомление 
  _notify(text, type = "info") {
    let notif = document.querySelector(".co-notification");
    if (!notif) {
      notif = document.createElement("div");
      notif.className = "co-notification";
      notif.style.cssText = `
        position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
        padding:12px 24px;border-radius:12px;font-size:14px;font-weight:600;
        color:#fff;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.15);
        transition:opacity .3s;font-family:'Work Sans',sans-serif;`;
      document.body.appendChild(notif);
    }
    notif.style.background = type === "success" ? "#1a3622" : type === "error" ? "#c0392b" : "#333";
    notif.textContent = text;
    notif.style.opacity = "1";
    clearTimeout(notif._timer);
    notif._timer = setTimeout(() => { notif.style.opacity = "0"; }, 3000);
  }

  _injectSpinnerStyle() {
    const style = document.createElement("style");
    style.textContent = `@keyframes spin{to{transform:rotate(360deg)}}.co-spinner{animation:spin .8s linear infinite;width:18px;height:18px}`;
    document.head.appendChild(style);
  }
}

new CheckoutPage().run();
