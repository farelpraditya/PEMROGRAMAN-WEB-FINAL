function renderNavigation() {
  const nav = document.querySelector('#nav');
  if (!nav) return;

  const loggedIn = !!getToken();
  const role = getRole();
  const links = ['<a href="index.html">Beranda</a>'];

  if (loggedIn && role === 'creator') {
    links.push('<a href="creator.html" id="creator-studio-menu">Creator Studio</a>');
  }

  if (loggedIn) {
    links.push(`<span class="nav-user">${escapeHtml(getName())} <small>(${escapeHtml(role)})</small></span>`);
    links.push('<button type="button" id="logout-btn" class="btn-small">Logout</button>');
  } else {
    links.push('<a href="login.html">Login</a>', '<a href="register.html">Register</a>');
  }

  nav.innerHTML = links.join('');
  
  const logoutBtn = document.querySelector('#logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setLoading(logoutBtn, true, 'Keluar...');
      logout();
    });
  }
}

renderNavigation();
