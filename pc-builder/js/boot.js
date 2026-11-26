// ===== POST, BIOS, установка ОС =====
import { S, save, freshAssembly } from './state.js';
import { nav, toast, fmt } from './router.js';
import { sfx } from './audio.js';
import { goToStep } from './assembly.js';
import { renderDesktop } from './bench.js';

const cEl = () => document.getElementById('boot-console');
const aEl = () => document.getElementById('boot-actions');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function typeLine(html, delay = 90) {
  const el = cEl();
  el.innerHTML += html + '\n';
  el.scrollTop = el.scrollHeight;
  await sleep(delay);
}

export async function startBoot() {
  nav('boot');
  cEl().innerHTML = '';
  aEl().classList.add('hidden');
  const c = S.cart;

  await typeLine('<span class="dim">Включение питания… блок питания набирает дежурные 5VSB.</span>', 500);
  await typeLine('<span class="dim">PWR_ON: плата подняла Power Good. Вентиляторы: 60% оборотов.</span>', 420);

  // ── СЦЕНАРИЙ: КЗ из-за отсутствующих стоек ──
  if (S.asm.standoffs < 9) {
    await typeLine('<span class="err">⚠ Хруст. Запах палёного текстолита. Синяя вспышка под платой.</span>', 900);
    sfx.smoke();
    await typeLine('<span class="err">Замыкание по питанию: дорожки платы прилегли к корпусу. Плата мертва.</span>', 700);
    await typeLine('<span class="warn">Где-то за кадром: "Гарантия не распространяется на следы эксплуатации?"</span>', 500);
    S.cart.mb = null;
    const step = S.asm.step;
    S.asm = freshAssembly(); // начинаем сборку заново
    S.asm.step = 0;
    save();
    showBootActions(`<button class="btn btn-primary" id="boot-shop-mb">Ехать в магазин за платой (и не забыть про стойки) →</button>`);
    document.getElementById('boot-shop-mb').addEventListener('click', () => nav('shop'));
    return;
  }

  // ── СЦЕНАРИЙ: забыл EPS ──
  if (!S.asm.atx24 || !S.asm.eps8) {
    await typeLine('<span class="dim">CPU: инициализация… нет ответа.</span>', 650);
    await typeLine('<span class="dim">Память: инициализация… нет ответа.</span>', 650);
    sfx.errLongTwoShort();
    await typeLine('<span class="err">Плата мелодично вздыхает: 1 длинный, 2 коротких. Затем — тишина.</span>', 600);
    await typeLine('<span class="warn">Вентиляторы крутятся, светодиоды питания горят, но загрузки нет.</span>', 600);
    await typeLine('<span class="warn">Диагноз: <b>питание процессора не подключено</b>. Нужен 8-pin EPS в верхнем углу платы (CPU_PWR), а не только толстый 24-pin.</span>', 800);
    showBootActions(`<button class="btn btn-primary" id="boot-fix-eps">Вернуться и подключить EPS 8-pin →</button><button class="btn btn-ghost" id="boot-to-menu">Я подумаю у розетки</button>`);
    document.getElementById('boot-fix-eps').addEventListener('click', () => goToStep('eps8'));
    document.getElementById('boot-to-menu').addEventListener('click', () => nav('menu'));
    return;
  }

  // ── СЦЕНАРИЙ: нет вывода изображения ──
  if (!c.gpu && c.cpu && !c.cpu.igpu) {
    await typeLine('<span class="dim">CPU: инициализация… OK. Память: инициализация… OK. GPU: — не найдено.</span>', 700);
    await typeLine('<span class="err">Монитор: НЕТ СИГНАЛА. Потому что у этого процессора нет видеоядра, а дискретная видеокарта не куплена.</span>', 700);
    showBootActions(`<button class="btn btn-primary" id="boot-buy-gpu">В магазин за видеокартой →</button><button class="btn btn-ghost" id="boot-to-menu2">В меню</button>`);
    document.getElementById('boot-buy-gpu').addEventListener('click', () => nav('shop'));
    document.getElementById('boot-to-menu2').addEventListener('click', () => nav('menu'));
    return;
  }

  // ── СЦЕНАРИЙ: кнопка POWER не подключена ──
  if (!S.asm.frontPanel.pwr) {
    await typeLine('<span class="warn">Ты жмёшь кнопку POWER… и ничего не происходит. Буквально: провод от кнопки никуда не подключён.</span>', 800);
    showBootActions(`<button class="btn btn-primary" id="boot-fix-fp">Разобрать и подключить фронтальную панель →</button><button class="btn btn-ghost" id="boot-to-menu3">В меню</button>`);
    document.getElementById('boot-fix-fp').addEventListener('click', () => goToStep('front'));
    document.getElementById('boot-to-menu3').addEventListener('click', () => nav('menu'));
    return;
  }

  // ── УСПЕШНЫЙ POST ──
  const ramSpeed = S.boot.xmp ? c.ram.speed : Math.min(4800, c.ram.type === 'DDR4' ? 2133 : 4800);
  sfx.postBeep();
  await typeLine('<span class="ok">1 ДЛИННЫЙ СИГНАЛ. POST пройден.</span>', 700);
  await typeLine(`CPU  : ${c.cpu.name} @ ${c.cpu.boost.toFixed(1)} ГГц (${c.cpu.cores}C/${c.cpu.threads}T)`, 220);
  await typeLine(`MEM  : ${c.ram ? c.ram.size : 0} ГБ ${c.ram.type} @ ${ramSpeed} МТ/с ${S.boot.xmp ? '(XMP/EXPO ✓)' : '(JEDEC по умолчанию — включай XMP в BIOS!)'} · ${c.ram.sticks === 2 ? 'двухканал' : 'одноканал'}`, 260);
  await typeLine(`MB   : ${c.mb.name} · BIOS v${(Math.random() * 40 + 10) | 0}.${(Math.random() * 9) | 0}`, 220);
  await typeLine(`GPU  : ${c.gpu ? c.gpu.name : 'видеоядро процессора'}`, 220);
  const storageLine = c.storage.map(s => `${s.iface === 'nvme' ? 'NVMe Gen' + s.gen : 'SATA'} ${s.size >= 1000 ? (s.size / 1000) + ' ТБ' : s.size + ' ГБ'}`).join(' + ');
  await typeLine(`SSD  : ${storageLine}`, 240);
  await typeLine(`FAN  : CPU ${800 + ((Math.random() * 400) | 0)} RPM · корпус ${600 + ((Math.random() * 300) | 0)} RPM · профиль: ${S.boot.fan}`, 200);
  await typeLine('<span class="dim">Нажми DEL для входа в UEFI…</span>', 900);
  S.boot.posted = true; save();
  showBootActions(`<button class="btn btn-primary" id="boot-bios">Войти в BIOS (DEL) →</button><button class="btn btn-ghost" id="boot-skip-os">Пропустить BIOS: сразу ставить ОС</button>`);
  document.getElementById('boot-bios').addEventListener('click', () => { renderBios(); nav('bios'); });
  document.getElementById('boot-skip-os').addEventListener('click', () => { nav('os'); });
}

