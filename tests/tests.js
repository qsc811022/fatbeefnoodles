// 原生 JS 測試（不依賴套件）。瀏覽器：開啟 tests/index.html；亦可由任何支援 ES modules 的執行環境 import runTests()。
import {
  normalizeText, filterItems, sortItems, validateMenu, validateSources, validateNews,
  formatPrice, isISODate, getFeatured,
} from '../assets/js/menu-utils.js';
import { calculateTotal, createBudget, buildPriceMap, LIMITS } from '../assets/js/calculator.js';
import { compareHourReferences, estimateStatus, validateStore, buildMapUrl } from '../assets/js/store.js';
import { safeExternalUrl } from '../assets/js/dom.js';

class AssertionError extends Error {}
const assert = (cond, msg) => { if (!cond) throw new AssertionError(msg); };
const eq = (a, b, msg) => assert(Object.is(a, b), `${msg}：預期 ${JSON.stringify(b)}，實得 ${JSON.stringify(a)}`);
const deepEq = (a, b, msg) => assert(JSON.stringify(a) === JSON.stringify(b), `${msg}：預期 ${JSON.stringify(b)}，實得 ${JSON.stringify(a)}`);
const clone = (x) => JSON.parse(JSON.stringify(x));

/**
 * @param {{ menu: object, store: object, sources: object, news: object }} data 實際資料檔內容
 * @returns {Array<{ id: string, name: string, ok: boolean, error?: string }>}
 */
