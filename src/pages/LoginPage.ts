/**
 * Page Object for the Login screen, including the OTP step.
 *
 * Responsibilities:
 *  - Open the login URL
 *  - Enter the username and password and click Login
 *  - Wait for the "OTP has been sent" message
 *  - Enter the OTP manualy and validate it
 *
 * Usage:
 *  - Login is a two-stage flow, so a test calls both methods in order:
 *      1. {@link login}            -> username + password + Login click
 *      2. {@link completeOTPLogin} -> wait for the OTP message, enter the OTP, validate
 *  - Or call the individual methods for step-level control in a test.
 *  - After the OTP is validated, use HomePage.waitForHomeReady() to confirm the login worked.
 */

import { Locator, Page } from '@playwright/test';
import { routes } from '../constants/routes';
import { BasePage } from './BasePage';
import { Logger } from '../utils/LoggerUtils';


export class LoginPage extends BasePage {

  // ======================================================
  // Locators

  private readonly username_Input: Locator;
  private readonly password_Input: Locator;
  private readonly login_Button: Locator;

  private readonly otp_Input: Locator;
  private readonly otpSent_Message: Locator;
  private readonly verifyOTP_Button: Locator;

  // ======================================================
  // Constructor
  /**
   * Builds all locators once so the methods below stay short.
   * Locators are lazy: nothing is searched on the page until an action is performed.
   * Fields are found by their accessible name; /.../i makes the match case-insensitive.
   */

  constructor(page: Page) {
    super(page);

    this.username_Input = this.page.getByRole('textbox', { name: /username/i });
    this.password_Input = this.page.getByRole('textbox', { name: /password/i });
    this.login_Button = this.page.getByRole('button', { name: /login/i });
    this.otp_Input = this.page.getByRole('textbox', { name: 'Enter OTP' });
    this.otpSent_Message = this.page.getByText('OTP has been sent on');
    this.verifyOTP_Button = this.page.getByRole('button', { name: 'Validate OTP' });
  }

  // ======================================================
  // Methods

  async openLoginPage(): Promise<void> {
    Logger.info('Opening login page');
    await this.navigateTo(routes.login);
  }

  async enterUsername(username: string): Promise<void> {
    await this.waitForVisible(this.username_Input);
    await this.fill(this.username_Input, username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.waitForVisible(this.password_Input);
    await this.fill(this.password_Input, password);
  }

  async submitLogin(): Promise<void> {
    await this.login_Button.click({ noWaitAfter: true });
  }

  async waitForOTPSentMessage(): Promise<void> {
    await this.waitForVisible(this.otpSent_Message);
  }

  async enterOTP(otp: string): Promise<void> {
    await this.fill(this.otp_Input, otp);
  }

  async clickVerifyOTPButton(): Promise<void> {
    await this.click(this.verifyOTP_Button);
  }

  async login(username: string, password: string): Promise<void> {
    await this.openLoginPage();
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.submitLogin();
  }

  async completeOTPLogin(otp: string): Promise<void> {
    await this.waitForOTPSentMessage();
    await this.enterOTP(otp);
    await this.clickVerifyOTPButton();
  }
}