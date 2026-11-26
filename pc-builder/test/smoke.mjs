// Смоук-тест логики (без DOM): совместимость, производительность, данные
import * as data from '../js/data.js';
import { checkBuild, cinebench, timespyGraphics, gameFps, throttleFactor, buildCost, isSingleChannel, cpuTempUnderLoad } from '../js/compat.js';

const pick = (arr, id) => arr.find(x => x.id === id);
const P = data.PART_LIST;
let fail = 0;
const t = (name, cond) => { console.log((cond ? '✅' : '❌') + ' ' + name); if (!cond) fail++; };
const errorsOf = checks => checks.filter(c => c.level === 'error');

console.log('Деталей в базе:', Object.entries(P).map(([k, v]) => `${k}:${v.length}`).join(' '));

// a) Флагманская сборка — без ошибок
const dream = {
  cpu: pick(P.cpu, 'r7-9800x3d'), mb: pick(P.mb, 'b650elite'), ram: pick(P.ram, 'd5-6000-32'),
  gpu: pick(P.gpu, '4090'), psu: pick(P.psu, 'gold850'), case_: pick(P.case, 'north'),
  cooler: pick(P.cooler, 'nh15'), storage: [pick(P.storage, 'nvme-990-2tb')], extras: [],
};
t('флагманская сборка без ошибок', errorsOf(checkBuild(dream)).length === 0);

// b) DDR4-память в плату DDR5
const b = { ...dream, ram: pick(P.ram, 'd4-3200-16') };
t('DDR4 в DDR5-плату → ошибка', errorsOf(checkBuild(b)).length >= 1);

// c) Сокет не совпал
const c2 = { ...dream, cpu: pick(P.cpu, 'i5-13400') };
t('LGA1700 CPU в AM5 плату → ошибка', errorsOf(checkBuild(c2)).length >= 1);

// d) Слабый БП под 4090
const d2 = { ...dream, psu: pick(P.psu, 'bronze550') };
t('550Вт под 4090 → ошибка', errorsOf(checkBuild(d2)).length >= 1);

// e) Башня высотой 155мм в ITX-корпус (max 67)
const e2 = { ...dream, case_: pick(P.case, 'a4h2o'), cooler: pick(P.cooler, 'pa120') };
t('Кулер выше ITX-лимита → ошибка', errorsOf(checkBuild(e2)).length >= 1);

// f) 360-мм радиатор в маленький корпус
const f2 = { ...dream, case_: pick(P.case, 'matrexx30'), cooler: pick(P.cooler, 'lf3-360') };
t('360 radiator в Matrexx 30 → ошибка', errorsOf(checkBuild(f2)).length >= 1);

// g) Одна планка — предупреждение об одноканале
const g2 = { ...dream, cpu: pick(P.cpu, 'r5-5600'), ram: pick(P.ram, 'd4-3200-s16'), mb: pick(P.mb, 'b550m'), cooler: pick(P.cooler, 'pa120') };
t('одна планка → предупреждение (не ошибка)', errorsOf(checkBuild(g2)).length === 0 && checkBuild(g2).some(x => x.level === 'warn'));

// h) F-процессор без видеокарты
const h2 = { ...dream, cpu: pick(P.cpu, 'i5-13400'), gpu: null };
t('F-CPU без GPU → ошибка', errorsOf(checkBuild(h2)).length >= 1);

// i) 12VHPWR без нативного БП → предупреждение (не ошибка)
const i2 = { ...dream, psu: pick(P.psu, 'sfx750') };
t('12VHPWR через переходник → только warn', errorsOf(checkBuild(i2)).length === 0 && checkBuild(i2).some(x => x.level === 'warn'));

// Производительность (санity-чеки)
const g4090 = pick(P.gpu, '4090'), g4060 = pick(P.gpu, '4060'), g7800 = pick(P.gpu, 'rx7800xt');
const c9800 = pick(P.cpu, 'r7-9800x3d'), c9950 = pick(P.cpu, 'r9-9950x'), c13400 = pick(P.cpu, 'i5-13400');
const aaa4k = data.GAMES[2], esports = data.GAMES[0], aw = data.GAMES[1];
const fps = (g, cpu, game) => gameFps(game, cpu, g, {});
t(`4090+9800X3D AAA 4K: ~${fps(g4090, c9800, aaa4k)} FPS (60..110)`, fps(g4090, c9800, aaa4k) >= 60 && fps(g4090, c9800, aaa4k) <= 110);
t(`4090+9800X3D E-Sports: ~${fps(g4090, c9800, esports)} FPS (380..520)`, fps(g4090, c9800, esports) >= 380 && fps(g4090, c9800, esports) <= 520);
t(`4060+13400F OpenWorld 1440p: ~${fps(g4060, c13400, aw)} FPS (25..70)`, fps(g4060, c13400, aw) >= 25 && fps(g4060, c13400, aw) <= 70);
t(`7800XT слабее 4090`, fps(g7800, c9800, aaa4k) < fps(g4090, c9800, aaa4k));
t('Time Spy 4090 ≥ 30000', timespyGraphics(g4090, {}) >= 30000);
t('Одноканал дешевле двухканала', timespyGraphics(g4090, { singleChannelRam: true }) < timespyGraphics(g4090, {}));
t('Cinebench: 9950X > 13400F', cinebench(c9950).mt > cinebench(c13400).mt);
t('PBO даёт больше очков', cinebench(c9950, { pbo: true }).mt > cinebench(c9950).mt);
t('Троттлинг режет производительность', throttleFactor(97) < 1 && throttleFactor(110) <= 0.5);
t('14900K на штатном кулере > 100°C', cpuTempUnderLoad(pick(P.cpu, 'i9-14900k'), pick(P.cooler, 'stock'), {}) > 100);
t('Нормальный кулер держит 7800X3D < 85°C', cpuTempUnderLoad(c9800, pick(P.cooler, 'pa120'), {}) < 85);

// buildCost
t('buildCost флагмана посчитан (>300 000₽)', buildCost(dream) > 300000);

console.log(fail === 0 ? '\n🟢 ВСЕ ТЕСТЫ ПРОШЛИ' : `\n🔴 Провалено: ${fail}`);
process.exit(fail === 0 ? 0 : 1);