export function runTests({ menu, store, sources, news }) {
  const results = [];
  const test = (id, name, fn) => {
    try { fn(); results.push({ id, name, ok: true }); }
    catch (e) { results.push({ id, name, ok: false, error: e.message }); }
  };
  const sourceIds = sources.sources.map((s) => s.id);
  const items = menu.items;
  const byName = (n) => items.find((i) => i.name === n);

  test('T03', '43 筆種子資料、8 個分類、無重複 ID，且通過 schema 驗證', () => {
    eq(items.length, 43, '項目數');
    eq(menu.categories.length, 8, '分類數');
    eq(new Set(items.map((i) => i.id)).size, 43, '唯一 ID 數');
    const r = validateMenu(menu, { sourceIds });
    assert(r.valid, `schema 錯誤：${r.errors.join('; ')}`);
  });

  test('T03b', '種子價格與規格一致（抽查 + 總和）', () => {
    eq(byName('紅燒牛肉麵').price, 255, '紅燒牛肉麵');
    eq(byName('紅燒全牛筋麵套餐').price, 410, '紅燒全牛筋麵套餐');
    eq(byName('荷包蛋').price, 25, '荷包蛋');
    eq(byName('本氣家製豆微糖北海道濃厚豆乳（210ml）').price, 55, '豆乳');
    eq(items.reduce((s, i) => s + i.price, 0), 7904, '43 項價格總和');
    assert(items.every((i) => i.priceType === 'delivery_reference' && i.inStorePrice === null && i.sourceId === 'S1'), '價格類型/門市價/來源');
    const counts = Object.fromEntries(menu.categories.map((c) => [c.id, items.filter((i) => i.categoryId === c.id).length]));
    deepEq(counts, { combo: 5, 'beef-noodles': 4, 'dry-noodles': 3, rice: 7, curry: 4, soup: 4, sides: 13, drinks: 3 }, '各分類數量');
  });

  test('T03c', '首頁精選最多 3 項且皆為 featured', () => {
    const f = getFeatured(items, 3);
    assert(f.length <= 3 && f.length > 0, '精選數量');
    assert(f.every((i) => i.featured), 'featured');
    deepEq(f.map((i) => i.name), ['紅燒半筋半肉麵', '紅燒牛肉麵', '蔥燒牛肉乾麵'], '精選項目');
  });

  test('T04', '搜尋「紅燒牛肉麵」只回傳名稱符合的既有項目', () => {
    const r = filterItems(items, { query: '紅燒牛肉麵' });
    deepEq(r.map((i) => i.name).sort(), ['紅燒牛肉麵', '紅燒牛肉麵套餐'].sort(), '結果');
    assert(r.every((i) => items.includes(i)), '不得產生新項目');
  });

  test('T05', '小菜分類 + 搜尋「豆腐」（AND）', () => {
    const r = filterItems(items, { categoryId: 'sides', query: '豆腐' });
    deepEq(r.map((i) => i.name), ['胡麻豆腐', '皮蛋豆腐', '香滷黃金豆腐（2塊）'], '結果');
    eq(filterItems(items, { categoryId: 'drinks', query: '豆腐' }).length, 0, '飲料+豆腐');
  });

  test('T06', '空白、全形、英文大小寫正規化與無結果', () => {
    eq(filterItems(items, { query: '   ' }).length, 43, '空白字串視為無條件');
    eq(normalizeText('　ＣＵＲＲＹ　'), 'curry', '全形轉半形+小寫+trim');
    assert(filterItems(items, { query: 'ＣＵＲＲＹ' }).length >= 4, '全形英文可搜尋英文名');
    assert(filterItems(items, { query: 'Braised BEEF' }).length > 0, '大小寫不敏感');
    eq(filterItems(items, { query: '330ＭＬ' }).length, 2, '全形 ML');
    eq(filterItems(items, { query: '披薩' }).length, 0, '無結果');
  });

  test('T07', '價格排序穩定，同價依 sortOrder，未知價置後', () => {
    const asc = sortItems(items, 'price-asc');
    for (let i = 1; i < asc.length; i += 1) {
      assert(asc[i - 1].price < asc[i].price || (asc[i - 1].price === asc[i].price && asc[i - 1].sortOrder < asc[i].sortOrder), `asc 位置 ${i}`);
    }
    const desc = sortItems(items, 'price-desc');
    eq(desc[0].name, '紅燒全牛筋麵套餐', '最高價');
    eq(asc[0].name, '荷包蛋', '最低價');
    const sample = [
      { id: 'a', price: null, sortOrder: 1 }, { id: 'b', price: 100, sortOrder: 3 },
      { id: 'c', price: 50, sortOrder: 2 }, { id: 'd', price: 100, sortOrder: 0 }, { id: 'e', price: null, sortOrder: 0 },
    ];
    deepEq(sortItems(sample, 'price-asc').map((x) => x.id), ['c', 'd', 'b', 'e', 'a'], 'asc 含 null');
    deepEq(sortItems(sample, 'price-desc').map((x) => x.id), ['d', 'b', 'c', 'e', 'a'], 'desc 含 null');
    deepEq(sortItems(sample, 'default').map((x) => x.id), ['d', 'e', 'a', 'c', 'b'], 'default 依 sortOrder');
    eq(sample[0].id, 'a', '不改變原陣列');
  });

  test('T07b', '價格格式化：null 顯示「價格待確認」', () => {
    eq(formatPrice(null), '價格待確認', 'null');
    assert(/255/.test(formatPrice(255)) && !/\./.test(formatPrice(255)), '整數 TWD 無小數');
  });

  test('T08', '無效資料被拒絕，不靜默補值', () => {
    const bad = clone(menu);
    bad.items[0].price = 0.5;
    bad.items[1].categoryId = 'nope';
    bad.items[2].id = bad.items[3].id;
    bad.items[4].checkedAt = '2026/12/15';
    bad.items[5].image = 'https://example.com/a.jpg';
    bad.items[6].availability = 'in-stock';
    bad.items[7].sourceId = 'S9';
    bad.items[8].price = -1;
    const r = validateMenu(bad, { sourceIds });
    assert(!r.valid, '應為無效');
    assert(r.errors.length >= 8, `錯誤數 ${r.errors.length}`);
    assert(!validateMenu(null).valid && !validateMenu([]).valid && !validateMenu('x').valid, '非物件');
    const nullPrice = clone(menu); nullPrice.items[0].price = null;
    assert(validateMenu(nullPrice, { sourceIds }).valid, 'price null 合法');
    const relImg = clone(menu); relImg.items[0].image = 'assets/images/food-placeholder.svg';
    assert(validateMenu(relImg, { sourceIds }).valid, '相對圖片路徑合法');
    relImg.items[0].image = '/assets/images/x.svg';
    assert(!validateMenu(relImg, { sourceIds }).valid, '根目錄絕對路徑不合法');
    assert(isISODate('2026-12-15') && !isISODate('2026-02-30') && !isISODate('2026-1-1'), 'ISO 日期');
  });

  test('T10', '營業時間來源衝突 → 待確認，不標示營業中', () => {
    assert(validateStore(store).valid, `store schema：${validateStore(store).errors.join('; ')}`);
    const cmp = compareHourReferences(store.hoursReferences);
    assert(cmp.lunch.consistent, '午間一致');
    assert(!cmp.dinner.consistent, '晚間衝突');
    eq(estimateStatus(store, new Date('2026-12-15T04:00:00Z')).status, 'unknown', '未確認週時段 → unknown');
    const verified = { ...store, verifiedByOwner: true, weeklyHours: { tue: [['11:30', '14:00']] } };
    eq(estimateStatus(verified, new Date('2026-12-15T04:00:00Z')).status, 'open-estimated', '週二 12:00 台北');
    eq(estimateStatus(verified, new Date('2026-12-15T06:00:00Z')).status, 'closed-estimated', '14:00 為區間終點 [start,end)');
    eq(estimateStatus({ ...verified, exceptions: [{ date: '2026-12-15', closed: true }] }, new Date('2026-12-15T04:00:00Z')).status, 'closed-estimated', '例外優先');
    eq(estimateStatus({ ...verified, exceptions: [{ date: '2026-12-15', closed: true }, { date: '2026-12-15', hours: [] }] }, new Date('2026-12-15T04:00:00Z')).status, 'unknown', '例外衝突');
  });

  test('T11', '無公告與社群網址 → 無資料、無連結', () => {
    assert(validateNews(news).valid, 'news schema');
    eq(news.items.length, 0, '公告數');
    assert(Object.values(store.social).every((v) => v === null), '社群全為 null');
    assert(Object.values(store.social).every((v) => safeExternalUrl(v) === null), '不產生連結');
    assert(!validateNews({ schemaVersion: 1, checkedAt: '2026-12-15', items: [{ title: '假促銷', date: '2026-12-15', body: 'x' }] }).valid, '無來源公告被拒絕');
  });

  test('T12', '試算：紅燒牛肉麵 2 份 + 胡麻豆腐 1 份 = 565', () => {
    const prices = buildPriceMap(items);
    const b = createBudget(prices);
    assert(b.add('braised-beef-noodles').ok && b.add('braised-beef-noodles').ok && b.add('sesame-tofu').ok, '加入');
    eq(b.total(), 565, '總額');
    eq(calculateTotal(new Map([['braised-beef-noodles', 2], ['sesame-tofu', 1]]), prices), 565, 'calculateTotal');
    eq(calculateTotal(new Map(), prices), 0, '空清單 = 0');
    b.clear();
    eq(b.total(), 0, '清空後 = 0');
    eq(b.entries().length, 0, '清空後無項目');
  });

  test('T13', '試算：拒絕負值、非整數、NaN、未知 ID、未知價；上限', () => {
    const prices = buildPriceMap(items);
    const b = createBudget(prices);
    assert(!b.setQuantity('braised-beef-noodles', -1).ok, '負值');
    assert(!b.setQuantity('braised-beef-noodles', 1.5).ok, '非整數');
    assert(!b.setQuantity('braised-beef-noodles', NaN).ok, 'NaN');
    assert(!b.setQuantity('braised-beef-noodles', '2').ok, '字串');
    assert(!b.add('not-exist').ok, '不合法 ID');
    assert(!b.add('__proto__').ok, '原型鍵');
    const withNull = new Map(prices); withNull.set('x-unknown', null);
    assert(!createBudget(withNull).add('x-unknown').ok, '未知價不可加入');
    assert(b.setQuantity('braised-beef-noodles', LIMITS.perItemMax).ok, '單項 20');
    assert(!b.add('braised-beef-noodles').ok, '單項超過 20');
    assert(!b.canIncrement('braised-beef-noodles'), 'canIncrement false');
    const ids = items.map((i) => i.id);
    let k = 1;
    while (b.totalQuantity() < LIMITS.totalMax) {
      const id = ids[k];
      const room = Math.min(LIMITS.perItemMax, LIMITS.totalMax - b.totalQuantity());
      assert(b.setQuantity(id, room).ok, `設定 ${id}`);
      k += 1;
    }
    eq(b.totalQuantity(), 99, '總份數 99');
    assert(!b.add(ids[k]).ok, '總份數超過 99');
    assert(!b.canIncrement(ids[k]), '達上限停用');
    assert(b.decrement(ids[1]).ok, '減少');
    eq(b.totalQuantity(), 98, '減少後');
    assert(Number.isSafeInteger(b.total()), '整數總額');
    let threw = false;
    try { calculateTotal(new Map([['braised-beef-noodles', -2]]), prices); } catch { threw = true; }
    assert(threw, 'calculateTotal 拒絕負值');
    const fresh = createBudget(prices);
    eq(fresh.total(), 0, '重新建立（等同重新整理）為 0');
  });

  test('T18', 'HTML 注入字串只當作文字比對', () => {
    const payload = '<img src=x onerror=alert(1)>';
    eq(filterItems(items, { query: payload }).length, 0, '注入字串無結果');
    const evil = clone(menu);
    evil.items[0].name = payload;
    assert(validateMenu(evil, { sourceIds }).valid, '名稱允許任意文字（渲染時以 textContent 處理）');
  });

  test('S01', '外部連結白名單只允許 https', () => {
    assert(safeExternalUrl('https://docs.github.com/en/pages') !== null, 'docs.github.com');
    eq(safeExternalUrl('http://docs.github.com/'), null, 'http');
    eq(safeExternalUrl('javascript:alert(1)'), null, 'javascript:');
    eq(safeExternalUrl('https://evil.example.com/'), null, '非白名單');
    eq(safeExternalUrl('https://user:pw@docs.github.com/'), null, '帳密');
    const url = buildMapUrl(store.name, store.address);
    assert(url.startsWith('https://www.google.com/maps/search/?api=1&query=') && safeExternalUrl(url) !== null, '地圖網址');
    assert(validateSources(sources).valid, 'sources schema');
    assert(sources.sources.every((s) => s.url === null || safeExternalUrl(s.url) !== null), '來源網址皆在白名單');
  });

  return results;
}

