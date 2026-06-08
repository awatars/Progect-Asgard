import { BasePage } from "./BasePage.js";

/**
 * HistoryPage — страница «История бренда».
 * Реализует анимации появления блоков при скролле (IntersectionObserver).
 *
 * Функциональные методы:
 *  - forEach() → навешивание observer на каждый блок
 */
class HistoryPage extends BasePage {
  async init() {
    this._mountCommon();
    this._initScrollAnimations();
  }

  _initScrollAnimations() {
    const storyBlocks = document.querySelectorAll(".story-block");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    // forEach() — наблюдаем за каждым блоком истории
    storyBlocks.forEach((block) => {
      block.classList.add("hidden");
      observer.observe(block);
    });
  }
}

new HistoryPage().run();
