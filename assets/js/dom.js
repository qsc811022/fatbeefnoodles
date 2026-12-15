// 安全的 DOM 建構工具：一律使用 createElement / textContent，不使用 innerHTML。

/**
 * el('p', { className: 'x', text: '...' }, child1, child2)
 * attrs 中 text → textContent；其餘以 setAttribute 設定（on* 屬性一律拒絕）。
 */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'text') node.textContent = String(value);
    else if (key === 'className') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (/^on/i.test(key)) throw new Error(`Refusing inline handler attribute: ${key}`);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** 外部連結白名單（僅 https）。 */
export const EXTERNAL_HOST_ALLOWLIST = Object.freeze([
  'docs.github.com',
  'www.google.com',
  'www.ubereats.com',
  'ifoodie.tw',
]);

/** 回傳安全的 https 外部網址字串，不合法則回傳 null。 */
export function safeExternalUrl(raw, allowlist = EXTERNAL_HOST_ALLOWLIST) {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  let url;
  try { url = new URL(raw); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;
  if (!allowlist.includes(url.hostname)) return null;
  return url.href;
}

/** 建立另開新頁的外部連結；網址不合法時回傳純文字 span。 */
export function externalLink(raw, text) {
  const href = safeExternalUrl(raw);
  if (!href) return el('span', { text });
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer' },
    text, el('span', { className: 'visually-hidden', text: '（另開新視窗）' }));
}
