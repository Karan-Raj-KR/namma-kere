const API_BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details || [];
  }
}

export async function api(path, options = {}) {
  const { method = 'GET', body, headers = {}, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      method,
      credentials: 'include',
      headers: {
        'X-Requested-With': 'NammaKere',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(
      'Could not reach the Namma Kere server. Check your connection and try again.',
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data?.error?.message || 'Something went wrong. Please try again.',
      response.status,
      data?.error?.details
    );
  }

  return data;
}

export function fieldError(error, field) {
  return error?.details?.find((item) => item.field === field)?.message || '';
}
