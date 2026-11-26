// ===== Движок совместимости и расчётов =====
import { GAMES } from './data.js';

// levels: error (нельзя собрать) / warn (соберётся, но плохо) / ok
export function checkBuild(b) {
  const out = [];
  const { cpu, mb, ram, gpu, psu, case_: pc, cooler, storage } = b;
  const add = (level, msg) => out.push({ level, msg });

  if (cpu && mb) {
    if (cpu.socket !== mb.socket) {
      add('error', `Сокет не подходит: ${cpu.name} (${cpu.socket}) ≠ плата ${mb.name} (${mb.socket})`);
    } else add('ok', `Сокет ${cpu.socket}: процессор ↔ плата ✓`);
    // Разгон на Intel требует чипсет Z
    const isK = /K$|KF$/.test(cpu.name.replace(/\s/g,''));
    if (cpu.socket === 'LGA1700' && isK && mb.chipset && !mb.oc_cpu)
      add('warn', `${cpu.name.split(' ').slice(-1)[0]} — разблокирован, но чипсет ${mb.chipset} не даёт разгона (нужен Z690/Z790/Z890)`);
    if (mb.chipset === 'H610' && cpu.tdp > 95)
      add('warn', 'H610 и слабые цепь VRM: мощный процессор будет душиться лимитами');
    if (mb.vrm === 'weak' && cpu.max_tdp > 150)
      add('warn', `Слабый VRM платы для ${cpu.max_tdp}Вт буст-процессора — будут троттлы`);
    if (mb.chipset === 'A620' && cpu.max_tdp > 120)
      add('warn', 'A620 официально не держит TDP выше 120Вт — берите B650 или лучше');
  }
  if (ram && mb) {
    if (ram.type !== mb.mem)
      add('error', `Память ${ram.type} не встанет в плату с ${mb.mem}`);
    else add('ok', `${ram.type} в плате (${mb.mem}) ✓`);
    if (ram.size > mb.max_mem) add('error', `Плата поддерживает максимум ${mb.max_mem} ГБ`);
    if (ram.speed > mb.max_speed)
      add('warn', `Плата официально до ${mb.max_speed} МТ/с — ${ram.speed} (XMP) может не завестись на полной частоте`);
    if (ram.sticks === 1)
      add('warn', 'Одна планка — одноканальный режим: −10…15% FPS в играх');
  }
  if (cooler && cpu) {
    if (!cooler.sockets.includes(cpu.socket))
      add('error', `Кулер не поддерживает сокет ${cpu.socket}`);
    if (cooler.capacity < cpu.tdp)
      add('error', `Кулер ${cooler.capacity}Вт не охладит ${cpu.name} (${cpu.tdp}Вт базового TDP)`);
    else if (cooler.capacity < cpu.max_tdp * 0.75)
      add('warn', `В бусте ${cpu.max_tdp}Вт — кулер будет на пределе, ждите троттлинга в стресс-тесте`);
    else add('ok', `Охлаждение ${cooler.capacity}Вт против ${cpu.max_tdp}Вт буст-пакета ✓`);
  }
  if (cooler && pc) {
    if (cooler.type === 'aio') {
      if (cooler.rad > parseInt(pc.rad)) add('error', `Радиатор ${cooler.rad}мм не влезет: корпус ${pc.name} — максимум ${pc.rad}мм`);
    } else if (cooler.height > pc.max_cooler) {
      add('error', `Высота кулера ${cooler.height}мм > лимит корпуса ${pc.max_cooler}мм`);
    }
  }
  if (pc && mb) {
    if (!pc.form.includes(mb.form)) add('error', `Корпус не принимает ${mb.form} платы`);
    else add('ok', `Форм-фактор ${mb.form} помещается в корпус ✓`);
    if (pc.sfx_only && psu && !psu.sfx) add('error', 'SFF-корпус требует SFX блок питания');
  }
  if (gpu && pc) {
    if (gpu.length > pc.max_gpu) add('error', `Видеокарта ${gpu.length}мм > лимит корпуса ${pc.max_gpu}мм`);
    else add('ok', `Видеокарта ${gpu.length}мм влезает (лимит ${pc.max_gpu}мм) ✓`);
  }
  if (gpu && psu) {
    const need8 = gpu.conn === '1x8' ? 1 : gpu.conn === '2x8' ? 2 : gpu.conn === '3x8' ? 3 : 0;
    if (gpu.conn === '12vhpwr' && !psu.vhpwr)
      add('warn', 'БП без родного 12VHPWR: придётся пользоваться переходником из комплекта GPU (не перегибайте у коннектора!)');
    if (need8 > psu.pcie8)
      add('error', `Видеокарте нужно ${need8}× PCIe 6+2 pin, в БП всего ${psu.pcie8}. Не хватает кабелей!`);
    else if (need8 > 0) add('ok', `PCIe-кабели БП: ${psu.pcie8}× 6+2 pin ✓`);
  }
  if (gpu && cpu && !cpu.igpu) add('ok', 'F-процессор + видеокарта: вывод изображения в порядке ✓');
  if (cpu && !cpu.igpu && !gpu) add('error', 'У процессора нет видеоядра — нужен дискретный GPU, иначе «нет сигнала»');
  if (psu && cpu) {
    const load = cpu.max_tdp + (gpu ? gpu.tdp : 0) + 115;
    const head = load * 1.22;
    if (psu.watt < load) add('error', `БП ${psu.watt}Вт не прокормит систему (~${load}Вт в бусте)`);
    else if (psu.watt < head) add('warn', `БП ${psu.watt}Вт впритык: хочется ≥ ${Math.ceil(head)}Вт с запасом ~20%`);
    else add('ok', `БП ${psu.watt}Вт с запасом ✓`);
    if (psu.quality === 'bad' && load > psu.watt * 0.55)
      add('warn', 'Нонейм-БП на >55% нагрузки — лотерея с пульсациями и защитами');
  }
  if (storage.length) {
    const nvme = storage.filter(s => s.iface === 'nvme').length;
    if (mb && nvme > mb.m2) add('error', `На плате всего ${mb.m2}× M.2 — не хватает слотов`);
    const sata = storage.filter(s => s.iface === 'sata').length;
    if (mb && sata > mb.sata) add('error', `На плате всего ${mb.sata}× SATA`);
  }
  return out;
}

