/**
 * Shared HTTP client placeholder for communicating with the FastAPI backend.
 * Endpoint methods will be added in subsequent phases.
 */

import { APP_CONFIG } from './config.js';

export async function apiRequest(path, options = {}) {
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  return response;
}
