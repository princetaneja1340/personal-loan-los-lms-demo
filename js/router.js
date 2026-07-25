/* Minimal hash-based router */

function parseRoute() {
  let hash = window.location.hash || '#/dashboard';
  hash = hash.replace(/^#/, '');
  const parts = hash.split('/').filter(Boolean);
  return { section: parts[0] || 'dashboard', id: parts[1] || null };
}

function setActiveNav(section) {
  document.querySelectorAll('.topbar-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.route === section);
  });
}

function renderRoute() {
  const { section, id } = parseRoute();
  const app = document.getElementById('app');
  setActiveNav(section);
  window.scrollTo(0, 0);

  switch (section) {
    case 'dashboard':
      renderDashboard(app);
      break;
    case 'clients':
      if (id) renderClientDetail(app, id); else renderClientsList(app);
      break;
    case 'applications':
      if (id) renderApplicationDetail(app, id); else renderApplicationsList(app);
      break;
    case 'accounts':
      if (id) renderLoanAccountDetail(app, id); else renderLoanAccountsList(app);
      break;
    case 'products':
      renderProducts(app);
      break;
    default:
      renderDashboard(app);
  }
}

document.getElementById('brandLink').addEventListener('click', () => navigate('#/dashboard'));
window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', renderRoute);
