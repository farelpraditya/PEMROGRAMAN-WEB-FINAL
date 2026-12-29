const listEl = document.querySelector('#media-list');
const statusEl = document.querySelector('#status-message');
const paginationEl = document.querySelector('#pagination');
const filterForm = document.querySelector('#filter-form');
const flashEl = document.querySelector('#flash');

let currentPage = 1;

async function getMedia(page = 1) {
  const params = new URLSearchParams({ page, sort: 'latest' });
  const search = filterForm.elements.search.value.trim();
  const category = filterForm.elements.category.value;
  if (search) params.set('search', search);
  if (category) params.set('category', category);

  setMessage(statusEl, 'Memuat konten...', 'info');
  listEl.innerHTML = '';
  paginationEl.innerHTML = '';

  try {
    const result = await apiFetch(`/media?${params}`);

    if (result.data.length === 0 && result.meta.last_page > 0 && page > result.meta.last_page) {
      return getMedia(result.meta.last_page);
    }

    currentPage = result.meta.current_page;

    if (result.data.length === 0) {
      setMessage(statusEl, 'Belum ada konten yang cocok.', 'info');
      return;
    }

    setMessage(statusEl, '');
    listEl.innerHTML = result.data.map(renderMediaCard).join('');
    renderPagination(result.meta);
  } catch (error) {
    if (error.status === 401) return;
    setMessage(statusEl, `Gagal memuat konten: ${error.message}`, 'error');
  }
}

function renderMediaCard(media) {
  const cover = media.thumbnail_url
    ? `<img src="${escapeHtml(media.thumbnail_url)}" alt="Thumbnail ${escapeHtml(media.title)}" loading="lazy">`
    : '<div class="no-cover">Tanpa thumbnail</div>';

  return `
    <article class="media-card">
      ${cover}
      <div class="media-body">
        <h3>${escapeHtml(media.title)}</h3>
        <p class="meta">
          <span class="badge">${escapeHtml(media.category)}</span>
          ${escapeHtml(media.genre)} &middot; ${escapeHtml(media.year)} &middot; &#9733; ${escapeHtml(media.rating)}
        </p>
        <p class="detail">${escapeHtml(media.detail)}</p>
      </div>
    </article>`;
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

filterForm.addEventListener('submit', event => {
  event.preventDefault();
  getMedia(1);
});

showFlash(flashEl);
getMedia();
