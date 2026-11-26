// ===== Рабочий стол: бенчмарки, стресс-тест, итоги сборки =====
import { GAMES } from './data.js';
import { S, save, resetRun } from './state.js';
import { nav, toast, fmt } from './router.js';
import { sfx } from './audio.js';
import { cinebench, timespyGraphics, gameFps, gpuUtilization, cpuTempUnderLoad, gpuTempUnderLoad, throttleFactor, buildCost, isSingleChannel } from './compat.js';

let perfTimer = null;
let clockTimer = null;

export function renderDesktop() {
  const c = S.cart;
  // Таски
  clearInterval(clockTimer);
  const clockEl = document.getElementById('taskbar-clock');
  const updClock = () => clockEl.textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  updClock(); clockTimer = setInterval(updClock, 1000);
  document.getElementById('taskbar-pc').textContent = S.boot.os === 'linux' ? 'Linux Mint · Cinnamon' : 'Windows 11 Pro';

  // Монитор производительности
  const single = isSingleChannel(c.ram);
  const updPerf = () => {
    const cpuT = 30 + Math.random() * 8;
    document.getElementById('perf-body').innerHTML = `
      <div class="perf-row"><span>CPU</span><b>${c.cpu.name.split(' ').slice(-2).join(' ')}</b></div>
      <div class="perf-row"><span>CPU темп. (idle)</span><b>${cpuT.toFixed(0)}°C</b></div>
      <div class="perf-row"><span>RAM</span><b>${c.ram.size} ГБ · ${c.ram.type}-${S.boot.xmp ? c.ram.speed : (c.ram.type === 'DDR4' ? '2133' : '4800')}${single ? ' · 1 канал ⚠' : ' · 2 канала'}</b></div>
      <div class="perf-row"><span>GPU</span><b>${c.gpu ? c.gpu.name.split(' ').slice(-2).join(' ') : 'видеоядро'} · 3%</b></div>
      <div class="perf-row"><span>Драйвер</span><b>${S.boot.os === 'linux' ? 'nvidia-driver 565' : 'NVIDIA Game Ready 565'}</b></div>`;
  };
  clearInterval(perfTimer); updPerf(); perfTimer = setInterval(updPerf, 2500);

  // Иконки
  const icons = [
    { emoji:'🧵', label:'Cinebench R23', fn: benchCinebench },
    { emoji:'🏁', label:'3DMark Time Spy', fn: benchTimeSpy },
    { emoji:'🎮', label:'Игры: FPS', fn: benchGames },
    { emoji:'🔥', label:'Стресс-тест 10 мин', fn: benchStress },
    { emoji:'🏁', label:'Завершить сборку', fn: deliverBuild },
    { emoji:'🧰', label:'Новая сборка', fn: () => {
        if (confirm('Сбросить текущую сборку и начать новую?')) { resetRun(); save(); nav('shop'); }
      } },
  ];
  const wrap = document.getElementById('desktop-icons');
  wrap.innerHTML = '';
  for (const icon of icons) {
    const b = document.createElement('button');
    b.className = 'desk-icon';
    b.innerHTML = `<span class="desk-icon-emoji">${icon.emoji}</span><span class="desk-icon-label">${icon.label}</span>`;
    b.addEventListener('click', () => { sfx.click(); icon.fn(); });
    wrap.appendChild(b);
  }
}

/* ── Модалка ── */
const modal = () => document.getElementById('bench-modal');
function openModal(title, bodyHTML) {
  document.getElementById('bench-modal-title').textContent = title;
  document.getElementById('bench-modal-body').innerHTML = bodyHTML;
  modal().classList.remove('hidden');
}
document.getElementById('bench-modal-close').addEventListener('click', () => modal().classList.add('hidden'));

function bar(label, value, max, display) {
  return `<div class="bench-bar-row"><span class="bench-bar-label">${label}</span><div class="bench-bar"><div class="bench-bar-fill" data-w="${Math.min(100, 100 * value / max)}" style="width:0%"></div></div><span class="bench-bar-val">${display}</span></div>`;
}

