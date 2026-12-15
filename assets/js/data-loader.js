// 同源 JSON 載入器：檢查 response.ok、解析、schema；10 秒逾時；不呼叫第三方 API。
import { el } from './dom.js';

export const DATA_FILES = Object.freeze(['menu.json', 'store.json', 'sources.json', 'news.json']);
export const DEFAULT_TIMEOUT_MS = 10000;

export class DataLoadError extends Error {
  /** kind: 'timeout' | 'network' | 'http' | 'parse' | 'schema' */
  constructor(kind, message, details = []) {
    super(message);
    this.name = 'DataLoadError';
    this.kind = kind;
    this.details = details;
  }
}

export function dataUrl(fileName) {
  if (!DATA_FILES.includes(fileName)) throw new Error(`Unknown data file: ${fileName}`);
  return new URL(`../../data/${fileName}`, import.meta.url);
}

/**
 * 載入並驗證資料檔。
 * @param {string} fileName data/ 下的檔名（白名單）
 * @param {{ validate?: (data:any) => {valid:boolean, errors:string[]}, timeoutMs?: number }} options
 */
export async function loadJSON(fileName, { validate, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(dataUrl(fileName), {
      signal: controller.signal,
      cache: 'no-cache',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === 'AbortError') {
      throw new DataLoadError('timeout', `讀取 ${fileName} 超過 ${timeoutMs / 1000} 秒未回應。`);
    }
    throw new DataLoadError('network', `無法連線讀取 ${fileName}。`);
  }
  if (!response.ok) {
    clearTimeout(timer);
    throw new DataLoadError('http', `讀取 ${fileName} 失敗（HTTP ${response.status}）。`);
  }
  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new DataLoadError('timeout', `讀取 ${fileName} 超過 ${timeoutMs / 1000} 秒未回應。`);
    }
    throw new DataLoadError('parse', `${fileName} 不是有效的 JSON 格式。`);
  } finally {
    clearTimeout(timer);
  }
  if (validate) {
    const result = validate(data);
    if (!result.valid) {
      throw new DataLoadError('schema', `${fileName} 資料格式驗證失敗，為避免顯示錯誤資訊已停止呈現。`, result.errors);
    }
  }
  return data;
}

/** 在容器中顯示 loading 狀態。 */
export function renderLoading(container, message = '資料載入中…') {
  container.replaceChildren(
    el('div', { className: 'status', role: 'status' },
      el('div', { className: 'spinner', 'aria-hidden': 'true' }),
      el('p', { text: message })));
  container.setAttribute('aria-busy', 'true');
}

/** 在容器中顯示錯誤與重試按鈕。 */
export function renderError(container, error, onRetry) {
  container.removeAttribute('aria-busy');
  const message = error instanceof DataLoadError ? error.message : '資料載入時發生未預期的錯誤。';
  const box = el('div', { className: 'status status--error', role: 'alert' },
    el('p', {}, el('strong', { text: '⚠ 無法載入資料：' }), message),
    el('p', { className: 'small', text: '本站不會以猜測或備用的假資料取代，請稍後重試或查看資料來源頁。' }));
  if (error instanceof DataLoadError && error.details.length) {
    const list = el('ul', { className: 'small' });
    error.details.slice(0, 5).forEach((d) => list.append(el('li', { text: d })));
    if (error.details.length > 5) list.append(el('li', { text: `…另有 ${error.details.length - 5} 項錯誤` }));
    box.append(list);
  }
  if (onRetry) {
    const btn = el('button', { type: 'button', className: 'btn btn--small', text: '重新載入' });
    btn.addEventListener('click', onRetry);
    box.append(btn);
  }
  container.replaceChildren(box);
  if (error && !(error instanceof DataLoadError)) console.error(error);
}

export function clearBusy(container) {
  container.removeAttribute('aria-busy');
}
