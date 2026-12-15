// 電子菜單頁與首頁精選。
import { el } from './dom.js';
import { loadJSON, renderLoading, renderError, clearBusy, DataLoadError } from './data-loader.js';
import {
  filterItems, sortItems, validateMenu, validateSources, getFeatured, groupByCategory, formatPrice,
} from './menu-utils.js';
import { createCalculatorUI } from './calculator.js';

const PLACEHOLDER_SRC = new URL('../images/food-placeholder.svg', import.meta.url).href;
const PRICE_TYPE_LABEL = {
  delivery_reference: '外送平台參考價（非門市價）',
  in_store: '門市價',
  unknown: '未確認',
};
const AVAILABILITY_LABEL = {
  unknown: '未確認（不代表目前供應）',
  listed: '查閱時平台有列出（不代表即時庫存）',
  unlisted: '查閱時平台未列出',
};

/** 讀取來源與菜單，並以來源 ID 交叉驗證菜單。 */
export async function loadMenuBundle() {
  const [sources, menu] = await Promise.all([
    loadJSON('sources.json', { validate: validateSources }),
    loadJSON('menu.json'),
  ]);
  const sourceIds = sources.sources.map((s) => s.id);
  const result = validateMenu(menu, { sourceIds });
  if (!result.valid) {
    throw new DataLoadError('schema', 'menu.json 資料格式驗證失敗，為避免顯示錯誤資訊已停止呈現。', result.errors);
  }
  return { menu, sources };
}

/** 建立菜單圖片；無授權圖片或載入失敗時使用本機原創占位圖（尺寸固定避免版面跳動）。 */
export function createItemImage(item) {
  const img = el('img', {
    src: item.image ?? PLACEHOLDER_SRC,
    alt: item.image ? item.name : '',
    width: 320, height: 200, loading: 'lazy', decoding: 'async',
  });
  if (item.image) {
    img.addEventListener('error', () => {
      img.src = PLACEHOLDER_SRC;
      img.alt = '';
    }, { once: true });
  }
  return img;
}

/**
 * 菜單卡片。所有文字以 textContent 寫入。
 * @param {object} item
 * @param {{ categoryName: string, checkedAt: string, onDetails?: Function, onAdd?: Function, link?: string }} opts
 */
export function createMenuCard(item, { categoryName, onDetails, onAdd, link } = {}) {
  const titleId = `item-title-${item.id}`;
  const actions = el('div', { className: 'card__actions' });
  if (onDetails) {
    const btn = el('button', { type: 'button', className: 'btn btn--ghost btn--small', 'aria-describedby': titleId, text: '查看詳情' });
    btn.dataset.itemId = item.id;
    btn.addEventListener('click', () => onDetails(item, btn));
    actions.append(btn);
  }
  if (onAdd) {
    const priceKnown = item.price !== null;
    const btn = el('button', {
      type: 'button', className: 'btn btn--small', 'aria-describedby': titleId,
      text: priceKnown ? '加入試算' : '價格待確認',
    });
    btn.dataset.addId = item.id;
    if (!priceKnown) btn.disabled = true;
    btn.addEventListener('click', () => onAdd(item, btn));
    actions.append(btn);
  }
  if (link) actions.append(el('a', { className: 'btn btn--ghost btn--small', href: link, 'aria-describedby': titleId, text: '在菜單中查看' }));

  return el('article', { className: 'card', id: `item-${item.id}` },
    el('div', { className: 'card__media' }, createItemImage(item)),
    el('div', { className: 'card__body' },
      el('span', { className: 'badge', text: categoryName }),
      el('h3', { className: 'card__title', id: titleId, text: item.name }),
      item.nameEn ? el('p', { className: 'card__en', lang: 'en', text: item.nameEn }) : null,
      el('p', { className: 'card__price', text: formatPrice(item.price) }),
      el('p', { className: 'price-note', text: `${item.priceType === 'delivery_reference' ? '新台幣・外送平台參考價' : '價格類型未確認'}・${item.sourceId}・${item.checkedAt} 查閱` }),
      actions));
}

