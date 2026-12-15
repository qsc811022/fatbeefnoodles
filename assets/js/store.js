// 門市資料：讀取 store.json、顯示時段差異；不顯示「營業中」。
import { el, safeExternalUrl, externalLink } from './dom.js';
import { loadJSON, renderError, clearBusy } from './data-loader.js';
import { isISODate } from './menu-utils.js';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const isTimeRange = (r) => Array.isArray(r) && r.length === 2 && r.every((t) => typeof t === 'string' && TIME_RE.test(t)) && r[0] < r[1];
const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export function buildMapUrl(name, address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
}

export function validateStore(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return { valid: false, errors: ['根節點必須是物件'] };
  if (data.schemaVersion !== 1) errors.push('schemaVersion 必須為 1');
  for (const key of ['name', 'nameEn', 'address']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) errors.push(`${key} 無效`);
  }
  if (data.phone !== null && (typeof data.phone !== 'string' || !/^[0-9+\-() ]{6,20}$/.test(data.phone))) errors.push('phone 格式無效');
  if (data.phone !== null && !/^S\d+$/.test(data.phoneSourceId ?? '')) errors.push('phoneSourceId 無效');
  if (data.timeZone !== 'Asia/Taipei') errors.push('timeZone 必須為 Asia/Taipei');
  if (typeof data.verifiedByOwner !== 'boolean') errors.push('verifiedByOwner 必須為布林值');
  if (!Array.isArray(data.hoursReferences)) errors.push('hoursReferences 必須為陣列');
  else data.hoursReferences.forEach((h, i) => {
    if (!h || !/^S\d+$/.test(h.sourceId ?? '')) errors.push(`hoursReferences[${i}].sourceId 無效`);
    if (!h || !isTimeRange(h.lunch)) errors.push(`hoursReferences[${i}].lunch 無效`);
    if (!h || !isTimeRange(h.dinner)) errors.push(`hoursReferences[${i}].dinner 無效`);
  });
  if (!Array.isArray(data.exceptions)) errors.push('exceptions 必須為陣列');
  if (!isISODate(data.checkedAt)) errors.push('checkedAt 必須為 YYYY-MM-DD');
  if (!data.social || typeof data.social !== 'object') errors.push('social 必須為物件');
  else Object.entries(data.social).forEach(([k, v]) => {
    if (v !== null && typeof v !== 'string') errors.push(`social.${k} 必須為字串或 null`);
  });
  return { valid: errors.length === 0, errors };
}

/** 比對多個來源的時段；回傳每個時段是否一致與各來源值。 */
export function compareHourReferences(refs) {
  const summarize = (key) => {
    const values = refs.map((r) => ({ sourceId: r.sourceId, range: r[key] }));
    const keys = new Set(values.map((v) => v.range.join('–')));
    return { consistent: keys.size === 1, values };
  };
  return { lunch: summarize('lunch'), dinner: summarize('dinner') };
}

/**
 * 「依公告時段推估」狀態（非即時）。條件不足、資料錯誤或衝突時一律回傳 unknown。
 * weeklyHours 格式：{ mon: [["11:30","14:00"], ...], ... }；exceptions：[{ date, closed?: true, hours?: [...] }]
 * 區間採 [start, end)。日期例外優先於週時段。
 */
export function estimateStatus(store, now = new Date()) {
  const unknown = { status: 'unknown' };
  if (!store || store.verifiedByOwner !== true || !store.weeklyHours || typeof store.weeklyHours !== 'object') return unknown;
  let parts;
  try {
    parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
      weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(now).map((p) => [p.type, p.value]));
  } catch { return unknown; }
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const dayKey = parts.weekday.slice(0, 3).toLowerCase();
  if (!DAY_KEYS.includes(dayKey)) return unknown;
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);

  const exceptions = Array.isArray(store.exceptions) ? store.exceptions.filter((e) => e && e.date === date) : [];
  if (exceptions.length > 1) return unknown; // 衝突
  let ranges;
  if (exceptions.length === 1) {
    if (exceptions[0].closed === true) ranges = [];
    else if (Array.isArray(exceptions[0].hours)) ranges = exceptions[0].hours;
    else return unknown;
  } else {
    ranges = store.weeklyHours[dayKey];
    if (!Array.isArray(ranges)) return unknown;
  }
  if (!ranges.every(isTimeRange)) return unknown;
  const open = ranges.some(([s, e]) => minutes >= toMinutes(s) && minutes < toMinutes(e));
  return { status: open ? 'open-estimated' : 'closed-estimated' };
}

