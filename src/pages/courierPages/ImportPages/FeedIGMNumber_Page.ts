/**
 * Page Object for the "Feed IGM Number" screen (Courier module).
 *
 * Responsibilities:
 *  - Navigate to the screen through the menu
 *  - Read the "IGM Number Updation" heading
 *  - Find an ECM reference number in the results table and open it
 *  - Read the "Express Cargo Manifest [See Regulation 5]" heading
 *  - Verify the ECM, courier and flight details
 *  - Enter the arrival time and IGM number, then submit / reset / cancel
 *  - Read the success message and extract the ECM number from it
 *
 * Usage:
 *  - Call {@link feedIGMNumber} to run the whole flow in one go, or
 *  - call the individual methods for step-level control in a test.
 *
 * How "verification" works in this class:
 *  Most getters (e.g. getFlightNumber) build their locator from the EXPECTED
 *  value in the test data (getByText(expected)). If the text is not on the
 *  page the locator fails/times out; if it is, the text is returned so the
 *  test can also assert on it explicitly.
 */

import { Page, Locator } from "@playwright/test";
import { BasePage } from "../../BasePage";
import { HomePage } from "../../HomePage";
import { menuSelectionData } from "../../../test-data/courier/menuSelectionData";
import { ecmDocFilingData } from "../../../test-data/courier/ecmDocFilingData";
import { feedIGMNumberData } from "../../../test-data/courier/feedIGMNumberData";
import { Logger } from "../../../utils/LoggerUtils";
import { TableUtils } from "../../../utils/TableUtils";

export class FeedIGMNumber_Page extends BasePage {

    // Used only to drive the main menu navigation
    private readonly homePage: HomePage;

    // Menu selection data
    // Menu path to reach the screen: Main Menu > Sub Menu > Sub-Sub Menu
    private readonly mainMenu: string = menuSelectionData.feedIGMNumber.mainMenu;
    private readonly subMenu: string = menuSelectionData.feedIGMNumber.subMenu;
    private readonly subSubMenu: string = menuSelectionData.feedIGMNumber.subSubMenu;

    // Test data (expected values)
    // Expected values taken from the ECM filing test data. They were entered
    // when the ECM was filed, so the same values should be displayed here.
    private readonly courierRegistrationNumber = ecmDocFilingData.detailsOfAuthorizedCourierData.courierRegistrationNumber;
    private readonly nameOfAuthorizedCourier = ecmDocFilingData.detailsOfAuthorizedCourierData.nameOfTheAuthorizedCourier;
    private readonly airlines = ecmDocFilingData.flightDetailsData.airlines;
    private readonly flightNumber = ecmDocFilingData.flightDetailsData.flightNumber;
    private readonly airportOfArrival = ecmDocFilingData.flightDetailsData.airportOfArrival;
    private readonly airportOfShipment = ecmDocFilingData.flightDetailsData.airportOfShipment;

    // Constants

    // Column indexes of the ECM results table (0-based; column 0 is not used here)
    private static readonly COL_ECM_REFERENCE = 1;
    private static readonly COL_FILING_DATE = 2;
    private static readonly COL_FLIGHT_NUMBER = 3;
    private static readonly COL_DOCUMENT_STATUS = 4;
    private static readonly COL_NON_DOCUMENT_STATUS = 5;

    // Max time (ms) to wait for table rows to render before treating the table as empty
    private static readonly ROWS_RENDER_TIMEOUT = 10000;

    // ======================================================
    // Locators

    private readonly igmNumberUpdation_Heading: Locator;
    private readonly feedIGMNumber_TableBody: Locator;

    // ECM details screen (opened after clicking an ECM number link)
    private readonly expressCargoManifest_Heading: Locator;
    private readonly courierRegistrationNumber_Text: Locator;
    private readonly nameOfAuthorizedCourier_Text: Locator;
    private readonly airlines_Text: Locator;
    private readonly flightNumber_Text: Locator;
    private readonly airportOfArrival_Text: Locator;
    private readonly airportOfShipment_Text: Locator;
    private readonly actualDateOfArrival_Text: Locator;
    private readonly actualTimeOfArrival_Input: Locator;
    private readonly totalNumberOfMAWBs_Text: Locator;
    private readonly totalNumberOfHAWBs_Text: Locator;
    private readonly totalNumberOfPackages_Text: Locator;
    private readonly igmNumber_Input: Locator;

