import { BrowserContext, test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import { authenticateUser, getStorageStatePath } from "../utils/AuthHelper";
import { PageObjectsManager } from '../managers/PageObjectsManager';
import { UserRole } from '../config/users';
import { Logger } from '../utils/LoggerUtils';

/**
 * Playwright fixture that logs a user in (by role) and hands the test a ready-to-use
 * PageObjectsManager.
 *
 * Responsibilities:
 *  - Reuse a saved login session (storage state) for the role when one exists
 *  - Log in again and save a new session when none exists or the saved one has expired
 *  - Create a separate browser context and page for each role requested
 *  - Close every context it created when the test ends
 *
 * Usage:
 *  - Import `test` and `expect` from this file instead of '@playwright/test', then:
 *      test('...', async ({ userLogin }) => {
 *          const pom = await userLogin(role);
 *          await pom.getHomePage().selectMenu(...);
 *      });
 *  - Call userLogin() once per role. A test that needs two users (e.g. maker and checker)
 *    calls it twice and gets two independent browser contexts.
 */

// Signature of the function the test receives: role in, logged-in PageObjectsManager out

type UserLogin = (role: UserRole) => Promise<PageObjectsManager>;

// Fixtures added by this file

type AuthFixtures = {
    userLogin: UserLogin;
};

// Login (with OTP) can be slow, so make sure the test gets at least 5 minutes

export const test = base.extend<AuthFixtures>({
    userLogin: async ({ browser }, use, testInfo) => {
        testInfo.setTimeout(Math.max(testInfo.timeout, 5 * 60 * 1000));

        Logger.info('========== USER LOGIN FIXTURE START ==========');
        Logger.debug(`Test: ${testInfo.title}`);
        Logger.debug(`Timeout: ${testInfo.timeout} ms`);

        const contexts: BrowserContext[] = [];

        /**
         * Returns a logged-in PageObjectsManager for the given role.
         *
         * Flow:
         *  1. Use the saved session if present, otherwise log in and save one
         *  2. Open a new context with that session and check it still works
         *  3. If the session has expired, delete it, log in again and open a fresh context
         *
         * @param role User role to log in as.
         */

        const userLogin: UserLogin = async (role) => {

            Logger.info(`========== AUTH REQUEST: ${role} ==========`);
            const storagePath = getStorageStatePath(role);
            Logger.debug(`Checking saved session: ${storagePath}`);

            // Step 1: Check whether saved authentication exists

            if (!fs.existsSync(storagePath)) {

                Logger.info(`[${role}] No saved session found. Authentication required.`);
                await authenticateUser(browser, role);
                Logger.success(`[${role}] New authentication completed.`);
            } else {
                Logger.info(`[${role}] Saved session found. Using existing authentication.`);
            }

            // Step 2: Create browser context using saved session

            Logger.debug(`[${role}] Creating browser context using storage state.`);

            let context = await browser.newContext({ storageState: storagePath });
            contexts.push(context);

            Logger.debug(`[${role}] Browser context created.`);

            // Step 3: Create page and PageObjectsManager

            const page = await context.newPage();
            Logger.debug(`[${role}] Browser page created.`);

            let objPageObjectManager = new PageObjectsManager(page);
            Logger.debug(`[${role}] PageObjectsManager created.`);

            const homePage = objPageObjectManager.getHomePage();

            try {
                // Step 4: Verify saved session

                Logger.step(`[${role}] Opening ECCS using saved session.`);

                await objPageObjectManager.getPage().goto('/eccs', {
                    waitUntil: 'domcontentloaded',
                });

                Logger.debug(`[${role}] ECCS page loaded.`);

                Logger.step(`[${role}] Verifying authenticated home page.`);

                await homePage.waitForHomeReady(10_000);
                //await homePage.verifyAvailableWorkSummaryHeadingVisible();    // Commented 24/10/2026 Removed expect

                Logger.success(`[${role}] Saved session is valid.`);

                Logger.info(`========== AUTH REQUEST COMPLETED: ${role} ==========`);

                return objPageObjectManager;

            } catch (error) {

                // Step 5: Saved session expired

                Logger.warn(`[${role}] Saved session is expired or invalid.`);

                Logger.debug(`[${role}] Closing expired browser context.`);

                await context.close();

                const contextIndex = contexts.indexOf(context);

                if (contextIndex !== -1) {
                    contexts.splice(contextIndex, 1);
                }

                Logger.debug(`[${role}] Removing expired storage state.`);

                fs.rmSync(storagePath, {
                    force: true
                });

                Logger.info(`[${role}] Starting fresh authentication.`);

                // Step 6: Perform fresh authentication

                await authenticateUser(browser, role);

                Logger.success(`[${role}] Fresh authentication completed.`);

                // Step 7: Create new authenticated context

                Logger.debug(`[${role}] Creating new context with fresh session.`);

                context = await browser.newContext({
                    storageState: storagePath
                });

                contexts.push(context);

                Logger.debug(`[${role}] New authenticated context created.`);

                const page = await context.newPage();

                Logger.debug(`[${role}] New authenticated page created.`);

                let pomObj = new PageObjectsManager(page);

                Logger.debug(`[${role}] New PageObjectsManager created.`);

                Logger.info(`========== AUTH REQUEST COMPLETED: ${role} ==========`);

                return pomObj;
            }
        };

        await use(userLogin);

        // Close all role contexts created by this test

        Logger.info(`Closing ${contexts.length} role context(s) for test: ${testInfo.title}`);

        await Promise.all(contexts.map(async (context) => {
            try {
                await context.close();
            } catch (error) {
                Logger.warn(`Failed to close browser context: ${error instanceof Error
                    ? error.message
                    : String(error)
                    }`
                );
            }
        })
        );

        Logger.info('========== USER LOGIN FIXTURE END ==========');
    },
});

export { expect } from '@playwright/test';