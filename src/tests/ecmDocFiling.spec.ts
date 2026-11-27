import { meta } from 'reporting-labs';
import { test, expect } from '../fixtures/auth.fixture';
import { Logger } from '../utils/LoggerUtils'

/**
 * End-to-end tests for the Courier ECM document flow.
 *
 * Flow covered (the two tests depend on each other):
 *  1. File a fresh ECM document            -> status must be FILED
 *  2. Feed the IGM number for that ECM     -> status must be IGM UPDATED
 *
 * How the tests are linked:
 *  - The suite runs in serial mode, so the tests run in order in the same worker and
 *    the second one only runs if the first one passes.
 *  - `ecmNumber` is shared at suite level: test 1 sets it, test 2 reads it.
 *    Because of this, test 2 cannot be run on its own (the ECM number would be empty).
 *
 * Page objects used (all taken from PageObjectsManager via the userLogin fixture):
 *  - FileECM_DOC_Page, FeedIGMNumber_Page, PrintECM_page
 */

test.describe('Verify ECM Document Fresh Filing', { tag: ['@sanity', '@regression'] }, () => {
    test.describe.configure({ mode: "serial" });

    let ecmNumber: string = "";

    // ======================================================
    // Test 1: file a fresh ECM document and check that its status is FILED

    test('Verify ECM Document Fresh Filing', async ({ userLogin }) => {

        meta({
            priority: 'P1',
            severity: 'blocker',
            owner: 'Pushkal R. Shripad',
            feature: 'ECM Documnet filling'
        });

        Logger.info('===== TEST START: Verify ECM Document Fresh Filing =====');

        // let objCourierPage: any, objHomePage: any, objFileECMDocPage: any, objPrintECMPage: any;

        const logInUser = 'COURIER';
        const pageObjectsManager = await userLogin(logInUser);
        const objCourierPage = pageObjectsManager.getPage();
        const objHomePage = pageObjectsManager.getHomePage();
        const objFileECMDocPage = pageObjectsManager.getFileECMDOCPage();
        const objPrintECMPage = pageObjectsManager.getPrintECMPage();

        await test.step(`Login as: ${logInUser} and open the ECCS home page`, async () => {

            Logger.info(`Step 1: Logging in as: ${logInUser}`);

            await objCourierPage.goto('/eccs');

            const eccsTitle = await objHomePage.getECCSPageTitle();
            await expect(eccsTitle).toContain('ECCS: Express Cargo Clearance System');

            Logger.success('Step 1: Logged in and opened /eccs');
        });

        await test.step('File a fresh ECM document', async () => {

            Logger.info('Step 2: Filing a fresh ECM document');

            // Complete ECM Document filing business flow.
            ecmNumber = await objFileECMDocPage.fileFreshECMDocument();

            Logger.success(`Step 2: ECM filed: ${ecmNumber}`);
        });

        await test.step('Verify the success message contain ECM Number', async () => {
            Logger.info(`Step 3: Verify the success message contain the ECM Number: ${ecmNumber}`);

            const successMessage = await objFileECMDocPage.getEcmNumberFromSuccessMessage();
            expect(successMessage).toContain(ecmNumber);

            Logger.info(`Step 3: ECM Number in success message verified successfully. ECM: ${ecmNumber}`);
        });

        await test.step('Verify the ECM status is FILED', async () => {

            // Check ECM status
            Logger.info(`Step 4: Checking ECM status for ${ecmNumber}`);

            await objPrintECMPage.printECM(ecmNumber);

            const status = await objPrintECMPage.verifyStatusInTable(ecmNumber);

            // Validate ECM status = FILED
            expect(status).toContain('FILED');
            Logger.success(`Step 4: ECM: "${ecmNumber}", Expected: "FILED", Actual Status: "${status}" validated successfully.`);
        });
        Logger.success(`===== TEST END: Verify ECM Document Fresh Filing passed for ECM: "${ecmNumber}" =====`);
    });

    // ======================================================
    // Test 2: feed the IGM number for the ECM filed in test 1 and check that its status is IGM UPDATED
    // Depends on test 1 (uses its ecmNumber).

    test('Verify Feed IGM Number', async ({ userLogin }) => {

        meta({
            priority: 'P1',
            severity: 'blocker',
            owner: 'Pushkal R. Shripad',
            feature: 'Feed IGM Number'
        });

        Logger.info(`===== TEST START: Verify Feed IGM Number | ECM: "${ecmNumber}" =====`);

        //let objCourierPage: any, objFeedIGMNumberPage: any, objPrintECMPage: any, objHomePage: any;

        const logInUser = 'COURIER';

        const pageObjectsManager = await userLogin(logInUser);

        const objCourierPage = pageObjectsManager.getPage();
        const objHomePage = pageObjectsManager.getHomePage();
        const objFeedIGMNumberPage = pageObjectsManager.getFeedIGMNumberPage();
        const objPrintECMPage = pageObjectsManager.getPrintECMPage();

        await test.step(`Login as: ${logInUser} and open the ECCS home page`, async () => {

            Logger.info(`Step 1: Logging in as: ${logInUser}`);

            await objCourierPage.goto('/eccs');

            const eccsTitle = await objHomePage.getECCSPageTitle();

            expect(eccsTitle).toContain('ECCS: Express Cargo Clearance System');

            Logger.success('Step 1: Logged in and opened /eccs');
        });

        await test.step(`Feed IGM Number for ECM ${ecmNumber}`, async () => {

            Logger.info(`Step 2: Feeding IGM Number for ECM: ${ecmNumber}`);

            await objFeedIGMNumberPage.feedIGMNumber(ecmNumber);

            Logger.success(`Step 2: IGM Number feed and submitted for ECM: ${ecmNumber}`);
        });

        await test.step('Verify the success message contains the ECM number', async () => {

            Logger.info(`Step 3: Verifying success message contains ECM: ${ecmNumber}`);

            const messageEcmNumber: string = await objFeedIGMNumberPage.getEcmNumberFromSuccessMessage();
            Logger.info(`Step 3: ECM number in success message: "${messageEcmNumber}"`);

            await expect(messageEcmNumber).toContain(ecmNumber);
            Logger.success(`Step 3: Success message validated for ECM: ${ecmNumber}`);
        });

        await test.step('Open the Print ECM and read its status', async () => {

            // Check ECM status
            Logger.info(`Step 4: Checking ECM status for ${ecmNumber}`);

            await objPrintECMPage.printECM(ecmNumber);
            const ecmNum = await objPrintECMPage.verifyEcmNumberInTable(ecmNumber);
            const flightNum = await objPrintECMPage.verifyFlightNumberInTable(ecmNumber);
            const ecmDate = await objPrintECMPage.verifyEcmDateInTable(ecmNumber);
            const ecmStatus: string = await objPrintECMPage.verifyStatusInTable(ecmNumber);

            Logger.info(`Step 4: ECM Number: ${ecmNum}, Flight Number: ${flightNum}, ECM Filing Date: ${ecmDate}, Status: ${ecmStatus}`);
        });

        await test.step('Verify the ECM status is IGM UPDATED', async () => {

            Logger.info(`Step 5: Validating status. Expected: "IGM UPDATED".`);

            const status = await objPrintECMPage.verifyStatusInTable(ecmNumber);

            // Validate ECM status = IGM UPDATED
            expect(status).toContain('IGM UPDATED');
            Logger.success(`ECM: "${ecmNumber}", Expected: "IGM UPDATED", Actual Status: "${status}" validated successfully.`);
        });
        Logger.success(`===== TEST END: Verify Feed IGM Number passed for ECM: "${ecmNumber}" =====`);
    });
});