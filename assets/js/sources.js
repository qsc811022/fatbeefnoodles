// 資料來源頁：由 sources.json 產生來源清單。
import { el, externalLink } from './dom.js';
import { loadJSON, renderLoading, renderError, clearBusy } from './data-loader.js';
import { validateSources } from './menu-utils.js';

export function createSourceEntry(source) {
  return el('li', { id: `source-${source.id}` },
    el('h3', {}, el('span', { className: 'badge', text: source.id }), ' ', source.title),
    el('p', { className: 'small' },
      '網址：',
      source.url ? externalLink(source.url, source.url) : el('span', { className: 'badge badge--warn', text: '待補（尚未記錄原始網址）' })),
    el('p', { className: 'small muted', text: `查閱日期：${source.checkedAt}` }),
    el('p', { text: source.notes }));
}

export async function initSourcesPage(container) {
  const run = async () => {
    renderLoading(container, '來源資料載入中…');
    try {
      const data = await loadJSON('sources.json', { validate: validateSources });
      clearBusy(container);
      container.replaceChildren(el('ul', { className: 'source-list' }, data.sources.map(createSourceEntry)));
    } catch (err) {
      renderError(container, err, run);
    }
  };
  await run();
}