export function hasErrors(checks) { return checks.some(c => c.level === 'error'); }

// ===== Производительность и температура =====
export function effectiveRamMT(ram, mb) {
  if (!ram) return 0;
  return Math.min(ram.speed, mb ? mb.max_speed : ram.speed);
}
export function isSingleChannel(ram) { return ram && ram.sticks === 1; }
export function isDualChannel(ram) { return ram && ram.sticks >= 2; }

// CB-подобные очки (с поправками сборки)
export function cinebench(cpu, { xmp = false, pbo = false, throttle = 1 } = {}) {
  if (!cpu) return { mt: 0, st: 0 };
  const pboBoost = pbo ? 1.06 : 1.0;
  const xmpBoost = xmp ? 1.01 : 1.0;
  return {
    mt: Math.round(cpu.cb_mt * pboBoost * xmpBoost * throttle),
    st: Math.round(cpu.cb_st * xmpBoost * throttle),
  };
}

// 3DMark Time Spy-подобные очки (графика)
export function timespyGraphics(gpu, { singleChannelRam = false, throttle = 1 } = {}) {
  if (!gpu) return 0;
  const ramPenalty = singleChannelRam ? 0.88 : 1.0;
  return Math.round(gpu.perf * 720 * ramPenalty * throttle);
}

// FPS по играм: якорь на топовой связке (RTX 4090 perf=47 + CPU game=81)
const ANCHOR_GPU = 47, ANCHOR_CPU = 81;
export function gameFps(game, cpu, gpu, { singleChannelRam = false, xmp = false, throttle = 1 } = {}) {
  if (!cpu || !gpu) return 0;
  const ramPenalty = singleChannelRam ? 0.85 : (xmp ? 1.02 : 1.0);
  const k = game.anchor / (Math.pow(ANCHOR_GPU, game.a) * Math.pow(ANCHOR_CPU, game.b));
  let fps = k * Math.pow(gpu.perf, game.a) * Math.pow(cpu.game, game.b) * ramPenalty * throttle;
  if (game.rt) fps *= (gpu.rt >= 3 ? 1.0 : gpu.rt === 2 ? 0.68 : gpu.rt === 1 ? 0.42 : 0.15);
  return Math.round(fps);
}

// Боттлнек: доля утилизации GPU (100% = упор в видеокарту)
export function gpuUtilization(cpu, gpu) {
  if (!cpu || !gpu) return 0;
  const ratio = gpu.perf / (cpu.game * 0.62);
  return Math.max(30, Math.min(99, Math.round(100 * (0.55 + 0.45 * Math.min(1, ratio / 1.6)))));
}

// ===== Температуры (упрощённая модель, градусы °C) =====
// cooler.capacity в "ваттах отвода", ambient = 22°C
export function cpuTempUnderLoad(cpu, cooler, { paste = 'stock', throttleSim = true } = {}) {
  if (!cpu || !cooler) return 999;
  const load = cpu.max_tdp;               // бустовая нагрузка
  const ratio = load / Math.max(1, cooler.capacity);
  let temp = 22 + ratio * 62;             // 1.0 → 84°C, 0.5 → 53°C
  if (paste === 'none') temp += 28;
  if (paste === 'little') temp += 9;
  if (paste === 'much') temp += 5;
  if (paste === 'mx4') temp -= 3;
  if (cooler.type === 'stock') temp += 6;
  return Math.round(temp);
}
export function gpuTempUnderLoad(gpu, { caseFans = 3, cableMgmt = true, intake = true } = {}) {
  if (!gpu) return 999;
  let temp = 34 + gpu.tdp * 0.085;
  temp -= (caseFans - 2) * 2.2;
  if (!cableMgmt) temp += 4;
  if (!intake) temp += 5;
  return Math.round(temp);
}

// Троттлинг: доля производительности (1 = нет)
export function throttleFactor(peakTemp) {
  if (peakTemp < 95) return 1;
  if (peakTemp < 100) return 0.88;
  if (peakTemp < 105) return 0.72;
  return 0.5;
}

// ===== Энергопотребление =====
export function systemDraw(cpu, gpu) {
  return (cpu ? cpu.max_tdp : 0) + (gpu ? gpu.tdp : 0) + 115; // MB+RAM+SSD+fans
}

// Оценка стоимости конкретного билда
export function buildCost(parts) {
  let sum = 0;
  for (const k of Object.keys(parts)) {
    const p = parts[k];
    if (!p) continue;
    if (Array.isArray(p)) p.forEach(x => sum += x.price);
    else sum += p.price;
  }
  for (const e of (parts.extras || [])) sum += e.price;
  return sum;
}
