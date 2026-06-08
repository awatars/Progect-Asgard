import { CatalogPage } from "./CatalogPage.js";

/**
 * ForHerPage — женский каталог.
 * Наследует CatalogPage, задаёт нужный API-endpoint и контейнер.
 */
class ForHerPage extends CatalogPage {
  get apiEndpoint() { return "/api/womens-wear"; }
  get containerId()  { return "womens-wear-container"; }
}

new ForHerPage().run();
