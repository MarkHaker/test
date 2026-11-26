// ===== Сборочный стол: пошаговая сборка с последствиями =====
import { S, save } from './state.js';
import { nav, toast, fmt } from './router.js';
import { sfx } from './audio.js';
import { startBoot } from './boot.js';
import { renderShop } from './shop.js';

export const STEPS = [
  { id:'esd',    title:'Антистатика' },
  { id:'standoffs', title:'Стойки в корпусе' },
  { id:'cpu',    title:'Установка процессора' },
  { id:'paste',  title:'Термопаста' },
  { id:'cooler', title:'Кулер / СЖО' },
  { id:'ram',    title:'Память: A2 + B2' },
  { id:'m2',     title:'M.2 / SATA накопитель' },
  { id:'mobo',   title:'Плата в корпус' },
  { id:'psu',    title:'Блок питания' },
  { id:'atx24',  title:'24-pin ATX' },
  { id:'eps8',   title:'8-pin EPS (CPU!)' },
  { id:'gpu',    title:'Видеокарта' },
  { id:'front',  title:'Фронтальная панель' },
  { id:'fans',   title:'USB3 · Audio · Кулеры' },
  { id:'cable',  title:'Кабель-менеджмент' },
  { id:'boot',   title:'Первый запуск ⏻' },
];
const STEP_INDEX = Object.fromEntries(STEPS.map((s, i) => [s.id, i]));
export function goToStep(id) { S.asm.step = STEP_INDEX[id]; save(); nav('assembly'); renderAssembly(); }

function asmCard(kicker, title, descHTML) {
  return `<div class="asm-card"><div class="asm-step-kicker">${kicker}</div><div class="asm-step-title">${title}</div><div class="asm-step-desc">${descHTML}</div><div class="asm-actions" id="asm-actions"></div><div id="asm-extra"></div></div>`;
}
function actions(html) { document.getElementById('asm-actions').innerHTML = html; }
function complete() { S.asm.step = Math.min(S.asm.step + 1, STEPS.length - 1); save(); renderAssembly(); }

export function renderAssembly() {
  document.getElementById('asm-money').textContent = S.mode === 'sandbox' ? '∞' : fmt(S.money);
  const step = S.asm.step;
  // Боковая панель шагов
  const list = document.getElementById('steps-list');
  list.innerHTML = '';
  STEPS.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'step-item ' + (i < step ? 'done' : i === step ? 'current' : 'locked');
    li.innerHTML = `<span class="step-num">${i < step ? '✓' : i + 1}</span><span>${s.title}</span>`;
    list.appendChild(li);
  });
  const stage = document.getElementById('asm-stage');
  const c = S.cart;
  const id = STEPS[step].id;
  switch (id) {
    case 'esd': return stepEsd(stage);
    case 'standoffs': return stepStandoffs(stage);
    case 'cpu': return stepCpu(stage, c);
    case 'paste': return stepPaste(stage, c);
    case 'cooler': return stepCooler(stage, c);
    case 'ram': return stepRam(stage, c);
    case 'm2': return stepM2(stage, c);
    case 'mobo': return stepMobo(stage, c);
    case 'psu': return stepPsu(stage, c);
    case 'atx24': return stepSimple(stage, 'Шаг 10/16 · Питание платы', '24-pin ATX', 'Толстый 24-контактный разъём справа от платы. Вставляется одним уверенным движением до двойного щелчка защёлки.', 'Вставить 24-pin', () => { S.asm.atx24 = true; });
    case 'eps8': return stepEps(stage);
    case 'gpu': return stepGpu(stage, c);
    case 'front': return stepFront(stage);
    case 'fans': return stepFans(stage, c);
    case 'cable': return stepCable(stage, c);
    case 'boot': return stepBoot(stage, c);
  }
}

