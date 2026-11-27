/**
 * Base class for all Page Objects.
 *
 * Responsibilities:
 *  - Hold the Playwright `page` shared by every page object
 *  - Provide the page-level helpers (navigate, get URL, get title)
 *  - Provide thin wrappers for common element actions (fill, click, hover, select, read text)
 *  - Provide common wait helpers (visible, load state)
 *
 * Usage:
 *  - Extend this class in each page object (e.g. `class FeedIGMNumber_Page extends BasePage`)
 *    and call the protected helpers from its methods.
 *  - Keeping the actions here means any change (logging, retries, default timeouts)
 *    is made in one place for every page.
 */

import { Locator, Page } from '@playwright/test';

export class BasePage {

  // ======================================================
  // Constructor
  /**
   * `protected readonly` makes `this.page` available to subclasses and
   * stops it from being reassigned.
   *
   * @param page Playwright page used by all the actions below.
   */

  constructor(protected readonly page: Page) { }

  // Page-level methods (public: can be called directly from a test)

  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async getURL(): Promise<string> {
    return this.page.url();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  // ======================================================
  // Element actions (protected: for use inside page objects only)

  protected async fill(locator: Locator, value: string): Promise<void> {
    await locator.fill(value);
  }

  protected async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  protected async hover(locator: Locator): Promise<void> {
    await locator.hover();
  }

  protected async selectOption(locator: Locator, value: string | string[]): Promise<void> {
    await locator.selectOption(value);
  }

  protected async getText(locator: Locator): Promise<string> {
    return (await locator.textContent())?.trim() ?? '';
  }

  protected async waitForVisible(locator: Locator, timeout = 15000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  protected async waitForLoadState(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
