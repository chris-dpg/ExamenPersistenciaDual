export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  ERROR = "ERROR"
}

export class Logger {
  static log(level: LogLevel, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const extra = data ? ` | ${JSON.stringify(data)}` : "";
    console.log(`[${timestamp}] [${level}] ${message}${extra}`);
  }

  static debug(msg: string, data?: any) { this.log(LogLevel.DEBUG, msg, data); }
  static info(msg: string, data?: any)  { this.log(LogLevel.INFO,  msg, data); }
  static error(msg: string, data?: any) { this.log(LogLevel.ERROR, msg, data); }
}