// 共用進入點：導覽、回到頂部，並依 body[data-page] 載入頁面模組。
const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById(toggle?.getAttribute('aria-controls') ?? '');
  if (!toggle || !nav) return;
  const desktop = window.matchMedia('(min-width: 768px)');

  const setOpen = (open, { returnFocus = false } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('[data-toggle-label]').textContent = open ? '關閉選單' : '選單';
    nav.classList.toggle('is-open', open);
    if (!open && returnFocus) toggle.focus();
  };
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false, { returnFocus: true });
  });
  document.addEventListener('click', (e) => {
    if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  setOpen(false);
}

function initBackToTop() {
  document.querySelectorAll('[data-back-to-top]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      const target = document.getElementById('top');
      if (target) target.focus({ preventScroll: true });
    });
  });
}

async function initPage() {
  const page = document.body.dataset.page;
  if (page === 'home') {
    const [{ initFeatured }, { initNews }, { initStore }] = await Promise.all([
      import('./menu.js'), import('./news.js'), import('./store.js'),
    ]);
    await Promise.all([
      initFeatured(document.getElementById('featured-list')),
      initNews(document.getElementById('news-list')),
      initStore(document.getElementById('store-summary')),
    ]);
  } else if (page === 'menu') {
    const { initMenuPage } = await import('./menu.js');
    await initMenuPage();
  } else if (page === 'location') {
    const { initStore } = await import('./store.js');
    await initStore(document.getElementById('main'));
  } else if (page === 'sources') {
    const { initSourcesPage } = await import('./sources.js');
    await initSourcesPage(document.getElementById('sources-list'));
  }
}

initNav();
initBackToTop();
initPage().catch((err) => console.error(err));
