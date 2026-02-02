import { Writable } from 'node:stream';
import util from 'node:util';

type LoggerLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LoggerLevel;
  message: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

function format(entry: LogEntry): string {
  const { level, message, timestamp, meta } = entry;
  const base = `[${timestamp}] ${level.toUpperCase().padEnd(5)} :: ${message}`;
  if (!meta || Object.keys(meta).length === 0) {
    return base;
  }
  return `${base} ${util.inspect(meta, { depth: null, colors: false })}`;
}

function write(level: LoggerLevel, message: string, meta?: Record<string, unknown> | Error): void {
  const payload: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
  };

  if (meta) {
    if (meta instanceof Error) {
      payload.meta = {
        name: meta.name,
        message: meta.message,
        stack: meta.stack,
      };
    } else {
      payload.meta = meta;
    }
  }

  const output = format(payload);
  if (level === 'error') {
    console.error(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  debug: (message: string, meta?: Record<string, unknown> | Error) => write('debug', message, meta),
  info: (message: string, meta?: Record<string, unknown> | Error) => write('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown> | Error) => write('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown> | Error) => write('error', message, meta),
};

export const stream = new Writable({
  write(chunk, _encoding, callback) {
    const message = chunk.toString().trim();
    if (message.length > 0) {
      logger.info(message);
    }
    callback();
  },
});