function showBootActions(html) { const a = aEl(); a.innerHTML = html; a.classList.remove('hidden'); }

/* ══════════ BIOS ══════════ */
export function renderBios() {
  const c = S.cart;
  document.getElementById('bios-cpu').textContent = c.cpu.name;
  document.getElementById('bios-cores').textContent = `${c.cpu.cores} ядер / ${c.cpu.threads} потоков`;
  document.getElementById('bios-boost').textContent = `до ${c.cpu.boost} ГГц` + (S.boot.pbo ? ' (PBO вкл.)' : '');
  document.getElementById('bios-temp').textContent = '36°C';
  const ram = c.ram;
  document.getElementById('bios-ram-info').textContent = `${ram.name}`;
  document.getElementById('bios-ram-mode').textContent = S.boot.xmp
    ? `${ram.type}-${ram.speed} CL${ram.cl} (XMP/EXPO ✓)`
    : `JEDEC по умолчанию (${ram.type === 'DDR4' ? '2133' : '4800'} МТ/с) — медленно!`;
  const xmpBtn = document.getElementById('btn-xmp');
  xmpBtn.textContent = S.boot.xmp ? 'XMP/EXPO включён ✓ (выключить?)' : 'Включить XMP / EXPO';
  xmpBtn.classList.toggle('selected', S.boot.xmp);
  const pboBtn = document.getElementById('btn-pbo');
  const canPbo = /K$|KF$/.test(c.cpu.name) || c.cpu.name.includes('Ryzen');
  pboBtn.textContent = S.boot.pbo ? 'PBO включён ✓' : canPbo ? 'Включить PBO / MCE' : 'PBO недоступен (нужен K/X/Ryzen)';
  pboBtn.disabled = !canPbo;
  pboBtn.classList.toggle('selected', S.boot.pbo);
  document.getElementById('bios-gpu').textContent = c.gpu ? c.gpu.name : 'Видеоядро CPU';
  document.getElementById('bios-clock').textContent = new Date().toLocaleString('ru-RU');
  document.querySelectorAll('.fan-btn').forEach(b => b.classList.toggle('selected', b.dataset.fan === S.boot.fan));
}
document.getElementById('btn-xmp').addEventListener('click', () => { S.boot.xmp = !S.boot.xmp; sfx.click(); save(); renderBios(); });
document.querySelectorAll('.fan-btn').forEach(b => b.addEventListener('click', () => { S.boot.fan = b.dataset.fan; sfx.click(); save(); renderBios(); }));
document.getElementById('btn-pbo').addEventListener('click', () => { S.boot.pbo = !S.boot.pbo; sfx.click(); save(); renderBios(); });
document.getElementById('btn-bios-save').addEventListener('click', () => { sfx.ok(); toast('Настройки сохранены в CMOS. Перезагрузка…'); setTimeout(() => nav('os'), 700); });

