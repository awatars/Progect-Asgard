/**
 * AuthComponent — управляет модальным окном авторизации/регистрации.
 */
export class AuthComponent {
  // ── Модал 
  open() {
    const modal = document.getElementById("sgAuthModal");
    const overlay = document.getElementById("sgOverlay");
    if (modal) modal.classList.add("open");
    if (overlay) overlay.classList.add("active");
  }

  close() {
    const modal = document.getElementById("sgAuthModal");
    if (modal) modal.classList.remove("open");
    // Overlay закрывается через SharedUI (мог быть открыт другой элемент)
    const overlay = document.getElementById("sgOverlay");
    if (overlay) overlay.classList.remove("active");
  }

  // ── Вкладки
  showLogin() {
    document.getElementById("sgLoginForm")?.classList.remove("hidden");
    document.getElementById("sgRegisterForm")?.classList.remove("visible");
    document.getElementById("sgTabLogin")?.classList.add("active");
    document.getElementById("sgTabRegister")?.classList.remove("active");
  }

  showRegister() {
    document.getElementById("sgLoginForm")?.classList.add("hidden");
    document.getElementById("sgRegisterForm")?.classList.add("visible");
    document.getElementById("sgTabLogin")?.classList.remove("active");
    document.getElementById("sgTabRegister")?.classList.add("active");
  }

  // ── Уведомление 
  _notify(text, type = "info") {
    let el = document.querySelector(".sg-auth-notification");
    if (!el) {
      el = document.createElement("div");
      el.className = "sg-auth-notification";
      el.style.cssText = `
        position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
        padding:12px 24px;border-radius:12px;font-size:14px;font-weight:600;
        color:#fff;z-index:10000;box-shadow:0 8px 24px rgba(0,0,0,.15);
        transition:opacity .3s;font-family:'Work Sans',sans-serif;`;
      document.body.appendChild(el);
    }
    el.style.background = type === "success" ? "#1a3622" : type === "error" ? "#c0392b" : "#333";
    el.textContent = text;
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = "0"; }, 3000);
  }

  // ── Инициализация 
  init() {
    // Закрыть
    document.getElementById("sgAuthClose")?.addEventListener("click", () => this.close());

    // Переключение вкладок
    document.getElementById("sgToRegister")?.addEventListener("click", () => this.showRegister());
    document.getElementById("sgToLogin")?.addEventListener("click", () => this.showLogin());
    document.getElementById("sgTabLogin")?.addEventListener("click", () => this.showLogin());
    document.getElementById("sgTabRegister")?.addEventListener("click", () => this.showRegister());

    // Вход
    document.getElementById("sgLoginBtn")?.addEventListener("click", () => {
      const email = document.getElementById("sgLoginEmail")?.value.trim();
      if (!email) { this._notify("Введите e-mail", "error"); return; }
      this._notify(`✅ Добро пожаловать, ${email}!`, "success");
      this.close();
    });

    // Регистрация
    document.getElementById("sgRegBtn")?.addEventListener("click", () => {
      const name  = document.getElementById("sgRegName")?.value.trim();
      const email = document.getElementById("sgRegEmail")?.value.trim();
      const pass  = document.getElementById("sgRegPassword")?.value;
      const pass2 = document.getElementById("sgRegPassword2")?.value;
      if (!name || !email || !pass) { this._notify("Заполните все поля", "error"); return; }
      if (pass !== pass2) { this._notify("Пароли не совпадают", "error"); return; }
      if (pass.length < 6) { this._notify("Пароль должен быть минимум 6 символов", "error"); return; }
      this._notify(`✅ Аккаунт создан, ${name}!`, "success");
      this.close();
    });
  }
}
