/**
 * Page Object for the "Print ECM" screen (Courier module).
 *
 * Responsibilities:
 *  - Navigate to the screen through the menu
 *  - Fill the search criteria (from/to date, airlines, flight number, ECM reference number)
 *  - Search / reset the results
 *  - Read the status of an ECM from the results table
 *
 * Usage:
 *  - Call {@link printECM} to navigate, fill the criteria and search in one go, or
 *  - call the individual methods for step-level control in a test.
 *
 * Note: {@link getECMStatus} is not part of {@link printECM}. Call it after the
 * search so the results table is populated.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { HomePage } from "../../HomePage";
import { menuSelectionData } from '../../../test-data/courier/menuSelectionData';
import { printECMData } from '../../../test-data/courier/printECMData';
import { Logger } from '../../../utils/LoggerUtils';
import { TableUtils } from '../../../utils/TableUtils';


export class PrintECM_page extends BasePage {

    // Page Objects
    private readonly homePage: HomePage;

    // Menu Selection
    private readonly mainMenu: string = menuSelectionData.printECM.mainMenu;
    private readonly subMenu: string = menuSelectionData.printECM.subMenu;

    // Constants

    // Column indexes of the ECM results table (0-based; column 0 is not used here)
    private static readonly COL_ECM_NUMBER = 1;
    private static readonly COL_FLIGHT_NUMBER = 2;
    private static readonly COL_ECM_DATE = 3;
    private static readonly COL_STATUS = 4;
    private static readonly COL_ECM_AMENDMENT_REMARKS = 5;

    // Page Locators
    private readonly search_Heading: Locator;
    private readonly fromDate_Input: Locator;
    private readonly toDate_Input: Locator;
    private readonly airlines_Dropdown?: Locator;
    private readonly flightNumber_Dropdown?: Locator;
    private readonly ecmReferenceNumber_Input?: Locator;
    private readonly search_Button: Locator;
    private readonly reset_Button: Locator;

    private readonly printECMTableBody: Locator;

    // Constructor
    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);

        this.search_Heading = this.page.getByText('SEARCH CRITERION');
        this.fromDate_Input = this.page.getByRole('textbox').first();
        this.toDate_Input = this.page.getByRole('textbox').nth(1);
        this.airlines_Dropdown = this.page.getByRole('combobox').first();
        this.flightNumber_Dropdown = this.page.getByRole('combobox').last();
        this.ecmReferenceNumber_Input = this.page.getByRole('textbox').last();
        this.search_Button = this.page.locator('a[href*="getECMList.do"]');
        this.reset_Button = this.page.getByAltText('Clear');

        this.printECMTableBody = this.page.locator("table").nth(2).locator("tbody");
    }

    // Methods

    async navigateToPrintECMScreen(): Promise<void> {
        Logger.info(`Selecting Menu: ${this.mainMenu} > ${this.subMenu}.`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu);
    }

    async enterFromDate(): Promise<void> {
        Logger.info(`Entering From Date ${printECMData.fromDate}.`);
        await this.fill(this.fromDate_Input, printECMData.fromDate);
    }

    async enterToDate(): Promise<void> {
        Logger.info(`Entering To Date ${printECMData.toDate}`);
        await this.fill(this.toDate_Input, printECMData.toDate);
    }

    async selectAirlines(): Promise<void> {
        Logger.info(`Selecting Airlines: ${printECMData.airlines}`);

        if (!this.airlines_Dropdown) {
            Logger.warn('Airlines is not available.');
            return;
        } else {
            await this.selectOption(this.airlines_Dropdown, printECMData.airlines);
            Logger.success(`Airlines ${printECMData.airlines} selected successfully.`);
        }
    }

    async selectFlightNumber(): Promise<void> {
        Logger.info(`Selecting Flight Number: ${printECMData.flightNumber}`);

        if (!this.flightNumber_Dropdown) {
            Logger.warn(`Flight Number is not available`);
            return;
        } else {
            await this.selectOption(this.flightNumber_Dropdown, printECMData.flightNumber);
            Logger.success(`Flight Number ${printECMData.flightNumber} selected successfully.`);
        }
    }

    async enterECMReferenceNumber(ecmNumber: any): Promise<void> {
        Logger.info(`Entering ECM Reference Number: ${ecmNumber}`);

        if (!this.ecmReferenceNumber_Input) {
            Logger.warn(`ECM Reference Number is not available`);
            return;

        } else {
            await this.fill(this.ecmReferenceNumber_Input, ecmNumber);
            Logger.success(`ECM Reference Number: ${ecmNumber} entered successfully`)
        }
    }

    async searchEcm(): Promise<void> {
        Logger.info(`Clicking on Search button`);
        await this.click(this.search_Button);
    }

    async resetPrintEcm(): Promise<void> {
        Logger.info(`Clicking on Reset button`);
        await this.click(this.reset_Button);
    }

    async verifyEcmNumberInTable(ecmNumber: string): Promise<string> {
        const ecmNum = await TableUtils.getCellValue(this.printECMTableBody, ecmNumber, PrintECM_page.COL_ECM_NUMBER); //this.getColumnValue(ecmNumber, FileCBEXI_Page.COL_ECM_NUMBER, 'ECM Number');
        Logger.info(`Fetched ECM Number: ${ecmNum}`);
        return ecmNum;
    }

    async verifyFlightNumberInTable(ecmNumber: string): Promise<string> {
        const flightNum = await TableUtils.getCellValue(this.printECMTableBody, ecmNumber, PrintECM_page.COL_FLIGHT_NUMBER); //this.getColumnValue(ecmNumber, FileCBEXI_Page.COL_FLIGHT_NUMBER, 'Flight Number');
        Logger.info(`Fetched Flight Number: ${flightNum}`);
        return flightNum;
    }

    async verifyEcmDateInTable(ecmNumber: string): Promise<string> {
        const ecmDate = await TableUtils.getCellValue(this.printECMTableBody, ecmNumber, PrintECM_page.COL_ECM_DATE);
        Logger.info(`Fetched ECM Date: ${ecmDate}`);
        return ecmDate;
    }

    async verifyStatusInTable(ecmNumber: string): Promise<string> {
        const status = await TableUtils.getCellValue(this.printECMTableBody, ecmNumber, PrintECM_page.COL_STATUS);
        Logger.info(`Fetched Status: ${status}`);
        return status;
    }

    async openEcmReferenceNumber(ecmNumber: string): Promise<void> {
        Logger.info(`Clicking on ECM Number Hyperlink: ${ecmNumber}`);
        await TableUtils.clickLinkInRow(this.printECMTableBody, ecmNumber, PrintECM_page.COL_ECM_NUMBER);
    }

    // ***** End-to-end flow *****

    /*
     * Runs the Print ECM search flow for one ECM:
     *  1. Navigate to the screen 
     *  2. Enter the from/to dates
     *  3. Select airlines and flight number
     *  4. Enter the ECM reference number
     *  5. Click Search
     *
     * @param ecmNumber ECM reference number to search for.
     *
     * NOTE: this only runs the search. Call getECMStatus(ecmNumber) afterwards
     * to read the status from the results table.
     */

    async printECM(ecmNumber: string): Promise<void> {
        Logger.info(`Print ECM started for ECM: ${ecmNumber}`);

        await this.navigateToPrintECMScreen();
        await this.enterFromDate();
        await this.enterToDate();
        await this.selectAirlines();
        await this.selectFlightNumber();
        await this.enterECMReferenceNumber(ecmNumber);
        await this.searchEcm();
        await this.verifyEcmNumberInTable(ecmNumber);
        await this.verifyFlightNumberInTable(ecmNumber);
        await this.verifyEcmDateInTable(ecmNumber);
        await this.verifyStatusInTable(ecmNumber);
    }
}