function fillFields(root, store) {
  const values = {
    name: store.name, nameEn: store.nameEn, address: store.address,
    phone: store.phone ?? '未公開', checkedAt: store.checkedAt,
  };
  root.querySelectorAll('[data-store-field]').forEach((node) => {
    const key = node.dataset.storeField;
    if (key in values) node.textContent = values[key];
  });
  const mapUrl = safeExternalUrl(buildMapUrl(store.name, store.address));
  root.querySelectorAll('[data-map-link]').forEach((a) => {
    if (mapUrl) a.href = mapUrl; else a.hidden = true;
  });
}

function renderHours(tbody, statusEl, store) {
  const cmp = compareHourReferences(store.hoursReferences);
  tbody.replaceChildren(...store.hoursReferences.map((r) => el('tr', {},
    el('th', { scope: 'row', text: r.sourceId }),
    el('td', { text: r.lunch.join('–') }),
    el('td', { text: r.dinner.join('–') }))));
  const notes = ['營業時間待店家確認，本站不顯示即時營業狀態。'];
  if (!cmp.lunch.consistent) notes.push('各來源的午間時段不一致。');
  if (!cmp.dinner.consistent) {
    notes.push(`各來源的晚間開店時間不同（${cmp.dinner.values.map((v) => `${v.sourceId}：${v.range[0]}`).join('；')}）。`);
  }
  notes.push('公休日未確認，請勿推定每日營業。');
  statusEl.replaceChildren(el('strong', { text: '⚠ ' }), notes.join(''));
}

function renderSocial(container, social) {
  const labels = { website: '網站', facebook: 'Facebook', instagram: 'Instagram', line: 'LINE' };
  const links = Object.entries(social)
    .filter(([, url]) => safeExternalUrl(url))
    .map(([k, url]) => el('li', {}, externalLink(url, labels[k] ?? k)));
  if (links.length) {
    container.replaceChildren(el('ul', {}, links));
    container.hidden = false;
  } else {
    container.hidden = true; // 無確認的社群網址：隱藏，不放假連結
  }
}

function setupCopyPhone(button, phone) {
  if (!button || !phone) return;
  const status = document.getElementById(button.getAttribute('aria-controls') ?? '') ?? null;
  button.hidden = false;
  button.addEventListener('click', async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(phone);
        ok = true;
      }
    } catch { ok = false; }
    if (status) status.textContent = ok ? '已複製電話號碼。' : '無法自動複製，請手動選取電話號碼。';
  });
}

/** 讀取門市資料並增強頁面上的靜態內容（JS 停用時靜態文字仍可讀）。 */
export async function initStore(root = document) {
  const errorBox = root.querySelector('[data-store-error]');
  const run = async () => {
    try {
      const store = await loadJSON('store.json', { validate: validateStore });
      if (errorBox) { errorBox.hidden = true; clearBusy(errorBox); }
      fillFields(root, store);
      const tbody = root.querySelector('[data-hours-body]');
      const statusEl = root.querySelector('[data-hours-status]');
      if (tbody && statusEl) renderHours(tbody, statusEl, store);
      const social = root.querySelector('[data-social]');
      if (social) renderSocial(social, store.social);
      setupCopyPhone(root.querySelector('[data-copy-phone]'), store.phone);
    } catch (err) {
      if (errorBox) {
        errorBox.hidden = false;
        renderError(errorBox, err, run);
      }
    }
  };
  await run();
}
