/**
 * OutfitEditor — компонент "Посмотреть совместимость".
 * Отображает товары из корзины на 2D-манекене, распределяя их по зонам
 * (голова, туловище, ноги, ступни) на основе категории товара.
 *
 * Категории из БД:
 *  - "мужской топ" / "женский топ"  → зона ТУЛОВИЩЕ
 *  - "мужской низ" / "женский низ"  → зона НОГИ
 */
export class OutfitEditor {
  constructor(cartComponent) {
    this.cart = cartComponent;
    this._overlay = null;

    // Индексы текущего активного товара в каждой зоне (для carousel)
    this._slotIndexes = {
      head:   0,
      torso:  0,
      legs:   0,
      feet:   0,
    };
  }

  // ── Зональная логика 

  /**
   * Определяет зону манекена по категории товара.
   * @param {string} category
   * @returns {'head'|'torso'|'legs'|'feet'|null}
   */
  _getZone(category) {
    const cat = (category || "").toLowerCase();
    if (cat.includes("топ"))   return "torso";
    if (cat.includes("низ"))   return "legs";
    if (cat.includes("голов")) return "head";
    if (cat.includes("обувь") || cat.includes("ступн")) return "feet";
    return null;
  }

  /**
   * Группирует товары корзины по зонам манекена.
   * @returns {{ head: [], torso: [], legs: [], feet: [] }}
   */
  _groupByZone() {
    const groups = { head: [], torso: [], legs: [], feet: [] };
    this.cart.getCart().forEach((item) => {
      const zone = this._getZone(item.category);
      if (zone) {
        // При qty > 1 добавляем товар qty раз
        const count = item.qty || 1;
        for (let i = 0; i < count; i++) {
          groups[zone].push(item);
        }
      }
    });
    return groups;
  }

  // ── SVG Манекен 

