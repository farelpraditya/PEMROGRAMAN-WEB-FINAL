function saveSession({ token, role, name }) {
  localStorage.setItem('token', token);
  localStorage.setItem('userRole', role);
  localStorage.setItem('userName', name);
}

function clearSession() {
  ['token', 'userRole', 'userName'].forEach(key => localStorage.removeItem(key));
}

const getToken = () => localStorage.getItem('token');
const getRole = () => localStorage.getItem('userRole');
const getName = () => localStorage.getItem('userName');

function setFlash(text, type = 'error') {
  sessionStorage.setItem('flash', JSON.stringify({ text, type }));
}

function showFlash(el) {
  const raw = sessionStorage.getItem('flash');
  if (!raw || !el) return;
  sessionStorage.removeItem('flash');
  const { text, type } = JSON.parse(raw);
  setMessage(el, text, type);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setMessage(el, text, type = '') {
  if (!el) return;
  el.textContent = text;
  el.className = 'message' + (type ? ` ${type}` : '');
  el.hidden = !text;
}

function setLoading(button, isLoading, loadingText) {
  if (isLoading) {
    button.dataset.label = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label || button.textContent;
    button.disabled = false;
  }
}

function clearFieldErrors(form) {
  form.querySelectorAll('[id^="error-"]').forEach(el => (el.textContent = ''));
  form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
}

function showFieldErrors(form, errors) {
  Object.entries(errors || {}).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`#error-${field}`);
    if (errorEl) errorEl.textContent = messages[0];
    const inputEl = form.querySelector(`[name="${field}"]`);
    if (inputEl) inputEl.classList.add('invalid');
  });
}

async function apiFetch(endpoint, options = {}) {
  const { skipAuth = false, silent401 = false, ...fetchOptions } = options;
  const token = getToken();

  const headers = { Accept: 'application/json', ...fetchOptions.headers };

  if (fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token && !skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...fetchOptions, headers });
  } catch (networkError) {
    const error = new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan dan CORS sudah benar.');
    error.status = 0;
    throw error;
  }

  if (response.status === 401 && !silent401) {
    handleExpiredSession();
    const error = new Error('Sesi berakhir, silakan login ulang.');
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const error = new Error(body?.message || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.body = body;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

function handleExpiredSession() {
  clearSession();
  setFlash('Sesi kamu telah berakhir, silakan login kembali.', 'error');
  window.location.href = 'login.html';
}

async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST', silent401: true });
  } catch (_) {
  } finally {
    clearSession();
    setFlash('Kamu sudah logout.', 'success');
    window.location.href = 'index.html';
  }
}
