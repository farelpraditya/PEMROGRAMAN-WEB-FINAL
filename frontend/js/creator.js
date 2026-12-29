(function guard() {
  if (!getToken()) {
    setFlash('Silakan login terlebih dahulu untuk membuka Creator Studio.', 'error');
    window.location.replace('login.html');
    return;
  }
  if (getRole() !== 'creator') {
    setFlash('Creator Studio hanya untuk pengguna dengan role creator.', 'error');
    window.location.replace('login.html');
    return;
  }
  document.querySelector('#studio').hidden = false;
})();

const listEl = document.querySelector('#media-list');
const statusEl = document.querySelector('#status-message');
const paginationEl = document.querySelector('#pagination');
const form = document.querySelector('#media-form');
const formTitleEl = document.querySelector('#form-title');
const formMessageEl = document.querySelector('#form-message');
const uploadResultEl = document.querySelector('#upload-result');
const submitBtn = form.querySelector('button[type="submit"]');
const cancelBtn = document.querySelector('#cancel-edit');

let currentPage = 1;
let editingId = null;
const loadedMedia = new Map();

async function getMedia(page = 1) {
  setMessage(statusEl, 'Memuat konten...', 'info');
  listEl.innerHTML = '';
  paginationEl.innerHTML = '';

  try {
    const result = await apiFetch(`/creator/media?page=${page}`);

    if (result.data.length === 0 && result.meta.last_page > 0 && page > result.meta.last_page) {
      return getMedia(result.meta.last_page);
    }

    currentPage = result.meta.current_page;
    loadedMedia.clear();
    result.data.forEach(item => loadedMedia.set(String(item.id), item));

    if (result.data.length === 0) {
      setMessage(statusEl, 'Belum ada konten.', 'info');
      return;
    }

    setMessage(statusEl, '');
    listEl.innerHTML = result.data.map(renderRow).join('');
    renderPagination(result.meta);
  } catch (error) {
    handleRequestError(error, statusEl, 'Gagal memuat konten');
  }
}

function renderRow(media) {
  const cover = media.thumbnail_url
    ? `<a href="${escapeHtml(media.thumbnail_url)}" target="_blank" rel="noopener"><img class="thumb" src="${escapeHtml(media.thumbnail_url)}" alt="Thumbnail ${escapeHtml(media.title)}"></a>`
    : '<div class="thumb no-cover">-</div>';

  return `
    <div class="row">
      ${cover}
      <div class="row-info">
        <strong>${escapeHtml(media.title)}</strong>
        <span class="meta">${escapeHtml(media.category)} &middot; ${escapeHtml(media.genre)} &middot; ${escapeHtml(media.year)} &middot; &#9733; ${escapeHtml(media.rating)}</span>
      </div>
      <div class="row-actions">
        <button type="button" class="btn-small" data-action="edit" data-id="${media.id}">Ubah</button>
        <button type="button" class="btn-small danger" data-action="delete" data-id="${media.id}">Hapus</button>
      </div>
    </div>`;
}

function renderPagination(meta) {
  if (meta.last_page <= 1) return;

  if (meta.current_page > 1) {
    const prev = document.createElement('button');
    prev.textContent = 'Sebelumnya';
    prev.addEventListener('click', () => getMedia(meta.current_page - 1));
    paginationEl.appendChild(prev);
  }

  const info = document.createElement('span');
  info.textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;
  paginationEl.appendChild(info);

  if (meta.current_page < meta.last_page) {
    const next = document.createElement('button');
    next.textContent = 'Berikutnya';
    next.addEventListener('click', () => getMedia(meta.current_page + 1));
    paginationEl.appendChild(next);
  }
}

function handleRequestError(error, targetEl, prefix) {
  if (error.status === 401) return;
  if (error.status === 403) {
    setMessage(targetEl, 'Akses ditolak (403): akunmu tidak berhak melakukan aksi ini.', 'error');
    return;
  }
  setMessage(targetEl, `${prefix}: ${error.message}`, 'error');
}

