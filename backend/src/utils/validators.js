import { ApiError } from './ApiError.js';

export function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === '');

  if (missing.length) {
    throw new ApiError(400, 'Required fields are missing.', { missing });
  }
}

export function assertEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'A valid email is required.');
  }
}

