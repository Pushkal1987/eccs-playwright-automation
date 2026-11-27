/**
 * Static helpers for date-picker (calendar) fields.
 *
 * Responsibilities:
 *  - Open a calendar, pick the year and month from its dropdowns and click the day
 *  - Open a popup-window calendar, navigate to the month with its [<] / [>] buttons and click the day
 *  - Read the value shown in a date field
 *  - Check that the value shown matches an expected year / month / date
 *  - Convert month names (Jan, January, ...) and month numbers to the value the calendar uses
 *  - Split a DD/MM/YYYY string into the year / month / date the calendar methods expect
 *
 * Usage:
 *  - Call the methods directly; no object needs to be created. The page object passes in
 *    the locators of its own calendar:
 *      const { year, month, date } = CalendarUtils.parseDate('26/10/2026');
 *
 *      // Calendar with year / month dropdowns
 *      await CalendarUtils.selectDateFromCalendar(input, container, yearDropdown, monthDropdown,
 *                                                 dayCells, year, month, date);
 *
 *      // Calendar that opens in a popup window (navigated with [<<] [<] [>] [>>])
 *      await CalendarUtils.selectDateFromPopupCalendar(page, calendarIcon, year, month, date);
 *
 *      await CalendarUtils.validateSelectedDate(input, year, month, date);
 *
 * Assumptions about the calendars:
 *  - Dropdown calendar: the year and month dropdowns are <select> elements. The year option value
 *    is the year itself and the month option value is 0-based (0 = January ... 11 = December).
 *    The day cells show only the day number as their text (e.g. "26").
 *  - Popup calendar: a header such as "November 2026" is shown in a <b> element, the previous /
 *    next month buttons have the text "[<]" and "[>]", and each day is a link showing the day number.
 *  - The date field shows dates as DD/MM/YYYY.
 */

import { Locator, Page, expect } from '@playwright/test';
import { Logger } from './LoggerUtils';

export class CalendarUtils {

    private static readonly monthNameMap: Record<string, string> = {
        'jan': '0', 'january': '0',
        'feb': '1', 'february': '1',
        'mar': '2', 'march': '2',
        'apr': '3', 'april': '3',
        'may': '4',
        'jun': '5', 'june': '5',
        'jul': '6', 'july': '6',
        'aug': '7', 'august': '7',
        'sep': '8', 'sept': '8', 'september': '8',
        'oct': '9', 'october': '9',
        'nov': '10', 'november': '10',
        'dec': '11', 'december': '11'
    };

    /**
     * Splits a DD/MM/YYYY string (e.g. "05/11/2026" or "5/11/2026") into the
     * year / month / date strings used by the calendar methods.
     *  - month : "1"-"12" (normalizeMonth converts it to the 0-based value)
     *  - date  : no leading zero, because the day cells / links show plain numbers
     */
    static parseDate(value: string): { year: string; month: string; date: string } {
        if (!CalendarUtils.validateDateShape(value ?? '')) {
            throw new Error(`Date "${value}" is not a valid dd/mm/yyyy value`);
        }

        const [day, month, year] = value.trim().split('/');

        return {
            year,
            month: String(Number(month)),
            date: String(Number(day))
        };
    }