function animateBars() {
  requestAnimationFrame(() => setTimeout(() => modal().querySelectorAll('.bench-bar-fill').forEach(el => el.style.width = el.dataset.w + '%'), 60));
}
/* ── Cinebench-подобный ── */
function benchCinebench() {
  const c = S.cart;
  const { mt, st } = cinebench(c.cpu, { xmp: S.boot.xmp, pbo: S.boot.pbo });
  const maxMT = 45200, maxST = 920;
  const verdict = mt > 30000 ? ['verdict-good', 'МОНСТР. Рендер — как дышать.'] : mt > 17000 ? ['verdict-good', 'Отличная многопоточная мощь.'] : mt > 10000 ? ['verdict-mid', 'Крепкий середняк для работы и игр.'] : ['verdict-mid', 'Минимально достаточно. Рендер — медленно, но честно.'];
  openModal('Cinebench R23', `
    <div class="bench-big">${mt.toLocaleString('ru-RU')}</div>
    <div class="bench-sub">Multi Core (эталон i9-14900K ≈ 42 500)${S.boot.pbo ? ' · PBO ✓' : ''}${S.boot.xmp ? ' · XMP ✓' : ''}</div>
    ${bar('Multi-Core', mt, maxMT, mt.toLocaleString('ru-RU'))}
    ${bar('Single-Core', st, maxST, st.toLocaleString('ru-RU'))}
    <div class="bench-verdict ${verdict[0]}">${verdict[1]}</div>
    ${!S.boot.xmp ? '<div class="bench-sub" style="margin-top:8px">💡 В BIOS не включён XMP/EXPO — минус проценты тут и в играх.</div>' : ''}`);
  animateBars();
}

/* ── 3DMark-подобный ── */
function benchTimeSpy() {
  const c = S.cart;
  const single = isSingleChannel(c.ram);
  const gfx = timespyGraphics(c.gpu, { singleChannelRam: single });
  const cpuScore = Math.round(c.cpu.cb_mt * 0.62);
  const maxGfx = 47 * 720, maxCpu = 45200 * 0.62;
  const overall = Math.round(gfx * 0.72 + cpuScore * 0.28);
  const verdict = gfx > 26000 ? ['verdict-good', '4K — твой минимум.'] : gfx > 17000 ? ['verdict-good', 'Уверенный 1440p Ultra.'] : gfx > 10000 ? ['verdict-mid', 'Крепкий 1080p/1440p.'] : ['verdict-mid', '1080p, с настройками — договоримся.'];
  openModal('3DMark Time Spy', `
    <div class="bench-big">${overall.toLocaleString('ru-RU')}</div>
    <div class="bench-sub">Общий балл · DirectX 12 · 2560×1440</div>
    ${bar('Graphics score', gfx, maxGfx, gfx.toLocaleString('ru-RU'))}
    ${bar('CPU score', cpuScore, maxCpu, cpuScore.toLocaleString('ru-RU'))}
    <div class="bench-verdict ${verdict[0]}">${verdict[1]}</div>
    ${single ? '<div class="bench-sub" style="margin-top:8px">💡 Одноканал памяти: −12% к баллам. Переставь планки в A2/B2!</div>' : ''}`);
  animateBars();
}

/* ── Игры / FPS ── */
function benchGames() {
  const c = S.cart;
  const single = isSingleChannel(c.ram);
  const gpuUtil = gpuUtilization(c.cpu, c.gpu);
  const rows = GAMES.map(g => `<tr><td>${g.name}</td><td>${gameFps(g, c.cpu, c.gpu, { singleChannelRam: single, xmp: S.boot.xmp })} FPS</td></tr>`).join('');
  openModal('Игры: средний FPS', `
    <table class="games-table"><thead><tr><th>Сценарий</th><th>Средний FPS</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="bench-sub" style="margin-top:10px">Утилизация GPU в тяжёлых сценах: <b>~${gpuUtil}%</b>${gpuUtil < 70 ? ' — процессор не вывозит, видеокарта простаивает' : ''} · пиксельное бутылочко: ${c.gpu && c.cpu.game * 0.62 > c.gpu.perf ? 'упор в CPU' : 'упор в GPU (как и надо)'}</div>
    ${!S.boot.xmp ? '<div class="bench-sub">💡 Без XMP/EXPO память работает на JEDEC — минус до 15% в процессорозависимых сценах.</div>' : ''}`);
}