/* ── 0. ESD ─────────────────────────────────────────── */
function stepEsd(stage) {
  stage.innerHTML = asmCard('ШАГ 1/16 · ПОДГОТОВКА', 'Антистатический браслет',
    'Статическое напряжение в 3 000 В, неощутимое для тебя, убивает транзисторы на входе как спичкой. Один раз шлёпнулся подошвой об ковролин — и чип мертв, причём красиво.');
  actions(`<button class="btn btn-primary" id="a-esd">Надеть ESD-браслет и замкнуть на корпус</button>`);
  document.getElementById('a-esd').addEventListener('click', () => { S.asm.esd = true; sfx.ok(); complete(); });
}

/* ── 1. Стойки ───────────────────────────────────────── */
function stepStandoffs(stage) {
  stage.innerHTML = asmCard('ШАГ 2/16 · КОРПУС', 'Стойки под материнскую плату',
    'Плата не должна касаться корпуса: снизу у неё токоведущие дорожки и контакты. Закрути латунные стойки в отверстия под формат твоей платы.');
  const grid = document.createElement('div');
  grid.className = 'standoffs-grid';
  document.getElementById('asm-extra').appendChild(grid);
  const counter = document.createElement('div'); counter.className = 'rotate-hint'; counter.id = 'st-count';
  grid.after(counter);
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button');
    b.className = 'standoff' + (i < S.asm.standoffs ? ' placed' : '');
    b.textContent = i < S.asm.standoffs ? '🔩' : '○';
    b.addEventListener('click', () => {
      if (i < S.asm.standoffs) { S.asm.standoffs = i; } else { S.asm.standoffs = i + 1; }
      sfx.click();
      grid.querySelectorAll('.standoff').forEach((el, j) => { el.classList.toggle('placed', j < S.asm.standoffs); el.textContent = j < S.asm.standoffs ? '🔩' : '○'; });
      counter.textContent = `Установлено ${S.asm.standoffs}/9`;
      document.getElementById('a-stand-ok').disabled = S.asm.standoffs < 9;
    });
    grid.appendChild(b);
  }
  counter.textContent = `Установлено ${S.asm.standoffs}/9`;
  actions(`<button class="btn btn-primary" id="a-stand-ok" ${S.asm.standoffs < 9 ? 'disabled' : ''}>Дальше →</button>
           <button class="skip-link" id="a-stand-skip">…продолжить без стоек (очень плохая идея)</button>`);
  document.getElementById('a-stand-ok').addEventListener('click', () => { sfx.ok(); complete(); });
  document.getElementById('a-stand-skip').addEventListener('click', () => {
    if (confirm('Плата ЛЯЖЕТ напрямую на корпус. Контакты снизу замкнут на массу. Реально так?')) { S.asm.standoffs = 0; toast('Храбрость — это прекрасно. Железо так не думает.'); complete(); }
  });
}

