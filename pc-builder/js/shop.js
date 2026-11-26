// ===== Магазин и конфигуратор =====
import { CPUS, MOTHERBOARDS, RAM_KITS, GPUS, PSUS, CASES, COOLERS, STORAGE, EXTRAS, CATEGORIES, PART_LIST } from './data.js';
import { S, save, spend, refund, moneyLabel } from './state.js';
import { checkBuild, hasErrors, buildCost } from './compat.js';
import { nav, toast, fmt, fmtGB } from './router.js';
import { sfx } from './audio.js';
import { renderAssembly } from './assembly.js';

let curCat = 'cpu';
let search = '';
let sort = 'price-asc';

const CONN = { none:'без кабеля', '1x8':'1× 8-pin', '2x8':'2× 8-pin', '12vhpwr':'12VHPWR', '3x8':'3× 8-pin' };
const KIND = { paste:'Термопаста', fans:'Вентиляторы RGB', ties:'Кабель-менеджмент' };
const COOLER_TYPE = { stock:'Штатный', tower:'Башенный', tower2:'Две башни', lowprofile:'Низкопрофильный', aio:'СЖО' };

function specs(p, cat) {
  switch (cat) {
    case 'cpu': return `${p.cores}C/${p.threads}T · ${p.boost} ГГц · ${p.tdp}Вт (макс ${p.max_tdp}) · ${p.socket}${p.igpu ? ' · iGPU' : ' · без видеоядра'}`;
    case 'mb':  return `${p.socket} · ${p.chipset} · ${p.mem} до ${p.max_speed} · ${p.form} · ${p.m2}×M.2 · ${p.sata}×SATA${p.oc_cpu ? ' · разгон CPU' : ''}${p.wifi ? ' · Wi-Fi' : ''}`;
    case 'ram': return `${p.type}-${p.speed} CL${p.cl} · комплект ${p.sticks}×${p.size / p.sticks} = ${p.size} ГБ${p.sticks === 1 ? ' · ОДНОКАНАЛ' : ' · двухканал'}`;
    case 'gpu': return `${p.vram} ГБ · ${p.tdp}Вт · длина ${p.length}мм · ${CONN[p.conn]} · RT-тир ${p.rt}`;
    case 'psu': return `${p.watt}Вт · ${p.eff} · ${p.pcie8}× PCIe 6+2${p.vhpwr ? ' · 12VHPWR' : ''}${p.sfx ? ' · SFX' : ''}${p.modular ? ' · модульный' : ''}`;
    case 'case':return `${p.form.join(' / ')} · GPU ≤ ${p.max_gpu}мм · кулер ≤ ${p.max_cooler}мм · СЖО ≤ ${p.rad}мм · вентиляторов в комплекте: ${p.fans_incl}`;
    case 'cooler': return p.type === 'aio'
        ? `СЖО ${p.rad}мм · отвод до ${p.capacity}Вт · под ${p.sockets.join(', ')}`
        : `${COOLER_TYPE[p.type]} · отвод до ${p.capacity}Вт · высота ${p.height}мм · под ${p.sockets.join(', ')}`;
    case 'storage': return `${p.iface === 'nvme' ? 'NVMe Gen' + p.gen : 'SATA'} · ${fmtGB(p.size)} · до ${p.read} МБ/с`;
    case 'extra': return KIND[p.kind] || '';
  }
  return '';
}

function cartList() {
  const c = S.cart;
  const lines = [];
  const push = (key, cat, p) => p && lines.push({ key, cat, item: p });
  push('cpu','CPU', c.cpu); push('mb','Плата', c.mb); push('ram','Память', c.ram); push('gpu','Видеокарта', c.gpu);
  push('psu','Блок питания', c.psu); push('case_','Корпус', c.case_); push('cooler','Кулер', c.cooler);
  c.storage.forEach(s => lines.push({ key:'storage', cat: s.iface === 'nvme' ? 'NVMe' : 'SATA/HDD', item: s }));
  c.extras.forEach(e => lines.push({ key:'extras', cat: 'Мелочь', item: e }));
  return lines;
}

const SLOT = { cpu:'cpu', mb:'mb', ram:'ram', gpu:'gpu', psu:'psu', case:'case_', cooler:'cooler' };

function isInCart(cat, p) {
  const key = SLOT[cat];
  if (key) return S.cart[key] && S.cart[key].id === p.id;
  if (cat === 'storage') return S.cart.storage.some(s => s.id === p.id);
  if (cat === 'extra') return S.cart.extras.some(s => s.id === p.id);
  return false;
}

function buy(cat, p) {
  const key = SLOT[cat];
  if (key) {
    const old = S.cart[key];
    if (old && old.id === p.id) { // отмена выбора
      S.cart[key] = null; refund(old.price); sfx.click(); renderShop(); return;
    }
    if (!spend(p.price)) { toast('Не хватает денег!'); sfx.error(); return; }
    if (old) refund(old.price);
    S.cart[key] = p;
  } else if (cat === 'storage') {
    if (S.cart.storage.length >= 3) { toast('Больше трёх накопителей — уже сервер, а не ПК'); return; }
    if (!spend(p.price)) { toast('Не хватает денег!'); sfx.error(); return; }
    S.cart.storage.push(p);
  } else if (cat === 'extra') {
    const ex = S.cart.extras.findIndex(e => e.id === p.id);
    if (ex >= 0) { S.cart.extras.splice(ex, 1); refund(p.price); sfx.click(); renderShop(); return; }
    if (!spend(p.price)) { toast('Не хватает денег!'); sfx.error(); return; }
    S.cart.extras.push(p);
  }
  sfx.buy();
  save();
  renderShop();
}

