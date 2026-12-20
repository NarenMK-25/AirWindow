const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};

export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const json = (status, body) => ({ statusCode: status, headers: HEADERS, body: JSON.stringify(body) });

export const errorResponse = (err) => {
  if (err instanceof HttpError) {
    return json(err.status, { error: { code: err.code, message: err.message, details: err.details } });
  }
  console.error('Unhandled error', err);
  return json(500, { error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error.' } });
};

export function oneOf(value, allowed, name, fallback) {
  if (value == null || value === '') return fallback;
  if (!allowed.includes(value)) {
    throw new HttpError(400, 'INVALID_PARAMETER', `Parameter "${name}" must be one of: ${allowed.join(', ')}.`);
  }
  return value;
}

export function intInRange(value, min, max, name, fallback) {
  if (value == null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(400, 'INVALID_PARAMETER', `Parameter "${name}" must be an integer between ${min} and ${max}.`);
  }
  return n;
}