  /**
   * Строит SVG-манекен с четырьмя зонами.
   * @param {{ head: [], torso: [], legs: [], feet: [] }} groups
   * @returns {string} HTML-строка SVG
   */
  _buildMannequinSVG(groups) {
    // Цвета сайта из :root
    const fillActive   = "#f0f7f0";           // активная зона (светло-зелёная)
    const fillInactive = "#e8edf2";           // неактивная зона (glacier)
    const strokeActive = "#1a3622";           // бренд зелёный
    const strokeInact  = "#c8d0da";           // серый контур
    const swActive     = "1.5";
    const swInact      = "1";
    const labelActive  = "#1a3622";
    const labelInact   = "#a0aec0";

    const fill   = (z) => groups[z].length ? fillActive   : fillInactive;
    const stroke = (z) => groups[z].length ? strokeActive : strokeInact;
    const sw     = (z) => groups[z].length ? swActive     : swInact;
    const label  = (z) => groups[z].length ? labelActive  : labelInact;

    const previewImg = (zone, x, y, w, h) => {
      const items = groups[zone];
      if (!items.length) return "";
      const item = items[this._slotIndexes[zone] % items.length];
      return `
        <image
          href="${item.image_url}"
          x="${x}" y="${y}" width="${w}" height="${h}"
          preserveAspectRatio="xMidYMid slice"
          clip-path="url(#clip-${zone})"
          style="opacity:0.85"
        />`;
    };

    return `
      <svg class="oe-mannequin-svg" viewBox="0 0 200 430" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="clip-head">
            <ellipse cx="100" cy="38" rx="26" ry="30"/>
          </clipPath>
          <clipPath id="clip-torso">
            <path d="M70 78 C62 78 50 86 46 98 L42 172 L158 172 L154 98 C150 86 138 78 130 78 L118 74 C112 71 106 69 100 69 C94 69 88 71 82 74 Z"/>
          </clipPath>
          <clipPath id="clip-legs">
            <path d="M60 174 L60 294 Q60 304 70 304 L92 304 Q100 304 100 296 Q100 304 108 304 L130 304 Q140 304 140 294 L140 174 Z"/>
          </clipPath>
          <clipPath id="clip-feet">
            <path d="M60 306 L60 338 Q58 352 74 355 L94 355 Q100 353 100 346 Q100 353 106 355 L126 355 Q142 352 140 338 L140 306 Z"/>
          </clipPath>
        </defs>

        <!-- ─ ГОЛОВА ─ -->
        <g>
          <!-- голова -->
          <ellipse cx="100" cy="38" rx="26" ry="30"
            fill="${fill("head")}" stroke="${stroke("head")}" stroke-width="${sw("head")}"/>
          ${previewImg("head", 74, 8, 52, 60)}
          <!-- шея -->
          <rect x="90" y="66" width="20" height="14" rx="5"
            fill="${fill("torso")}" stroke="${stroke("torso")}" stroke-width="${sw("torso")}"/>
          <!-- метка -->
          <text x="100" y="5" text-anchor="middle" font-size="6.5"
            fill="${label("head")}" font-family="sans-serif" letter-spacing="1.2"
            font-weight="700">ГОЛОВА</text>
        </g>

        <!-- ─ ТУЛОВИЩЕ ─ -->
        <g>
          <!-- тело -->
          <path d="M70 78 C62 78 50 86 46 98 L42 172 L158 172 L154 98 C150 86 138 78 130 78 L118 74 C112 71 106 69 100 69 C94 69 88 71 82 74 Z"
            fill="${fill("torso")}" stroke="${stroke("torso")}" stroke-width="${sw("torso")}"/>
          ${previewImg("torso", 46, 70, 108, 102)}
          <!-- левая рука -->
          <path d="M46 98 C38 106 32 126 36 150 C38 160 44 165 50 162 L54 148 C50 138 48 122 52 110 Z"
            fill="${fill("torso")}" stroke="${stroke("torso")}" stroke-width="${sw("torso")}"/>
          <!-- правая рука -->
          <path d="M154 98 C162 106 168 126 164 150 C162 160 156 165 150 162 L146 148 C150 138 152 122 148 110 Z"
            fill="${fill("torso")}" stroke="${stroke("torso")}" stroke-width="${sw("torso")}"/>
          <!-- метка -->
          <text x="100" y="131" text-anchor="middle" font-size="6.5"
            fill="${label("torso")}" font-family="sans-serif" letter-spacing="1.2"
            font-weight="700">ТУЛОВИЩЕ</text>
        </g>

        <!-- ─ НОГИ ─ -->
        <g>
          <path d="M60 174 L60 294 Q60 304 70 304 L92 304 Q100 304 100 296 Q100 304 108 304 L130 304 Q140 304 140 294 L140 174 Z"
            fill="${fill("legs")}" stroke="${stroke("legs")}" stroke-width="${sw("legs")}"/>
          ${previewImg("legs", 60, 174, 80, 130)}
          <!-- разделитель ног -->
          <line x1="100" y1="174" x2="100" y2="304"
            stroke="${stroke("legs")}" stroke-width="0.7" stroke-dasharray="3,4" opacity="0.6"/>
          <!-- метка -->
          <text x="100" y="248" text-anchor="middle" font-size="6.5"
            fill="${label("legs")}" font-family="sans-serif" letter-spacing="1.2"
            font-weight="700">НОГИ</text>
        </g>

        <!-- ─ СТУПНИ ─ -->
        <g>
          <path d="M60 306 L60 338 Q58 352 74 355 L94 355 Q100 353 100 346 Q100 353 106 355 L126 355 Q142 352 140 338 L140 306 Z"
            fill="${fill("feet")}" stroke="${stroke("feet")}" stroke-width="${sw("feet")}"/>
          ${previewImg("feet", 60, 304, 80, 52)}
          <!-- разделитель -->
          <line x1="100" y1="306" x2="100" y2="355"
            stroke="${stroke("feet")}" stroke-width="0.7" stroke-dasharray="3,4" opacity="0.6"/>
          <!-- метка -->
          <text x="100" y="374" text-anchor="middle" font-size="6.5"
            fill="${label("feet")}" font-family="sans-serif" letter-spacing="1.2"
            font-weight="700">СТУПНИ</text>
        </g>
      </svg>`;
  }