    /**
     * Returns today's date in the same shape as parseDate.
     * Pass a timeZone (e.g. 'Asia/Kolkata') when the application's date can differ
     * from the date on the machine running the tests.
     * Kept as a fallback for when the test data has no date.
     */
    static getToday(timeZone?: string): { year: string; month: string; date: string } {
        const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone,
            day: 'numeric',
            month: 'numeric',
            year: 'numeric'
        }).formatToParts(new Date());

        const getPart = (type: string): string => parts.find(p => p.type === type)!.value;

        return {
            year: getPart('year'),
            month: getPart('month'),
            date: String(Number(getPart('day')))
        };
    }

    static normalizeMonth(month: string): string {
        const monthValue = this.monthNameMap[month.trim().toLowerCase()];
        if (monthValue) {
            return monthValue;
        }

        const numericMonth = Number(month);
        if (!Number.isNaN(numericMonth) && numericMonth >= 1 && numericMonth <= 12) {
            return String(numericMonth - 1);
        }

        return month;
    }

    static validateDateShape(value: string): boolean {
        const datePattern = /^(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])\/\d{4}$/;
        return datePattern.test(value.trim());
    }

    /**
     * Calendar with year and month <select> dropdowns (same page, no popup window).
     */
    static async selectDateFromCalendar(
        calendarInput: Locator,
        calendarContainer: Locator,
        targetYear: Locator,
        targetMonth: Locator,
        targetDate: Locator,
        year: string,
        month: string,
        date: string
    ): Promise<void> {

        if (!year?.trim() || !month?.trim() || !date?.trim()) {
            throw new Error('A valid year, month and date are required to select a calendar date');
        }

        Logger.info(`Selecting date from calendar: ${date}/${month}/${year}`);

        await calendarInput.click();
        await calendarContainer.waitFor({
            state: 'visible',
            timeout: 5000
        });

        await targetYear.selectOption(year.trim());
        Logger.info(`Selected year: ${year}`);

        const normalizedMonth = CalendarUtils.normalizeMonth(month);
        await targetMonth.selectOption(normalizedMonth);
        Logger.info(`Selected month: ${month} => ${Number(normalizedMonth) + 1}`);

        const count = await targetDate.count();
        Logger.info(`Total date elements found: ${count}`);

        let selectedDateClicked = false;

        for (let i = 0; i < count; i++) {
            const dateText = await targetDate.nth(i).textContent();

            if (dateText?.trim() === date.trim()) {
                Logger.info(`Clicking date: ${date}`);
                await targetDate.nth(i).click();
                selectedDateClicked = true;
                break;
            }
        }

        if (!selectedDateClicked) {
            throw new Error(`Date "${date}" was not found in the calendar`);
        }
    }

    /**
     * Calendar that opens in a separate popup window and is navigated with
     * [<<] [<] [>] [>>] buttons (no year / month dropdowns).
     *
     *  - calendarTrigger : the calendar icon that opens the popup
     *  - year / month / date : as returned by parseDate (month 1-12 or a month name)
     */
    static async selectDateFromPopupCalendar(
        page: Page,
        calendarTrigger: Locator,
        year: string,
        month: string,
        date: string
    ): Promise<void> {

        if (!year?.trim() || !month?.trim() || !date?.trim()) {
            throw new Error('A valid year, month and date are required to select a calendar date');
        }

        const targetMonthIndex = Number(CalendarUtils.normalizeMonth(month));
        const targetYear = Number(year);

        if (Number.isNaN(targetMonthIndex) || Number.isNaN(targetYear)) {
            throw new Error(`Invalid month/year: ${month}/${year}`);
        }

        Logger.info(`Selecting date from popup calendar: ${date}/${month}/${year}`);

        // Open the popup and capture it
        const [popup] = await Promise.all([
            page.waitForEvent('popup'),
            calendarTrigger.click()
        ]);
        await popup.waitForLoadState('domcontentloaded');

        // Header such as "November 2026"
        const header = popup.locator('b').filter({ hasText: /^\s*[A-Za-z]+\s+\d{4}\s*$/ }).first();
        await header.waitFor({ state: 'visible', timeout: 5000 });

        const readHeader = async (): Promise<{ monthIndex: number; year: number }> => {
            const [name, yr] = (await header.innerText()).trim().split(/\s+/);
            return { monthIndex: Number(CalendarUtils.normalizeMonth(name)), year: Number(yr) };
        };

        // Move to the target month using [<] / [>]
        const current = await readHeader();
        const diff = (targetYear - current.year) * 12 + (targetMonthIndex - current.monthIndex);

        if (Math.abs(diff) > 120) {
            throw new Error(`Target ${month}/${year} is too far from the calendar's current month`);
        }

        if (diff !== 0) {
            const navButton = popup.getByText(diff > 0 ? '[>]' : '[<]', { exact: true });

            for (let i = 0; i < Math.abs(diff); i++) {
                const before = (await header.innerText()).trim();
                await navButton.click();
                await expect(header).not.toHaveText(before);   // wait for the month to change
            }
        }

        const reached = await readHeader();
        if (reached.year !== targetYear || reached.monthIndex !== targetMonthIndex) {
            throw new Error(`Calendar is showing "${(await header.innerText()).trim()}" instead of ${month}/${year}`);
        }
        Logger.info(`Calendar is showing: ${(await header.innerText()).trim()}`);

        // Click the day. If greyed-out days of the neighbouring months are also links,
        // they sit before (late-month dates) or after (early-month dates) the real one.
        const dayLinks = popup.getByRole('link', { name: date.trim(), exact: true });
        const dayLink = Number(date) <= 15 ? dayLinks.first() : dayLinks.last();

        Logger.info(`Clicking date: ${date}`);
        await Promise.all([
            popup.waitForEvent('close', { timeout: 3000 }).catch(() => { /* popup may stay open */ }),
            dayLink.click()
        ]);
    }

    static async getSelectedDate(
        dateInput: Locator
    ): Promise<string> {

        return await dateInput.inputValue();
    }

    static async getSelectedCalendarDate(
        calendarInput: Locator
    ): Promise<string> {

        return await calendarInput.inputValue();
    }

    static async validateSelectedDate(
        dateInput: Locator,
        expectedYear: string,
        expectedMonth: string,
        expectedDate: string
    ): Promise<void> {

        const actualDate = await dateInput.inputValue();

        const monthMap: Record<string, string> = {
            Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
            Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
        };

        // Numeric months (1-12) are used as they are; month names go through the
        // 0-based map and are converted back to 1-12.
        const monthNumber = monthMap[expectedMonth]
            ?? (/^\d+$/.test(expectedMonth.trim())
                ? expectedMonth.trim()
                : String(Number(this.normalizeMonth(expectedMonth)) + 1));

        if (!monthNumber || Number.isNaN(Number(monthNumber))) {
            throw new Error(`Invalid month: ${expectedMonth}`);
        }

        const expectedFormattedDate = `${expectedDate.padStart(2, '0')}/${monthNumber.padStart(2, '0')}/${expectedYear}`;

        Logger.info(`Expected Date: ${expectedFormattedDate}`);
        Logger.info(`Actual Date: ${actualDate}`);

        if (!this.validateDateShape(actualDate)) {
            throw new Error(`Calendar selected value "${actualDate}" is not a valid dd/mm/yyyy value`);
        }

        expect(actualDate).toBe(expectedFormattedDate);
    }
}