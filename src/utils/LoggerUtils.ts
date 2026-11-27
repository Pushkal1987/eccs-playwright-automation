import winston from "winston"; 
import Transport from "winston-transport"; 
import DailyRotateFile from "winston-daily-rotate-file";

/**
 * Logger for the whole framework (built on winston).
 *
 * Responsibilities:
 *  - Define the log levels used by the framework (error, warn, success, info, step, test, debug)
 *  - Print every log line to the terminal with the level coloured
 *  - Write every log line to daily log files (framework, combined and error logs)
 *  - Give the page objects, fixtures and tests one simple class to call: Logger
 *
 * Usage:
 *  - Import the class and call the static methods; no object needs to be created:
 *      Logger.info('Navigating to menu');
 *      Logger.success('ECM filed');
 *      Logger.error('ECM number not found');
 *  - Both `import { Logger }` and `import Logger` (default export) work.
 *
 * Output:
 *  - Terminal: 26/10/2026 14:05:09 [INFO] message   (only the level is coloured)
 *  - Files:    2026-10-26 14:05:09 [INFO] message   (written to src/logs/)
 */


// ======================================================  
// Custom Log Levels  

const customLevels = { 
    levels: 
    { 
        error: 0, 
        warn: 1, 
        success: 2, 
        info: 3, 
        step: 4, 
        test: 5, 
        debug: 6, 
    }, 
}; 
 
// ======================================================  
// Custom Terminal Transport    
 
class TerminalTransport extends Transport { 
    constructor() { 
        super(); 
    } 
 
    log(info: any, callback: () => void): void { 
        const timestamp = new Date() 
            .toLocaleString("en-IN", { 
                year: "numeric", 
                month: "2-digit",  
                day: "2-digit", 
                hour: "2-digit", 
                minute: "2-digit", 
                second: "2-digit", 
                hour12: false, 
            }) 
            .replace(",", ""); 
 
        const colors: Record<string, string> = { 
            ERROR: "\x1b[31m", // Red  
            WARN: "\x1b[33m", // Yellow  
            SUCCESS: "\x1b[32m", // Green  
            INFO: "\x1b[34m", // Blue  
            STEP: "\x1b[35m", // Magenta  
            TEST: "\x1b[36m", // Cyan  
            DEBUG: "\x1b[90m", // Gray  
        }; 
 
        const reset = "\x1b[0m"; 
 
        const level = info.level.toUpperCase(); 
 
        const color = colors[level] ?? reset; 
 
        // Color only the log level  
 
        const message = 
            `${timestamp} ${color}[${level}]${reset} ${info.message}`; 
 
        process.stdout.write(message + "\n"); 
 
        callback(); 
    } 
} 
 
// ======================================================  
// File Log Format  
 
const fileFormat = winston.format.combine( 
    winston.format.timestamp({ 
        format: "YYYY-MM-DD HH:mm:ss", 
    }), 
 
    winston.format.printf(({ timestamp, level, message }) => { 
        return `${timestamp} [${level.toUpperCase()}] ${message}`; 
    }) 
); 
 
// ======================================================  
// Logger   
 
const logger = winston.createLogger({ 
    levels: customLevels.levels, 
 
    // debug = lowest priority, so all custom levels are logged  
    level: "debug", 
 
    transports: [ 
        // ==================================================  
        // 1. Terminal / Console  
 
        new TerminalTransport(), 
 
        // ==================================================
        // 2. Framework Log

        new DailyRotateFile({
            filename: "src/logs/framework-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            maxFiles: "7d",
            format: fileFormat, 
        }), 
 
        // ==================================================
        // 3. Combined Log

        new DailyRotateFile({
            filename: "src/logs/combined-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            maxFiles: "7d",
            format: fileFormat, 
        }), 
 
        // ==================================================
        // 4. Error Log

        new DailyRotateFile({
            filename: "src/logs/error-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            maxFiles: "7d",
            level: "error", 
            format: fileFormat, 
        }), 
    ], 
}); 
 
// ======================================================  
// Logger Utility Class  
 
export class Logger { 
 
    static info(message: string): void { 
        logger.log("info", message); 
    } 
 
    static warn(message: string): void { 
        logger.log("warn", message); 
    } 
 
    static error(message: string): void { 
        logger.log("error", message); 
    } 
 
    static debug(message: string): void { 
        logger.log("debug", message); 
    } 
 
    static success(message: string): void { 
        logger.log("success", message); 
    } 
 
    static step(message: string): void { 
        logger.log("step", message); 
    } 
 
    static test(message: string): void { 
        logger.log("test", message); 
    } 
} 
 
export default Logger;