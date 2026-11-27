// Мини-роутер + toast
const screens = ['menu','shop','assembly','boot','bios','os','desktop','result','howto'];
export function nav(id) {
  for (const s of screens) {
    const el = document.getElementById('screen-' + s);
    if (el) el.classList.toggle('active', s === id);
  }
  window.scrollTo(0, 0);
}
export function toast(msg, ms = 2600) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.add('hidden'), ms);
}
export function fmt(n) { return n.toLocaleString('ru-RU') + ' ₽'; }
export function fmtGB(gb) { return gb >= 1000 ? (gb / 1000).toLocaleString('ru-RU', {maximumFractionDigits:1}) + ' ТБ' : gb + ' ГБ'; }
