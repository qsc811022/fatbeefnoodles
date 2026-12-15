// 菜單純函式：不觸碰 DOM，可於測試頁直接 assert。

export const PRICE_FORMATTER = new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0,
});

export const SORT_MODES = Object.freeze(['default', 'price-asc', 'price-desc']);
export const AVAILABILITY = Object.freeze(['unknown', 'listed', 'unlisted']);
export const PRICE_TYPES = Object.freeze(['delivery_reference', 'in_store', 'unknown']);
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SOURCE_ID_RE = /^S\d+$/;

/** 搜尋字串正規化：trim、NFKC（全形→半形）、小寫。 */
export function normalizeText(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFKC').trim().toLowerCase();
}

export function formatPrice(price) {
  return isValidPrice(price) ? PRICE_FORMATTER.format(price) : '價格待確認';
}

export function isValidPrice(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function isRelativeImagePath(value) {
  // 相對於 repo 根目錄（頁面所在位置），不可為絕對路徑、外部網址或含 ..
  return typeof value === 'string'
    && /^assets\/images\/[\w-]+(?:\/[\w-]+)*\.(?:svg|png|jpe?g|webp|avif)$/i.test(value);
}

/**
 * 依分類與搜尋關鍵字篩選（AND 條件）。
 * @param {Array} items
 * @param {{ categoryId?: string, query?: string }} criteria categoryId 為 'all' 或空值時不篩選
 */
export function filterItems(items, { categoryId = 'all', query = '' } = {}) {
  const q = normalizeText(query);
  return items.filter((item) => {
    if (categoryId && categoryId !== 'all' && item.categoryId !== categoryId) return false;
    if (!q) return true;
    const haystack = [item.name, item.nameEn, ...(Array.isArray(item.keywords) ? item.keywords : [])]
      .map(normalizeText);
    return haystack.some((text) => text.includes(q));
  });
}

/**
 * 排序（不改變原陣列）。相同價格以 sortOrder；未知價格一律置後。
 * @param {'default'|'price-asc'|'price-desc'} mode
 */
export function sortItems(items, mode = 'default') {
  const copy = [...items];
  const bySortOrder = (a, b) => a.sortOrder - b.sortOrder;
  if (mode === 'default' || !SORT_MODES.includes(mode)) return copy.sort(bySortOrder);
  const dir = mode === 'price-asc' ? 1 : -1;
  return copy.sort((a, b) => {
    const pa = isValidPrice(a.price);
    const pb = isValidPrice(b.price);
    if (pa && !pb) return -1;
    if (!pa && pb) return 1;
    if (pa && pb && a.price !== b.price) return (a.price - b.price) * dir;
    return bySortOrder(a, b);
  });
}

/**
 * 驗證 menu.json；回傳 { valid, errors }。不補值、不猜測。
 * @param {any} data
 * @param {{ sourceIds?: string[] }} options sourceIds：sources.json 中存在的來源 ID
 */
export function validateMenu(data, { sourceIds } = {}) {
  const errors = [];
  const push = (msg) => errors.push(msg);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['根節點必須是物件'] };
  }
  if (data.schemaVersion !== 1) push('schemaVersion 必須為 1');
  if (!isISODate(data.checkedAt)) push('checkedAt 必須為 YYYY-MM-DD');
  if (data.currency !== 'TWD') push('currency 必須為 TWD');

  const categoryIds = new Set();
  if (!Array.isArray(data.categories) || data.categories.length === 0) {
    push('categories 必須為非空陣列');
  } else {
    data.categories.forEach((c, i) => {
      if (!c || typeof c.id !== 'string' || !ID_RE.test(c.id)) push(`categories[${i}].id 無效`);
      else if (categoryIds.has(c.id)) push(`categories[${i}].id 重複：${c.id}`);
      else categoryIds.add(c.id);
      if (!c || typeof c.name !== 'string' || !c.name.trim()) push(`categories[${i}].name 無效`);
    });
  }

  if (!Array.isArray(data.items)) {
    push('items 必須為陣列');
    return { valid: false, errors };
  }
  const ids = new Set();
  const sourceSet = Array.isArray(sourceIds) ? new Set(sourceIds) : null;
  data.items.forEach((item, i) => {
    const at = `items[${i}]`;
    if (!item || typeof item !== 'object') { push(`${at} 必須為物件`); return; }
    if (typeof item.id !== 'string' || !ID_RE.test(item.id)) push(`${at}.id 無效`);
    else if (ids.has(item.id)) push(`${at}.id 重複：${item.id}`);
    else ids.add(item.id);
    if (!categoryIds.has(item.categoryId)) push(`${at}.categoryId 不存在：${item.categoryId}`);
    if (typeof item.name !== 'string' || !item.name.trim()) push(`${at}.name 無效`);
    if (item.nameEn !== null && typeof item.nameEn !== 'string') push(`${at}.nameEn 必須為字串或 null`);
    if (!Array.isArray(item.keywords) || item.keywords.some((k) => typeof k !== 'string')) push(`${at}.keywords 必須為字串陣列`);
    if (item.description !== null && typeof item.description !== 'string') push(`${at}.description 必須為字串或 null`);
    if (item.price !== null && !isValidPrice(item.price)) push(`${at}.price 必須為非負安全整數或 null`);
    if (item.inStorePrice !== null && !isValidPrice(item.inStorePrice)) push(`${at}.inStorePrice 必須為非負安全整數或 null`);
    if (!PRICE_TYPES.includes(item.priceType)) push(`${at}.priceType 無效`);
    if (typeof item.sourceId !== 'string' || !SOURCE_ID_RE.test(item.sourceId)) push(`${at}.sourceId 格式無效`);
    else if (sourceSet && !sourceSet.has(item.sourceId)) push(`${at}.sourceId 不存在於來源檔：${item.sourceId}`);
    if (!isISODate(item.checkedAt)) push(`${at}.checkedAt 必須為 YYYY-MM-DD`);
    if (item.image !== null && !isRelativeImagePath(item.image)) push(`${at}.image 必須為專案內相對路徑或 null`);
    if (item.allergens !== null && !(Array.isArray(item.allergens) && item.allergens.every((a) => typeof a === 'string'))) push(`${at}.allergens 必須為字串陣列或 null`);
    if (!AVAILABILITY.includes(item.availability)) push(`${at}.availability 必須為 unknown/listed/unlisted`);
    if (typeof item.featured !== 'boolean') push(`${at}.featured 必須為布林值`);
    if (!Number.isSafeInteger(item.sortOrder)) push(`${at}.sortOrder 必須為整數`);
  });
  return { valid: errors.length === 0, errors };
}