/* ---------- 瀏覽器執行 ---------- */
async function runInBrowser() {
  const out = document.getElementById('results');
  const summary = document.getElementById('summary');
  const load = async (f) => {
    const res = await fetch(new URL(`../data/${f}`, import.meta.url), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
    return res.json();
  };
  try {
    const [menu, store, sources, news] = await Promise.all(['menu.json', 'store.json', 'sources.json', 'news.json'].map(load));
    const results = runTests({ menu, store, sources, news });
    results.push(...await runDomTests(menu));
    for (const r of results) {
      const li = document.createElement('li');
      li.className = r.ok ? 'pass' : 'fail';
      li.textContent = `${r.ok ? '✔ PASS' : '✘ FAIL'}｜${r.id}｜${r.name}${r.ok ? '' : `｜${r.error}`}`;
      out.append(li);
    }
    const failed = results.filter((r) => !r.ok).length;
    summary.textContent = `共 ${results.length} 項，通過 ${results.length - failed}，失敗 ${failed}`;
    summary.className = failed ? 'fail' : 'pass';
    document.body.dataset.testsDone = failed ? 'fail' : 'pass';
  } catch (e) {
    summary.textContent = `測試無法執行：${e.message}`;
    summary.className = 'fail';
    document.body.dataset.testsDone = 'error';
  }
}

async function runDomTests(menu) {
  const { createMenuCard } = await import('../assets/js/menu.js');
  const { loadJSON, DataLoadError } = await import('../assets/js/data-loader.js');
  const results = [];
  const test = async (id, name, fn) => {
    try { await fn(); results.push({ id, name, ok: true }); }
    catch (e) { results.push({ id, name, ok: false, error: e.message }); }
  };
  await test('T18b', '注入字串以 textContent 呈現，不產生元素', () => {
    const item = { ...menu.items[0], name: '<img src=x onerror="window.__xss=1">', nameEn: '<script>window.__xss=1</script>' };
    const card = createMenuCard(item, { categoryName: '<b>x</b>' });
    assert(card.querySelectorAll('img').length === 1, '只有一張本機占位圖');
    assert(!card.querySelector('script') && !card.querySelector('b'), '未產生注入元素');
    assert(card.querySelector('h3').textContent === item.name, '原字串以文字呈現');
    assert(window.__xss === undefined, '未執行');
  });
  await test('T09', '無授權圖片 → 本機占位圖並指定寬高', () => {
    const card = createMenuCard(menu.items[0], { categoryName: 'x' });
    const img = card.querySelector('img');
    assert(/food-placeholder\.svg$/.test(img.src), '占位圖');
    assert(img.getAttribute('width') === '320' && img.getAttribute('height') === '200', '寬高');
  });
  await test('T09b', '圖片載入失敗 → 換成占位圖', async () => {
    const card = createMenuCard({ ...menu.items[0], image: 'assets/images/does-not-exist.webp' }, { categoryName: 'x' });
    document.body.append(card);
    const img = card.querySelector('img');
    img.loading = 'eager';
    await new Promise((resolve) => { const t = setTimeout(resolve, 3000); img.addEventListener('load', () => { clearTimeout(t); resolve(); }); });
    card.remove();
    assert(/food-placeholder\.svg$/.test(img.src), `目前 src=${img.src}`);
  });
  await test('T08b', 'loader：極短逾時回報 timeout 錯誤', async () => {
    let err = null;
    try { await loadJSON('menu.json', { timeoutMs: 0 }); } catch (e) { err = e; }
    assert(err instanceof DataLoadError && err.kind === 'timeout', `kind=${err && err.kind}`);
  });
  await test('T08c', 'loader：schema 失敗回報 schema 錯誤', async () => {
    let err = null;
    try { await loadJSON('menu.json', { validate: () => ({ valid: false, errors: ['x'] }) }); } catch (e) { err = e; }
    assert(err instanceof DataLoadError && err.kind === 'schema', `kind=${err && err.kind}`);
  });
  await test('T08d', 'loader：拒絕白名單外檔名', async () => {
    let err = null;
    try { await loadJSON('../index.html'); } catch (e) { err = e; }
    assert(err !== null, '應拒絕');
  });
  return results;
}

if (typeof document !== 'undefined' && document.getElementById('results')) runInBrowser();
