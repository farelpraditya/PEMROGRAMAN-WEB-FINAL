const form = document.querySelector('#register-form');
const messageEl = document.querySelector('#form-message');

form.addEventListener('submit', async event => {
  event.preventDefault();

  const submitBtn = form.querySelector('button[type="submit"]');
  setLoading(submitBtn, true, 'Mendaftar...');
  clearFieldErrors(form);
  setMessage(messageEl, '');

  try {
    const data = Object.fromEntries(new FormData(form));
    await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
      silent401: true,
    });

    setFlash('Registrasi berhasil, silakan login.', 'success');
    window.location.href = 'login.html';
  } catch (error) {
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
      setMessage(messageEl, 'Periksa kembali isian yang ditandai.', 'error');
    } else {
      setMessage(messageEl, error.message, 'error');
    }
    setLoading(submitBtn, false);
  }
});