/* ── 2. CPU ─────────────────────────────────────────── */
function stepCpu(stage, c) {
  if (!S.cart.cpu) {
    stage.innerHTML = asmCard('ШАГ 3/16 · ПРОЦЕССОР', 'Процессора нет', S.asm.cpuDead ? 'Ты смял ножки на AM4 — процессор мёртв и лежит в мусорке. Езжай в магазин за новым.' : 'Процессор не выбран.');
    actions(`<button class="btn btn-primary" id="a-cpu-shop">Вернуться в магазин →</button>`);
    document.getElementById('a-cpu-shop').addEventListener('click', () => { S.asm.step = STEP_INDEX.cpu; nav('shop'); renderShop(); });
    return;
  }
  const cpu = S.cart.cpu;
  const am4 = cpu.socket === 'AM4';
  if (typeof stepCpu.rot !== 'number') stepCpu.rot = [90, 180, 270][Math.floor(Math.random() * 3)];
  stage.innerHTML = asmCard('ШАГ 3/16 · ПРОЦЕССОР', `Установка: ${cpu.name}`,
    (am4 ? '<b style="color:#ffb0b0">AM4: ножки НА ПРОЦЕССОРЕ.</b> Треугольник на углу чипа → треугольник на сокете, иначе помятые ножки.' : 'Треугольники на углу CPU и сокете должны совпасть. Рычаг опускается легко — не дави.') +
    '<div class="rotate-hint">Треугольная метка сейчас в положении: <b id="rot-val">' + stepCpu.rot + '°</b> (нужно 0°)</div>');
  const extra = document.getElementById('asm-extra');
  extra.innerHTML = `<div class="socket-stage">
      <div class="cpu-chip" id="cpu-chip" title="Крутить"><span>${cpu.name.split(' ').slice(-2).join(' ')}</span></div>
      <div class="socket-box">СОКЕТ ${cpu.socket}<br>треугольник ◤<br>в левом-верхнем углу</div>
    </div>`;
  const chip = document.getElementById('cpu-chip');
  const applyRot = () => { chip.style.transform = `rotate(${stepCpu.rot}deg)`; document.getElementById('rot-val').textContent = stepCpu.rot + '°'; };
  applyRot();
  actions(`<button class="btn btn-ghost" id="a-rot">↺ Повернуть на 90°</button><button class="btn btn-primary" id="a-place">Установить в сокет</button>`);
  document.getElementById('a-rot').addEventListener('click', () => { stepCpu.rot = (stepCpu.rot + 90) % 360; sfx.click(); applyRot(); });
  document.getElementById('a-place').addEventListener('click', () => {
    if (stepCpu.rot !== 0 && am4) {
      S.asm.cpuDead = true; S.cart.cpu = null; save(); sfx.smoke();
      stage.innerHTML = asmCard('КАТАСТРОФА', 'Ножки процессора смяты', 'Ты вогнал AM4 не той стороной. Двести крошечных золотых ножек легли веером. Магазин уже слышит твой вздох.');
      actions(`<button class="btn btn-primary" id="a-cpu-dead-shop">Купить новый процессор →</button>`);
      document.getElementById('a-cpu-dead-shop').addEventListener('click', () => { stepCpu.rot = null; nav('shop'); renderShop(); });
      return;
    }
    if (stepCpu.rot !== 0) { toast('Не в ту сторону: треугольники должны совпасть (0°)'); sfx.error(); return; }
    S.asm.cpuSeated = true; stepCpu.rot = null; sfx.ok(); complete();
  });
}

/* ── 3. Паста ─────────────────────────────────────────── */
function stepPaste(stage) {
  const hasMX4 = S.cart.extras.some(e => e.kind === 'paste');
  stage.innerHTML = asmCard('ШАГ 4/16 · ИНТЕРФЕЙС', 'Термопаста',
    'Правильный способ: точка размером с горошину по центру (распределится прижимом кулера). Слишком мало — воздушные карманы и перегрев, слишком много — паста полезет за края на плату.' + (hasMX4 ? '<br><b style="color:#39d3c0">MX-4 куплена — бонус к охлаждению.</b>' : ''));
  const opts = [
    { id:'little', label:'Каплю, и так сойдёт', size:14 },
    { id:'ok',     label:'Горошина по центру ✓', size:30 },
    { id:'much',   label:'Слой с сантиметр', size:52 },
    { id:'none',   label:'«Заводской слой ещё держится»', size:0 },
  ];
  document.getElementById('asm-extra').innerHTML = `<div class="paste-dots">${opts.map(o => `<button class="paste-opt" data-p="${o.id}">${o.size ? `<span class="paste-dot" style="width:${o.size}px;height:${o.size}px"></span>` : '<span style="font-size:30px">∅</span>'}<span style="font-size:11px;max-width:110px">${o.label}</span></button>`).join('')}</div>`;
  document.querySelectorAll('.paste-opt').forEach(b => b.addEventListener('click', () => {
    let p = b.dataset.p;
    if (p === 'ok' && hasMX4) p = 'mx4';
    S.asm.paste = p;
    if (p === 'none') toast('Искренне верю, что ты так не сделаешь в жизни');
    sfx.click(); complete();
  }));
}

