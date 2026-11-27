import { Page } from '@playwright/test';

import { BasePage } from '../pages/BasePage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { FileECM_DOC_Page } from '../pages/courierPages/ImportPages/FileECM_DOC_Page';
import { FeedIGMNumber_Page } from '../pages/courierPages/ImportPages/FeedIGMNumber_Page';
import { PrintECM_page } from '../pages/courierPages/ImportPages/PrintECM_Page';
import { FileCBEXI_Page } from '../pages/courierPages/ImportPages/FileCBEXI_Page';
import { FileECM_NONDOC_Page } from '../pages/courierPages/ImportPages/FileECM_NONDOC_Page';
import { FileCBEXII_Page} from '../pages/courierPages/ImportPages/FileCBEXII_Page';
//import { MenuPage } from '../pages/MenuPage';

/**
 * Central place to get every Page Object used in a test.
 *
 * Responsibilities:
 *  - Hold the single Playwright `page` shared by all page objects
 *  - Create each page object only when it is first requested (lazy creation)
 *  - Return the same instance on every later call, so a test works with one object per page
 *
 * Usage:
 *  - Create one manager per test (usually in a fixture) and ask it for pages:
 *      const pom = new PageObjectsManager(page);
 *      await pom.getLoginPage().login(username, password);
 *      await pom.getFeedIGMNumberPage().feedIGMNumber(ecmNumber);
 *  - To add a new page: import it, add a private optional field, and add a getter that
 *    follows the same pattern as the ones below.
 */

export class PageObjectsManager {

  // The Playwright page shared by every page object created by this manager
  private readonly page: Page;

  // ======================================================
  // Page object instances
  // Optional (?) because each one stays undefined until its getter is called for the first time.

  private basePage?: BasePage;
  private loginPage?: LoginPage;
  //private menuPage?: MenuPage;
  private homePage?: HomePage;
  private fileECMDOCPage?: FileECM_DOC_Page;
  private fileECMNONDOCPage?: FileECM_NONDOC_Page;
  private feedIGMNumberPage?: FeedIGMNumber_Page;
  private printECMPage?: PrintECM_page;
  private fileCBEXIPage?: FileCBEXI_Page;
  private fileCBEXIIPage?: FileCBEXII_Page;

  // ======================================================
  // Constructor

  constructor(page: Page) {
    this.page = page;
  }

  // ======================================================
  // Getters
  // Each getter below follows the same pattern: create the page object on first use,
  // then keep returning that same instance.
 
  // Returns the raw Playwright page (for steps that are not part of any page object).

  getPage(): Page {
    return this.page;
  }

  getBasePage(): BasePage {
    if (!this.basePage) {
      this.basePage = new BasePage(this.page);
    }
    return this.basePage;
  }

  getLoginPage(): LoginPage {
    if (!this.loginPage) {
      this.loginPage = new LoginPage(this.page);
    }
    return this.loginPage;
  }

  /*
  getMenuPage(): MenuPage {
    if (!this.menuPage) {
      this.menuPage = new MenuPage(this.page);
    }
    return this.menuPage;
  }
    */

  getHomePage(): HomePage {
    if (!this.homePage) {
      this.homePage = new HomePage(this.page);
    }
    return this.homePage;
  }

  getFileECMDOCPage(): FileECM_DOC_Page {
    if (!this.fileECMDOCPage) {
      this.fileECMDOCPage = new FileECM_DOC_Page(this.page);
    }
    return this.fileECMDOCPage;
  }

  getFileECMNONDOCPage(): FileECM_NONDOC_Page {
    if (!this.fileECMNONDOCPage) {
      this.fileECMNONDOCPage = new FileECM_NONDOC_Page(this.page);
    }
    return this.fileECMNONDOCPage;
  }


  getFeedIGMNumberPage(): FeedIGMNumber_Page {
    if (!this.feedIGMNumberPage) {
      this.feedIGMNumberPage = new FeedIGMNumber_Page(this.page);
    }
    return this.feedIGMNumberPage;
  }

  getPrintECMPage(): PrintECM_page {
    if (!this.printECMPage) {
      this.printECMPage = new PrintECM_page(this.page);
    }
    return this.printECMPage;
  }

  getFileCBEXIPage(): FileCBEXI_Page {
    if (!this.fileCBEXIPage) {
      this.fileCBEXIPage = new FileCBEXI_Page(this.page);
    }
    return this.fileCBEXIPage;
  }

  getFileCBEXIIPage(): FileCBEXII_Page {
    if(!this.fileCBEXIIPage) {
      this.fileCBEXIIPage = new FileCBEXII_Page(this.page);
    }
    return this.fileCBEXIIPage;
  }
}