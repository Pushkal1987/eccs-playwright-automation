/**
 * Page Object for the "Courier Bill of Entry - XI (CBE-XI)" screen (Courier module).
 *
 * Responsibilities:
 *  - Navigate to the screen through the menu
 *  - Read the "Courier Bill of Entry - XI (CBE-XI)" heading
 *  - Search for an ECM number and read its row in the results table
 *    (ECM number, flight number, CBE-XI number, filing type, date of filing)
 *  - Open the ECM and read the "Form Courier Bill of Entry - XI" heading
 *  - Verify the courier, ECM and flight details
 *  - Enter the number of bags and HAWBs, then submit / reset / cancel
 *  - Read the success message and extract the CBE-XI number from it
 *
 * Usage:
 *  - Call {@link fileCBEXI} to run the whole flow in one go, or
 *  - call the individual methods for step-level control in a test:
 *    navigateToFileCBEXIScreen -> enterECMNumber -> clickSearch -> clickECMNumberHyperlink -> ... -> clickSubmit
 *  - The table getters (...Table methods) work on the results list, so call them after clickSearch()
 *    and before clickECMNumberHyperlink(); opening the ECM leaves the list.
 *
 * How "verification" works in this class:
 *  Most details-screen getters (e.g. getFlightNumber) build their locator from the EXPECTED
 *  value in the test data (getByText(expected)). If the text is not on the
 *  page the locator fails/times out; if it is, the text is returned so the
 *  test can also assert on it explicitly.
 *
 * How the table lookup works:
 *  The row search is done by BasePage.getRowData(), which is shared by all page objects.
 *  This class only says which table, which value and which column to use.
 */

import { Page, Locator } from "@playwright/test";
import { BasePage } from "../../BasePage";
import { HomePage } from "../../HomePage";
import { menuSelectionData } from "../../../test-data/courier/menuSelectionData";
import { TableUtils } from "../../../utils/TableUtils";
import { Logger } from "../../../utils/LoggerUtils";
import { ecmDocFilingData } from "../../../test-data/courier/ecmDocFilingData";

export class FileCBEXI_Page extends BasePage {

    // Used only to drive the main menu navigation
    private readonly homePage: HomePage;

    // Menu selection data
    // Menu path to reach the screen: Main Menu > Sub Menu > Sub-Sub Menu
    private readonly mainMenu: string = menuSelectionData.fileCBEXI.mainMenu;
    private readonly subMenu: string = menuSelectionData.fileCBEXI.subMenu;
    private readonly subSubMenu: string = menuSelectionData.fileCBEXI.subSubMenu;

    // Test data (expected values)
    // Expected values taken from the ECM filing test data. They were entered
    // when the ECM was filed, so the same values should be displayed here.
    private readonly courierRegistrationNumber = ecmDocFilingData.detailsOfAuthorizedCourierData.courierRegistrationNumber;
    private readonly nameOfAuthorizedCourier = ecmDocFilingData.detailsOfAuthorizedCourierData.nameOfTheAuthorizedCourier;
    private readonly airlines = ecmDocFilingData.flightDetailsData.airlines;
    private readonly flightNumber = ecmDocFilingData.flightDetailsData.flightNumber;
    private readonly airportOfArrival = ecmDocFilingData.flightDetailsData.airportOfArrival;
    private readonly airportOfShipment = ecmDocFilingData.flightDetailsData.airportOfShipment;
    private readonly actualDateOfArrival = ecmDocFilingData.flightDetailsData.dateOfArrival;
    private readonly actualTimeOfArrival = ecmDocFilingData.flightDetailsData.timeOfArrival;
    private readonly numberOfBags = ecmDocFilingData.hawbDetailsData.numberOfPackages;
    private readonly numberOfHAWBs = ecmDocFilingData.hawbNumberCount;

    // Constants

    // Column indexes of the ECM results table (0-based; column 0 is not used here)
    private static readonly COL_ECM_NUMBER = 1;
    private static readonly COL_FLIGHT_NUMBER = 2;
    private static readonly COL_CBEXI_NUMBER = 3;
    private static readonly COL_CBEXI_FILING_TYPE = 4;
    private static readonly COL_DATE_OF_FILING = 5;