/* ── 4. Кулер ─────────────────────────────────────────── */
function stepCooler(stage, c) {
  const cooler = S.cart.cooler;
  if (cooler.type === 'aio') {
    stage.innerHTML = asmCard('ШАГ 5/16 · ОХЛАЖДЕНИЕ', `СЖО: ${cooler.name}`,
      'Помпа на процессор, радиатор — туда, где воздух не застаивается. Лучше всего вверх (выдув), шлангами вниз/в сторону помпы.');
    document.getElementById('asm-extra').innerHTML = `<div class="asm-actions">
        <button class="btn btn-ghost rad-pos" data-pos="top">Радиатор: вверх (правильно)</button>
        <button class="btn btn-ghost rad-pos" data-pos="front">Радиатор: вперёд (тоже ок)</button>
        <button class="btn btn-ghost rad-pos" data-pos="bottom">Радиатор: вниз (смешно)</button>
      </div>`;
    actions(`<button class="btn btn-primary" id="a-aio" disabled>Подключить помпу (CPU_FAN) и вентиляторы</button>`);
    let chosen = false;
    document.querySelectorAll('.rad-pos').forEach(b => b.addEventListener('click', () => { chosen = true; S.asm.radPos = b.dataset.pos; sfx.click(); document.getElementById('a-aio').disabled = false; }));
    document.getElementById('a-aio').addEventListener('click', () => { S.asm.coolerDone = true; sfx.ok(); complete(); });
    return;
  }
  const isStock = cooler.type === 'stock';
  stage.innerHTML = asmCard('ШАГ 5/16 · ОХЛАЖДЕНИЕ', `Кулер: ${cooler.name}`,
    isStock ? 'Штатный кулер: прикрути его крест-накрест, до щелчка клипс на все четыре стороны.' : 'Башня: прикрути четыре винта <b>крест-накрест</b>, иначе радиатор перекосится и подошва не прижмётся всей плоскостью.');
  document.getElementById('asm-extra').innerHTML = `<div class="screw-grid" id="screws">${[0,1,2,3].map(i => `<button class="screw" data-i="${i}">✚</button>`).join('')}</div>`;
  const done = new Set();
  document.querySelectorAll('.screw').forEach(btn => btn.addEventListener('click', () => {
    done.add(+btn.dataset.i); btn.classList.add('done'); btn.textContent = '✓'; sfx.click();
    if (done.size === 4) { S.asm.coolerDone = true; sfx.ok(); setTimeout(complete, 350); }
  }));
}

/* ── 5. RAM ─────────────────────────────────────────── */
function stepRam(stage, c) {
  const ram = S.cart.ram;
  const sticks = ram.sticks;
  const slots = ['A1', 'A2', 'B1', 'B2'];
  stage.innerHTML = asmCard('ШАГ 6/16 · ПАМЯТЬ', `Установка: ${ram.name}`,
    `Четыре слота: A1 A2 B1 B2. Одна планка — <b>A2</b>. Две планки — <b>A2 и B2</b> (через слот от процессора), иначе контроллер памяти работает в одноканале с потерей до 15% FPS. Щелчок с двух сторон = планка села.`);
  const filled = new Set(S.asm.ramFilled);
  document.getElementById('asm-extra').innerHTML = `<div class="ram-slots">${slots.map(s => `
      <div class="ram-slot" data-s="${s}"><div class="ram-stick">${s}</div><div class="ram-slot-label ${(s==='A2'||s==='B2')?'rec':''}">${s}${(s==='A2'||s==='B2')?' ◈':''}</div></div>`).join('')}</div>
      <div class="rotate-hint">Занято: <b id="ram-count">${filled.size}/${sticks}</b></div>`;
  actions(`<button class="btn btn-primary" id="a-ram-ok" ${filled.size === sticks ? '' : 'disabled'}>Дальше →</button>`);
  const refresh = () => {
    document.getElementById('ram-count').textContent = `${filled.size}/${sticks}`;
    document.getElementById('a-ram-ok').disabled = filled.size !== sticks;
    document.querySelectorAll('.ram-slot').forEach(el => el.classList.toggle('filled', filled.has(el.dataset.s)));
  };
  document.querySelectorAll('.ram-stick').forEach(el => el.addEventListener('click', () => {
    const s = el.closest('.ram-slot').dataset.s;
    if (filled.has(s)) filled.delete(s);
    else if (filled.size < sticks) filled.add(s);
    sfx.click(); S.asm.ramFilled = [...filled]; save(); refresh();
  }));
  refresh();
  document.getElementById('a-ram-ok').addEventListener('click', () => {
    const perfect = sticks === 1 ? (filled.has('A2')) : (filled.has('A2') && filled.has('B2'));
    if (!perfect) toast('Память встанет, но канал один или слоты неоптимальны — жди минус FPS');
    else toast('Идеально: двухканальный режим');
    sfx.ok(); complete();
  });
}