function removeLine(key, id) {
  if (key === 'storage') {
    const i = S.cart.storage.findIndex(s => s.id === id);
    if (i >= 0) { refund(S.cart.storage[i].price); S.cart.storage.splice(i, 1); }
  } else if (key === 'extras') {
    const i = S.cart.extras.findIndex(s => s.id === id);
    if (i >= 0) { refund(S.cart.extras[i].price); S.cart.extras.splice(i, 1); }
  } else if (S.cart[key] && S.cart[key].id === id) {
    refund(S.cart[key].price); S.cart[key] = null;
  }
  save(); renderShop();
}

export function renderShop() {
  document.getElementById('shop-money').textContent = moneyLabel();

  // Категории
  const cats = document.getElementById('shop-cats');
  cats.innerHTML = '';
  for (const c of CATEGORIES) {
    const b = document.createElement('button');
    b.className = 'shop-cat' + (c.id === curCat ? ' active' : '');
    b.textContent = c.name;
    b.addEventListener('click', () => { curCat = c.id; sfx.click(); renderShop(); });
    cats.appendChild(b);
  }

  // Сетка деталей
  let list = [...PART_LIST[curCat]];
  if (search) list = list.filter(p => p.name.toLowerCase().includes(search));
  list.sort((a, b) => sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : a.name.localeCompare(b.name));
  const grid = document.getElementById('parts-grid');
  grid.innerHTML = '';
  for (const p of list) {
    const inCart = isInCart(curCat, p);
    const card = document.createElement('div');
    card.className = 'part-card' + (inCart ? ' in-cart' : '');
    card.innerHTML = `
      ${inCart ? '<div class="badge-in">В СБОРКЕ</div>' : ''}
      <div class="part-name">${p.name}</div>
      <div class="part-specs">${specs(p, curCat)}</div>
      <div class="part-note">${p.note || ''}</div>
      <div class="part-foot"><span class="part-price">${p.price === 0 ? 'В комплекте' : fmt(p.price)}</span><button class="part-buy">${inCart ? 'Убрать' : '+ Купить'}</button></div>`;
    card.querySelector('.part-buy').addEventListener('click', () => {
      if (p.price > 0 || isInCart(curCat, p)) buy(curCat, p);
      else { toast('Штатный кулер идёт в комплекте с процессором — просто выбери его при сборке'); }
    });
    grid.appendChild(card);
  }
  if (!grid.children.length) grid.innerHTML = '<div class="compat-empty">Ничего не найдено.</div>';

  // Правая панель — сборка и совместимость
  const linesEl = document.getElementById('build-lines');
  linesEl.innerHTML = '';
  const lines = cartList();
  if (!lines.length) linesEl.innerHTML = '<div class="compat-empty">Корзина пуста. Выбери процессор слева — и понеслась.</div>';
  for (const { key, cat, item } of lines) {
    const row = document.createElement('div');
    row.className = 'build-line';
    row.innerHTML = `<div class="bl-name"><div class="bl-cat">${cat}</div>${item.name}</div><span class="bl-price">${item.price === 0 ? '0' : fmt(item.price)}</span><button class="bl-remove" title="Убрать">✕</button>`;
    row.querySelector('.bl-remove').addEventListener('click', () => removeLine(key, item.id));
    linesEl.appendChild(row);
  }
  document.getElementById('build-total').textContent = fmt(buildCost(S.cart));

  const checks = checkBuild({ cpu: S.cart.cpu, mb: S.cart.mb, ram: S.cart.ram, gpu: S.cart.gpu, psu: S.cart.psu, case_: S.cart.case_, cooler: S.cart.cooler, storage: S.cart.storage });
  const listEl = document.getElementById('compat-list');
  listEl.innerHTML = '';
  if (!checks.length) listEl.innerHTML = '<div class="compat-empty">Добавь комплектующие — здесь появится диагностика.</div>';
  for (const c of checks) {
    const div = document.createElement('div');
    div.className = 'compat-item compat-' + c.level;
    div.textContent = (c.level === 'ok' ? '✓ ' : c.level === 'warn' ? '⚠ ' : '✕ ') + c.msg;
    listEl.appendChild(div);
  }
}

document.getElementById('shop-search').addEventListener('input', e => { search = e.target.value.trim().toLowerCase(); renderShop(); });
document.getElementById('shop-sort').addEventListener('change', e => { sort = e.target.value; renderShop(); });
document.getElementById('shop-back').addEventListener('click', () => nav('menu'));
document.getElementById('btn-clear-cart').addEventListener('click', () => {
  for (const { item } of cartList()) refund(item.price);
  S.cart = { cpu:null, mb:null, ram:null, gpu:null, psu:null, case_:null, cooler:null, storage:[], extras:[] };
  save(); renderShop();
});
document.getElementById('btn-to-assembly').addEventListener('click', () => {
  const c = S.cart;
  const missing = [];
  if (!c.cpu) missing.push('процессор');
  if (!c.mb) missing.push('материнская плата');
  if (!c.ram) missing.push('память');
  if (!c.psu) missing.push('блок питания');
  if (!c.case_) missing.push('корпус');
  if (!c.cooler) missing.push('кулер');
  if (!c.storage.length) missing.push('хотя бы один накопитель');
  if (!c.gpu && c.cpu && !c.cpu.igpu) missing.push('видеокарта (у CPU нет видеоядра)');
  if (missing.length) { toast('Не хватает: ' + missing.join(', ')); sfx.error(); return; }
  const checks = checkBuild({ cpu: c.cpu, mb: c.mb, ram: c.ram, gpu: c.gpu, psu: c.psu, case_: c.case_, cooler: c.cooler, storage: c.storage });
  if (hasErrors(checks)) { toast('Есть критические несовместимости — красные пункты ниже'); sfx.error(); return; }
  save();
  nav('assembly'); renderAssembly();
});
