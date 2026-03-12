/**
 * API helper — talks to Django REST Framework backend.
 * In dev, Vite proxies /api → Django at :8000.
 */

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

async function request(url, options = {}) {
  const csrfToken = getCookie('csrftoken');
  const headers = {
    ...(options.headers || {}),
  };

  // Don't set Content-Type for FormData — browser sets it with boundary
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (csrfToken) {
    headers['X-CSRFToken'] = csrfToken;
  }

  let res;
  try {
    res = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
    });
  } catch (networkErr) {
    const error = new Error('Cannot connect to server. Make sure Django is running on port 8000.');
    error.status = 0;
    throw error;
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.detail || data?.error || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

/* ── Auth ── */
export const api = {
  getUser: () => request('/api/auth/user/'),
  login: (username, password) =>
    request('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  register: (username, email, password, password2) =>
    request('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, password2 }),
    }),
  logout: () => request('/api/auth/logout/', { method: 'POST' }),

  /* ── Dashboard ── */
  getDashboard: () => request('/api/dashboard/'),

  /* ── Redesign ── */
  uploadRoom: (formData) =>
    request('/api/redesign/upload/', {
      method: 'POST',
      body: formData, // FormData with image + fields
    }),
  getResult: (pk) => request(`/api/redesign/result/${pk}/`),
  submitFeedback: (pk, comment, rating) =>
    request(`/api/redesign/result/${pk}/feedback/`, {
      method: 'POST',
      body: JSON.stringify({ comment, rating }),
    }),
};
