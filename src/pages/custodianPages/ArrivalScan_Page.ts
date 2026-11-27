import { Page, Locator } from "@playwright/test";
import { BasePage } from "../BasePage";
import { HomePage } from "../HomePage";
import { menuSelectionData } from "../../test-data/courier/menuSelectionData";
import { Logger } from "../../utils/LoggerUtils";
import { TableUtils } from "../../utils/TableUtils";

export class ArrivalScan_Page extends BasePage {

    // Used only to drive the main menu navigation
    private readonly homePage: HomePage;

    // Menu selection data
    // Menu path to reach the screen: Main Menu > Sub Menu > Sub-Sub Menu
    private readonly mainMenu: string = menuSelectionData.arrivalScan.mainMenu;
    private readonly subMenu: string = menuSelectionData.arrivalScan.subMenu;

    // Constants
    // Column indexes of the ECM results main table (0-based; column 0 is not used here)
    private static readonly COL_ECM_NUMBER = 1;
    private static readonly COL_COURIER_COMPANY_NAME = 2;
    private static readonly COL_FLIGHT_NUMBER = 3;
    private static readonly COL_ARRIVAL_DATE = 4;

    // Column indexes of the HAWB Number table after click on ECM Number Hyperlink (0-based; column 0 is not used here)
    private static readonly COL_SELECT_CHECKBOX = 0;
    private static readonly COL_HAWB_NUMBER = 1;
    private static readonly COL_CRN_NUMBER = 2;
    private static readonly COL_TRANSHIPMENT_CASE = 3;
    private static readonly COL_TRANSHIPMENT_PLACE = 4;
    private static readonly COL_NUMBER_OF_PACKATES = 5;
    private static readonly COL_ARRIVED_PACKATES = 6;


    // Locators
    private readonly pageArrivalScan_Heading: Locator;
    private readonly arrivalScan_TableBody: Locator;

    private readonly cancelMain_Button: Locator;

    private readonly ecmDetails_Heading: Locator;     
    private readonly ecmNumber_Text: Locator;        
    private readonly dateOfArrival_Text: Locator;    
    private readonly courierCompanyName_Text: Locator;   
    private readonly flightNumber_Text: Locator;     

    // ECM Details table body
    private readonly ecmDetails_TableBody: Locator; 
    private readonly cancelECMDtetails_Button: Locator;
    private readonly ecmArrived_Button: Locator;
    private readonly arrivedHAWB_Button: Locator;
    

    // Constructor
    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);
        this.pageArrivalScan_Heading = this.page.locator('td.pageHeader:visible');
        this.arrivalScan_TableBody = this.page.locator("table").nth(2).locator("tbody");
        this.cancelMain_Button = this.page.locator("img[alt='cancel']"); 

        this.ecmDetails_Heading = this.page.getByRole('cell', { name: 'ECM DETAILS' });
        this.ecmNumber_Text = this.page.getByRole('cell', { name: 'ECM_AMT_2017-2018_0246' });
        this.dateOfArrival_Text = this.page.getByRole('cell', { name: '30/11/2017' });
        this.courierCompanyName_Text = this.page.getByRole('cell', { name: 'MYPORTCOMPANY' });
        this.flightNumber_Text = this.page.getByRole('cell', { name: '1A 5428' });
        this.ecmDetails_TableBody = this.page.locator("table").nth(3).locator("tbody");
        this.cancelECMDtetails_Button = this.page.locator("//img[@src='../../images/cancel.jpg']");
        this.ecmArrived_Button = this.page.locator("img[src='../../images/submitecm.jpg']");
        this.arrivedHAWB_Button = this.page.locator("img[src='../../images/submithawb.jpg']");

    }

    async navigateToArrivalScanScreen(): Promise<void> {
        Logger.info(`Navigating to Arrival Scan menu: ${this.mainMenu} > ${this.subMenu}`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu);
        Logger.info('Menu navigation completed successfully');
    }

    // Returns the "EXPRESS CARGO MANIFEST- ARRIVAL SCAN" heading text displayed on the page. */
    async getArrivalScanHeading(): Promise<string> {
        Logger.info('Fetching "EXPRESS CARGO MANIFEST- ARRIVAL SCAN');
        const headingText = await this.getText(this.pageArrivalScan_Heading);
        Logger.info(`Heading found: ${headingText}`);
        return headingText;
    }

    async verifyEcmInTable(ecmNumber: string): Promise<string> {
        const ecmNum = await TableUtils.getCellValue(this.arrivalScan_TableBody, ecmNumber, ArrivalScan_Page.COL_ECM_NUMBER); 
        Logger.info(`Fetched ECM Number: ${ecmNum}`);
        return ecmNum;
    }

    async verifyCourierCompanyNameInTable(ecmNumber: string): Promise<string> {
        const name = await TableUtils.getCellValue(this.arrivalScan_TableBody, ecmNumber, ArrivalScan_Page.COL_COURIER_COMPANY_NAME);
        Logger.info(`Fetched Courier Company Name: ${name}`);
        return name;
    }

    async verifyFlightNumberInTable(ecmNumber: string): Promise<string> {
        const flight = await TableUtils.getCellValue(this.arrivalScan_TableBody, ecmNumber, ArrivalScan_Page.COL_FLIGHT_NUMBER);
        Logger.info(`Fetched Flight Number: ${flight}`);
        return flight;
    }

    async verifyArrivalDateInTable(ecmNumber: string): Promise<string> {
        const date = await TableUtils.getCellValue(this.arrivalScan_TableBody, ecmNumber, ArrivalScan_Page.COL_ARRIVAL_DATE);
        Logger.info(`Fetched Arrival Date: ${date}`);
        return date;
    }

    async openEcmReferenceNumber(ecmNumber: string): Promise<void> {

        Logger.info(`Clicking on ECM Number Hyperlink: ${ecmNumber}`);
        // Register the dialog handler BEFORE the click: the confirmation appears as soon as the link is clicked
        this.page.once('dialog', dialog => {
            Logger.info(`Dialog Message: ${dialog.message()}`);
            dialog.accept();
        });

        await TableUtils.clickLinkInRow(this.arrivalScan_TableBody, ecmNumber, ArrivalScan_Page.COL_ECM_NUMBER);
    }

    async getECMDetailsHeading(): Promise<string> {
        Logger.info('Fetching "ECM DETAILS heading');
        const headingText = await this.getText(this.ecmDetails_Heading);
        Logger.info(`Heading found: ${headingText}`);
        return headingText;
    }

    async getECMNumber(): Promise<string> {
        Logger.info(`Getting ECM Number`);
        const value = (await this.getText(this.ecmNumber_Text))?.trim();

        if (!value) {
            Logger.error(`ECM Number is empty or not found: "${value}"`);
            throw new Error(`ECM Number is empty or not found: ${value}`);
        }
        Logger.info(`ECM Number: ${value}`);
        return value;
    }

    async 






}