/* ── 6. M.2 / SATA ─────────────────────────────────── */
function stepM2(stage, c) {
  const hasNvme = c.storage.some(s => s.iface === 'nvme');
  const hasSata = c.storage.some(s => s.iface === 'sata');
  if (!hasNvme && !hasSata) { S.asm.m2Done = S.asm.sataDone = true; complete(); return; }
  if (hasNvme) {
    stage.innerHTML = asmCard('ШАГ 7/16 · НАКОПИТЕЛЬ', 'NVMe в слот M.2',
      'Планка M.2 вставляется под 30°, прижимается к плате и фиксируется винтом. Не перепутай M.2_1 (быстрый, прямо от CPU) и M.2_2 (через чипсет).');
    actions(`<button class="btn btn-ghost" id="a-m2-ins">1. Вставить под углом 30°</button><button class="btn btn-primary" id="a-m2-screw" disabled>2. Прижать и закрутить винт</button>`);
    document.getElementById('a-m2-ins').addEventListener('click', e => { e.target.disabled = true; document.getElementById('a-m2-screw').disabled = false; sfx.click(); });
    document.getElementById('a-m2-screw').addEventListener('click', () => { S.asm.m2Done = true; sfx.ok(); complete(); });
    return;
  }
  stage.innerHTML = asmCard('ШАГ 7/16 · НАКОПИТЕЛЬ', 'SATA-накопитель',
    'Данные — тонким SATA-шлейфом в любой порт SATA на плате, питание — широким SATA-power от блока питания.');
  actions(`<button class="btn btn-primary" id="a-sata">Подключить SATA data + SATA power</button>`);
  document.getElementById('a-sata').addEventListener('click', () => { S.asm.sataDone = true; sfx.ok(); complete(); });
}

/* ── 7. Плата в корпус ─────────────────────────────── */
function stepMobo(stage, c) {
  stage.innerHTML = asmCard('ШАГ 8/16 · УСТАНОВКА', `Плата в корпус`,
    `Опусти ${c.mb.form}-плату на стойки направляющими в порты IO, совмести отверстия и закрути девять винтов <b>от центра к краям</b>, не перетягивая.`);
  actions(`<button class="btn btn-primary" id="a-mobo">Уложить плату и закрутить 9 винтов</button>`);
  document.getElementById('a-mobo').addEventListener('click', () => { S.asm.mbScrewed = true; sfx.ok(); complete(); });
}

/* ── 8. БП ─────────────────────────────────────────── */
function stepPsu(stage, c) {
  stage.innerHTML = asmCard('ШАГ 9/16 · ПИТАНИЕ', `Блок питания: ${c.psu.name}`,
    'Стандарт ATX: вентилятором <b>вниз, к перфорации дна корпуса</b> — он тянет холодный воздух снаружи и не греется об плату. Модульный БП: подключай только нужные кабели.');
  actions(`<button class="btn btn-primary" id="a-psu-down">Вентилятором ВНИЗ (правильно)</button><button class="btn btn-ghost" id="a-psu-up">Вентилятором вверх (к плате)</button>`);
  const done = dir => { S.asm.psuOrientation = dir; sfx.ok(); complete(); };
  document.getElementById('a-psu-down').addEventListener('click', () => done('fanDown'));
  document.getElementById('a-psu-up').addEventListener('click', () => { toast('Экзотика, но имеет право на жизнь при перфорации вверху'); done('fanUp'); });
}

