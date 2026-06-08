import { BasePage } from "./BasePage.js";
import { formatPrice } from "../constants/currencies.js";

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

/**
 * ProductPage — страница конкретного товара.
 * Загружает товар по ID из URL, рендерит галерею, размеры, кнопку корзины.
 *
 * Функциональные методы:
 *  - forEach() → размеры, переключение миниатюр
 *  - find()    → выбор активного размера
 */
class ProductPage extends BasePage {
  async init() {
    this._mountCommon();

    const params    = new URLSearchParams(window.location.search);
    const productId = params.get("id");
    const loader    = document.getElementById("pageLoader");
    const page      = document.getElementById("productPage");

    if (!productId) {
      if (loader) loader.innerHTML = '<p style="color:#e53e3e;text-align:center;padding:40px">Товар не найден. <a href="index.html">Вернуться на главную</a></p>';
      return;
    }

    await this._loadProduct(productId, loader, page);
    this._initCurrencySync();
  }

  // ── Загрузка 
  async _loadProduct(id, loader, page) {
    try {
      const res = await fetch(`/api/product/${id}`);
      if (!res.ok) throw new Error("Товар не найден");
      const product = await res.json();

      document.title = `${product.title} — Асгард`;
      this._renderBreadcrumbs(product);
      this._renderGallery(product);
      this._renderInfo(product);
      this._renderSizes(product);
      this._initAddToCart(product);

      if (loader) loader.style.display = "none";
      if (page)   page.style.display   = "grid";
    } catch (err) {
      console.error("Ошибка загрузки товара:", err);
      if (loader) loader.innerHTML = `
        <div style="text-align:center;padding:60px;color:#e53e3e">
          <h2>Товар не найден</h2>
          <p style="margin-top:12px;color:#718096">Возможно, этот товар был удалён или ссылка устарела.</p>
          <a href="index.html" style="display:inline-block;margin-top:24px;padding:12px 32px;
             background:#1a3622;color:#fff;border-radius:4px;text-decoration:none;font-weight:700">
            Вернуться на главную
          </a>
        </div>`;
    }
  }

  _renderBreadcrumbs(product) {
    const catLink = document.getElementById("bcCategory");
    const bcTitle = document.getElementById("bcTitle");
    if (bcTitle) bcTitle.textContent = product.title;
    if (catLink) {
      if (product.category?.includes("мужской"))  { catLink.textContent = "Мужчины"; catLink.href = "forHim.html"; }
      else if (product.category?.includes("женский")) { catLink.textContent = "Женщины"; catLink.href = "forHer.html"; }
      else { catLink.textContent = "Каталог"; catLink.href = "index.html"; }
    }
  }

  _renderGallery(product) {
    const mainImg = document.getElementById("mainProductImage");
    const thumb1  = document.getElementById("thumb1");
    const thumb2  = document.getElementById("thumb2");

    if (mainImg) { mainImg.src = product.image_url; mainImg.alt = product.title; mainImg.style.transition = "opacity 0.2s ease"; }
    if (thumb1)  { thumb1.src = product.image_url; thumb1.alt = product.title + " — вид 1"; }
    if (thumb2) {
      if (product.hover_image_url) { thumb2.src = product.hover_image_url; thumb2.alt = product.title + " — вид 2"; }
      else thumb2.style.display = "none";
    }

    // forEach() — переключение миниатюр
    const thumbs = document.querySelectorAll(".thumb");
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        if (mainImg) {
          mainImg.style.opacity = "0";
          setTimeout(() => { mainImg.src = thumb.src; mainImg.style.opacity = "1"; }, 200);
        }
        thumbs.forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
      });
    });
  }

  _renderInfo(product) {
    const currency = this.currencyDropdown.currentCurrency;
    const rubPrice = parseFloat(product.price);
    const rating   = parseFloat(product.rating) || 5.0;

    document.getElementById("productBrand")?.setAttribute("textContent", product.brand || "Asgard Clothiers");
    const brand = document.getElementById("productBrand");
    if (brand) brand.textContent = product.brand || "Asgard Clothiers";
    const cat = document.getElementById("productCategory");
    if (cat) cat.textContent = product.category || "";
    const title = document.getElementById("productTitle");
    if (title) title.textContent = product.title;

    const stars = document.getElementById("productStars");
    if (stars) stars.textContent = "★".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating));
    const ratingVal = document.getElementById("productRatingValue");
    if (ratingVal) ratingVal.textContent = rating.toFixed(1);

    const priceEl = document.getElementById("productPrice");
    if (priceEl) { priceEl.dataset.priceRub = rubPrice; priceEl.textContent = formatPrice(rubPrice, currency); }

    const desc = document.getElementById("productDescription");
    if (desc) desc.textContent = product.description || "Стильная вещь в духе Old Money. Премиальное качество от Asgard Clothiers.";
  }

  _renderSizes(product) {
    const sizeGrid = document.getElementById("sizeGrid");
    if (!sizeGrid) return;
    const productSize = product.size;

    // forEach() — создаём кнопки для каждого размера
    ALL_SIZES.forEach((size) => {
      const btn = document.createElement("button");
      btn.className = "size-btn";
      btn.textContent = size;
      if (size === productSize) {
        btn.classList.add("size-selected");
        btn.addEventListener("click", () => {
          document.querySelectorAll(".size-btn").forEach((b) => b.classList.remove("size-selected"));
          btn.classList.add("size-selected");
        });
      } else {
        btn.classList.add("size-unavailable");
      }
      sizeGrid.appendChild(btn);
    });
  }

  _initAddToCart(product) {
    const addBtn = document.getElementById("addToCartBtn");
    if (!addBtn) return;

    addBtn.addEventListener("click", () => {
      this.cart.addItem({
        id:        product.id,
        title:     product.title,
        category:  product.category,
        price:     product.price,
        image_url: product.image_url,
      });
      this._showToast(`«${product.title}» добавлен в корзину!`);
      addBtn.textContent   = "✓ Добавлено!";
      addBtn.style.background = "#24492e";
      setTimeout(() => { addBtn.textContent = "Добавить в корзину"; addBtn.style.background = ""; }, 2000);
    });
  }

  _showToast(message) {
    let toast = document.querySelector(".cart-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "cart-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = "✓ " + message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
  }

  _initCurrencySync() {
    // CurrencyDropdown уже инициализирован в BasePage._mountCommon()
    // onCurrencyChange() в BasePage обновит .product-price[data-price-rub]
  }
}

new ProductPage().run();
