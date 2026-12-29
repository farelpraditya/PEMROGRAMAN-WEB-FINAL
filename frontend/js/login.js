const form = document.querySelector('#login-form');
const messageEl = document.querySelector('#form-message');

showFlash(messageEl);

form.addEventListener('submit', async event => {
  event.preventDefault();

  const submitBtn = form.querySelector('button[type="submit"]');
  setLoading(submitBtn, true, 'Masuk...');
  clearFieldErrors(form);
  setMessage(messageEl, '');

  try {
    const data = Object.fromEntries(new FormData(form));
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
      silent401: true,
    });

    saveSession({ token: result.token, role: result.data.role, name: result.data.name });
    window.location.href = 'index.html';
  } catch (error) {
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
    } else {
      setMessage(messageEl, error.message, 'error');
    }
    setLoading(submitBtn, false);
  }
});
