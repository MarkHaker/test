// ===== Состояние игры (песочница) + сохранение =====
const SAVE_KEY = 'pcf_save_v1';

function freshCart() {
  return { cpu:null, mb:null, ram:null, gpu:null, psu:null, case_:null, cooler:null, storage:[], extras:[] };
}
export function freshAssembly() {
  return {
    step: 0, esd: false, standoffs: 0, cpuSeated: false, cpuDead: false,
    paste: 'none', coolerDone: false, radPos: null, ramFilled: [],
    m2Done: false, sataDone: false, mbScrewed: false, psuOrientation: null,
    atx24: false, eps8: false, gpuSeated: false, gpuCables: 0, gpu12v: false,
    frontPanel: { pwr:false, reset:false, hddLed:false, pwrLed:false },
    usbAudioFans: { usb3:false, audio:false, fans:false }, cableMgmt: false,
  };
}
function freshBoot() { return { xmp:false, fan:'standard', pbo:false, posted:false, os:null }; }

export const S = {
  mode: 'sandbox',
  money: Infinity,
  cart: freshCart(),
  asm: freshAssembly(),
  boot: freshBoot(),
};

export function newSandbox() {
  S.mode = 'sandbox'; S.money = Infinity;
  S.cart = freshCart(); S.asm = freshAssembly(); S.boot = freshBoot();
  save();
}
export function resetRun() {
  S.cart = freshCart(); S.asm = freshAssembly(); S.boot = freshBoot();
}

export function save() {
  try {
    const data = { mode: S.mode, cart: serializeCart(S.cart), asm: S.asm, boot: S.boot };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* приватный режим */ }
}
export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    S.cart = reviveCart(d.cart || {});
    S.asm = Object.assign(freshAssembly(), d.asm || {});
    S.boot = Object.assign(freshBoot(), d.boot || {});
    S.money = Infinity; S.mode = 'sandbox';
    return true;
  } catch (e) { return false; }
}
export function wipeSave() { localStorage.removeItem(SAVE_KEY); }

function serializeCart(c) {
  const id = p => (p && p.id) ? p.id : null;
  return {
    cpu:id(c.cpu), mb:id(c.mb), ram:id(c.ram), gpu:id(c.gpu), psu:id(c.psu), case_:id(c.case_), cooler:id(c.cooler),
    storage: c.storage.map(id), extras: c.extras.map(id),
  };
}
let DATA = null;
export function bindData(d) { DATA = d; }
function findIn(list, id) { return list.find(x => x.id === id) || null; }
function reviveCart(c) {
  const byId = id => {
    for (const key of Object.keys(DATA.PART_LIST)) { const hit = findIn(DATA.PART_LIST[key], id); if (hit) return hit; }
    return null;
  };
  return {
    cpu:c.cpu?byId(c.cpu):null, mb:c.mb?byId(c.mb):null, ram:c.ram?byId(c.ram):null,
    gpu:c.gpu?byId(c.gpu):null, psu:c.psu?byId(c.psu):null, case_:c.case_?byId(c.case_):null,
    cooler:c.cooler?byId(c.cooler):null, storage:(c.storage||[]).map(byId).filter(Boolean),
    extras:(c.extras||[]).map(byId).filter(Boolean),
  };
}
export function moneyLabel() { return '∞'; }
export function spend() { return true; }
export function refund() {}
