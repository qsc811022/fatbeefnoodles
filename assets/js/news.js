// 公告展示：無資料時明確顯示「未取得公告」，不生成假促銷。
import { el } from './dom.js';
import { loadJSON, renderLoading, renderError, clearBusy } from './data-loader.js';
import { validateNews } from './menu-utils.js';

export async function initNews(container) {
  const run = async () => {
    renderLoading(container, '公告資料載入中…');
    try {
      const data = await loadJSON('news.json', { validate: validateNews });
      clearBusy(container);
      if (!data.items.length) {
        container.replaceChildren(el('p', { className: 'status' },
          `目前未取得店家公告（${data.checkedAt} 查閱）。本站不會自行產生促銷或營業公告。`));
        return;
      }
      container.replaceChildren(el('ul', { className: 'source-list' },
        [...data.items].sort((a, b) => b.date.localeCompare(a.date)).map((n) => el('li', {},
          el('h3', { text: n.title }),
          el('p', { className: 'small muted', text: `${n.date}・來源 ${n.sourceId}` }),
          el('p', { text: n.body })))));
    } catch (err) {
      renderError(container, err, run);
    }
  };
  await run();
}