/* ── 10. EPS 8-pin ─────────────────────────────────── */
function stepEps(stage) {
  stage.innerHTML = asmCard('ШАГ 11/16 · ПИТАНИЕ ПРОЦЕССОРА', '8-pin EPS (CPU_PWR)',
    '<b style="color:#ffb0b0">Классическая ошибка:</b> 24-pin подключён — плата жива, вентиляторы крутятся, «но нет изображения». Потому что 8-pin EPS в верхнем углу платы не подключён: питание процессора отсутствует. Он слева вверху, маркирован <b>CPU_PWR / ATX12V</b>.');
  actions(`<button class="btn btn-primary" id="a-eps">Подключить 8-pin EPS в верхний угол платы</button>`);
  document.getElementById('a-eps').addEventListener('click', () => { S.asm.eps8 = true; sfx.ok(); complete(); });
}
function stepSimple(stage, kicker, title, desc, btn, fn) {
  stage.innerHTML = asmCard(kicker, title, desc);
  actions(`<button class="btn btn-primary" id="a-simple">${btn}</button>`);
  document.getElementById('a-simple').addEventListener('click', () => { fn(); sfx.ok(); complete(); });
}

/* ── 11. GPU ─────────────────────────────────────────── */
function stepGpu(stage, c) {
  const gpu = c.gpu;
  if (!gpu) {
    stage.innerHTML = asmCard('ШАГ 12/16 · ВИДЕОКАРТА', 'Дискретной видеокарты нет',
      'Используем видеоядро процессора: HDMI/DP будут на плате. Кабели не нужны.');
    actions(`<button class="btn btn-primary" id="a-gpu-skip">Дальше без видеокарты</button>`);
    document.getElementById('a-gpu-skip').addEventListener('click', () => complete());
    return;
  }
  stage.innerHTML = asmCard('ШАГ 12/16 · ВИДЕОКАРТА', `Установка: ${gpu.name}`,
    `Сними заглушки слотов, вставь карту в <b>верхний слот PCIe x16</b> — защёлка щёлкнула. ${gpu.conn === 'none' ? 'Питание только из слота — кабелей нет, всё просто.' : ''}`);
  const holder = document.getElementById('asm-extra');
  holder.innerHTML = S.asm.gpuSeated
    ? '<div class="rotate-hint" style="color:#39d3c0">Видеокарта в слоте ✓</div>'
    : `<div class="asm-actions"><button class="btn btn-ok" id="a-gpu-seat">Вставить в верхний PCIe x16 (защёлка щёлкнула!)</button></div>`;
  const renderPower = () => {
    const need8 = gpu.conn === '1x8' ? 1 : gpu.conn === '2x8' ? 2 : gpu.conn === '3x8' ? 3 : 0;
    if (gpu.conn === 'none') { actions(`<button class="btn btn-primary" id="a-gpu-ok">Дальше →</button>`); document.getElementById('a-gpu-ok').addEventListener('click', () => complete()); return; }
    if (gpu.conn === '12vhpwr') {
      const native = c.psu.vhpwr;
      actions(`<button class="btn btn-primary" id="a-gpu-12v">${native ? 'Подключить 12VHPWR до щелчка' : 'Подключить переходник 3×8-pin → 12VHPWR'}</button>`);
      document.getElementById('a-gpu-12v').addEventListener('click', () => { if (!native) toast('Переходник воткнут. Кабель не перегибать у коннектора!'); S.asm.gpu12v = true; S.asm.gpuCables = 1; sfx.ok(); complete(); });
      return;
    }
    if (c.psu.pcie8 < need8) {
      actions(`<div class="compat-item compat-error">В блоке питания не хватает PCIe 6+2 кабелей (нужно ${need8}, есть ${c.psu.pcie8}). Вернись в магазин и смени БП.</div><button class="btn btn-primary" id="a-gpu-shop">В магазин за БП →</button>`);
      document.getElementById('a-gpu-shop').addEventListener('click', () => { nav('shop'); renderShop(); });
      return;
    }
    actions(`<button class="btn btn-ok" id="a-gpu-cable">Подключить PCIe 6+2 pin (<span id="cab-n">${S.asm.gpuCables}</span>/${need8})</button>`);
    document.getElementById('a-gpu-cable').addEventListener('click', () => {
      S.asm.gpuCables += 1; sfx.click();
      document.getElementById('cab-n').textContent = S.asm.gpuCables;
      if (S.asm.gpuCables >= need8) { toast('Питание видеокарты подключено'); sfx.ok(); complete(); }
    });
  };
  const seatBtn = document.getElementById('a-gpu-seat');
  if (seatBtn) seatBtn.addEventListener('click', () => { S.asm.gpuSeated = true; save(); sfx.ok(); renderAssembly(); });
  if (S.asm.gpuSeated) renderPower(); else actions('');
}