/* ══════════ Установка ОС ══════════ */
document.querySelectorAll('.os-card').forEach(card => card.addEventListener('click', () => {
  const os = card.dataset.os;
  document.getElementById('os-cards').classList.add('hidden');
  const wrap = document.getElementById('os-progress-wrap');
  wrap.classList.remove('hidden');
  const fill = document.getElementById('os-bar-fill');
  const status = document.getElementById('os-status');
  const phases = os === 'win11'
    ? [[8, 'Подготовка к установке Windows 11…'], [22, 'Копирование файлов Windows…'], [40, 'Установка компонентов…'], [58, 'Настройка устройств…'], [72, 'Установка драйверов chipset / GPU / LAN / Audio…'], [86, 'Центр обновления: докачивает драйверы…'], [94, 'Первый вход в систему…'], [100, 'Готово!']]
    : [[10, 'Подготовка Linux Mint…'], [30, 'Распаковка системы (squashfs)…'], [48, 'Установка загрузчика GRUB…'], [62, 'Настройка менеджера драйверов…'], [78, 'Установка mesa / nvidia-driver…'], [90, 'Настройка локали ru_RU…'], [100, 'Готово!']];
  let p = 0;
  const tick = () => {
    p = Math.min(100, p + 1.1 + Math.random() * 2.6);
    fill.style.width = p + '%';
    for (const [th, txt] of phases) if (p < th) { status.textContent = txt; break; }
    if (p < 100) setTimeout(tick, 55);
    else {
      status.textContent = 'Установка завершена. Рабочий стол готов.';
      S.boot.os = os; save();
      setTimeout(() => { nav('desktop'); renderDesktop(); }, 800);
    }
  };
  tick();
}));