async function submitMedia(event) {
  event.preventDefault();

  setLoading(submitBtn, true, 'Menyimpan...');
  cancelBtn.disabled = true;
  clearFieldErrors(form);
  setMessage(formMessageEl, '');
  uploadResultEl.innerHTML = '';

  try {
    const formData = new FormData(form);

    if (!form.elements.thumbnail.files.length) formData.delete('thumbnail');

    let result;
    if (editingId) {
      formData.append('_method', 'PATCH');
      result = await apiFetch(`/creator/media/${editingId}`, { method: 'POST', body: formData });
      setMessage(formMessageEl, 'Konten berhasil diubah.', 'success');
      exitEditMode();
      getMedia(currentPage);
    } else {
      result = await apiFetch('/creator/media', { method: 'POST', body: formData });
      setMessage(formMessageEl, 'Konten berhasil ditambahkan.', 'success');
      form.reset();
      getMedia(1);
    }

    showUploadResult(result.data);
  } catch (error) {
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
      setMessage(formMessageEl, 'Periksa kembali isian yang ditandai.', 'error');
    } else {
      handleRequestError(error, formMessageEl, 'Gagal menyimpan');
    }
  } finally {
    setLoading(submitBtn, false);
    cancelBtn.disabled = false;
  }
}

function showUploadResult(media) {
  if (!media.thumbnail_url) return;
  uploadResultEl.innerHTML = `
    <p>File berhasil diunggah dan dapat diakses melalui URL dari API:</p>
    <a href="${escapeHtml(media.thumbnail_url)}" target="_blank" rel="noopener">${escapeHtml(media.thumbnail_url)}</a><br>
    <img class="preview" src="${escapeHtml(media.thumbnail_url)}" alt="Thumbnail ${escapeHtml(media.title)}">`;
}

function enterEditMode(media) {
  editingId = media.id;
  formTitleEl.textContent = `Ubah Konten #${media.id}`;
  submitBtn.textContent = 'Simpan Perubahan';
  submitBtn.dataset.label = 'Simpan Perubahan';
  cancelBtn.hidden = false;
  clearFieldErrors(form);
  setMessage(formMessageEl, '');
  uploadResultEl.innerHTML = '';

  ['title', 'genre', 'year', 'category', 'rating', 'total_parts', 'creator'].forEach(name => {
    form.elements[name].value = media[name] ?? '';
  });
  form.elements.thumbnail.value = '';
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function exitEditMode() {
  editingId = null;
  form.reset();
  formTitleEl.textContent = 'Tambah Konten Baru';
  submitBtn.textContent = 'Simpan';
  submitBtn.dataset.label = 'Simpan';
  cancelBtn.hidden = true;
  clearFieldErrors(form);
}

async function deleteMedia(id, button) {
  const media = loadedMedia.get(String(id));
  if (!confirm(`Yakin ingin menghapus "${media?.title ?? 'konten ini'}"? Tindakan ini tidak bisa dibatalkan.`)) return;

  setLoading(button, true, 'Menghapus...');
  setMessage(statusEl, '');

  try {
    await apiFetch(`/creator/media/${id}`, { method: 'DELETE' });
    if (String(editingId) === String(id)) exitEditMode();
    getMedia(currentPage);
  } catch (error) {
    setLoading(button, false);
    if (error.status === 404) {
      setMessage(statusEl, 'Konten tidak ditemukan, mungkin sudah terhapus sebelumnya.', 'error');
      getMedia(currentPage);
    } else {
      handleRequestError(error, statusEl, 'Gagal menghapus');
    }
  }
}

listEl.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'edit') enterEditMode(loadedMedia.get(id));
  if (action === 'delete') deleteMedia(id, button);
});

form.addEventListener('submit', submitMedia);
cancelBtn.addEventListener('click', exitEditMode);

if (getToken() && getRole() === 'creator') getMedia();
