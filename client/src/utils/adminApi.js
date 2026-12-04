/**
 * Shared fetch helper for admin requests using secure HttpOnly session cookies (`credentials: 'include'`).
 * Never stores or reads JWT secrets in `localStorage`.
 */
export const adminFetch = async (url, options = {}) => {
  const response = await fetch(url, {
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
