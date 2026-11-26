// ===== Точка входа: меню и глобальная навигация =====
import * as data from './data.js';
import { S, load, wipeSave, newSandbox, bindData } from './state.js';
import { nav } from './router.js';
import { renderShop } from './shop.js';
import './boot.js';

bindData(data);

document.getElementById('btn-play').addEventListener('click', () => {
  load(); // подхватываем сохранённую сборку, если есть
  const c = S.cart;
  const hasAny = !!(c.cpu || c.mb || c.ram || c.gpu || c.psu || c.case_ || c.cooler || c.storage.length || c.extras.length);
  if (S.mode !== 'sandbox' || !hasAny) newSandbox();
  nav('shop'); renderShop();
});
document.getElementById('btn-howto').addEventListener('click', () => nav('howto'));
document.getElementById('btn-wipe').addEventListener('click', () => {
  if (confirm('Удалить весь прогресс и текущую сборку?')) {
    wipeSave(); S.mode = null; location.reload();
  }
});
document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', e => { const t = e.target.closest('[data-nav]').dataset.nav; nav(t); }));