  // ── Рендер слотов 

  /**
   * Строит HTML одного слота (зоны) в правой панели.
   * @param {'head'|'torso'|'legs'|'feet'} zone
   * @param {string} label
   * @param {number} number
   * @param {Array} items
   * @returns {string}
   */
  _buildSlotHTML(zone, label, number, items) {
    const hasItem = items.length > 0;
    const idx = this._slotIndexes[zone] % (items.length || 1);
    const current = items[idx];

    let contentHTML;
    if (!hasItem) {
      contentHTML = `
        <div class="oe-slot-empty">
          <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
          Ничего не добавлено
        </div>`;
    } else if (items.length === 1) {
      contentHTML = this._buildItemCardHTML(current);
    } else {
      contentHTML = `
        <div class="oe-carousel">
          ${this._buildItemCardHTML(current)}
          <div class="oe-carousel-controls">
            <button class="oe-arrow" data-zone="${zone}" data-dir="-1" title="Предыдущий">‹</button>
            <span class="oe-carousel-counter">${idx + 1} из ${items.length}</span>
            <button class="oe-arrow" data-zone="${zone}" data-dir="1" title="Следующий">›</button>
          </div>
        </div>`;
    }

    return `
      <div class="oe-slot ${hasItem ? 'active' : ''}" data-zone="${zone}">
        <div class="oe-slot-header">
          <span class="oe-slot-number">${number}</span>
          <span class="oe-slot-name">${label}</span>
          ${hasItem ? `<span class="oe-slot-count">${items.length} шт.</span>` : ""}
        </div>
        <div class="oe-slot-content">
          ${contentHTML}
        </div>
      </div>`;
  }

  /**
   * Строит HTML карточки конкретного товара.
   * @param {Object} item
   * @returns {string}
   */
  _buildItemCardHTML(item) {
    return `
      <div class="oe-item-card" data-id="${item.id}">
        <img class="oe-item-img" src="${item.image_url}" alt="${item.title}"
             onerror="this.style.background='#f0f4f8'"/>
        <div class="oe-item-info">
          <div class="oe-item-title">${item.title}</div>
          <div class="oe-item-cat">${item.category}</div>
          <span class="oe-item-badge">✓ В образе</span>
        </div>
        <button class="oe-remove-btn" data-id="${item.id}" title="Убрать из корзины">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>`;
  }

  // ── Основной рендер ───────────────────────────────────────────────────────

