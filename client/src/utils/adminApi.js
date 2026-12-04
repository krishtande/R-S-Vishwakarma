const API_BASE_URL = String(import.meta.env?.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '');

/**
 * Resolves relative `/api/...` paths cleanly for same-origin builds (Render / localhost)
 * as well as split frontend+backend deployments when `VITE_API_URL` is configured.
 */
export const getApiUrl = (endpoint = '') => {
  if (!API_BASE_URL || /^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

export const parseJsonSafe = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

/**
 * Shared fetch helper for admin requests using secure HttpOnly session cookies (`credentials: 'include'`).
 * Never stores or reads JWT secrets in `localStorage`.
 */
export const adminFetch = async (url, options = {}) => {
  const response = await fetch(getApiUrl(url), {
    ...options,
    credentials: 'include',
  });

  if (response.status === 401 && typeof window !== 'undefined') {
    if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin') {
      window.location.assign('/admin?expired=1');
    }
  }

  return response;
};
