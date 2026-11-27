// Функциональный клик-сквозной тест в jsdom (bundle = esbuild IIFE)
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const bundle = fs.readFileSync('qa/bundle.js', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace('<script type="module" src="js/main.js"></script>', `<script>${bundle}</scr` + 'ipt>');

const jsdomErrors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/not implemented|Could not load img|Could not load link|not implemented: window.scrollTo/i.test(String(e))) jsdomErrors.push('jsdomError: ' + e.message); });
vc.on('error', m => jsdomErrors.push('console.error: ' + m));

const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost:8080/', virtualConsole: vc });
const { window } = dom;
const { document } = window;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let fail = 0;
const ok = (name, cond) => { console.log((cond ? '✅' : '❌') + ' ' + name); if (!cond) fail++; };

window.addEventListener('load', async () => {
  try {
    await sleep(200);
    ok('меню активно', $('#screen-menu').classList.contains('active'));

    // В игру
    $('#btn-play').click();
    await sleep(100);
    ok('магазин открылся', $('#screen-shop').classList.contains('active'));

    const buy = async (catText, search) => {
      $$('#shop-cats .shop-cat').find(c => c.textContent.includes(catText))?.click();
      await sleep(50);
      const s = $('#shop-search'); s.value = search; s.dispatchEvent(new window.Event('input', { bubbles: true }));
      await sleep(50);
      const card = $('#parts-grid .part-card');
      ok(`в магазине есть: ${search}`, !!card);
      card && card.querySelector('.part-buy').click();
      const s2 = $('#shop-search'); s2.value = ''; s2.dispatchEvent(new window.Event('input', { bubbles: true }));
      await sleep(50);
    };
    await buy('Процессоры', '9800X3D');
    await buy('Материнские платы', 'B650 AORUS Elite');
    await buy('Оперативная память', '6000 CL30 2×16');
    await buy('Видеокарты', '4090');
    await buy('Блоки питания', 'RM750e');
    await buy('Корпуса', 'North');
    await buy('Охлаждение', 'NH-D15');
    await buy('Накопители', '990 Pro');
    await buy('Мелочи', 'MX-4');

    ok('панель сборки: 9+ позиций', $$('#build-lines .build-line').length >= 9);
    const errs = $$('#compat-list .compat-error').length;
    ok('совместимость: 0 ошибок при флагманской сборке', errs === 0);

    // К сборке
    $('#btn-to-assembly').click();
    await sleep(100);
    ok('экран сборки активен', $('#screen-assembly').classList.contains('active'));

    const click = async (sel) => { const el = $(sel); if (el) { el.click(); await sleep(60); return true; } return false; };
    const yes = [];
    yes.push(await click('#a-esd'));
    // стойки: кликаем 9 раз
    for (let i = 0; i < 9; i++) { const un = $$('.standoff').find(b => b.textContent === '○'); if (un) un.click(); await sleep(20); }
    yes.push(await click('#a-stand-ok'));
    // CPU: крутим до 0
    for (let i = 0; i < 5; i++) { const v = parseInt($('#rot-val').textContent); if (v === 0) break; $('#a-rot').click(); await sleep(30); }
    yes.push(await click('#a-place'));
    // паста: горошина
    $$('.paste-opt').find(b => b.dataset.p === 'ok')?.click(); await sleep(80);
    // кулер: 4 винта
    for (let i = 0; i < 4; i++) { const sc = $('.screw:not(.done)'); if (sc) sc.click(); await sleep(40); }
    await sleep(500);
    // RAM A2+B2
    const ramClick = (slot) => { const el = $$('.ram-slot').find(e => e.querySelector('.ram-slot-label').textContent.trim().startsWith(slot)); el?.querySelector('.ram-stick').click(); };
    ramClick('A2'); ramClick('B2'); await sleep(50);
    yes.push(await click('#a-ram-ok'));
    // M.2
    yes.push(await click('#a-m2-ins')); yes.push(await click('#a-m2-screw'));
    // плата, БП, 24pin, EPS
    yes.push(await click('#a-mobo')); yes.push(await click('#a-psu-down')); yes.push(await click('#a-simple')); yes.push(await click('#a-eps'));
    // GPU: установка + 12VHPWR (RM750e имеет родной 12V-2x6)
    yes.push(await click('#a-gpu-seat')); await sleep(80);
    yes.push(await click('#a-gpu-12v'));
    // фронталка
    const fpPick = (k, v) => { const row = $(`.fp-row[data-k="${k}"]`); [...row.querySelectorAll('.fp-pin')].find(b => b.dataset.v === v)?.click(); };
    fpPick('pwr', 'POWER SW'); fpPick('reset', 'RESET SW'); fpPick('hddLed', 'HDD LED'); fpPick('pwrLed', 'PWR LED'); await sleep(50);
    yes.push(await click('#a-fp-check'));
    // USB3/audio/fans
    $$('.fp3').forEach(b => b.click()); await sleep(50);
    yes.push(await click('#a-fans-ok'));
    // кабели
    yes.push(await click('#a-cable-yes'));
    ok('все шаги сборки прошлись', yes.every(Boolean));

    // POWER -> POST
    $('#a-power').click();
    for (let i = 0; i < 100 && $('#boot-actions').classList.contains('hidden'); i++) await sleep(150);
    ok('POST завершился, кнопки действий видны', !$('#boot-actions').classList.contains('hidden'));
    ok('на POST есть сигнатура CPU', $('#boot-console').textContent.includes('9800X3D'));

    // BIOS
    $('#boot-bios').click(); await sleep(80);
    ok('BIOS открыт', $('#screen-bios').classList.contains('active'));
    $('#btn-xmp').click(); await sleep(30);
    $('#btn-bios-save').click(); await sleep(1000);
    ok('экран установки ОС открыт', $('#screen-os').classList.contains('active'));

    // ОС
    $('.os-card[data-os="win11"]').click();
    for (let i = 0; i < 200 && !$('#screen-desktop').classList.contains('active'); i++) await sleep(100);
    ok('рабочий стол загружен', $('#screen-desktop').classList.contains('active'));

    // Cinebench
    const cb = $$('.desk-icon').find(i => i.textContent.includes('Cinebench'));
    cb.click(); await sleep(150);
    ok('Cinebench-модалка с очками', $('#bench-modal').classList.contains('hidden') === false && /\d{3,}/.test($('#bench-modal-body').textContent));
    $('#bench-modal-close').click();
    // 3DMark
    $$('.desk-icon').find(i => i.textContent.includes('3DMark')).click(); await sleep(120);
    ok('3DMark-модалка показывает Graphics score', $('#bench-modal-body').textContent.includes('Graphics'));
    $('#bench-modal-close').click();
    // Игры
    $$('.desk-icon').find(i => i.textContent.includes('Игры')).click(); await sleep(120);
    ok('таблица FPS отрисована', $$('#bench-modal-body .games-table tr').length >= 6);
    $('#bench-modal-close').click();
    // Завершение сборки
    $$('.desk-icon').find(i => i.textContent.includes('Завершить')).click(); await sleep(80);
    ok('итоговая карточка показана', $('#screen-result').classList.contains('active'));

    console.log(jsdomErrors.length ? '\n⚠️ Ошибки страницы:\n' + jsdomErrors.join('\n') : '\n🟢 Ошибок страницы нет');
    console.log(fail === 0 ? '🟢 ФУНКЦИОНАЛЬНЫЙ ПРОГОН ПРОЙДЕН' : `🔴 Провалено: ${fail}`);
    process.exit(fail ? 1 : 0);
  } catch (e) {
    console.error('ИСКЛЮЧЕНИЕ:', e);
    process.exit(1);
  }
});
