import { Locator, Page } from "@playwright/test";
import { Logger } from "../utils/LoggerUtils";

/**
 * Static helpers for working with HTML results tables.
 *
 * Responsibilities:
 *  - Read the text of one cell in the row that contains a given unique text
 *  - Click the hyperlink in one cell of the row that contains a given unique text
 *
 * Usage:
 *  - Call the methods directly; no object needs to be created:
 *      const flight = await TableUtils.getCellValue(tableBody, ecmNumber, 2);
 *      await TableUtils.clickLinkInRow(tableBody, ecmNumber, 1);
 *  - Pass the locator of the table (or <tbody>) whose rows (<tr>) should be searched.
 *
 * How the row is found:
 *  Rows are matched with filter({ hasText }), which looks for the text ANYWHERE in the row,
 *  not in one column. The match is a case-insensitive substring match, so the text should be
 *  unique in the table (an ECM number is a good choice). If the text is in more than one row,
 *  Playwright's strict mode throws an error when the cell is read or clicked.
 *
 * Note: BasePage.getRowData() is the other table helper. It matches the key in ONE named column,
 * scans bottom to top and returns every cell of the row.
 */

export class TableUtils {

    // Max time (ms) to wait for the matching row to render before failing
    private static readonly ROW_RENDER_TIMEOUT = 10000;

     /**
     * Escapes characters that have a special meaning in a regular expression,
     * so the unique text (which may contain "." or "-") is matched literally.
     */

    private static escapeRegExp(text: string): string {
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

      /**
     * Finds the row that has a cell with exactly the given text.
     *
     * @param tableBody Locator of the table (or <tbody>) to search.
     * @param uniqueText Text that identifies the row.
     * @returns Locator of the matching row (the last one if several match).
     * @throws If the text is empty, or no matching row appears in time.
     */

     private static async findRow(tableBody: Locator, uniqueText: string): Promise<Locator> {
        const text = uniqueText?.trim();
 
        // Validate input before touching the UI
        if (!text) {
            Logger.error(`Unique text is not available: "${uniqueText}"`);
            throw new Error(`Unique text is not available: "${uniqueText}"`);
        }

        await tableBody.waitFor({ state: 'attached' });

        const exactText = new RegExp(`^\\s*${TableUtils.escapeRegExp(text)}\\s*$`);
        const row = tableBody
            .locator('tr')
            .filter({ has: tableBody.page().locator('td', { hasText: exactText }) })
            .last();
 
        // Wait for the row; fail with a clear message instead of a locator timeout
        try {
            await row.waitFor({ state: 'visible', timeout: TableUtils.ROW_RENDER_TIMEOUT });
        } catch {
            Logger.error(`No row found in the table for: "${text}"`);
            throw new Error(`No row found in the table for: "${text}"`);
        }
 
        return row;
    }

    // ======================================================
    // Methods
 
    /**
     * Returns the text from a specified column
     * of a row identified by unique text.
     *
     * @param tableBody Locator of the table (or <tbody>) to search.
     * @param uniqueText Text that identifies the row (must be the full text of one of its cells).
     * @param columnIndex 0-based index of the column to read.
     * @returns The trimmed text of the cell.
     * @throws If the row is not found, or the column does not exist in that row.
     */

    static async getCellValue(
        tableBody: Locator,
        uniqueText: string,
        columnIndex: number
    ): Promise<string> {
        Logger.info(`Getting column ${columnIndex} for row: "${uniqueText}"`);
 
        const row = await TableUtils.findRow(tableBody, uniqueText);
        const cell = row.locator('td').nth(columnIndex);

        // Fail with a clear message if the row has fewer columns than expected
        if (await cell.count() === 0) {
            Logger.error(`Column ${columnIndex} not found in the row for: "${uniqueText}"`);
            throw new Error(`Column ${columnIndex} not found in the row for: "${uniqueText}"`);
        }
 
        // innerText() returns the text as displayed
        const value = (await cell.innerText()).trim();
        Logger.info(`Column ${columnIndex} value for "${uniqueText}": "${value}"`);
        return value;
    }

    /**
     * Clicks the hyperlink in a specified column
     * of a row identified by unique text.
     * The link text must be exactly the unique text (e.g. the ECM number link).
     *
     * @param tableBody Locator of the table (or <tbody>) to search.
     * @param uniqueText Text that identifies the row and is also the name of the link.
     * @param columnIndex 0-based index of the column that holds the link.
     * @throws If the row is not found, or the link is not visible in that column.
     */
 
    static async clickLinkInRow(
        tableBody: Locator,
        uniqueText: string,
        columnIndex: number
    ): Promise<void> {
        const text = uniqueText?.trim();
        Logger.info(`Clicking link "${text}" in column ${columnIndex}`);
 
        const row = await TableUtils.findRow(tableBody, text);
 
        // Look for the link inside the required column of that row only
        const link = row.locator('td').nth(columnIndex).getByRole('link', { name: text, exact: true });
 
        // Make sure the link is visible before clicking it
        await link.waitFor({ state: 'visible' });
        await link.click();
 
        Logger.info(`Clicked link "${text}" successfully`);
    }
}