    // Action buttons
    private readonly cancel_Button: Locator;
    private readonly reset_Button: Locator;
    private readonly submit_Button: Locator;
    private readonly successMessage_Text: Locator;

    // ======================================================
    // Constructor
    /**
     * Builds all locators once so the methods below stay short.
     * Locators are lazy: nothing is searched on the page until an action is performed.
     */

    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);
        this.igmNumberUpdation_Heading = this.page.getByText(feedIGMNumberData.igmUpdationHeading);
        this.feedIGMNumber_TableBody = this.page.locator("table").nth(3).locator("tbody");


        this.expressCargoManifest_Heading = this.page.locator(".pageheader");

        // Details of Authorized Courier
        this.courierRegistrationNumber_Text = this.page.getByText(this.courierRegistrationNumber);
        this.nameOfAuthorizedCourier_Text = this.page.getByText(this.nameOfAuthorizedCourier);

        // Shipments and Flight Details
        this.airlines_Text = this.page.getByText(this.airlines);
        this.flightNumber_Text = this.page.getByText(this.flightNumber);
        this.airportOfArrival_Text = this.page.getByText(this.airportOfArrival, { exact: true });
        this.airportOfShipment_Text = this.page.getByText(this.airportOfShipment, { exact: true });
        this.actualDateOfArrival_Text = this.page.locator('input[name="arrivalDate"]');
        this.actualTimeOfArrival_Input = this.page.locator('input[name="arrivalTime"]');
        this.totalNumberOfMAWBs_Text = this.page.locator('table tbody tr').nth(16).locator('td').nth(1);
        this.totalNumberOfHAWBs_Text = this.page.locator('table tbody tr').nth(16).locator('td').nth(3);
        this.totalNumberOfPackages_Text = this.page.locator('table tbody tr').nth(17).locator('td').nth(1);
        this.igmNumber_Input = this.page.locator('input[name="igmNumber"]');

        // Actions buttons
        this.cancel_Button = this.page.locator("img[src='../../Images2/cancel.jpg']");
        this.reset_Button = this.page.locator("img[src='../../Images2/clear.jpg']");
        this.submit_Button = this.page.locator('#btn_search');

        // Success message after click on Submit
        this.successMessage_Text = this.page.locator('span.generalText');
    }

    // ======================================================
    // Methods

    // Navigates to Feed IGM Number via Main Menu > Sub Menu > Sub-Sub Menu. */

    async navigateToFeedIGMNumberScreen(): Promise<void> {
        Logger.info(`Navigating to menu: ${this.mainMenu} > ${this.subMenu} > ${this.subSubMenu}`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu, this.subSubMenu);
        Logger.info('Menu navigation completed successfully');
    }

    // Returns the "IGM Number Updation" heading text displayed on the page. */

    async getIGMNumberUpdationHeading(): Promise<string> {
        Logger.info('Fetching "IGM Number Updation" heading');
        const headingText = await this.getText(this.igmNumberUpdation_Heading);
        Logger.info(`Heading found: ${headingText}`);
        return headingText;
    }

    /**
    * Finds the given ECM reference number in the results table and clicks its hyperlink.
    * Rows are scanned bottom to top because the newest records are at the end of the table.
    *
    * @param ecmNumber ECM reference number to search for.
    * @returns The ECM reference number text as displayed in the table.
    * @throws If the number is empty or not present in the table.
    */

    // ======================================================
    // Results table: column getters

    /**
     * Returns one column value from the row of the given ECM number.
     * Shared by the getters below so each of them stays a few lines.
     *
     * @param ecmNumber ECM number whose row is read.
     * @param column 0-based column index (use the COL_ constants).
     * @param columnName Label used only in the logs and error message.
     * @throws If the ECM row is not found, or the column value is empty.
     */

    async getTableECMReferenceNumber(ecmNumber: string): Promise<string> {
        const ecmNum = await TableUtils.getCellValue(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_ECM_REFERENCE);
        Logger.info(`Fetched ECM Reference Number: ${ecmNum}`);
        return ecmNum;
    }

    async getTableECMFilingDate(ecmNumber: string): Promise<string> {
        const date = await TableUtils.getCellValue(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_FILING_DATE);
        Logger.info(`Fetched ECM Filing Date: ${date}`);
        return date;
    }

    async getTableFlightNumber(ecmNumber: string): Promise<string> {
        const flight = await TableUtils.getCellValue(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_FLIGHT_NUMBER);
        Logger.info(`Fetched Flight Number: ${flight}`);
        return flight;
    }

    async getTableDocumentECMStatus(ecmNumber: string): Promise<string> {
        const docStatus = await TableUtils.getCellValue(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_DOCUMENT_STATUS);
        Logger.info(`Fetched Document ECM Status: ${docStatus}`);
        return docStatus;
    }

    async getTableNonDocumentECMStatus(ecmNumber: string): Promise<string> {
        const nonDocStatus = await TableUtils.getCellValue(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_NON_DOCUMENT_STATUS);
        Logger.info(`Fetched Non Document Status: ${nonDocStatus}`);
        return nonDocStatus;
    }

    async openEcmReferenceNumber(ecmNumber: string): Promise<void> {

        Logger.info(`Clicking on ECM Number Hyperlink: ${ecmNumber}`);
        // Register the dialog handler BEFORE the click: the confirmation appears as soon as the link is clicked
        this.page.once('dialog', dialog => {
            Logger.info(`Dialog Message: ${dialog.message()}`);
            dialog.accept();
        });

        await TableUtils.clickLinkInRow(this.feedIGMNumber_TableBody, ecmNumber, FeedIGMNumber_Page.COL_ECM_REFERENCE);
    }

    /**
     * Waits for the "Express Cargo Manifest" page heading and returns its text.
     * Use this right after opening an ECM to confirm the details page has loaded.
     *
     * @returns The trimmed heading text.
     * @throws If the heading text is empty.
     * 
     * "?." handles getText() returning null/undefined; the check below then throws a clear error
     */

    async getExpressCargoManifestHeading(): Promise<string> {

        Logger.info(`Getting Express Cargo Manifest Heading`)

        await this.expressCargoManifest_Heading.waitFor({ state: 'visible' });
        Logger.info('Express Cargo Manifest Heading is visible');

        const heading = (await this.getText(this.expressCargoManifest_Heading))?.trim();
        if (!heading) {
            Logger.error(`Express Cargo Manifest Heading is not visible: "${heading}"`);
            throw new Error(`Express Cargo Manifest Heading is not visible: ${heading}`);
        }
        Logger.info(`Express Cargo Manifest Heading: ${heading}`);
        return heading;
    }

    async getCourierRegistrationNumber(): Promise<string> {
        Logger.info(`Getting Courier Registration Number`);
        const value = (await this.getText(this.courierRegistrationNumber_Text))?.trim();

        if (!value) {
            Logger.error(`Courier Registration Number is empty or not found: "${value}"`);
            throw new Error(`Courier Registration Number is empty or not found: ${value}`);
        }
        Logger.info(`Courier Registration Number: ${value}`);
        return value;
    }

    async getECMReferenceNumber(ecmNumber: string): Promise<string> {
        Logger.info(`Getting ECM Reference Number`);
        const num = (await (this.page.getByText(ecmNumber, { exact: true })).innerText()).trim();

        if (!num) {
            Logger.error(`ECM Reference Number is empty or not found: "${num}"`);
            throw new Error(`ECM Reference Number is empty or not found: "${num}"`);
        }
        Logger.info(`ECM Reference Number: ${num}`);
        return num;
    }

    async getNameOfAuthorizedCourier(): Promise<string> {
        Logger.info(`Getting Name of Authorized Courier`);
        const name = (await this.getText(this.nameOfAuthorizedCourier_Text))?.trim();

        if (!name) {
            Logger.error(`Name of Authorized Courier is empty or not found: "${name}"`);
            throw new Error(`Name of Authorized Courier is empty or not found: "${name}"`);
        }
        Logger.info(`Name of Authorized Courier: ${name}`);
        return name;
    }

    async getAirlines(): Promise<string> {
        Logger.info(`Getting Airlines`);
        const airline = (await this.getText(this.airlines_Text))?.trim();

        if (!airline) {
            Logger.error(`Airline is empty or not found: "${airline}"`);
            throw new Error(`Airline is empty or not found: "${airline}"`);
        }
        Logger.info(`Airlines: ${airline}`);

        return airline;
    }

    async getFlightNumber(): Promise<string> {
        Logger.info(`Getting Flight Number`);

        const flight = (await this.getText(this.flightNumber_Text))?.trim();
        if (!flight) {
            Logger.error(`Flight Number is empty or not found: "${flight}"`);
            throw new Error(`Flight Number is empty or not found: "${flight}"`);
        }
        Logger.info(`Flight Number: ${flight}`);
        return flight;
    }

    async getAirportOfArrival(): Promise<string> {
        Logger.info(`Getting Airport of Arrival`);

        const arrival = (await this.getText(this.airportOfArrival_Text))?.trim();
        if (!arrival) {
            Logger.error(`Airport of Arrival is empty or not found: "${arrival}"`);
            throw new Error('Airport of Arrival is empty or not found: "${arrival}"');
        }
        Logger.info(`Airport of Arrival: ${arrival}`);
        return arrival;
    }

    async getAirportOfShipment(): Promise<string> {
        Logger.info(`Getting Airport of Shipment`);

        const shipment = (await this.getText(this.airportOfShipment_Text))?.trim();
        if (!shipment) {
            Logger.error(`Airport of Shipment is empty or not found: "${shipment}"`);
            throw new Error(`Airport of Shipment is empty or not found: "${shipment}"`);
        }
        Logger.info(`Airport of Shipment: ${shipment}`);
        return shipment;
    }

    async getActualDateOfArrival(): Promise<string> {
        Logger.info(`Getting Actual Date of Arrival`);

        const act = (await this.actualDateOfArrival_Text.inputValue())?.trim();
        if (!act) {
            Logger.error(`Actual Date of Arrival is empty or not found: "${act}"`);
            throw new Error(`Actual Date of Arrival is empty or not found: "${act}"`);
        }
        Logger.info(`Actual Date of Arrival: ${act}`);
        return act;
    }

    async enterActualTimeOfArrival(): Promise<void> {
        const actualTime = feedIGMNumberData.actualTimeOfArrival;
        Logger.info(`Entering Actual Time of Arrival: ${actualTime}`);
        await this.fill(this.actualTimeOfArrival_Input, actualTime);
    }

    async getTotalNumberOfMawbs(): Promise<string> {
        Logger.info(`Getting Total Number Of Mawb's`);

        const mawb = (await this.getText(this.totalNumberOfMAWBs_Text))?.trim();
        if (!mawb) {
            Logger.error(`Total Number Of Mawb's is empty or not found: "${mawb}"`);
            throw new Error(`Total Number Of Mawb's is empty or not found: "${mawb}"`)
        }
        Logger.info(`Total Number Of Hawb's: ${mawb}`);
        return mawb;
    }

    async getTotalNumberOfHawbs(): Promise<string> {
        Logger.info(`Getting Total Number Of Hawb's`);

        const hawb = (await this.getText(this.totalNumberOfHAWBs_Text))?.trim();
        if (!hawb) {
            Logger.error(`Total Number Of Hawb's is empty or not found: "${hawb}"`);
            throw new Error(`Total Number Of Hawb's is empty or not found: "${hawb}"`)
        }
        Logger.info(`Total Number Of Hawb's: ${hawb}`);
        return hawb;
    }

    async getTotalNumberOfPackage(): Promise<string> {
        Logger.info(`Getting Total Number of Bags/Pkgs/Pieces/ULDs`);

        const pack = (await this.getText(this.totalNumberOfPackages_Text))?.trim();
        if (!pack) {
            Logger.error(`Total Number of Bags/Pkgs/Pieces/ULDs is empty or not found: "${pack}"`);
            throw new Error(`Total Number of Bags/Pkgs/Pieces/ULDs is empty or not found: "${pack}"`);
        }
        Logger.info(`Total Number of Bags/Pkgs/Pieces/ULDs: ${pack}`);
        return pack;
    }

    async enterIGMNumber(): Promise<void> {
        const igmNum = (feedIGMNumberData.igmNumber).toString();
        Logger.info(`Entering IGM Number: ${igmNum}`);
        await this.fill(this.igmNumber_Input, igmNum);
    }

    async cancelFeedIgmNumber(): Promise<void> {
        await this.click(this.cancel_Button);
        Logger.info(`Clicked on Cancel button successfully`);
    }

    async resetFeedIgmNumber(): Promise<void> {
        await this.click(this.reset_Button);
        Logger.info(`Clicked on Reset button successfully`);
    }

    async submitFeedIgmNumber(): Promise<void> {
        await this.click(this.submit_Button);
        Logger.info(`Clicked on Submit button successfully`);
    }

    async getEcmNumberFromSuccessMessage(): Promise<string> {

        await this.successMessage_Text.waitFor({ state: 'visible' });
        Logger.info('Success Message is visible');

        const message = await this.getText(this.successMessage_Text);
        Logger.success(`Success Message: ${message}`);
        const ecmNumber = message.match(/ECM_[A-Z0-9]+_\d{4}-\d{4}_\d+/)?.[0];

        if (!ecmNumber) {
            Logger.error(`ECM number not found in message: "${message}"`);
            throw new Error(`ECM number not found in message: "${message}"`);
        }

        Logger.info(`Extracted ECM number: ${ecmNumber}`);
        return ecmNumber;
    }

    // ======================================================
    // ***** End-to-end flow *****

    /*
     * Runs the complete Feed IGM Number flow for one ECM:
     *  1. Navigate to the screen and confirm its heading
     *  2. Getting all columns data for selected ECM 
     *  3. Open the ECM from the results table
     *  4. Read/verify the ECM, courier and flight details
     *  5. Enter arrival time and IGM number, then submit
     *  6. Read the success message
     *
     * @param ecmNumber ECM reference number to process.
     *
     * NOTE: the value returned by getSuccessMessage() is discarded here. If a test needs
     * the ECM number from the message, return it from this method instead of void.
     */

    async feedIGMNumber(ecmNumber: string): Promise<void> {
        Logger.info(`Starting Feed IGM Number flow for ECM: ${ecmNumber}`);

        // Step 1: open the screen
        await this.navigateToFeedIGMNumberScreen();
        await this.getIGMNumberUpdationHeading();

        // Step 2: Getting all columns data for selected ECM
        await this.getTableECMReferenceNumber(ecmNumber);
        await this.getTableECMFilingDate(ecmNumber);
        await this.getTableFlightNumber(ecmNumber);
        await this.getTableNonDocumentECMStatus(ecmNumber);
        await this.getTableDocumentECMStatus(ecmNumber);

        // Step 3: open the selected ECM
        await this.openEcmReferenceNumber(ecmNumber);
        await this.getExpressCargoManifestHeading();

        // Step 4: read the ECM, courier and flight details
        await this.getCourierRegistrationNumber();
        await this.getECMReferenceNumber(ecmNumber);
        await this.getNameOfAuthorizedCourier();
        await this.getAirlines();
        await this.getFlightNumber();
        await this.getAirportOfArrival();
        await this.getAirportOfShipment();
        await this.getActualDateOfArrival();

        // Step 5: enter arrival time, read totals, enter IGM number and submit
        await this.enterActualTimeOfArrival();
        await this.getTotalNumberOfMawbs();
        await this.getTotalNumberOfHawbs();
        await this.getTotalNumberOfPackage();
        await this.enterIGMNumber();
        await this.submitFeedIgmNumber();

        // Step 6: confirm the submission succeeded
        await this.getEcmNumberFromSuccessMessage();

        Logger.info(`Feed IGM Number flow completed for ECM: ${ecmNumber}`);
    }
}