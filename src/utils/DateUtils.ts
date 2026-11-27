/**
 * Static helpers for dates and times used in test data and reports.
 *
 * Usage:
 *  - Call the methods directly; no object needs to be created:
 *      const today = DateUtils.getCurrentDate();
 *      const time = DateUtils.getCurrentTime();
 *
 * Note: all values use the time zone of the machine running the tests, so a CI machine
 * in UTC returns different times than a local machine in IST.
 */

export class DateUtils {

    private static readonly locale = 'en-GB';

    // DD/MM/YYYY
    static getCurrentDate(timeZone?: string): string {
        return new Intl.DateTimeFormat('en-GB', {
            timeZone,
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(new Date());
    }

    // HH:MM
    static getCurrentTime(): string {
        return new Intl.DateTimeFormat(this.locale, {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(new Date());
    }

    static getCurrentDateTime(): string {
        return new Intl.DateTimeFormat(this.locale, {
            dateStyle: 'short',
            timeStyle: 'medium'
        }).format(new Date());
    }

    // Returns date and time in YYYYMMDDHHMMSS format 
    static getCurrentTimestamp(): string {

        const now = new Date();

        //const date = new Date();

        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();

        //return `${day}${month}${year}`;
        const time = this.getCurrentTime()
            .replace(/:/g, '');
        const milliseconds = String(now.getMilliseconds())
            .padStart(3, '0');

        return `${day}${month}${year}${time}${milliseconds}`;
    }

    static getTimestamp(): number {
        return Date.now();
    }

    static getISODate(): string {
        return new Date().toISOString();
    }

    static addDays(days: number): Date {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date;
    }

    static subtractDays(days: number): Date {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date;
    }
}