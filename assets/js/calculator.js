// 餐點預算試算（展示）：狀態只存在記憶體 Map<itemId, quantity>，不送出、不儲存。
import { el } from './dom.js';
import { formatPrice, isValidPrice } from './menu-utils.js';

export const LIMITS = Object.freeze({ perItemMin: 1, perItemMax: 20, totalMax: 99 });

/** 由菜單項目建立 Map<id, price|null>。 */
export function buildPriceMap(items) {
  return new Map(items.map((item) => [item.id, item.price]));
}

/**
 * 小計 = 參考單價 × 份數；總額 = 所有小計相加（不含運費、服務費、折扣）。
 * 遇到不合法 ID、未知價、非整數 / 負數 / NaN 份數時丟出 RangeError。
 */
export function calculateTotal(quantities, priceMap) {
  let total = 0;
  for (const [id, qty] of quantities) {
    if (!priceMap.has(id)) throw new RangeError(`不合法的餐點 ID：${id}`);
    const price = priceMap.get(id);
    if (!isValidPrice(price)) throw new RangeError(`價格未知，無法試算：${id}`);
    if (!Number.isSafeInteger(qty) || qty < LIMITS.perItemMin || qty > LIMITS.perItemMax) {
      throw new RangeError(`份數必須為 ${LIMITS.perItemMin}–${LIMITS.perItemMax} 的整數：${id}`);
    }
    total += price * qty;
  }
  if (!Number.isSafeInteger(total)) throw new RangeError('總額超出可計算範圍');
  return total;
}

/** 建立試算狀態（純邏輯，無 DOM）。所有操作回傳 { ok, reason? }。 */
export function createBudget(priceMap) {
  const quantities = new Map();
  const fail = (reason) => ({ ok: false, reason });
  const ok = () => ({ ok: true });

  const totalQuantity = () => [...quantities.values()].reduce((s, q) => s + q, 0);

  function checkItem(id) {
    if (typeof id !== 'string' || !priceMap.has(id)) return '不合法的餐點項目。';
    if (!isValidPrice(priceMap.get(id))) return '此餐點價格待確認，無法加入試算。';
    return null;
  }

  function setQuantity(id, qty) {
    const err = checkItem(id);
    if (err) return fail(err);
    if (typeof qty !== 'number' || !Number.isInteger(qty)) return fail('份數必須為整數。');
    if (qty < LIMITS.perItemMin) return fail(`每項至少 ${LIMITS.perItemMin} 份；如要移除請按「移除」。`);
    if (qty > LIMITS.perItemMax) return fail(`每項最多 ${LIMITS.perItemMax} 份。`);
    const next = totalQuantity() - (quantities.get(id) ?? 0) + qty;
    if (next > LIMITS.totalMax) return fail(`總份數最多 ${LIMITS.totalMax} 份。`);
    quantities.set(id, qty);
    return ok();
  }

  return {
    setQuantity,
    add(id) { return setQuantity(id, (quantities.get(id) ?? 0) + 1); },
    increment(id) {
      if (!quantities.has(id)) return fail('此項目尚未加入試算。');
      return setQuantity(id, quantities.get(id) + 1);
    },
    decrement(id) {
      if (!quantities.has(id)) return fail('此項目尚未加入試算。');
      const q = quantities.get(id);
      if (q <= LIMITS.perItemMin) { quantities.delete(id); return ok(); }
      return setQuantity(id, q - 1);
    },
    remove(id) {
      if (!quantities.has(id)) return fail('此項目尚未加入試算。');
      quantities.delete(id);
      return ok();
    },
    clear() { quantities.clear(); return ok(); },
    canIncrement(id) {
      if (checkItem(id)) return false;
      const q = quantities.get(id) ?? 0;
      return q < LIMITS.perItemMax && totalQuantity() < LIMITS.totalMax;
    },
    getQuantity: (id) => quantities.get(id) ?? 0,
    entries: () => [...quantities.entries()],
    totalQuantity,
    total: () => calculateTotal(quantities, priceMap),
  };
}

/**
 * 試算 UI。回傳 { add(id), reset(items) }。
 * @param {HTMLElement} root
 * @param {Array} items 已通過驗證的菜單項目
 */
