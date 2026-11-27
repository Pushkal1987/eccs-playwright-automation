import { DateUtils } from './DateUtils';  
/**
 * Static helpers for generating random test data.
 *
 * Usage:
 *  - Call the methods directly; no object needs to be created:
 *      const igmNumber = RandomUtils.generateIGMNumber();
 */


export class RandomUtils {
 
    // Generates a random 7-digit IGM number.
    static generateIGMNumber(): number {
        const randomNumber = Math.floor(1000000 + Math.random() * 9000000);
        return randomNumber;
    }

    // Generates a HAWB number in the format HAWBYYYYMMDDHHMMSS
    static generateHAWBNumber(): string {
        return `HAWB${DateUtils.getCurrentTimestamp()}`;
    }

    // Generates a MAWB number in the format YYYYMMDDHHMMSS
    static generateMAWBNumber(): string {
        return DateUtils.getCurrentTimestamp();
    }

    // // Generates a CRN number in the format CRNYYYYMMDDHHMMSS
    static generateCRNNumber(): string {
        return `CRN${DateUtils.getCurrentTimestamp()}`
    }
}