/* ── 12. Фронтальная панель ─────────────────────────── */
function stepFront(stage) {
  const rows = [
    { key:'pwr',    label:'POWER SW', opts:['POWER SW', 'RESET SW'], hint:'Кнопка включения' },
    { key:'reset',  label:'RESET SW', opts:['RESET SW', 'POWER SW'], hint:'Кнопка сброса' },
    { key:'hddLed', label:'HDD LED',  opts:['HDD LED', 'PWR LED'],   hint:'Индюк диска' },
    { key:'pwrLed', label:'PWR LED',  opts:['PWR LED', 'HDD LED'],   hint:'Индикатор питания' },
  ];
  stage.innerHTML = asmCard('ШАГ 13/16 · ФРОНТАЛКА', 'Разъёмы фронтальной панели',
    'На плате шелкография: <b>PWR_SW · RES_SW · HDD_LED · PWR_LED</b>. Плюс к плюсу у диодов (у кнопок плюс неважен). Перепутаешь LED — просто не будет гореть. Перепутаешь PWR и RESET — нажмёшь «включить», а РС уйдёт в ребут.');
  document.getElementById('asm-extra').innerHTML = `<div class="fp-table">${rows.map(r => `
    <div class="fp-row" data-k="${r.key}"><span class="fp-plug">${r.label}</span><span class="fp-opts">${r.opts.map(o => `<button class="fp-pin" data-v="${o}">${o}</button>`).join('')}</span><span class="rotate-hint">${r.hint}</span></div>`).join('')}</div>`;
  actions(`<button class="btn btn-primary" id="a-fp-check">Проверить подключение</button>`);
  const picks = { pwr: S.asm.frontPanel.pwr ? 'POWER SW' : null, reset: S.asm.frontPanel.reset ? 'RESET SW' : null, hddLed: S.asm.frontPanel.hddLed ? 'HDD LED' : null, pwrLed: S.asm.frontPanel.pwrLed ? 'PWR LED' : null };
  document.querySelectorAll('.fp-row').forEach(row => {
    row.querySelectorAll('.fp-pin').forEach(btn => btn.addEventListener('click', () => {
      picks[row.dataset.k] = btn.dataset.v;
      row.querySelectorAll('.fp-pin').forEach(b => b.classList.toggle('chosen', b === btn));
      sfx.click();
    }));
  });
  document.getElementById('a-fp-check').addEventListener('click', () => {
    const need = { pwr:'POWER SW', reset:'RESET SW', hddLed:'HDD LED', pwrLed:'PWR LED' };
    let ok = true;
    document.querySelectorAll('.fp-row').forEach(row => {
      const good = picks[row.dataset.k] === need[row.dataset.k];
      row.style.outline = good ? '1px solid #39d3c0' : '1px solid #ff5d5d';
      if (!good) ok = false;
    });
    if (!ok) { toast('Шелкография на плате мелкая, но честная. Сверься с ней!'); sfx.error(); return; }
    S.asm.frontPanel = { pwr:true, reset:true, hddLed:true, pwrLed:true };
    save(); sfx.ok(); complete();
  });
}