export function createCalculatorUI(root, items) {
  let byId = new Map(items.map((i) => [i.id, i]));
  let budget = createBudget(buildPriceMap(items));

  const list = el('ul', { className: 'calc__list', 'aria-label': '試算項目' });
  const empty = el('p', { className: 'muted small', text: '尚未加入任何餐點。從菜單按「加入試算」開始。' });
  const totalEl = el('p', { className: 'calc__total' });
  const countEl = el('p', { className: 'small muted' });
  const message = el('p', { className: 'small', role: 'status', 'aria-live': 'polite' });
  const clearBtn = el('button', { type: 'button', className: 'btn btn--ghost btn--small', text: '全部清空' });

  root.replaceChildren(
    el('h2', { id: 'calc-title', text: '餐點預算試算（展示）' }),
    el('p', { className: 'small muted', text: '僅於本頁記憶體中計算，不會送出、儲存或產生訂單；重新整理即清空。以外送平台參考價計算，不含運費、服務費與折扣。' }),
    empty, list,
    el('p', { className: 'small', text: '參考總額' }), totalEl, countEl, message, clearBtn,
  );
  root.setAttribute('aria-labelledby', 'calc-title');

  function say(text) { message.textContent = text; }

  function render() {
    const active = document.activeElement;
    const focusKey = active && root.contains(active) && active.dataset.focusKey;

    list.replaceChildren();
    for (const [id, qty] of budget.entries()) {
      const item = byId.get(id);
      const dec = el('button', { type: 'button', className: 'qty-btn', 'aria-label': `減少 ${item.name} 份數`, dataset: { focusKey: `dec:${id}` }, text: '−' });
      const inc = el('button', { type: 'button', className: 'qty-btn', 'aria-label': `增加 ${item.name} 份數`, dataset: { focusKey: `inc:${id}` }, text: '+' });
      const rm = el('button', { type: 'button', className: 'link-btn', 'aria-label': `移除 ${item.name}`, dataset: { focusKey: `rm:${id}` }, text: '移除' });
      if (!budget.canIncrement(id)) inc.disabled = true;
      dec.addEventListener('click', () => { budget.decrement(id); say(`${item.name}：${budget.getQuantity(id) || '已移除'}${budget.getQuantity(id) ? ' 份' : ''}`); render(); });
      inc.addEventListener('click', () => {
        const r = budget.increment(id);
        let text = r.ok ? `${item.name}：${budget.getQuantity(id)} 份` : r.reason;
        if (r.ok && !budget.canIncrement(id)) text += '（已達上限，增加按鈕已停用）';
        say(text);
        render();
      });
      rm.addEventListener('click', () => { budget.remove(id); say(`已移除 ${item.name}`); render(); clearBtn.focus(); });
      list.append(el('li', { className: 'calc__item' },
        el('span', { className: 'calc__name', text: item.name }),
        el('span', { className: 'small muted', text: `${formatPrice(item.price)} × ${qty} = ${formatPrice(item.price * qty)}` }),
        el('div', { className: 'calc__controls' }, dec, el('span', { className: 'calc__qty', 'aria-label': `${qty} 份`, text: String(qty) }), inc, rm)));
    }
    const hasItems = budget.entries().length > 0;
    empty.hidden = hasItems;
    list.hidden = !hasItems;
    clearBtn.disabled = !hasItems;
    totalEl.textContent = formatPrice(budget.total());
    const tq = budget.totalQuantity();
    countEl.textContent = tq >= LIMITS.totalMax
      ? `共 ${tq} 份（已達上限 ${LIMITS.totalMax} 份，無法再增加）`
      : `共 ${tq} 份（每項 ${LIMITS.perItemMin}–${LIMITS.perItemMax} 份，總計最多 ${LIMITS.totalMax} 份）`;

    if (focusKey) {
      const target = root.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`);
      if (target && !target.disabled) target.focus();
      else clearBtn.disabled ? root.querySelector('h2').focus() : clearBtn.focus();
    }
    root.dispatchEvent(new CustomEvent('budgetchange'));
  }

  root.querySelector('h2').tabIndex = -1;
  clearBtn.addEventListener('click', () => { budget.clear(); say('已全部清空。'); render(); });
  render();

  return {
    add(id) {
      const item = byId.get(id);
      const r = budget.add(id);
      let text = r.ok ? `已加入 ${item ? item.name : ''}：${budget.getQuantity(id)} 份` : r.reason;
      if (r.ok && !budget.canIncrement(id)) {
        text += budget.totalQuantity() >= LIMITS.totalMax
          ? `（已達總份數上限 ${LIMITS.totalMax} 份）`
          : `（已達單項上限 ${LIMITS.perItemMax} 份）`;
      }
      say(text);
      render();
      return r;
    },
    canAdd: (id) => budget.canIncrement(id),
    /** 價格資料更新時重新初始化 */
    reset(newItems) {
      byId = new Map(newItems.map((i) => [i.id, i]));
      budget = createBudget(buildPriceMap(newItems));
      say('');
      render();
    },
  };
}
