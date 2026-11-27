import { Page, Locator } from "@playwright/test";
import { BasePage } from "../../BasePage";
import { HomePage } from "../../HomePage";
import { menuSelectionData } from "../../../test-data/courier/menuSelectionData";
import { TableUtils } from "../../../utils/TableUtils";
import { Logger } from "../../../utils/LoggerUtils";
import { ecmDocFilingData } from "../../../test-data/courier/ecmDocFilingData";
import { error } from "node:console";
import { DateUtils } from "../../../utils/DateUtils";
import { CalendarUtils } from "../../../utils/CalendarUtils";

export class FileCBEXII_Page extends BasePage {

    // Used only to drive the main menu navigation
    private readonly homePage: HomePage;

    // Menu selection data
    // Menu path to reach the screen: Main Menu > Sub Menu > Sub-Sub Menu
    private readonly mainMenu: string = menuSelectionData.fileCBEXII.mainMenu;
    private readonly subMenu: string = menuSelectionData.fileCBEXII.subMenu;
    private readonly subSubMenu: string = menuSelectionData.fileCBEXII.subSubMenu;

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
    // CBE XII screen 
    private readonly formCourierBillOfEntryCBEXII_Heading: Locator;

    // Details of Authorized Courier
    private readonly courierRegistrationNumber_Text: Locator;
    private readonly nameOfAuthorizedCourier_Text: Locator;

    private readonly hawbNumber_Input: Locator;
    private readonly uniqueConsignmentReferenceNo_Input: Locator;
    private readonly grossWeight_Input: Locator;
    private readonly netWeight_Input: Locator;
    private readonly caseOfCRN_Dropdown: Locator;
    private readonly numberOfPackages_Input: Locator;

    // Shipment and Flight Details
    private readonly airlines_Dropdown: Locator;
    private readonly flightNumber_Dropdown: Locator;
    private readonly airportOfArrival_Text: Locator;
    private readonly firstPortOfArrival_Input: Locator;
    private readonly dateOfArrival_Input: Locator;
    private readonly calendarContainer: Locator;
    private readonly calendarYearDropdown: Locator;
    private readonly calendarMonthDropdown: Locator;
    private readonly calendarDayCells: Locator;
    private readonly timeOfArrival_Input: Locator;
    private readonly addRow_Button: Locator;
    private readonly modify_Button: Locator;
    private readonly delete_Button: Locator;

    private readonly airportOfShipment_Dropdown: Locator;
    private readonly countryOfExportation_Dropdown: Locator;

    // Details of Consignor
    private readonly nameOfTheConsignor_Input: Locator;
    private readonly consignorAddress1_Input: Locator;
    private readonly consignorAddress2_Input: Locator;
    private readonly consignorCity_Input: Locator;
    private readonly consignorPostalCode_Input: Locator;
    private readonly consignorState_Input: Locator;
    private readonly consignorCountry_Dropdown: Locator;

    // Details of Consignee
    private readonly nameOfTheConsignee_Input: Locator;
    private readonly consigneeAddress1_Input: Locator;
    private readonly consigneeAddress2_Input: Locator;
    private readonly consigneeCity_Input: Locator;
    private readonly consigneePostalCode_Input: Locator;
    private readonly consigneeState_Input: Locator;
    private readonly consigneeCountry_Dropdown: Locator;

    // IEC Details
    private readonly importExportCode_Input: Locator;
    private readonly iecBranchCode_Input: Locator;
    private readonly numberOfItemsIncludedInThisHAWB_Text: Locator;

    // KYC Details
    private readonly kycDocument_Dropdown: Locator;
    private readonly kycID_Input: Locator;
    private readonly stateCode_Text: Locator;

    private readonly crnNumber_Input: Locator;

    // Action buttons
    private readonly addCRN_Button: Locator;
    private readonly cancelCBEXII_Button: Locator;
    private readonly resetCBEXII_Button: Locator;
    private readonly nextCBEXII_Button: Locator;


