
/**
 * Page Object for the "File ECM Document" screen (Courier module).
 *
 * Responsibilities:
 *  - Navigate to the screen through the menu and open "Fresh ECM"
 *  - Validate the system-populated Authorized Courier details
 *  - Enter flight, MAWB, HAWB, consignor, consignee, value and trans-shipment details
 *  - Add CRN numbers for multi-part shipments (when applicable)
 *  - Add the MAWB, submit the document and read the generated ECM number
 *
 * Usage:
 *  - Call {@link fileFreshECMDocument} to run the whole flow in one go, or
 *  - call the individual methods for step-level control in a test.
 *
 * Logging conventions used in this class:
 *  - Logger.info    : every action and value read/entered
 *  - Logger.success : a group of fields entered / a check passed
 *  - Logger.error   : logged just before an Error is thrown
 *
 * All input values come from {@link ecmDocFilingData}; nothing is hardcoded in the methods.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { HomePage } from '../../HomePage';
import { menuSelectionData } from '../../../test-data/courier/menuSelectionData';
import { ecmDocFilingData } from '../../../test-data/courier/ecmDocFilingData';
import { Logger } from '../../../utils/LoggerUtils';
import { DateUtils } from '../../../utils/DateUtils';

export class FileECM_NONDOC_Page extends BasePage {

    // =====================================================
    // Used only to drive the main menu navigation
    private readonly homePage: HomePage;

    // Menu selection data
    // Menu path to reach the screen: Main Menu > Sub Menu > Sub-Sub Menu
    private readonly mainMenu: string = menuSelectionData.ecmNonDocFiling.mainMenu;
    private readonly subMenu: string = menuSelectionData.ecmNonDocFiling.subMenu;
    private readonly subSubMenu: string = menuSelectionData.ecmNonDocFiling.subSubMenu;

    // Test data (expected values)
    private readonly courierRegistrationNumber = ecmDocFilingData.detailsOfAuthorizedCourierData.courierRegistrationNumber;
    private readonly nameOfAuthorizedCourier = ecmDocFilingData.detailsOfAuthorizedCourierData.nameOfTheAuthorizedCourier;

    // =====================================================
    // Locators

    // Links on the ECM Document filing menu page
    private readonly freshECM_Link: Locator;
    private readonly listOfIncompleteECM_Link: Locator;

    private readonly ecmNonDocument_Heading: Locator;

    // Details of Authorized Courier
    private readonly courierRegistrationNumber_Text: Locator;
    private readonly nameOfAuthorizedCourier_Text: Locator;

    // Details of On Board Courier (If Applicable)
    private readonly nameOfTheOnboardCourier_Input: Locator;
    private readonly onBoardCourierAddress1_Input: Locator;
    private readonly onBoardCourierAddress2_Input: Locator;
    private readonly onBoardCourierCity_Input: Locator;
    private readonly onBoardCourierPostalCode_Input: Locator;
    private readonly onBoardCourierState_Input: Locator;
    private readonly onBoardCourierCountry_Dropdown: Locator;

    // Flight Details
    private readonly airlines_Dropdown: Locator;
    private readonly flightNumber_Dropdown: Locator;
    private readonly airportOfArrival_Text: Locator;
    private readonly airpotOfShipment_Dropdown: Locator;
    private readonly dateOfArrival_Input: Locator;
    private readonly timeOfArrival_Input: Locator;

    // Details of Items Imported
    private readonly mawbNumber_Input: Locator;

    // HAWB Details
    private readonly hawbNumber_Input: Locator;
    private readonly caseOfCRN_Dropdown: Locator;
    private readonly numberOfPackages_Input: Locator;
    private readonly weight_Input: Locator;
    private readonly descriptionOfGoods_Input: Locator;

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

    // Shipment Value
    private readonly value_Input: Locator;
    private readonly currency_Dropdown: Locator;
    private readonly shipmentToBeTransShipped_Dropdown: Locator;
    private readonly placeOfTransShipment_Dropdown: Locator;

    // Multi Part Shipment (MPS) Details
    private readonly crnNumber_Input: Locator;

    // Action buttons
    private readonly addCRN_Button: Locator;
    private readonly addHAWB_Button: Locator;
    private readonly addMAWB_Button: Locator;
    private readonly cancel_Button: Locator;
    private readonly reset_Button: Locator;
    private readonly saveAndContinue_Button: Locator;
    private readonly submit_Button: Locator;

    // Section title shown after ADD MAWB; used to confirm the MAWB was added
    private readonly detailsOFItemsImported_Text: Locator;
    //private readonly addedMAWBNumber: Locator;
    //private readonly addedHAWBNumber: Locator;
    //private readonly numberOfPackage: Locator;
    //private readonly addedHAWBValue: Locator;

    // Messages shown after Submit
    private readonly successMessage_Text: Locator;
    private readonly flightAlreadyInitiatedMessage_Text: Locator;

    // =====================================================
    // Constructor
    /**
     * Builds all locators once so the methods below stay short.
     * Locators are lazy: nothing is searched on the page until an action is performed.
     */

    constructor(page: Page) {
        super(page);

        this.homePage = new HomePage(this.page);

        this.freshECM_Link = this.page.getByRole('link', { name: 'Fresh ECM' });

        this.listOfIncompleteECM_Link = this.page.getByRole('link', {
            name: 'List of Incomplete ECM'
        });

        this.ecmNonDocument_Heading = this.page.getByRole('cell', {
            name: 'Express Cargo Manifest (ECM) Non Document [See Regulation 5]',
            exact: true
        });

        // =====================================================
        // DETAILS OF AUTHORIZED COURIER
        this.courierRegistrationNumber_Text = this.page.getByText(this.courierRegistrationNumber);
        this.nameOfAuthorizedCourier_Text = this.page.getByText(this.nameOfAuthorizedCourier);

        // DETAILS OF ON BOARD COURIER(if Applicable)
        this.nameOfTheOnboardCourier_Input = this.page.locator('input[name="obCourierName"]');
        this.onBoardCourierAddress1_Input = this.page.locator('input[name="obCourierAddress1"]');
        this.onBoardCourierAddress2_Input = this.page.locator('input[name="obCourierAddress2"]');
        this.onBoardCourierCity_Input = this.page.locator('input[name="obCourierCity"]');
        this.onBoardCourierState_Input = this.page.locator('input[name="obCourierState"]');
        this.onBoardCourierPostalCode_Input = this.page.locator('input[name="obCourierZip"]');
        this.onBoardCourierCountry_Dropdown = this.page.locator('select[name="obCourierCountry"]');

        // FLIGHT DETAILS
        this.airlines_Dropdown = this.page.locator('select[name="airLinesName"]');
        this.flightNumber_Dropdown = this.page.locator('select[name="flightNumber"]');
        this.airportOfArrival_Text = this.page.getByRole('cell', { name: 'AMT', exact: true });
        this.airpotOfShipment_Dropdown = this.page.locator('select[name="shipmentAirport"]');
        this.dateOfArrival_Input = this.page.locator('input[name="arrivalDate"]');
        this.timeOfArrival_Input = this.page.locator('input[name="arrivalTime"]');

        // MAWB DETAILS (DETAILS OF ITEMS IMPORTED)
        this.mawbNumber_Input = this.page.locator('input[name="mawbNumber"]');

        // HAWB DETAILS
        this.hawbNumber_Input = this.page.locator('input[name="hawbNumber"]');
        this.caseOfCRN_Dropdown = this.page.locator('select[name="crnType"]');
        this.numberOfPackages_Input = this.page.locator('input[name="packageCount"]');
        this.weight_Input = this.page.locator('input[name="packageWeight"]');
        this.descriptionOfGoods_Input = this.page.locator('textarea[name="goodsDescription"]');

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

        // Shipment Value
        this.value_Input = this.page.locator('input[name="hawbValue"]');
        this.currency_Dropdown = this.page.locator('select[name="currency"]');
        this.shipmentToBeTransShipped_Dropdown = this.page.locator('select[name="transhipOpt"]');
        this.placeOfTransShipment_Dropdown = this.page.locator('select[name="transhipDest"]');

        // MULTI PART SHIPMENT (MPS) DETAILS
        this.crnNumber_Input = this.page.locator('input[name="crnNumber"]');

        // Action buttons
        this.addCRN_Button = this.page.locator('a[href*="addCRNf.do"]');
        this.addHAWB_Button = this.page.locator('a[href*="addHAWBf.do"]');
        this.addMAWB_Button = this.page.locator('a[href*="addMAWBf.do"]');
        this.cancel_Button = this.page.getByRole('link').filter({ hasText: /^$/ }).nth(3);
        this.reset_Button = this.page.getByRole('link').filter({ hasText: /^$/ }).nth(4);
        this.saveAndContinue_Button = this.page.getByRole('link').filter({ hasText: /^$/ }).nth(5);
        this.submit_Button = this.page.locator('a[href*="createECM.do"]');

        this.detailsOFItemsImported_Text = this.page.getByText('DETAILS OF ITEMS IMPORTED:');

        // Shown when an ECM is already being filed for the selected flight
        this.flightAlreadyInitiatedMessage_Text = this.page.getByText('Filing of ECM for this flight');

        // Success Message
        this.successMessage_Text = this.page.getByText('ECM Filed Successfully, ECM');
    }

    // =====================================================
    // Methods

    async navigateToFileECMNonDocumentScreen(): Promise<void> {
        Logger.info(`Selecting Menu: ${this.mainMenu} > ${this.subMenu} > ${this.subSubMenu}`);
        await this.homePage.navigateToMenu(this.mainMenu, this.subMenu, this.subSubMenu);
    }

    async navigateToFreshECMFiling(): Promise<void> {
        Logger.info('Clicking on Fresh ECM Link');
        await this.click(this.freshECM_Link);
    }

    async navigateToListOfIncompleteECM(): Promise<void> {
        Logger.info('Clicking on List of Incomplete ECM Link');
        await this.click(this.listOfIncompleteECM_Link);
    }

    // DETAILS OF AUTHORIZED COURIER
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

    async getNameOfAuthorisedCourier(): Promise<string> {

        Logger.info(`Getting Name of Authorized Courier`);
        const courierName = (await this.getText(this.nameOfAuthorizedCourier_Text))?.trim();

        if (!courierName) {
            Logger.error(`Name of Authorized Courier is empty or not found: "${courierName}"`);
            throw new Error(`Name of Authorized Courier is empty or not found: "${courierName}"`);
        }
        Logger.info(`Name of Authorized Courier: ${courierName}`);
        return courierName;
    }

    // DETAILS OF ON BOARD COURIER(if Applicable)

    async enterNameOfOnboardCourier(): Promise<void> {
        const name = ecmDocFilingData.detailsOfOnboardCourierData.nameOfTheOnBoardCourier;
        Logger.info(`Entering Name of Onboard Courier: ${name}`);
        await this.fill(this.nameOfTheOnboardCourier_Input, name);
    }

    async enterOnboardCourierAddress1(): Promise<void> {
        const add1 = ecmDocFilingData.detailsOfOnboardCourierData.address1;
        Logger.info(`Entering Onboard Courier Address1: ${add1}`);
        await this.fill(this.onBoardCourierAddress1_Input, add1);
    }

    async enterOnboardCourierAddress2(): Promise<void> {
        const add2 = ecmDocFilingData.detailsOfOnboardCourierData.address2;
        Logger.info(`Entering Onboard Courier Address2: ${add2}`);
        await this.fill(this.onBoardCourierAddress2_Input, add2);
    }

    async enterOnboardCourierCity(): Promise<void> {
        const city = ecmDocFilingData.detailsOfOnboardCourierData.city;
        Logger.info(`Entering Onboard Courier City: ${city}`);
        await this.fill(this.onBoardCourierCity_Input, city);
    }

    async enterOnboardCourierPostalCode(): Promise<void> {
        const code = ecmDocFilingData.detailsOfOnboardCourierData.postalCode;
        Logger.info(`Entering Onboard Courier Postal Code: ${code}`);
        await this.fill(this.onBoardCourierPostalCode_Input, code);
    }

    async enterOnboardCourierState(): Promise<void> {
        const state = ecmDocFilingData.detailsOfOnboardCourierData.state;
        Logger.info(`Entering Onboard Courier State: ${state}`);
        await this.fill(this.onBoardCourierState_Input, state);
    }

    async selectOnboardCourierCountry(): Promise<void> {
        const country = ecmDocFilingData.detailsOfOnboardCourierData.country;
        Logger.info(`Selecting Onboard Courier country: ${country}`);
        await this.selectOption(this.onBoardCourierCountry_Dropdown, country);
    }

    // Common Method to enter DETAILS OF ON BOARD COURIER
    async enterDetailsOfOnboardCourier(): Promise<void> {

        Logger.info('Entering On Board Courier details');

        await this.enterNameOfOnboardCourier();
        await this.enterOnboardCourierAddress1();
        await this.enterOnboardCourierAddress2();
        await this.enterOnboardCourierCity();
        await this.enterOnboardCourierPostalCode();
        await this.enterOnboardCourierState();
        await this.selectOnboardCourierCountry();

        Logger.success('On Board Courier details entered successfully');
    }

    // Flight Details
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

    async selectAirportOfShipment(): Promise<void> {
        const ship = ecmDocFilingData.flightDetailsData.airportOfShipment;
        Logger.info(`Selecting Airport Of Shipment: ${ship}`);
        await this.selectOption(this.airpotOfShipment_Dropdown, ship);
    }

    async enterDateOfArrival(): Promise<void> {
        const date = ecmDocFilingData.flightDetailsData.dateOfArrival;
        Logger.info(`Entering Date of Arrival: ${date}`);
        await this.fill(this.dateOfArrival_Input, date);
    }

    async enterTimeOfArrival(): Promise<void> {
        const time = ecmDocFilingData.flightDetailsData.timeOfArrival;
        Logger.info(`Entering Date of Arrival: ${time}`);
        await this.fill(this.timeOfArrival_Input, time);
    }

    // Common Method to enter FLIGHT DETAILS
    async enterFlightDetails(): Promise<void> {

        Logger.info('Entering Flight Details');

        await this.selectAirlines();
        await this.selectFlightNumber();
        await this.getAirportOfArrival();
        await this.selectAirportOfShipment();
        await this.enterDateOfArrival();
        await this.enterTimeOfArrival();

        Logger.success('Flight details entered successfully');
    }

    // DETAILS OF ITEMS IMPORTED (MAWB Number)
    async enterMawbNumber(): Promise<void> {
        const mawbNumber: string = ecmDocFilingData.mawbNumber;
        Logger.info(`Entering MAWB Number: ${mawbNumber}`);
        await this.fill(this.mawbNumber_Input, mawbNumber);
    }

    // HAWB Details
    async enterHawbNumber(): Promise<void> {
        const hawb = ecmDocFilingData.hawbDetailsData.hawbNumber;
        Logger.info(`Entering HAWB Number: ${hawb}`);
        await this.fill(this.hawbNumber_Input, hawb);
    }

    async selectCaseOfCRN(): Promise<void> {
        const crn = ecmDocFilingData.hawbDetailsData.caseOfCRN;
        Logger.info(`Selecting Case of CRN: ${crn}`);
        await this.selectOption(this.caseOfCRN_Dropdown, crn);
    }

    async enterNumberOfPackages(): Promise<void> {
        const pack = ecmDocFilingData.hawbDetailsData.numberOfPackages;
        Logger.info(`Entering Number of Packages / Pieces / Bags / ULD: ${pack}`);
        await this.fill(this.numberOfPackages_Input, pack);
    }

    async enterWeight(): Promise<void> {
        const weight = ecmDocFilingData.hawbDetailsData.weight;
        Logger.info(`Entering Weight (in Kg.): ${weight}`);
        await this.fill(this.weight_Input, weight);
    }

    async enterDescriptionOfGoods(): Promise<void> {
        const descriptionOfGoods = ecmDocFilingData.hawbDetailsData.descriptionOfGoods;
        Logger.info(`Entering Description of Goods: ${descriptionOfGoods}`);
        await this.fill(this.descriptionOfGoods_Input, descriptionOfGoods);
    }

    // Common Method to enter HAWB DETAILS
    async enterHawbDetails(): Promise<void> {

        Logger.info('Entering HAWB Details');

        await this.enterHawbNumber();
        await this.selectCaseOfCRN();
        await this.enterNumberOfPackages();
        await this.enterWeight();
        await this.enterDescriptionOfGoods();

        Logger.success('HAWB details entered successfully');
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

    // Value
    async enterValue(): Promise<void> {
        const value: string = ecmDocFilingData.value;
        Logger.info(`Entering Value: ${value}`);
        await this.fill(this.value_Input, value);
    }

    // Currency 
    async selectCurrency(): Promise<void> {
        const currency: string = ecmDocFilingData.currency;
        Logger.info(`Selecting Currency: ${currency}`);
        await this.selectOption(this.currency_Dropdown, currency);
    }

    // Shipment to be Trans-shipped, Place of Trans-shipment
    async selectShipmentToBeTransShipped(): Promise<void> {

        const shipmentOption: string = ecmDocFilingData.shipmentToBeTransShipped;
        const place: string = ecmDocFilingData.placeOfTransShipment;

        Logger.info(`Selecting Shipment to be Trans-shipped: ${shipmentOption}`);
        await this.selectOption(this.shipmentToBeTransShipped_Dropdown, shipmentOption);

        if (shipmentOption.toUpperCase() === 'YES') {
            Logger.info(`Selecting Place of Trans-shipment: ${place}`);
            await this.selectOption(this.placeOfTransShipment_Dropdown, place);
        }
    }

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

    // ADD HAWB button
    async clickADDHAWB(): Promise<void> {

        /*Logger.info('Clicking on ADD HAWB button');
        await this.click(this.addHAWBButton);
        await this.waitForLoadState();
        */

        const numberOfHawb: number = ecmDocFilingData.hawbNumberCount;

        if (numberOfHawb > 1) {

            for (let i = 0; i < numberOfHawb - 1; i++) {

                await this.enterHawbDetails();
                await this.enterDetailsOfConsignor();
                await this.enterDetailsOfConsignee();
                await this.enterValue();
                await this.selectCurrency();
                await this.selectShipmentToBeTransShipped();
                await this.addCRNNumbersIfApplicable();

                Logger.info('Clicking on ADD HAWB button');
                await this.click(this.addHAWB_Button);

                await this.waitForLoadState();
            }
        }
    }

    // ADD MAWB button
    async clickADDMAWB(): Promise<void> {

        Logger.info('Clicking on ADD MAWB button');
        await this.click(this.addMAWB_Button);
        await this.waitForLoadState();

        const numberOfMawb: number = ecmDocFilingData.mawbNumberCount;

        if (numberOfMawb > 1) {

            for (let i = 0; i < numberOfMawb - 1; i++) {

                await this.enterHawbDetails();
                await this.enterDetailsOfConsignor();
                await this.enterDetailsOfConsignee();
                await this.enterValue();
                await this.selectCurrency();
                await this.selectShipmentToBeTransShipped();
                await this.addCRNNumbersIfApplicable();
                await this.clickADDHAWB();

                Logger.info('Clicking on ADD MAWB button');
                await this.click(this.addMAWB_Button);

                await this.waitForLoadState();
            }
        }
    }

    // CANCEL button
    async cancelEcmFiling(): Promise<void> {
        Logger.info('Clicking on Cancel button');
        await this.click(this.cancel_Button);
    }

    // Reset button
    async resetEcmFiling(): Promise<void> {
        Logger.info('Clicking on Reset button');
        await this.click(this.reset_Button);
    }

    //Save & Continue button
    async saveAndContinueEcmFiling(): Promise<void> {
        Logger.info('Clicking on Save & Continue button');
        await this.click(this.saveAndContinue_Button);
    }

    // Submit button
    async submitEcmFiling(): Promise<void> {

        Logger.info('Clicking on Submit button');
        await this.click(this.submit_Button);

        // Wait for either successful filing or flight-already-initiated message.
        const result = await Promise.race([
            this.successMessage_Text.waitFor({ state: 'visible' }).then(() => 'SUCCESS'),
            this.flightAlreadyInitiatedMessage_Text.waitFor({ state: 'visible' }).then(() => 'FLIGHT_ALREADY_INITIATED')
        ]);

        // Handle flight already initiated scenario.
        if (result === 'FLIGHT_ALREADY_INITIATED') {

            const errorMessage = await this.getText(this.flightAlreadyInitiatedMessage_Text);
            const flight = ecmDocFilingData.flightDetailsData.flightNumber;

            Logger.warn(`ECM filing was already initiated for this flight: ${flight}. Application message: ${errorMessage}`);
            throw new Error('ECM filing was already initiated for this flight: ${flight}.');
        }
    }

    // Success message
    async getEcmNumberFromSuccessMessage(): Promise<string> {

        await this.successMessage_Text.waitFor({ state: 'visible' });
        Logger.info('Success Message is visible');

        const message = await this.getText(this.successMessage_Text);
        const ecmNumber = message.match(/ECM_[A-Z0-9]+_\d{4}-\d{4}_\d+/)?.[0];

        if (!ecmNumber) {
            Logger.error(`ECM number not found in message: "${message}"`);
            throw new Error(`ECM number not found in message: "${message}"`);
        }

        Logger.info(`Extracted ECM number: ${ecmNumber}`);
        return ecmNumber;
    }

    // Fill Complete Form
    async fileFreshECMNonDocument(): Promise<string> {

        Logger.step('Starting Fresh ECM Document Filing');

        await this.navigateToFileECMNonDocumentScreen();
        await this.navigateToFreshECMFiling();
        await this.enterFlightDetails();
        await this.enterMawbNumber();
        await this.enterHawbDetails();
        await this.enterDetailsOfConsignor();
        await this.enterDetailsOfConsignee();
        await this.enterValue();
        await this.selectCurrency();
        await this.selectShipmentToBeTransShipped();
        await this.addCRNNumbersIfApplicable();
        await this.clickADDHAWB();
        await this.clickADDMAWB();
        await this.submitEcmFiling();

        const ecmNumber = await this.getEcmNumberFromSuccessMessage();

        Logger.success(`ECM Number generated successfully. ECM No.: ${ecmNumber}`);
        Logger.success(`Fresh ECM Non Document filed successfully. ECM Number: ${ecmNumber}`);

        return ecmNumber;
    }
}