/* ---------- 首頁精選 ---------- */
export async function initFeatured(container) {
  const run = async () => {
    renderLoading(container, '精選餐點載入中…');
    try {
      const { menu } = await loadMenuBundle();
      const cats = new Map(menu.categories.map((c) => [c.id, c.name]));
      const featured = getFeatured(menu.items, 3);
      clearBusy(container);
      if (!featured.length) {
        container.replaceChildren(el('p', { className: 'status', text: '目前沒有設定精選餐點。' }));
        return;
      }
      container.replaceChildren(el('div', { className: 'grid grid--3' },
        featured.map((item) => createMenuCard(item, {
          categoryName: cats.get(item.categoryId),
          link: `menu.html#item-${item.id}`,
        }))));
    } catch (err) {
      renderError(container, err, run);
    }
  };
  await run();
}

/* ---------- 菜單頁 ---------- */
export async function initMenuPage() {
  const results = document.getElementById('menu-results');
  const controls = document.getElementById('menu-controls');
  const calcRoot = document.getElementById('calculator');
  const count = document.getElementById('result-count');
  const clearFilters = document.getElementById('clear-filters');
  const searchInput = document.getElementById('menu-search');
  const sortSelect = document.getElementById('menu-sort');
  const catGroup = document.getElementById('category-filter');
  const dialog = document.getElementById('item-dialog');
  const dialogContent = document.getElementById('dialog-content');

  const state = { categoryId: 'all', query: '', sort: 'default' };
  let menu = null;
  let sourcesById = new Map();
  let categoriesById = new Map();
  let calculator = null;
  let lastTrigger = null;

  const run = async () => {
    controls.hidden = true;
    calcRoot.hidden = true;
    count.textContent = '';
    renderLoading(results, '菜單資料載入中…');
    try {
      const bundle = await loadMenuBundle();
      menu = bundle.menu;
      sourcesById = new Map(bundle.sources.sources.map((s) => [s.id, s]));
      categoriesById = new Map(menu.categories.map((c) => [c.id, c.name]));
      clearBusy(results);
      buildCategoryButtons();
      controls.hidden = false;
      if (calculator) calculator.reset(menu.items);
      else calculator = createCalculatorUI(calcRoot, menu.items);
      calcRoot.hidden = false;
      render();
      jumpToHash();
    } catch (err) {
      menu = null;
      renderError(results, err, run);
    }
  };

  function buildCategoryButtons() {
    const legend = catGroup.querySelector('legend');
    const buttons = [{ id: 'all', name: '全部' }, ...menu.categories].map((c) => {
      const b = el('button', { type: 'button', className: 'chip', 'aria-pressed': String(state.categoryId === c.id), text: c.name });
      b.dataset.categoryId = c.id;
      b.addEventListener('click', () => {
        state.categoryId = c.id;
        catGroup.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.categoryId === c.id)));
        render();
      });
      return b;
    });
    catGroup.replaceChildren(legend, ...buttons);
  }

  function updateAddButtons() {
    if (!calculator) return;
    results.querySelectorAll('[data-add-id]').forEach((btn) => {
      const item = menu.items.find((i) => i.id === btn.dataset.addId);
      if (!item || item.price === null) return;
      const can = calculator.canAdd(btn.dataset.addId);
      btn.disabled = !can;
      btn.title = can ? '' : '已達份數上限';
    });
  }

  function render() {
    if (!menu) return;
    const filtered = filterItems(menu.items, { categoryId: state.categoryId, query: state.query });
    const sorted = sortItems(filtered, state.sort);
    const active = state.categoryId !== 'all' || state.query.trim() !== '' || state.sort !== 'default';
    clearFilters.hidden = !active;
    const catLabel = state.categoryId === 'all' ? '全部分類' : categoriesById.get(state.categoryId);
    count.textContent = `${catLabel}：共 ${sorted.length} 項符合${state.query.trim() ? `「${state.query.trim()}」` : ''}`;

    const cardOpts = (item) => ({ categoryName: categoriesById.get(item.categoryId), onDetails: openDetails, onAdd: addToBudget });

    if (!sorted.length) {
      const btn = el('button', { type: 'button', className: 'btn', text: '清除搜尋與篩選條件' });
      btn.addEventListener('click', resetFilters);
      results.replaceChildren(el('div', { className: 'status' },
        el('p', { text: '找不到符合條件的餐點。' }),
        el('p', { className: 'small muted', text: '本站只列出公開資料中的餐點，不會新增虛構品項。' }),
        btn));
      return;
    }
    if (state.sort === 'default') {
      results.replaceChildren(...groupByCategory(sorted, menu.categories).map(({ category, items }) =>
        el('section', { className: 'menu-category', 'aria-labelledby': `cat-${category.id}` },
          el('h2', { id: `cat-${category.id}`, text: `${category.name}（${items.length}）` }),
          el('div', { className: 'grid grid--3' }, items.map((item) => createMenuCard(item, cardOpts(item)))))));
    } else {
      results.replaceChildren(el('section', { className: 'menu-category', 'aria-labelledby': 'sorted-title' },
        el('h2', { id: 'sorted-title', text: state.sort === 'price-asc' ? '價格由低到高' : '價格由高到低' }),
        el('div', { className: 'grid grid--3' }, sorted.map((item) => createMenuCard(item, cardOpts(item))))));
    }
    updateAddButtons();
  }

  function resetFilters() {
    state.categoryId = 'all';
    state.query = '';
    state.sort = 'default';
    searchInput.value = '';
    sortSelect.value = 'default';
    catGroup.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.categoryId === 'all')));
    render();
    searchInput.focus();
  }

  function addToBudget(item) {
    if (!calculator) return;
    calculator.add(item.id);
  }

  function openDetails(item, trigger) {
    lastTrigger = trigger;
    const source = sourcesById.get(item.sourceId);
    const meta = el('dl', { className: 'meta' });
    const row = (k, v) => meta.append(el('dt', { text: k }), el('dd', { text: v }));
    row('類別', categoriesById.get(item.categoryId));
    row('參考價', formatPrice(item.price));
    row('價格類型', PRICE_TYPE_LABEL[item.priceType] ?? '未確認');
    row('門市價', item.inStorePrice === null ? '未取得' : formatPrice(item.inStorePrice));
    row('資料來源', source ? `${source.id}｜${source.title}` : item.sourceId);
    row('查閱日期', item.checkedAt);
    row('供應狀態', AVAILABILITY_LABEL[item.availability] ?? '未確認');
    row('過敏原／辣度', item.allergens === null ? '未確認，請向店家詢問' : item.allergens.join('、'));

    dialogContent.replaceChildren(
      el('div', { className: 'dialog__media' }, createItemImage(item)),
      el('div', { className: 'dialog__body' },
        el('h2', { id: 'dialog-title', text: item.name }),
        item.nameEn ? el('p', { className: 'card__en', lang: 'en', text: item.nameEn }) : null,
        item.description ? el('p', { text: item.description }) : null,
        meta,
        el('p', { className: 'callout small', text: '非官方資訊：本頁為個人學習作品，價格為外送平台查閱時的參考價，非門市售價，亦不保證目前供應。英文名稱與簡述為本站撰寫，非店家官方文案；圖片為原創示意插畫。' })));
    dialog.showModal();
    dialog.querySelector('.dialog__close').focus();
  }

  function jumpToHash() {
    const m = /^#item-([a-z0-9-]+)$/.exec(location.hash);
    if (!m) return;
    const card = document.getElementById(`item-${m[1]}`);
    if (!card) return;
    card.scrollIntoView({ block: 'start', behavior: 'auto' });
    const btn = card.querySelector('button');
    if (btn) btn.focus({ preventScroll: true });
  }

  // 事件
  searchInput.addEventListener('input', () => { state.query = searchInput.value; render(); });
  searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; render(); });
  clearFilters.addEventListener('click', resetFilters);
  calcRoot.addEventListener('budgetchange', updateAddButtons);
  window.addEventListener('hashchange', jumpToHash);
  dialog.querySelector('.dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
    lastTrigger = null;
  });

  await run();
}