/** 首頁精選：featured === true，依 sortOrder，最多 limit 項。 */
export function getFeatured(items, limit = 3) {
  return sortItems(items.filter((i) => i.featured === true), 'default').slice(0, limit);
}

/** 依分類順序分組（保留各組內既有順序）。 */
export function groupByCategory(items, categories) {
  return categories
    .map((category) => ({ category, items: items.filter((i) => i.categoryId === category.id) }))
    .filter((group) => group.items.length > 0);
}

/** 驗證 sources.json */
export function validateSources(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return { valid: false, errors: ['根節點必須是物件'] };
  if (data.schemaVersion !== 1) errors.push('schemaVersion 必須為 1');
  if (!Array.isArray(data.sources) || data.sources.length === 0) {
    errors.push('sources 必須為非空陣列');
    return { valid: false, errors };
  }
  const ids = new Set();
  data.sources.forEach((s, i) => {
    const at = `sources[${i}]`;
    if (!s || typeof s.id !== 'string' || !SOURCE_ID_RE.test(s.id)) errors.push(`${at}.id 無效`);
    else if (ids.has(s.id)) errors.push(`${at}.id 重複`);
    else ids.add(s.id);
    if (!s || typeof s.title !== 'string' || !s.title.trim()) errors.push(`${at}.title 無效`);
    if (s && s.url !== null && (typeof s.url !== 'string' || !s.url.startsWith('https://'))) errors.push(`${at}.url 必須為 https 網址或 null`);
    if (!s || !isISODate(s.checkedAt)) errors.push(`${at}.checkedAt 必須為 YYYY-MM-DD`);
    if (!s || typeof s.notes !== 'string') errors.push(`${at}.notes 必須為字串`);
  });
  return { valid: errors.length === 0, errors };
}

/** 驗證 news.json：沒有資料時 items 為空陣列。 */
export function validateNews(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return { valid: false, errors: ['根節點必須是物件'] };
  if (data.schemaVersion !== 1) errors.push('schemaVersion 必須為 1');
  if (!isISODate(data.checkedAt)) errors.push('checkedAt 必須為 YYYY-MM-DD');
  if (!Array.isArray(data.items)) errors.push('items 必須為陣列');
  else data.items.forEach((n, i) => {
    if (!n || typeof n.title !== 'string' || !n.title.trim()) errors.push(`items[${i}].title 無效`);
    if (!n || !isISODate(n.date)) errors.push(`items[${i}].date 必須為 YYYY-MM-DD`);
    if (!n || typeof n.body !== 'string') errors.push(`items[${i}].body 必須為字串`);
    if (!n || typeof n.sourceId !== 'string' || !SOURCE_ID_RE.test(n.sourceId)) errors.push(`items[${i}].sourceId 無效（公告必須有來源）`);
  });
  return { valid: errors.length === 0, errors };
}
