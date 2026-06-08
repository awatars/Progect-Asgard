import { CartComponent } from "../components/CartComponent.js";
import { SearchComponent } from "../components/SearchComponent.js";
import { AuthComponent } from "../components/AuthComponent.js";
import { OutfitEditor } from "../components/OutfitEditor.js";

/**
 * SharedUI — монтирует общие панели (поиск, авторизация, корзина)
 * на любой странице, а также бургер-меню для мобильных устройств.
 */
export class SharedUI {
  constructor(cart, search, auth) {
    this.cart         = cart;
    this.search       = search;
    this.auth         = auth;
    this.outfitEditor = new OutfitEditor(cart);
  }

  // ── HTML-инъекция 
  _injectHTML() {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
    <!-- Overlay -->
    <div class="sg-overlay" id="sgOverlay"></div>

    <!-- ===== МОБИЛЬНОЕ МЕНЮ (выдвижная панель) ===== -->
    <div class="sg-mobile-nav" id="sgMobileNav" role="dialog" aria-modal="true" aria-label="Меню навигации">
      <div class="sg-mobile-nav-header">
        <span class="sg-mobile-nav-logo">ASGARD</span>
        <button class="sg-close-btn" id="sgMobileNavClose" title="Закрыть">✕</button>
      </div>
      <nav class="sg-mobile-nav-links">
        <a class="sg-mobile-nav-link" href="index.html">Главная</a>
        <a class="sg-mobile-nav-link" href="forHim.html">Для него</a>
        <a class="sg-mobile-nav-link" href="forHer.html">Для неё</a>
        <a class="sg-mobile-nav-link" href="history.html">История бренда</a>
      </nav>
      <div class="sg-mobile-nav-actions">
        <button class="sg-mobile-action-btn" id="sgMobileSearchBtn">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Поиск
        </button>
        <button class="sg-mobile-action-btn" id="sgMobileAuthBtn">
          <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Войти
        </button>
        <button class="sg-mobile-action-btn" id="sgMobileCartBtn">
          <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          Корзина
        </button>
      </div>
    </div>

    <!-- ===== ПОИСК (справа) ===== -->
    <div class="sg-search-panel" id="sgSearchPanel">
      <div class="sg-search-header">
        <h2>Поиск</h2>
        <button class="sg-close-btn" id="sgSearchClose" title="Закрыть">✕</button>
      </div>
      <div class="sg-search-input-wrap">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="sg-search-input" id="sgSearchInput" type="text"
               placeholder="Что ищете? Например: рубашка..." autocomplete="off" />
      </div>
      <div class="sg-search-results" id="sgSearchResults">
        <div class="sg-search-placeholder">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <span>Начните вводить название товара</span>
        </div>
      </div>
    </div>

    <!-- ===== АВТОРИЗАЦИЯ ===== -->
    <div class="sg-auth-modal" id="sgAuthModal">
      <button class="sg-auth-close" id="sgAuthClose" title="Закрыть">✕</button>
      <div class="sg-auth-logo">ASGARD</div>
      <div class="sg-auth-subtitle">Ваш премиальный гардероб</div>
      <div class="sg-auth-tabs">
        <div class="sg-auth-tab active" id="sgTabLogin">Вход</div>
        <div class="sg-auth-tab" id="sgTabRegister">Регистрация</div>
      </div>
      <div class="sg-login-form" id="sgLoginForm">
        <div class="sg-auth-field">
          <label>E-mail</label>
          <input type="email" id="sgLoginEmail" placeholder="your@email.com" />
        </div>
        <div class="sg-auth-field">
          <label>Пароль</label>
          <input type="password" id="sgLoginPassword" placeholder="••••••••" />
        </div>
        <button class="sg-auth-btn" id="sgLoginBtn">Войти</button>
        <div class="sg-auth-switch">Нет аккаунта? <a id="sgToRegister">Зарегистрируйтесь!</a></div>
      </div>
      <div class="sg-register-form" id="sgRegisterForm">
        <div class="sg-auth-field">
          <label>Имя</label>
          <input type="text" id="sgRegName" placeholder="Ваше имя" />
        </div>
        <div class="sg-auth-field">
          <label>E-mail</label>
          <input type="email" id="sgRegEmail" placeholder="your@email.com" />
        </div>
        <div class="sg-auth-field">
          <label>Пароль</label>
          <input type="password" id="sgRegPassword" placeholder="Минимум 6 символов" />
        </div>
        <div class="sg-auth-field">
          <label>Подтвердите пароль</label>
          <input type="password" id="sgRegPassword2" placeholder="Повторите пароль" />
        </div>
        <button class="sg-auth-btn" id="sgRegBtn">Создать аккаунт</button>
        <div class="sg-auth-switch">Уже есть аккаунт? <a id="sgToLogin">Войдите!</a></div>
      </div>
    </div>

    <!-- ===== КОРЗИНА (справа) ===== -->
    <div class="sg-cart-panel" id="sgCartPanel">
      <div class="sg-cart-header">
        <h2>Корзина <span class="sg-cart-count-label" id="sgCartCountLabel"></span></h2>
        <button class="sg-close-btn" id="sgCartClose" title="Закрыть">✕</button>
      </div>
      <div class="sg-cart-items" id="sgCartItems"></div>
      <div class="sg-cart-footer" id="sgCartFooter">
        <div class="sg-cart-total-row">
          <span class="sg-cart-total-label">Итого:</span>
          <span class="sg-cart-total-price" id="sgCartTotal">0 ₽</span>
        </div>
        <button class="sg-checkout-btn" id="sgCheckoutBtn">Перейти к оплате →</button>
      </div>
    </div>`;
    document.body.appendChild(wrapper);
  }

  // ── Бургер-кнопка 
  _injectBurgerBtn() {
    const header = document.querySelector(".header");
    if (!header || document.getElementById("sgBurgerBtn")) return;

    const btn = document.createElement("button");
    btn.id = "sgBurgerBtn";
    btn.className = "sg-burger-btn";
    btn.title = "Меню";
    btn.setAttribute("aria-label", "Открыть меню");
    btn.innerHTML = `<span></span><span></span><span></span>`;
    btn.addEventListener("click", () => this._openMobileNav());
    header.appendChild(btn);
  }

  _openMobileNav() {
    document.getElementById("sgMobileNav")?.classList.add("open");
    document.getElementById("sgOverlay")?.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  _closeMobileNav() {
    document.getElementById("sgMobileNav")?.classList.remove("open");
    document.getElementById("sgOverlay")?.classList.remove("active");
    document.body.style.overflow = "";
  }

  _initMobileNav() {
    document.getElementById("sgMobileNavClose")?.addEventListener("click", () => this._closeMobileNav());

    document.getElementById("sgMobileSearchBtn")?.addEventListener("click", () => {
      this._closeMobileNav();
      setTimeout(() => this.search.open(), 100);
    });
    document.getElementById("sgMobileAuthBtn")?.addEventListener("click", () => {
      this._closeMobileNav();
      setTimeout(() => this.auth.open(), 100);
    });
    document.getElementById("sgMobileCartBtn")?.addEventListener("click", () => {
      this._closeMobileNav();
      setTimeout(() => this._openCart(), 100);
    });

    document.querySelectorAll(".sg-mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => this._closeMobileNav());
    });
  }

  // ── Иконки в шапке 
  _upgradeHeaderIcons() {
    const nav = document.querySelector(".navigation");
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll("a[href='#']")).slice(0, 3);

    const configs = [
      {
        id: "sgSearchBtn", title: "Поиск",
        icon: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
        onClick: () => this.search.open(),
      },
      {
        id: "sgAuthBtn", title: "Войти / Зарегистрироваться",
        icon: `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
        onClick: () => this.auth.open(),
      },
      {
        id: "sgCartBtn", title: "Корзина",
        icon: `<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
               <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
               <span class="cart-badge" id="sgCartBadge">0</span>`,
        onClick: () => this._openCart(),
      },
    ];

    links.forEach((a, i) => {
      if (!configs[i]) return;
      const btn = document.createElement("button");
      btn.className = "header-icon-btn";
      btn.id = configs[i].id;
      btn.title = configs[i].title;
      btn.innerHTML = configs[i].icon;
      btn.addEventListener("click", configs[i].onClick);
      a.parentNode.replaceChild(btn, a);
    });
  }

  // ── Корзина 
  _openCart() {
    this.cart.render();
    document.getElementById("sgCartPanel")?.classList.add("open");
    document.getElementById("sgOverlay")?.classList.add("active");
  }

  _closeCart() {
    document.getElementById("sgCartPanel")?.classList.remove("open");
    document.getElementById("sgOverlay")?.classList.remove("active");
  }

  _initCart() {
    document.getElementById("sgCartClose")?.addEventListener("click", () => this._closeCart());
    document.getElementById("sgCheckoutBtn")?.addEventListener("click", () => {
      window.location.href = "checkout.html";
    });
    this.cart.updateBadge();
  }

  // ── Overlay 
  _initOverlay() {
    document.getElementById("sgOverlay")?.addEventListener("click", () => {
      this.search.close();
      this.auth.close();
      this._closeCart();
      this._closeMobileNav();
    });
  }

  _injectFooter() {
    if (document.querySelector(".sg-footer")) return;

    const footer = document.createElement("footer");
    footer.className = "sg-footer";
    footer.innerHTML = `
      <div class="sg-footer-container">
        <!-- Логотип -->
        <div class="sg-footer-col sg-footer-brand">
          <div class="sg-footer-logo-wrap">
            <svg viewBox="0 0 100 100" class="sg-footer-logo-svg" aria-hidden="true">
              <path d="M50 15 L80 25 V55 C80 72 68 85 50 90 C32 85 20 72 20 55 V25 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
              <path d="M50 32 L65 70 M50 32 L35 70 M40 58 H60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="sg-footer-brand-name">ASGARD</span>
        </div>

        <!-- Контакты -->
        <div class="sg-footer-col">
          <h3>Контактные данные</h3>
          <p class="sg-footer-label">Юр. адрес:</p>
          <p class="sg-footer-value">127051, г. Москва, Петровский бульвар, д. 8, стр. 2</p>
          
          <p class="sg-footer-label sg-mt-12">Время работы:</p>
          <p class="sg-footer-value">Пн-Чт: с 09:00 - 18:00<br>Пт: с 09:00 - 16:45<br>Сб-Вс: выходной</p>
        </div>

        <!-- Связь с нами -->
        <div class="sg-footer-col">
          <h3>Связь с нами:</h3>
          <p class="sg-footer-value">
            <a href="mailto:info@asgard-store.ru" class="sg-footer-link">info@asgard-store.ru</a>
          </p>
          <p class="sg-footer-value sg-mt-12">
            <a href="tel:+74991901818" class="sg-footer-link">+7 (499) 190-18-18</a><br>
            <a href="tel:+74956254348" class="sg-footer-link">+7 (495) 625-43-48</a><br>
            <a href="tel:+74956254342" class="sg-footer-link">+7 (495) 625-43-42</a>
          </p>
        </div>
      </div>

      <!-- Нижняя плашка -->
      <div class="sg-footer-bottom">
        <div class="sg-footer-bottom-container">
          <span class="sg-footer-copy">© Все права защищены, 2026</span>
          <a href="#" class="sg-footer-policy">Политика обработки персональных данных</a>
        </div>
      </div>
    `;
    document.body.appendChild(footer);
  }

  // ── Публичный метод: монтируем всё 
  mount() {
    this._injectHTML();
    this._injectBurgerBtn();
    this._upgradeHeaderIcons();
    this._injectFooter();
    this.search.init();
    this.auth.init();
    this._initCart();
    this._initOverlay();
    this._initMobileNav();

    document.addEventListener("openOutfitEditor", () => {
      this.outfitEditor.open();
    });
  }
}