    // private readonly submit_Button: Locator;
    // private readonly successMessage_Text: Locator;


    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);

        this.formCourierBillOfEntryCBEXII_Heading = this.page.locator('td.pageheader:visible');

        // Details of Authorized Courier
        this.courierRegistrationNumber_Text = this.page.getByText(this.courierRegistrationNumber);
        this.nameOfAuthorizedCourier_Text = this.page.getByText(this.nameOfAuthorizedCourier);

        this.hawbNumber_Input = this.page.locator('input[name="hawbNumber"]');
        this.uniqueConsignmentReferenceNo_Input = this.page.locator('input[name="uniqueConNumber"]');
        this.grossWeight_Input = this.page.locator('input[name="grossWeight"]');
        this.netWeight_Input = this.page.locator('[name="netWeight"]');
        this.caseOfCRN_Dropdown = this.page.locator('select[name="crnType"]');
        this.numberOfPackages_Input = this.page.locator('[name="HAWBPackageCount"]');

        // SHIPMENT AND FLIGHT DETAILS
        this.airlines_Dropdown = this.page.locator('select[name="airLines"]');
        this.flightNumber_Dropdown = this.page.locator('select[name="flightNumber"]');
        this.airportOfArrival_Text = this.page.getByRole('cell', { name: 'AMT', exact: true });
        this.firstPortOfArrival_Input = this.page.locator("input[name='firstPortOfArrival']");
        this.dateOfArrival_Input = this.page.locator("input[name='dateOfArrival']");
        this.calendarContainer = this.page.locator("body");
        this.calendarYearDropdown =
        this.calendarMonthDropdown =
        this.calendarDayCells = this.calendarContainer.locator("table").nth(1);
        this.timeOfArrival_Input = this.page.locator('input[name="timeOfArrival"]');

        this.addRow_Button = this.page.locator("img[src='../../Images2/addrow.jpg']");
        this.modify_Button = this.page.locator("img[src='../../Images2/modify.jpg']");
        this.delete_Button = this.page.locator("img[src='../../Images2/delete.jpg']");

        this.airportOfShipment_Dropdown = this.page.locator('select[name="shipmentAirport"]');
        this.countryOfExportation_Dropdown = this.page.locator('select[name="countryOfExportation"]');

        // DETAILS OF CONSIGNOR
        this.nameOfTheConsignor_Input = this.page.locator('input[name="consignorName"]');
        this.consignorAddress1_Input = this.page.locator('input[name="consignorAddress1"]');
        this.consignorAddress2_Input = this.page.locator('input[name="consignorAddress2"]');
        this.consignorCity_Input = this.page.locator('input[name="consignorCity"]');
        this.consignorPostalCode_Input = this.page.locator('input[name="consignorZip"]');
        this.consignorState_Input = this.page.locator('input[name="consignorState"]');
        this.consignorCountry_Dropdown = this.page.locator('select[name="consignorCountry"]');

        // DETAILS OF CONSIGNEE
        this.nameOfTheConsignee_Input = this.page.locator('input[name="consigneeName"]');
        this.consigneeAddress1_Input = this.page.locator('input[name="consigneeAddress1"]');
        this.consigneeAddress2_Input = this.page.locator('input[name="consigneeAddress2"]');
        this.consigneeCity_Input = this.page.locator('input[name="consigneeCity"]');
        this.consigneePostalCode_Input = this.page.locator('input[name="consigneeZip"]');
        this.consigneeState_Input = this.page.locator('input[name="consigneeState"]');
        this.consigneeCountry_Dropdown = this.page.locator('select[name="consigneeCountry"]');

        // IEC DETAILS
        this.importExportCode_Input = this.page.locator('[name="ImpExpCode"]');
        this.iecBranchCode_Input = this.page.locator('[name="IECBranch"]');
        this.numberOfItemsIncludedInThisHAWB_Text = this.page.locator("input[name='noItemInHawb']");

        // KYC Details
        this.kycDocument_Dropdown = this.page.locator('select[name="gstinType"]');
        this.kycID_Input = this.page.locator("input[name='gstinNumber']");
        this.stateCode_Text = this.page.locator("input[name='stateCode']");

        this.crnNumber_Input = this.page.locator("input[name='crnNumber']");

        // Actions buttons
        this.addCRN_Button = this.page.locator("img[src='../../Images2/addCRN.jpg']")
        this.cancelCBEXII_Button = this.page.locator("img[src='../../Images2/cancel.jpg']");
        this.resetCBEXII_Button = this.page.locator("img[src='../../Images2/clear.jpg']");
        this.nextCBEXII_Button = this.page.locator("img[src='../../Images2/next.jpg']");

        // Success Message
        // this.successMessage_Text = this.page.locator('span.generalText:visible');
    }

    // ======================================================
    // Methods

    // Navigates to File CBE -XII via Main Menu > Sub Menu > Sub-Sub Menu. */

    async navigateToFileCBEXIIScreen(): Promise<void> {
        Logger.info(`Navigating to menu: ${this.mainMenu} > ${this.subMenu} > ${this.subSubMenu}`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu, this.subSubMenu);
        Logger.info('Menu navigation completed successfully');
    }

    async getCourierBillOfEntryXIIHeading(): Promise<string> {
        Logger.info('Fetching "Form Courier Bill of Entry - XII (CBE-XII)" heading');
        const headingText = await this.getText(this.formCourierBillOfEntryCBEXII_Heading);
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

    async getNameOfTheAuthorizedCourier(): Promise<string> {
        Logger.info(`Getting Name Of The Authorized Courier`);
        const value = (await this.getText(this.nameOfAuthorizedCourier_Text))?.trim();

        if (!value) {
            Logger.error(`Name of the Authorized Courier is empty or not found: "${value}`);
            throw new Error(`Name of the Authorized Courier is empty or not found: "${value}`);
        }
        Logger.info(`Name of the Authorized Courier: ${value}`);
        return value;
    }

    async enterHawbNumber(): Promise<void> {
        const hawb = ecmDocFilingData.hawbDetailsData.hawbNumber;
        Logger.info(`Entering HAWB Number: ${hawb}`);
        await this.fill(this.hawbNumber_Input, hawb);
    }

    async enterGrossWeight(): Promise<void> {
        const weight = ecmDocFilingData.hawbDetailsData.weight;
        Logger.info(`Entering Gross Weight: ${weight}`);
        await this.fill(this.grossWeight_Input, weight);
    }

    async enterNetWeight(): Promise<void> {
        const weight = ecmDocFilingData.hawbDetailsData.weight;
        Logger.info(`Entering Net Weight: ${weight}`);
        await this.fill(this.netWeight_Input, weight);
    }

    async selectCaseOfCRN(): Promise<void> {
        const crn = ecmDocFilingData.hawbDetailsData.caseOfCRN;
        Logger.info(`Selecting Case Of CRN: ${crn}`);
        await this.selectOption(this.caseOfCRN_Dropdown, crn);
    }

    async enterNumberOfPackage(): Promise<void> {
        const num = ecmDocFilingData.hawbDetailsData.numberOfPackages;
        Logger.info(`Entering Number of Package: ${num}`);
        await this.fill(this.numberOfPackages_Input, num);
    }

    // Shipment and Flight Details
    async selectAirlines(): Promise<void> {
        const airline = ecmDocFilingData.flightDetailsData.airlines;
        Logger.info(`Selecting Airline: ${airline}`);
        await this.selectOption(this.airlines_Dropdown, airline);
    }

    async selectFlightNumber(): Promise<void> {
        const flight = ecmDocFilingData.flightDetailsData.flightNumber;
        Logger.info(`Selecting Flight Number: ${flight}`);
        await this.selectOption(this.flightNumber_Dropdown, flight);
    }

    async getAirportOfArrival(): Promise<string> {
        Logger.info(`Getting Airport of Arrival`);

        const air = await this.getText(this.airportOfArrival_Text);
        if (!air) {
            Logger.error(`Airport of Arrival is empty or not found: "${air}"`);
            throw new Error(`Actual Date of Arrival is empty or not found: "${air}"`);
        }
        Logger.info(`Airport of Arrival: ${air}`);
        return air;
    }

    // async enterDateOfArrival(): Promise<void> {
    //     const date = ecmDocFilingData.flightDetailsData.dateOfArrival;
    //     Logger.info(`Selecting Date of Arrival from Calendar: ${date}`);
    //     await this.fill(this.dateOfArrival_Input, date);
    // }

    async enterDateOfArrival(): Promise<void> {
    const dateOfArrival = ecmDocFilingData.flightDetailsData.dateOfArrival;
    const { year, month, date } = CalendarUtils.parseDate(dateOfArrival);

    Logger.info(`Selecting Date of Arrival from Calendar: ${dateOfArrival}`);

    await CalendarUtils.selectDateFromCalendar(
        this.dateOfArrival_Input,
        this.calendarContainer,
        this.calendarYearDropdown,
        this.calendarMonthDropdown,
        this.calendarDayCells,
        year,
        month,
        date
    );

    await CalendarUtils.validateSelectedDate(this.dateOfArrival_Input, year, month, date);
}

    async enterTimeOfArrival(): Promise<void> {
        const time = ecmDocFilingData.flightDetailsData.timeOfArrival;
        Logger.info(`Entering Date of Arrival: ${time}`);
        await this.fill(this.timeOfArrival_Input, time);
    }

    async selectAirportOfShipment(): Promise<void> {
        const ship = ecmDocFilingData.flightDetailsData.airportOfShipment;
        Logger.info(`Selecting Airport Of Shipment: ${ship}`);
        await this.selectOption(this.airportOfShipment_Dropdown, ship);
    }

    async selectCountryOfExportation(): Promise<void> {
        const country = "INDIA";
        Logger.info(`Selecting Country Of Exportation: ${country}`);
        await this.selectOption(this.countryOfExportation_Dropdown, country);
    }

    // Actions Buttons
    async clickAddRow(): Promise<void> {
        Logger.info('Clicking on Add Row button');
        await this.click(this.addRow_Button);
    }

    async clickModify(): Promise<void> {
        Logger.info(`Clicking on Modify Button`);
        await this.click(this.modify_Button);
    }

    async clickDelete(): Promise<void> {
        Logger.info(`Click on Delete Button`);
        await this.click(this.delete_Button);
    }

    // Common Method to enter SHIPMENT AND FLIGHT DETAILS
    async enterShipmentAndFlightDetails(): Promise<void> {

        Logger.info('Entering Shipment And Flight Details');

        await this.selectAirlines();
        await this.selectFlightNumber();
        await this.getAirportOfArrival();
        await this.enterDateOfArrival();
        await this.enterTimeOfArrival();
        await this.selectAirportOfShipment();
        await this.selectCountryOfExportation();
        await this.clickAddRow();

        Logger.success('Shipment And Flight details added successfully');
    }

    // DETAILS OF CONSIGNOR
    async enterNameOfTheConsignor(): Promise<void> {
        const nameOfConsignor = ecmDocFilingData.detailsOfConsignorData.nameOfTheConsignor;
        Logger.info(`Entering Name of the Consignor: ${nameOfConsignor}`);
        await this.fill(this.nameOfTheConsignor_Input, nameOfConsignor);
    }

    async enterConsignorAddress1(): Promise<void> {
        const address1 = ecmDocFilingData.detailsOfConsignorData.address1;
        Logger.info(`Entering Consignor Address 1: ${address1}`);
        await this.fill(this.consignorAddress1_Input, address1);
    }

    async enterConsignorAddress2(): Promise<void> {
        const address2 = ecmDocFilingData.detailsOfConsignorData.address2;
        Logger.info(`Entering Consignor Address 2: ${address2}`);
        await this.fill(this.consignorAddress2_Input, address2);
    }

    async enterConsignorCity(): Promise<void> {
        const city = ecmDocFilingData.detailsOfConsignorData.city;
        Logger.info(`Entering Consignor City: ${city}`);
        await this.fill(this.consignorCity_Input, city);
    }

    async enterConsignorPostalCode(): Promise<void> {
        const postalCode = ecmDocFilingData.detailsOfConsignorData.postalCode;
        Logger.info(`Entering Consignor Postal/Zip Code: ${postalCode}`);
        await this.fill(this.consignorPostalCode_Input, postalCode);
    }

    async enterConsignorState(): Promise<void> {
        const state = ecmDocFilingData.detailsOfConsignorData.state;
        Logger.info(`Entering Consignor State: ${state}`);
        await this.fill(this.consignorState_Input, state);
    }

    async selectConsignorCountry(): Promise<void> {
        const country = ecmDocFilingData.detailsOfConsignorData.country;
        Logger.info(`Selecting Consignor Country: ${country}`);
        await this.selectOption(this.consignorCountry_Dropdown, country);
    }

    // Common Method to enter DETAILS OF CONSIGNOR
    async enterDetailsOfConsignor(): Promise<void> {

        Logger.info('Entering Consignor Details');

        await this.enterNameOfTheConsignor();
        await this.enterConsignorAddress1();
        await this.enterConsignorAddress2();
        await this.enterConsignorCity();
        await this.enterConsignorPostalCode();
        await this.enterConsignorState();
        await this.selectConsignorCountry();

        Logger.success('Consignor details entered successfully');
    }

    // DETAILS OF CONSIGNEE
    async enterNameOfTheConsignee(): Promise<void> {
        const nameOfConsignee = ecmDocFilingData.detailsOfConsigneeData.nameOfTheConsignee;
        Logger.info(`Entering Name of the Consignee: ${nameOfConsignee}`);
        await this.fill(this.nameOfTheConsignee_Input, nameOfConsignee);
    }

    async enterConsigneeAddress1(): Promise<void> {
        const address1 = ecmDocFilingData.detailsOfConsigneeData.address1;
        Logger.info(`Entering Consignee Address 1: ${address1}`);
        await this.fill(this.consigneeAddress1_Input, address1);
    }

    async enterConsigneeAddress2(): Promise<void> {
        const address2 = ecmDocFilingData.detailsOfConsigneeData.address2;
        Logger.info(`Entering Consignee Address 2: ${address2}`);
        await this.fill(this.consigneeAddress2_Input, address2);
    }

    async enterConsigneeCity(): Promise<void> {
        const city = ecmDocFilingData.detailsOfConsigneeData.city;
        Logger.info(`Entering Consignee City: ${city}`);
        await this.fill(this.consigneeCity_Input, city);
    }

    async enterConsigneePostalCode(): Promise<void> {
        const postalCode = ecmDocFilingData.detailsOfConsigneeData.postalCode;
        Logger.info(`Entering Consignee Postal/Zip Code: ${postalCode}`);
        await this.fill(this.consigneePostalCode_Input, postalCode);
    }

    async enterConsigneeState(): Promise<void> {
        const state = ecmDocFilingData.detailsOfConsigneeData.state;
        Logger.info(`Entering Consignee State: ${state}`);
        await this.fill(this.consigneeState_Input, state);
    }

    async selectConsigneeCountry(): Promise<void> {
        const country = ecmDocFilingData.detailsOfConsigneeData.country;
        Logger.info(`Selecting Consignee Country: ${country}`);
        await this.selectOption(this.consigneeCountry_Dropdown, country);
    }

    // Common Method to enter DETAILS OF CONSIGNEE
    async enterDetailsOfConsignee(): Promise<void> {

        Logger.info('Entering Details of Consignee');

        await this.enterNameOfTheConsignee();
        await this.enterConsigneeAddress1();
        await this.enterConsigneeAddress2();
        await this.enterConsigneeCity();
        await this.enterConsigneePostalCode();
        await this.enterConsigneeState();
        await this.selectConsigneeCountry();

        Logger.success('Consignee details entered successfully');
    }

    // IEC DETAILS
    async enterImportExportCode(): Promise<void> {
        const iec = "0506032663";
        Logger.info(`Entering Import Export Code: ${iec}`);
        await this.fill(this.importExportCode_Input, iec);
    }

    async enterIECBranchCode(): Promise<void> {
        const code = "0";
        Logger.info(`Entering IEC Branch Code: ${code}`);
        await this.fill(this.iecBranchCode_Input, code);
    }

    async getNumberOfItemsIncludedInThisHAWB(): Promise<string> {
        Logger.info(`Getting Number Of Items Included In This HAWB`);

        const num = await this.getText(this.numberOfItemsIncludedInThisHAWB_Text);
        if (!num) {
            Logger.error(`Number Of Items Included In This HAWB is empty or not found: "${num}"`);
            throw new Error(`Number Of Items Included In This HAWB is empty or not found: "${num}"`);
        }
        Logger.info(`Number Of Items Included In This HAWB: ${num}`);
        return num;
    }

    // Common Method to enter IEC Details
    async enterIECDetails(): Promise<void> {
        await this.enterImportExportCode();
        await this.enterIECBranchCode();
        await this.getNumberOfItemsIncludedInThisHAWB();
    }

    // KYC DETAILS
    async selectKYCDocument(): Promise<void> {
        const kyc = "Aadhaar Number";
        Logger.info(`Selecting KYC Document: ${kyc}`);
        await this.selectOption(this.kycDocument_Dropdown, kyc);
    }

    async enterKycId(): Promise<void> {
        const id = "121323232444";
        Logger.info(`Entering KYC ID: ${id}`);
        await this.fill(this.kycID_Input, id);
    }

    async getStateCode(): Promise<string> {
        Logger.info(`Getting State Code`);

        const code = await this.getText(this.numberOfItemsIncludedInThisHAWB_Text);
        if (!code) {
            Logger.error(`State Code is empty or not found: "${code}"`);
            throw new Error(`State Code is empty or not found: "${code}"`);
        }
        Logger.info(`State Code: ${code}`);
        return code;
    }

    // Common method to enter KYC DETAILS
    async enterKycDetails(): Promise<void> {
        await this.selectKYCDocument();
        await this.enterKycId();
        await this.getStateCode();
    }

    // MULTI PART SHIPMENT (MPS) DETAILS
    // Common Method to enter Enter CRN Number and ADD CRN
    async addCRNNumbersIfApplicable(): Promise<void> {

        const caseOfCRN = ecmDocFilingData.hawbDetailsData.caseOfCRN;
        const numberOfPackage: number = Number(ecmDocFilingData.hawbDetailsData.numberOfPackages);

        if (caseOfCRN.toUpperCase() === 'YES') {
            if (numberOfPackage > 1) {

                for (let i = 0; i < numberOfPackage - 1; i++) {
                    const crnNumber: string = `CRN${DateUtils.getCurrentTimestamp()}`;

                    Logger.info(`Entering CRN Number: ${crnNumber} `);
                    await this.fill(this.crnNumber_Input, crnNumber);

                    // ADD CRN button 
                    Logger.info('Clicking on ADD CRN button');
                    await this.click(this.addCRN_Button);
                    //await this.click(this.page.locator('a[href*="addCRNf.do"]'));

                    // Wait till CRN added successfully
                    const addedCRN = this.page.getByRole('cell', { name: crnNumber, exact: true });
                    await addedCRN.waitFor({ state: 'visible' });

                    Logger.success(`CRN: "${(await addedCRN.innerText())?.trim()}" added successfully.`)
                }
            }
        }
    }

    // CANCEL button
    async cancelCBEXIIFiling(): Promise<void> {
        Logger.info('Clicking on Cancel button');
        await this.click(this.cancelCBEXII_Button);
    }

    // Reset button
    async resetCBEXIIFiling(): Promise<void> {
        Logger.info('Clicking on Reset button');
        await this.click(this.resetCBEXII_Button);
    }

    // Next Button
    async nextCBEXIIFiling(): Promise<void> {
        Logger.info('Clicking on Next button');
        await this.click(this.nextCBEXII_Button);
    }

    // File CBE XII Complete Form
    async fileCBEXII(): Promise<void> {
        await this.navigateToFileCBEXIIScreen();
        await this.getCourierBillOfEntryXIIHeading();
        await this.getCourierRegistrationNumber();
        await this.getNameOfTheAuthorizedCourier();

        await this.enterHawbNumber();
        await this.enterGrossWeight();
        await this.selectCaseOfCRN();
        await this.enterNumberOfPackage();

        await this.enterShipmentAndFlightDetails();

        await this.enterDetailsOfConsignor();
        await this.enterDetailsOfConsignee();
        await this.enterIECDetails();
        await this.enterKycDetails();

        await this.addCRNNumbersIfApplicable();

        await this.nextCBEXIIFiling();
    }

}