  /**
   * Перестраивает содержимое модала с текущими данными корзины и индексами.
   */
  _render() {
    if (!this._overlay) return;
    const groups = this._groupByZone();

    // Обновляем SVG манекена
    const mannequinWrap = this._overlay.querySelector(".oe-mannequin-panel");
    if (mannequinWrap) {
      mannequinWrap.innerHTML =
        `<p class="oe-mannequin-label">ВАШИ ВЕЩИ НА МАНЕКЕНЕ</p>` +
        this._buildMannequinSVG(groups);
    }

    // Обновляем слоты
    const slotsWrap = this._overlay.querySelector(".oe-items-panel");
    if (slotsWrap) {
      slotsWrap.innerHTML = [
        this._buildSlotHTML("head",  "Голова",    1, groups.head),
        this._buildSlotHTML("torso", "Туловище",  2, groups.torso),
        this._buildSlotHTML("legs",  "Ноги",      3, groups.legs),
        this._buildSlotHTML("feet",  "Ступни",    4, groups.feet),
      ].join("");

      // Привязываем стрелки карусели
      slotsWrap.querySelectorAll(".oe-arrow").forEach((btn) => {
        btn.addEventListener("click", () => {
          const zone  = btn.dataset.zone;
          const dir   = parseInt(btn.dataset.dir);
          const count = groups[zone].length;
          if (!count) return;
          this._slotIndexes[zone] = (this._slotIndexes[zone] + dir + count) % count;
          this._render();
        });
      });

      // Привязываем кнопки удаления товара
      slotsWrap.querySelectorAll(".oe-remove-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = parseInt(btn.dataset.id);
          this.cart.removeItem(id);
          // Сбрасываем индексы каруселей
          this._slotIndexes = { head: 0, torso: 0, legs: 0, feet: 0 };
          // Если товаров осталось менее 2 — закрываем редактор
          const totalQty = this.cart.getCart().reduce((s, i) => s + (i.qty || 1), 0);
          if (totalQty < 2) {
            this.close();
          } else {
            this._render();
          }
        });
      });
    }
  }

  // ── DOM-сборка модала 

  /**
   * Создаёт и монтирует overlay с модальным окном в <body>.
   */
  _buildModal() {
    if (document.getElementById("oeOverlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "oe-overlay";
    overlay.id = "oeOverlay";
    overlay.innerHTML = `
      <div class="oe-modal" role="dialog" aria-modal="true" aria-label="Редактор образа">

        <!-- Header -->
        <div class="oe-header">
          <div class="oe-header-left">
            <div class="oe-header-icon">
              <svg viewBox="0 0 24 24">
                <path d="M12 2C9 2 7 4 7 7v1H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V10a2 2 0 00-2-2h-2V7c0-3-2-5-5-5z"/>
                <circle cx="12" cy="15" r="2"/>
              </svg>
            </div>
            <div>
              <div class="oe-title">Ваш образ</div>
              <div class="oe-subtitle">Проверьте совместимость выбранных вещей</div>
            </div>
          </div>
          <button class="oe-close-btn" id="oeClose" title="Закрыть">✕</button>
        </div>

        <!-- Body -->
        <div class="oe-body">
          <div class="oe-mannequin-panel"></div>
          <div class="oe-items-panel"></div>
        </div>

        <!-- Footer -->
        <div class="oe-footer">
          <button class="oe-btn oe-btn-ghost" id="oeBackToShop">
            <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
            Вернуться в магазин
          </button>
          <button class="oe-btn oe-btn-primary" id="oeGoCheckout">
            Перейти к покупке
            <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>

      </div>`;

    document.body.appendChild(overlay);
    this._overlay = overlay;

    // Закрытие
    overlay.querySelector("#oeClose").addEventListener("click", () => this.close());
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.close();
    });

    // «Вернуться в магазин» — просто закрываем редактор образа,
    // пользователь уже находится на нужной странице
    overlay.querySelector("#oeBackToShop").addEventListener("click", () => {
      this.close();
    });

    // «Перейти к покупке»
    overlay.querySelector("#oeGoCheckout").addEventListener("click", () => {
      this.close();
      window.location.href = "checkout.html";
    });

    // ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.close();
    });
  }

  // ── Публичный API 

  /**
   * Открывает редактор образа.
   */
  open() {
    this._slotIndexes = { head: 0, torso: 0, legs: 0, feet: 0 };
    this._buildModal();
    this._render();
    requestAnimationFrame(() => {
      this._overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  }

  /**
   * Закрывает редактор образа.
   */
  close() {
    if (!this._overlay) return;
    this._overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  /**
   * Возвращает true если в корзине есть хотя бы 2 РАЗНЫХ товара
   * (или один с qty >= 2), которые можно отобразить на манекене.
   * @returns {boolean}
   */
  canShow() {
    const cart = this.cart.getCart();
    const totalQty = cart.reduce((sum, i) => sum + (i.qty || 1), 0);
    if (totalQty < 2) return false;
    // Проверяем: есть ли хотя бы один товар, у которого определена зона
    const zonable = cart.some((item) => this._getZone(item.category) !== null);
    return zonable;
  }
}