/* ── Стресс-тест ── */
function benchStress() {
  const c = S.cart;
  const fanAdj = S.boot.fan === 'silent' ? 7 : S.boot.fan === 'turbo' ? -5 : 0;
  const plateau = cpuTempUnderLoad(c.cpu, c.cooler, { paste: S.asm.paste }) + fanAdj - (S.asm.cableMgmt ? 4 : 0);
  const start = 34;
  const willThrottle = plateau >= 95;
  const willShutdown = plateau >= 105;
  openModal('Стресс-тест: 10 минут под нагрузкой', `
    <canvas class="temp-canvas" id="temp-canvas" width="640" height="180"></canvas>
    <div class="bench-sub" id="stress-readout">Нагрев…</div>
    <div id="stress-verdict"></div>`);
  const canvas = document.getElementById('temp-canvas');
  const ctx = canvas.getContext('2d');
  const data = [];
  let t = 0;
  const total = 120;
  const step = () => {
    t += 2;
    const x = t / total;
    const temp = start + (plateau - start) * (1 - Math.exp(-2.6 * x)) + Math.sin(t * 0.6) * 0.8;
    data.push(temp);
    // рисуем
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#243447'; ctx.lineWidth = 1;
    for (const gy of [40, 60, 80, 95, 100]) { const y = canvas.height - ((gy - 20) / 90) * canvas.height; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
    ctx.strokeStyle = temp >= 95 ? '#ff5d5d' : temp >= 80 ? '#ffd166' : '#39d3c0';
    ctx.lineWidth = 2.5; ctx.beginPath();
    data.forEach((v, i) => { const px = (i / (total / 2)) * canvas.width; const py = canvas.height - ((v - 20) / 90) * canvas.height; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
    document.getElementById('stress-readout').innerHTML = `Время: <b>${(t / 12).toFixed(1)} мин</b> · CPU: <b>${temp.toFixed(0)}°C</b> · CPU Package 215W · ${willThrottle ? (willShutdown ? '<span style="color:#ff5d5d">ТРОТТЛИНГ ГЛУБОКИЙ / ШИНА В СТРАДАНИИ</span>' : '<span style="color:#ffd166">ТРОТТЛИНГ — частоты снижены</span>') : 'в допуске'}`;
    if (t < total) { requestAnimationFrame(() => setTimeout(step, 30)); return; }
    const v = document.getElementById('stress-verdict');
    if (willShutdown) v.innerHTML = '<div class="bench-verdict verdict-bad">💀 АВАРИЙНОЕ ВЫКЛЮЧЕНИЕ по перегреву. Система сброшена. Так себе кулер для этого процессора.</div>';
    else if (willThrottle) v.innerHTML = `<div class="bench-verdict verdict-mid">⚠ Термический троттлинг: до ${Math.round((1 - throttleFactor(plateau)) * 100)}% производительности потеряно. Нужен кулер мощнее или лучше паста.</div>`;
    else if (plateau >= 80) v.innerHTML = '<div class="bench-verdict verdict-mid">Жарко, но держится. Верх допустимого, но без троттла.</div>';
    else v.innerHTML = '<div class="bench-verdict verdict-good">❄ Стабильно и прохладно. PC Building Simulator хлопает тебе стоя.</div>';
    sfx.ok();
  };
  step();
}

/* ── Завершение сборки (песочница) ── */
function deliverBuild() {
  const c = S.cart;
  const cost = buildCost(c);
  const { mt } = cinebench(c.cpu, { xmp: S.boot.xmp, pbo: S.boot.pbo });
  const single = isSingleChannel(c.ram);
  const gfx = timespyGraphics(c.gpu, { singleChannelRam: single });
  const { tempNote } = (() => { return {}; })();
  const plateau = cpuTempUnderLoad(c.cpu, c.cooler, { paste: S.asm.paste }) - (S.asm.cableMgmt ? 4 : 0);
  const tempTxt = plateau >= 95 ? `<div class="rl-bad">В стресс-тесте: ${Math.round(plateau)}°C — троттлинг! Кулер слабоват.</div>` : `<div class="rl-ok">В стресс-тесте: ${Math.round(plateau)}°C — в допуске.</div>`;
  showResult('🧪 Сборка завершена', `<div class="result-lines">
    <div>Процессор: ${c.cpu.name} — <b>${mt.toLocaleString('ru-RU')}</b> CB-подобных очков</div>
    <div>Видеокарта: ${c.gpu ? c.gpu.name : 'видеоядро'} — <b>${gfx.toLocaleString('ru-RU')}</b> графики Time Spy</div>
    <div>Память: ${c.ram.size} ГБ ${c.ram.type}-${c.ram.speed}${single ? ' · <span class="rl-bad">одноканал (переставь в A2/B2!)</span>' : ' · двухканал ✓'}</div>
    ${tempTxt}
    <div>Потрачено на комплектующие: <b>${fmt(cost)}</b></div>
    <div class="rl-ok">Собрано руками, включено без пожарной сигнализации. Почти.</div></div>`);
}
function showResult(title, html) {
  document.getElementById('result-card').innerHTML = `<div class="result-title">${title}</div>${html}`;
  nav('result');
}
document.getElementById('btn-result-continue').addEventListener('click', () => nav('menu'));
