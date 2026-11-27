/**
 * Page Object for the Home page (shown after login).
 *
 * Responsibilities:
 *  - Confirm the home page is ready ("AVAILABLE WORK SUMMARY" / Logout visible)
 *  - Read the logged-in user and the work summary title
 *  - Log out
 *  - Navigate the main menu (Main Menu > Sub Menu > Sub-Sub Menu)
 *  - Verify the title of the page opened from the menu
 *
 * Usage:
 *  - Other page objects create a HomePage and call {@link selectMenu} to reach their screen
 *    (e.g. FeedIGMNumber_Page, PrintECM_page).
 *  - Tests can call the other methods directly for login/logout checks.
 */

import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Logger } from '../utils/LoggerUtils';

export class HomePage extends BasePage {

  // ======================================================
  // Locators

  private readonly eccsPage_Title: Locator;
  private readonly workSummary_Heading: Locator;
  private readonly logout_Button: Locator;
  private readonly loggedInUser_Text: Locator;
  private readonly mainMenu_Locators: Locator;

  // ======================================================
  // Constructor
  /**
   * Builds all locators once so the methods below stay short.
   * Locators are lazy: nothing is searched on the page until an action is performed.
   */

  constructor(page: Page) {
    super(page);

    this.eccsPage_Title = this.page.getByText('ECCS: Express Cargo Clearance System', { exact: true });
    this.workSummary_Heading = this.page.getByText('AVAILABLE WORK SUMMARY', { exact: true });
    this.logout_Button = this.page.getByRole('link', { name: 'Logout' });
    this.loggedInUser_Text = this.page.locator('div.col-lg-4').last();
    this.mainMenu_Locators = this.page.locator('#main-menu-sz > li.nav-item > a.nav-link');
  }

  // ======================================================
  // Methods

  async waitForHomeReady(timeout = 120000): Promise<void> {
    await this.waitForVisible(this.logout_Button, timeout);       //this.logoutButton.waitFor({ state: 'visible', timeout });  // Commented 24/10/2026 Removed expect
  }


  async getLoggedInUserName(): Promise<string> {
    const loggedInText = await this.loggedInUser_Text.textContent();
    return loggedInText
      ?.replace(/\s+/g, " ")
      .replace("Logged In :", "")
      .trim() ?? "";
  }

  async getLogoutButton(): Promise<Locator> {
    return this.logout_Button;
  }

  async logout(): Promise<void> {
    await this.click(this.logout_Button);
  }

  async getWorkSummaryHeading(): Promise<string> {
    return this.getText(this.workSummary_Heading);
  }

  async getECCSPageTitle(): Promise<string> {
    return this.getText(this.eccsPage_Title);
  }

  private async findMenuItem(
    menuLocator: Locator,
    expectedText: string,
    menuName: string): Promise<Locator | null> {

    const count = await menuLocator.count();

    for (let index = 0; index < count; index++) {
      const item = menuLocator.nth(index);
      const text = (await item.textContent())?.trim() ?? '';

      Logger.info(`Checking ${menuName}: ${text}`);

      if (text === expectedText) {
        Logger.info(`${menuName} matched: ${text}`);
        return item;
      }
    }

    return null;
  }

  private async clickNestedMenu(
    menu: Locator,
    expectedSubMenu: string,
    expectedSubSubMenu: string = ''
  ): Promise<void> {
    const subMenuLocators = menu.locator(':scope > ul.dropdown-menu > li > a.dropdown-item');
    const subMenu = await this.findMenuItem(subMenuLocators, expectedSubMenu, 'Sub Menu');

    if (!subMenu) {
      throw new Error(`Sub Menu '${expectedSubMenu}' not found`);
    }

    await subMenu.click();

    if (!expectedSubSubMenu) {
      Logger.info('No Sub Sub Menu required. Sub Menu is the final menu.');
      return;
    }

    const subMenuItem = subMenu.locator('xpath=..');
    const subSubMenuLocators = subMenuItem.locator(':scope > ul.dropdown-menu > li > a.dropdown-item');
    const subSubMenu = await this.findMenuItem(subSubMenuLocators, expectedSubSubMenu, 'Sub Sub Menu');

    if (!subSubMenu) {
      throw new Error(`Sub Sub Menu '${expectedSubSubMenu}' not found`);
    }
    await subSubMenu.click();
  }

  async navigateToMenu(
    expectedMainMenu: string,
    expectedSubMenu: string = '',
    expectedSubSubMenu: string = ''
  ): Promise<void> {
    
    Logger.info(`Expected Main Menu: ${expectedMainMenu}`);
    Logger.info(`Expected Sub Menu: ${expectedSubMenu}`);
    Logger.info(`Expected Sub Sub Menu: ${expectedSubSubMenu}`);

    await this.waitForVisible(this.mainMenu_Locators.first());

    const mainMenu = await this.findMenuItem(this.mainMenu_Locators, expectedMainMenu, 'Main Menu');

    if (!mainMenu) {
      throw new Error(`Main Menu '${expectedMainMenu}' not found`);
    }

    await mainMenu.click();

    const mainMenuItem = mainMenu.locator('xpath=..');
    const subMenuLocators = mainMenuItem.locator(':scope > ul.dropdown-menu > li > a.dropdown-item');
    const subMenuCount = await subMenuLocators.count();

    Logger.info(`Sub Menu Count: ${subMenuCount}`);

    if (subMenuCount === 0) {
      Logger.info(`No Sub Menu available. ${expectedMainMenu} is the final menu.`);
      return;
    }

    if (!expectedSubMenu) {
      Logger.info('No Sub Menu required. Main Menu is the final menu.');
      return;
    }

    await this.clickNestedMenu(mainMenuItem, expectedSubMenu, expectedSubSubMenu);
  }

  async verifyPageTitle(expectedTitle: string): Promise<void> {
    Logger.info(`Validating destination page: ${expectedTitle}`);

    const title = this.page.getByRole('cell', { name: expectedTitle, exact: true });

    await this.waitForVisible(title);

    Logger.info('Destination page validated successfully');
  }
}

