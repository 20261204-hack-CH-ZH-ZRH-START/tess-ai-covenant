export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_FIELD_PATTERN =
  /(password|passwd|token|authorization|api[-_]?key|secret|private[-_]?key|mnemonic|seed|cookie|set-cookie|proxy-authorization|credential)/i;

const INLINE_SECRET_PATTERN =
  /(Bearer\s+[A-Za-z0-9\-._~+/]+=*|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9]{16,})/g;

export function redactString(input: string): string {
  return input.replace(INLINE_SECRET_PATTERN, '[REDACTED]');
}

export function redactValue(value: unknown, depth: number = 0): unknown {
  if (depth > 6) {
    return '[MAX_DEPTH]';
  }
  if (typeof value === 'string') {
    return redactString(value);
  }
  if (Array.isArray(value)) {
    return value.map((entry) => redactValue(entry, depth + 1));
  }
  if (value !== null && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_FIELD_PATTERN.test(key)) {
        output[key] = '[REDACTED]';
      } else {
        output[key] = redactValue(nested, depth + 1);
      }
    }
    return output;
  }
  return value;
}

export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

export function createLogger(component: string, minLevel: LogLevel = 'info', silent: boolean = false): Logger {
  const emit = (level: LogLevel, message: string, meta?: Record<string, unknown>): void => {
    if (silent || LEVEL_RANK[level] < LEVEL_RANK[minLevel]) {
      return;
    }
    const record = {
      timestamp: new Date().toISOString(),
      level,
      service: 'tess-ai-covenant',
      component,
      message: redactString(message),
      ...(meta ? { meta: redactValue(meta) } : {}),
    };
    const serialized = JSON.stringify(record);
    if (level === 'error') {
      process.stderr.write(`${serialized}\n`);
    } else {
      process.stdout.write(`${serialized}\n`);
    }
  };

  return {
    debug: (msg, meta) => emit('debug', msg, meta),
    info: (msg, meta) => emit('info', msg, meta),
    warn: (msg, meta) => emit('warn', msg, meta),
    error: (msg, meta) => emit('error', msg, meta),
  };
}
