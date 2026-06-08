import { CatalogPage } from "./CatalogPage.js";

/**
 * ForHimPage — мужской каталог.
 * Наследует CatalogPage, задаёт нужный API-endpoint и контейнер.
 */
class ForHimPage extends CatalogPage {
  get apiEndpoint() { return "/api/mens-wear"; }
  get containerId()  { return "mens-wear-container"; }
}

new ForHimPage().run();