    // Max time (ms) to wait for table rows to render before treating the table as empty
    private static readonly ROWS_RENDER_TIMEOUT = 10000;

    // ======================================================
    // Locators

    private readonly courierBillOfEntry_Heading: Locator;
    private readonly searchECMNumber_Input: Locator;
    private readonly search_Button: Locator;

    private readonly ecm_TableBody: Locator;
    private readonly cancel_Button: Locator;

    // ECM details screen (opened after clicking an ECM number link)
    private readonly formCourierBillOfEntryCBEXI_Heading: Locator;
    private readonly courierRegistrationNumber_Text: Locator;
    private readonly nameOfAuthorizedCourier_Text: Locator;
    private readonly airlines_Text: Locator;
    private readonly flightNumber_Text: Locator;
    private readonly airportOfArrival_Text: Locator;
    private readonly firstPortOfArrivalWhereverApplicable_Input: Locator;
    private readonly actualDateOfArrival_Text: Locator;
    private readonly actualTimeOfArrival_Text: Locator;
    private readonly airportOfShipment_Text: Locator;
    private readonly numberOfBags_Input: Locator;
    private readonly numberOfHAWBs_Input: Locator;

    // Action buttons
    private readonly reset_Button: Locator;
    private readonly submit_Button: Locator;
    private readonly successMessage_Text: Locator;


    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);
        this.courierBillOfEntry_Heading = this.page.getByText('Courier Bill of Entry - XI (CBE-XI)');
        this.searchECMNumber_Input = this.page.locator("input#searchecmno");
        this.search_Button = this.page.locator("input[value='Search']");

        this.ecm_TableBody = this.page.locator("table").nth(3).locator("tbody");

        this.formCourierBillOfEntryCBEXI_Heading = this.page.locator('td.pageheader');

        // Details of Authorized Courier
        this.courierRegistrationNumber_Text = this.page.getByText(this.courierRegistrationNumber);
        this.nameOfAuthorizedCourier_Text = this.page.getByText(this.nameOfAuthorizedCourier);

        // Shipments and Flight Details
        this.airlines_Text = this.page.getByText(this.airlines);
        this.flightNumber_Text = this.page.getByText(this.flightNumber);
        this.airportOfArrival_Text = this.page.getByText(this.airportOfArrival, { exact: true });
        this.firstPortOfArrivalWhereverApplicable_Input = this.page.locator('[name="firstPortOfArrival"]');
        this.actualDateOfArrival_Text = this.page.getByRole('cell', { name: this.actualDateOfArrival });
        this.actualTimeOfArrival_Text = this.page.getByRole('cell', { name: this.actualTimeOfArrival });
        this.airportOfShipment_Text = this.page.getByText(this.airportOfShipment, { exact: true });
        this.numberOfBags_Input = this.page.locator('[name="numberOfBags"]');
        this.numberOfHAWBs_Input = this.page.locator('input[name="numberOfConsignment"]');

        // Actions buttons
        this.cancel_Button = this.page.locator("img[src='../../images/cancel.jpg']");
        this.reset_Button = this.page.locator("img[src='../../images/clear.jpg']");
        this.submit_Button = this.page.locator("img[src='../../images/submit.jpg']");

        // Success Message
        this.successMessage_Text = this.page.locator('span.generalText:visible');
    }

    // ======================================================
    // Methods

    // Navigates to Feed IGM Number via Main Menu > Sub Menu > Sub-Sub Menu. */

    async navigateToFileCBEXIScreen(): Promise<void> {
        Logger.info(`Navigating to menu: ${this.mainMenu} > ${this.subMenu} > ${this.subSubMenu}`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu, this.subSubMenu);
        Logger.info('Menu navigation completed successfully');
    }

    async getCourierBillOfHeading(): Promise<string> {
        Logger.info('Fetching "Courier Bill of Entry - XI (CBE-XI)" heading');
        const headingText = await this.getText(this.courierBillOfEntry_Heading);
        Logger.info(`Heading found: ${headingText}`);
        return headingText;
    }

    async enterECMNumber(ecmNumber: string): Promise<void> {
        Logger.info(`Entering ECM Number: ${ecmNumber} `);
        await this.fill(this.searchECMNumber_Input, ecmNumber);
    }

    async searchEcm(): Promise<void> {
        await this.click(this.search_Button);
        Logger.info(`Clicked on Search button successfully`);
    }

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

    async getTableECMNumber(ecmNumber: string): Promise<string> {
        const ecmNum = await TableUtils.getCellValue(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_ECM_NUMBER); 
        Logger.info(`Fetched ECM Number: ${ecmNum}`);
        return ecmNum; 
    }

    async getTableFlightNumber(ecmNumber: string): Promise<string> {
        const flightNum = await TableUtils.getCellValue(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_FLIGHT_NUMBER); 
        Logger.info(`Fetched Flight Number: ${flightNum}`);
        return flightNum;
    }

    async getTableCBEXINumber(ecmNumber: string): Promise<string> {
        const cbeNum = await TableUtils.getCellValue(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_CBEXI_NUMBER); 
        Logger.info(`Fetched CBE-XI Number: ${cbeNum}`);
        return cbeNum;
    }

    async getTableCBEXIFilingType(ecmNumber: string): Promise<string> {
        const type = await TableUtils.getCellValue(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_CBEXI_FILING_TYPE);    
        Logger.info(`Fetched CBE-XI Filing Type: ${type}`);
        return type;
    }

    async getTableDateOfFiling(ecmNumber: string): Promise<string> {
        const date = await TableUtils.getCellValue(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_DATE_OF_FILING);    
        Logger.info(`Fetched Date of Filing: ${date}`);
        return date;
    }

    // ======================================================
    // Open the ECM

    /**
     * Finds the given ECM number in the results table, logs its row details and clicks its hyperlink.
     * The row lookup (wait for rows, bottom-to-top scan, empty-table and not-found errors)
     * is done by BasePage.getRowData().
     *
     * @param ecmNumber ECM number to search for.
     * @returns The ECM number text as displayed in the table.
     * @throws If the number is empty, the table has no records, or the number is not in the table.
     */

    async openEcmNumber(ecmNumber: string): Promise<void> {
        Logger.info(`Clicking on ECM Number Hyperlink: ${ecmNumber}`);
        await TableUtils.clickLinkInRow(this.ecm_TableBody, ecmNumber, FileCBEXI_Page.COL_ECM_NUMBER);
    }

    async getFormCourierBillOfEntryCBEXIHeading(): Promise<string> {
        Logger.info('Fetching "Form Courier Bill Of Entry -XI (CBE-XI)" heading');
        const headingText = await this.getText(this.formCourierBillOfEntryCBEXI_Heading);
        Logger.info(`Heading found: ${headingText}`);
        return headingText;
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

    async enterFirstPortOfArrivalWhereverApplicable(firstPortOfArrival: string): Promise<void> {
        Logger.info(`Entering IGM Number: ${firstPortOfArrival}`);
        await this.fill(this.firstPortOfArrivalWhereverApplicable_Input, firstPortOfArrival);
    }

    async getActualDateOfArrival(): Promise<string> {
        Logger.info(`Getting Actual Date of Arrival`);

        const act = (await this.actualDateOfArrival_Text.textContent())?.trim();
        if (!act) {
            Logger.error(`Actual Date of Arrival is empty or not found: "${act}"`);
            throw new Error(`Actual Date of Arrival is empty or not found: "${act}"`);
        }
        Logger.info(`Actual Date of Arrival: ${act}`);
        return act;
    }

    async getActualTimeOfArrival(): Promise<string> {
        Logger.info(`Getting Actual Time of Arrival`);

        const time = (await this.actualTimeOfArrival_Text.textContent())?.trim();
        if (!time) {
            Logger.error(`Actual Time of Arrival is empty or not found: "${time}"`);
            throw new Error(`Actual Time of Arrival is empty or not found: "${time}"`);
        }
        Logger.info(`Actual Time of Arrival: ${time}`);
        return time;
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

    async enterNumberOfBags(): Promise<void> {
        const bags = (this.numberOfBags);
        Logger.info(`Entering IGM Number: ${bags}`);
        await this.fill(this.numberOfBags_Input, bags);
    }

    async enterNumberOfHAWBs(): Promise<void> {
        const hawbs = this.numberOfHAWBs.toString();
        Logger.info(`Entering IGM Number: ${hawbs}`);
        await this.fill(this.numberOfHAWBs_Input, hawbs);
    }

    async cancelFileCBEXI(): Promise<void> {
        await this.click(this.cancel_Button);
        Logger.info(`Clicked on Cancel button successfully`);
    }

    async resetFileCBEXI(): Promise<void> {
        await this.click(this.reset_Button);
        Logger.info(`Clicked on Reset button successfully`);
    }

    async submitFileCBEXI(): Promise<void> {
        await this.click(this.submit_Button);
        Logger.info(`Clicked on Submit button successfully`);
    }

    async getEcmNumberFromSuccessMessage(): Promise<string> {

        await this.successMessage_Text.waitFor({ state: 'visible' });
        Logger.info('Success Message is visible');

        const message = await this.getText(this.successMessage_Text);
        Logger.success(`Success Message: ${message}`);
        const cbeNumber = message.match(/CBEXI_[A-Z0-9]+_\d{4}-\d{4}_\d+_\d{5}_\d{2}/)?.[0];

        if (!cbeNumber) {
            Logger.error(`CBE-XI number not found in message: "${message}"`);
            throw new Error(`ECM number not found in message: "${message}"`);
        }

        Logger.info(`Extracted CBE-XI number: ${cbeNumber}`);
        return cbeNumber;
    }

    // ======================================================
    // ***** End-to-end flow *****
 
    /*
     * Runs the complete File CBE-XI flow for one ECM:
     *  1. Navigate to the screen and confirm its heading
     *  2. Search the ECM and read its row in the results table
     *  3. Open the ECM and confirm the details screen heading
     *  4. Read/verify the courier, ECM and flight details
     *  5. Enter number of bags and HAWBs, then submit
     *  6. Read the success message
     *
     * @param ecmNumber ECM number to process.
     *
     * NOTE: the value returned by getSuccessMessage() (the CBE-XI number) is discarded here. If a test
     * needs it, return it from this method instead of void.
     */

    async fileCBEXI(ecmNumber: string): Promise<void> {
        Logger.info(`Starting File CBE-XI flow for ECM: ${ecmNumber}`);

        // Step 1: open the screen
        await this.navigateToFileCBEXIScreen();
        await this.getCourierBillOfHeading();

        // Step 2: Getting all columns data for selected ECM
        await this.enterECMNumber(ecmNumber);
        await this.searchEcm();
        await this.getTableECMNumber(ecmNumber);
        await this.getTableFlightNumber(ecmNumber);
        await this.getTableCBEXIFilingType(ecmNumber);

        // Step 3: open the selected ECM
        await this.openEcmNumber(ecmNumber);
        await this.getFormCourierBillOfEntryCBEXIHeading();

        // Step 4: read the ECM, courier and flight details
        await this.getCourierRegistrationNumber();
        await this.getECMReferenceNumber(ecmNumber);
        await this.getNameOfAuthorizedCourier();
        await this.getAirlines();
        await this.getFlightNumber();
        await this.getAirportOfArrival();
        await this.getActualDateOfArrival();
        await this.getActualTimeOfArrival();
        await this.getAirportOfShipment();

        // Step 5: enter number of Bags, enter number of HAWBS/COnsignments and submit
        await this.enterNumberOfBags();
        await this.enterNumberOfHAWBs();
        await this.submitFileCBEXI();

        // Step 6: confirm the submission succeeded
        await this.getEcmNumberFromSuccessMessage();

        Logger.info(`File CBE_XI flow completed for ECM: ${ecmNumber}`);
    }
}