/* ── 13. USB3/Audio/Fans ────────────────────────────── */
function stepFans(stage, c) {
  const fanCount = (c.case_.fans_incl || 0) + (c.extras.some(e => e.kind === 'fans') ? 3 : 0);
  stage.innerHTML = asmCard('ШАГ 14/16 · ВИНТЫ И ПРОВОДА', 'USB 3.0 · HD Audio · Вентиляторы',
    `Широкий синий разъём USB 3.0 — на край платы. HD Audio — в нижний-левый угол (AAFP). Вентиляторы: ${fanCount} шт → разъёмы SYS_FAN / CPU_FAN. RGB-хаб — в ARGB 5V (3 пина, +5V), не путай с 12V RGB!`);
  document.getElementById('asm-extra').innerHTML = `<div class="asm-actions">
      <button class="btn btn-ghost fp3" data-k="usb3">USB 3.0 ✓</button>
      <button class="btn btn-ghost fp3" data-k="audio">HD Audio ✓</button>
      <button class="btn btn-ghost fp3" data-k="fans">Вентиляторы → SYS_FAN / ARGB ✓</button>
    </div>`;
  actions(`<button class="btn btn-primary" id="a-fans-ok" disabled>Дальше →</button>`);
  const st = { ...S.asm.usbAudioFans };
  const refreshBtn = () => { document.getElementById('a-fans-ok').disabled = !(st.usb3 && st.audio && st.fans); };
  document.querySelectorAll('.fp3').forEach(btn => btn.addEventListener('click', () => { st[btn.dataset.k] = true; btn.style.borderColor = 'var(--teal)'; btn.style.color = 'var(--teal)'; sfx.click(); refreshBtn(); }));
  refreshBtn();
  document.getElementById('a-fans-ok').addEventListener('click', () => { S.asm.usbAudioFans = st; save(); sfx.ok(); complete(); });
}

/* ── 14. Кабель-менеджмент ──────────────────────────── */
function stepCable(stage, c) {
  const hasTies = c.extras.some(e => e.kind === 'ties');
  stage.innerHTML = asmCard('ШАГ 15/16 · КРАСОТА', 'Кабель-менеджмент',
    hasTies ? 'Стяжки и липучки куплены: уложим кабели за поддон — лучше продувка, минус пара градусов, глаза радуются.' : 'Можно уложить кабели аккуратно (лучше продувка, −4°C при нагрузке) или оставить как есть — работает и ладно.');
  actions(`<button class="btn btn-primary" id="a-cable-yes">Уложить кабели аккуратно</button><button class="btn btn-ghost" id="a-cable-no">Пропустить (и так сойдёт)</button>`);
  document.getElementById('a-cable-yes').addEventListener('click', () => { S.asm.cableMgmt = true; sfx.ok(); complete(); });
  document.getElementById('a-cable-no').addEventListener('click', () => { S.asm.cableMgmt = false; complete(); });
}

/* ── 15. Первый запуск ─────────────────────────────── */
function stepBoot(stage, c) {
  const parts = [c.cpu?.name, c.mb?.name, c.ram?.name, c.gpu?.name || 'видеоядро CPU'].filter(Boolean).join(' · ');
  stage.innerHTML = asmCard('ШАГ 16/16 · ИСТИНА', 'Первый запуск',
    `Всё собрано. Палец наводится на кнопку POWER.<br><span class="rotate-hint">${parts}</span><br>Помни: стойки, EPS 8-pin, планки в A2/B2, паста и фронтальная панель — всё как в жизни.`);
  const canPower = !!c.cpu && S.asm.mbScrewed && S.asm.atx24 && S.asm.eps8;
  actions(`<button class="btn btn-primary btn-big" id="a-power" ${canPower ? '' : 'disabled'} style="background:linear-gradient(180deg,#ff6b6b,#d33);color:#fff">⏻ НАЖАТЬ POWER</button>`);
  if (!canPower) document.getElementById('asm-extra').innerHTML = '<div class="compat-item compat-error">Чего-то не хватает для старта (плата/24-pin/EPS/CPU). Вернись и доделай.</div>';
  document.getElementById('a-power').addEventListener('click', () => { save(); startBoot(); });
}
