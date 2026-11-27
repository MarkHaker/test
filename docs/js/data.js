// ===== База реального железа (цены ₽, ориентировочно ноябрь 2026) =====
export const CPUS = [
  { id:'g6900',  name:'Intel Celeron G6900', socket:'LGA1700', cores:2, threads:2, boost:3.4, tdp:54,  max_tdp:69,  igpu:true,  tier:0, cb_mt:820,  cb_st:380,  game:10, price:4500,  note:'Офис, две вкладки' },
  { id:'i3-12100', name:'Intel Core i3-12100F', socket:'LGA1700', cores:4, threads:8, boost:4.3, tdp:58, max_tdp:89, igpu:false, tier:1, cb_mt:7400, cb_st:640, game:37, price:8000, note:'Бюджетный F — нужна видеокарта' },
  { id:'i3-13100', name:'Intel Core i3-13100F', socket:'LGA1700', cores:4, threads:8, boost:4.5, tdp:58, max_tdp:89, igpu:false, tier:1, cb_mt:8200, cb_st:670, game:40, price:10500, note:'Дешёвый 4-ядерник' },
  { id:'i5-12400', name:'Intel Core i5-12400F', socket:'LGA1700', cores:6, threads:12, boost:4.4, tdp:65, max_tdp:117, igpu:false, tier:2, cb_mt:12300, cb_st:700, game:47, price:13000, note:'Народный 6-ядерник' },
  { id:'i5-13400', name:'Intel Core i5-13400F', socket:'LGA1700', cores:10, threads:16, boost:4.6, tdp:65, max_tdp:148, igpu:false, tier:2, cb_mt:17500, cb_st:745, game:55, price:17000, note:'6P+4E, рабочая лошадка' },
  { id:'i5-14600k', name:'Intel Core i5-14600KF', socket:'LGA1700', cores:14, threads:20, boost:5.3, tdp:125, max_tdp:181, igpu:false, tier:3, cb_mt:24500, cb_st:830, game:70, price:29000, note:'K — разгон на чипсете Z' },
  { id:'i7-14700k', name:'Intel Core i7-14700K', socket:'LGA1700', cores:20, threads:28, boost:5.6, tdp:125, max_tdp:253, igpu:true,  tier:4, cb_mt:33500, cb_st:880, game:74, price:40000, note:'8P+12E, 253Вт в бусте' },
  { id:'i9-14900k', name:'Intel Core i9-14900K', socket:'LGA1700', cores:24, threads:32, boost:6.0, tdp:125, max_tdp:253, igpu:true,  tier:5, cb_mt:42500, cb_st:920, game:78, price:55000, note:'Король LGA1700' },
  { id:'u5-245k',  name:'Intel Core Ultra 5 245K', socket:'LGA1851', cores:14, threads:14, boost:5.2, tdp:125, max_tdp:159, igpu:true, tier:3, cb_mt:20800, cb_st:800, game:67, price:33000, note:'LGA1851, без HT' },
  { id:'u7-265k',  name:'Intel Core Ultra 7 265K', socket:'LGA1851', cores:20, threads:20, boost:5.5, tdp:125, max_tdp:250, igpu:true, tier:4, cb_mt:30500, cb_st:875, game:76, price:45000, note:'20 ядер, для работы и игр' },
  { id:'u9-285k',  name:'Intel Core Ultra 9 285K', socket:'LGA1851', cores:24, threads:24, boost:5.7, tdp:125, max_tdp:250, igpu:true, tier:5, cb_mt:43000, cb_st:910, game:80, price:65000, note:'Флагман Arrow Lake' },
  { id:'r5-5500',  name:'AMD Ryzen 5 5500', socket:'AM4', cores:6, threads:12, boost:4.2, tdp:65, max_tdp:76, igpu:false, tier:1, cb_mt:11400, cb_st:600, game:43, price:9500, note:'AM4: дешёвый апгрейд' },
  { id:'r5-5600',  name:'AMD Ryzen 5 5600', socket:'AM4', cores:6, threads:12, boost:4.4, tdp:65, max_tdp:76, igpu:false, tier:2, cb_mt:13500, cb_st:650, game:50, price:13000, note:'AM4: 6/12 за свои деньги' },
  { id:'r7-5800x3d', name:'AMD Ryzen 7 5800X3D', socket:'AM4', cores:8, threads:16, boost:4.5, tdp:105, max_tdp:105, igpu:false, tier:3, cb_mt:15900, cb_st:660, game:66, price:26000, note:'3D V-Cache: +в играх на AM4' },
  { id:'r5-7600',  name:'AMD Ryzen 5 7600', socket:'AM5', cores:6, threads:12, boost:5.1, tdp:65, max_tdp:88, igpu:true,  tier:2, cb_mt:14900, cb_st:750, game:55, price:18000, note:'AM5, DDR5, iGPU для вывода' },
  { id:'r7-7800x3d', name:'AMD Ryzen 7 7800X3D', socket:'AM5', cores:8, threads:16, boost:5.0, tdp:120, max_tdp:120, igpu:true,  tier:4, cb_mt:18200, cb_st:760, game:75, price:38000, note:'Игровой минимум для 1440p' },
  { id:'r9-7950x', name:'AMD Ryzen 9 7950X', socket:'AM5', cores:16, threads:32, boost:5.7, tdp:170, max_tdp:230, igpu:true,  tier:5, cb_mt:38500, cb_st:840, game:76, price:55000, note:'16 ядер, рендер' },
  { id:'r7-9800x3d', name:'AMD Ryzen 7 9800X3D', socket:'AM5', cores:8, threads:16, boost:5.2, tdp:120, max_tdp:120, igpu:true,  tier:5, cb_mt:23600, cb_st:870, game:81, price:55000, note:'Лучший игровой CPU 2025' },
  { id:'r9-9950x', name:'AMD Ryzen 9 9950X', socket:'AM5', cores:16, threads:32, boost:5.7, tdp:170, max_tdp:230, igpu:true,  tier:5, cb_mt:45200, cb_st:880, game:80, price:68000, note:'Флагман Zen 5' },
];

export const MOTHERBOARDS = [
  { id:'h610m', name:'ASRock H610M-HDV/M.2', socket:'LGA1700', chipset:'H610', mem:'DDR4', max_mem:64, max_speed:4800, form:'mATX', m2:1, sata:4, pcie:'4.0', oc_cpu:false, vrm:'weak', wifi:false, price:7000, note:'Офисная плата: без разгона, 4800МТ/с макс.' },
  { id:'b660m', name:'MSI PRO B660M-A WIFI DDR4', socket:'LGA1700', chipset:'B660', mem:'DDR4', max_mem:128, max_speed:4800, form:'mATX', m2:2, sata:4, pcie:'4.0', oc_cpu:false, vrm:'ok', wifi:true, price:10000, note:'DDR4 + Wi-Fi, разумный база' },
  { id:'b760gx', name:'Gigabyte B760 Gaming X DDR5', socket:'LGA1700', chipset:'B760', mem:'DDR5', max_mem:192, max_speed:7200, form:'ATX', m2:2, sata:4, pcie:'4.0', oc_cpu:false, vrm:'good', wifi:false, price:15000, note:'DDR5, ATX, основа игровой сборки' },
  { id:'z790a', name:'ASUS ROG Strix Z790-A Gaming WIFI', socket:'LGA1700', chipset:'Z790', mem:'DDR5', max_mem:192, max_speed:7800, form:'ATX', m2:4, sata:6, pcie:'5.0', oc_cpu:true, vrm:'elite', wifi:true, price:35000, note:'PCIe 5.0, разгон K-процессоров' },
  { id:'b860p', name:'ASUS PRIME B860-PLUS', socket:'LGA1851', chipset:'B860', mem:'DDR5', max_mem:256, max_speed:7600, form:'ATX', m2:3, sata:4, pcie:'4.0', oc_cpu:false, vrm:'good', wifi:false, price:20000, note:'Плата под Core Ultra' },
  { id:'z890t', name:'MSI MAG Z890 TOMAHAWK WIFI', socket:'LGA1851', chipset:'Z890', mem:'DDR5', max_mem:256, max_speed:9200, form:'ATX', m2:4, sata:6, pcie:'5.0', oc_cpu:true, vrm:'elite', wifi:true, price:35000, note:'Флагман для 285K' },
  { id:'b550m', name:'MSI PRO B550M-A', socket:'AM4', chipset:'B550', mem:'DDR4', max_mem:128, max_speed:4400, form:'mATX', m2:2, sata:4, pcie:'4.0', oc_cpu:true, vrm:'ok', wifi:false, price:7500, note:'AM4: PCIe 4.0, разгон Ryzen' },
  { id:'b550aorus', name:'Gigabyte B550 AORUS Elite AX', socket:'AM4', chipset:'B550', mem:'DDR4', max_mem:128, max_speed:4733, form:'ATX', m2:2, sata:6, pcie:'4.0', oc_cpu:true, vrm:'good', wifi:true, price:11000, note:'AM4 ATX с Wi-Fi' },
  { id:'x570e', name:'ASUS ROG Strix X570-E Gaming', socket:'AM4', chipset:'X570', mem:'DDR4', max_mem:128, max_speed:5100, form:'ATX', m2:2, sata:6, pcie:'4.0', oc_cpu:true, vrm:'elite', wifi:true, price:28000, note:'Топ AM4, активный чипсетный кулер' },
  { id:'a620m', name:'ASRock A620M-HDV/M.2', socket:'AM5', chipset:'A620', mem:'DDR5', max_mem:96,  max_speed:6400, form:'mATX', m2:2, sata:4, pcie:'4.0', oc_cpu:false, vrm:'weak', wifi:false, price:8500, note:'AM5-минимум: без разгона CPU' },
  { id:'b650m', name:'MSI PRO B650M-A WIFI', socket:'AM5', chipset:'B650', mem:'DDR5', max_mem:192, max_speed:7200, form:'mATX', m2:2, sata:4, pcie:'4.0', oc_cpu:true, vrm:'ok', wifi:true, price:13000, note:'AM5 mATX + Wi-Fi' },
  { id:'b650elite', name:'Gigabyte B650 AORUS Elite AX', socket:'AM5', chipset:'B650', mem:'DDR5', max_mem:192, max_speed:7800, form:'ATX', m2:4, sata:4, pcie:'4.0', oc_cpu:true, vrm:'good', wifi:true, price:22000, note:'ATX, 4×M.2, топ для 7800X3D' },
  { id:'x670e', name:'ASUS TUF Gaming X670E-PLUS', socket:'AM5', chipset:'X670E', mem:'DDR5', max_mem:192, max_speed:8000, form:'ATX', m2:4, sata:4, pcie:'5.0', oc_cpu:true, vrm:'elite', wifi:true, price:38000, note:'PCIe 5.0, двойной чипсет' },
  { id:'b760i', name:'Gigabyte B760I AORUS PRO DDR5', socket:'LGA1700', chipset:'B760', mem:'DDR5', max_mem:96, max_speed:7600, form:'ITX', m2:2, sata:2, pcie:'4.0', oc_cpu:false, vrm:'good', wifi:true, price:18000, note:'ITX под Core i / Ultra' },
  { id:'b650ei', name:'ASUS ROG STRIX B650E-I GAMING WIFI', socket:'AM5', chipset:'B650E', mem:'DDR5', max_mem:96, max_speed:7200, form:'ITX', m2:2, sata:2, pcie:'5.0', oc_cpu:true, vrm:'elite', wifi:true, price:25000, note:'ITX-топ под Ryzen' },
  { id:'b850m', name:'MSI PRO B850M-A WIFI', socket:'AM5', chipset:'B850', mem:'DDR5', max_mem:256, max_speed:8200, form:'mATX', m2:3, sata:4, pcie:'4.0', oc_cpu:true, vrm:'good', wifi:true, price:17000, note:'Чипсет 2025 года, PCIe 4.0 x4 для GPU-геймеров ок' },
];

export const RAM_KITS = [
  { id:'d4-3200-16', name:'Kingston Fury Beast DDR4-3200 CL16 2×8GB', type:'DDR4', speed:3200, cl:16, sticks:2, size:16, price:4500,  note:'2 планки — двухканальный режим' },
  { id:'d4-3600-32', name:'Patriot Viper Steel DDR4-3600 CL18 2×16GB', type:'DDR4', speed:3600, cl:18, sticks:2, size:32, price:9000, note:'Любимец AM4' },
  { id:'d4-3200-s16', name:'Crucial DDR4-3200 CL22 1×16GB', type:'DDR4', speed:3200, cl:22, sticks:1, size:16, price:3200,  note:'Одна планка = одноканальный режим!' },
  { id:'d5-4800-32', name:'Samsung DDR5-4800 CL40 2×16GB', type:'DDR5', speed:4800, cl:40, sticks:2, size:32, price:8000,  note:'Базовая DDR5, JEDEC' },
  { id:'d5-5600-32', name:'Kingston Fury Beast DDR5-5600 CL36 2×16GB', type:'DDR5', speed:5600, cl:36, sticks:2, size:32, price:11000, note:'Середина' },
  { id:'d5-6000-32', name:'G.Skill Trident Z5 Neo DDR5-6000 CL30 2×16GB', type:'DDR5', speed:6000, cl:30, sticks:2, size:32, price:14000, note:'Золотая середина AM5 (EXPO)' },
  { id:'d5-6000-64', name:'G.Skill Trident Z5 Neo DDR5-6000 CL30 2×32GB', type:'DDR5', speed:6000, cl:30, sticks:2, size:64, price:26000, note:'64 ГБ для рабочих станций' },
  { id:'d5-6400-32', name:'Corsair Dominator Titanium DDR5-6400 CL32 2×16GB', type:'DDR5', speed:6400, cl:32, sticks:2, size:32, price:16000, note:'Бина с лидерами XMP 3.0' },
];

export const GPUS = [
  { id:'gtx1650', name:'NVIDIA GTX 1650 4GB',     vram:4,  perf:8,  tdp:75,  length:191, conn:'none', rt:0, price:14000,  note:'Без доп. питания, Full HD low' },
  { id:'3050',    name:'NVIDIA RTX 3050 8GB',     vram:8,  perf:13, tdp:130, length:242, conn:'1x8',  rt:1, price:20000,  note:'Дешёвый вход в трассировку' },
  { id:'3060',    name:'NVIDIA RTX 3060 12GB',    vram:12, perf:17, tdp:170, length:242, conn:'1x8',  rt:1, price:30000,  note:'12 ГБ — хватит надолго' },
  { id:'3060ti',  name:'NVIDIA RTX 3060 Ti 8GB',  vram:8,  perf:21, tdp:200, length:285, conn:'1x8',  rt:1, price:38000,  note:'Скорость 3070 за меньше' },
  { id:'rx6600',  name:'AMD RX 6600 8GB',         vram:8,  perf:16, tdp:132, length:235, conn:'1x8',  rt:0, price:18000,  note:'Народный AMD' },
  { id:'4060',    name:'NVIDIA RTX 4060 8GB',     vram:8,  perf:18, tdp:115, length:244, conn:'none', rt:2, price:27000,  note:'Питается от слота, без кабеля!' },
  { id:'rx7600xt',name:'AMD RX 7600 XT 16GB',     vram:16, perf:20, tdp:165, length:242, conn:'1x8',  rt:1, price:28000,  note:'16 ГБ за вменяемые деньги' },
  { id:'4060ti16',name:'NVIDIA RTX 4060 Ti 16GB', vram:16, perf:23, tdp:160, length:285, conn:'1x8',  rt:2, price:45000,  note:'16 ГБ в среднем классе' },
  { id:'b580',    name:'Intel Arc B580 12GB',     vram:12, perf:22, tdp:190, length:257, conn:'1x8',  rt:2, price:30000,  note:'Battlemage: неожиданный фаворит' },
  { id:'4070',    name:'NVIDIA RTX 4070 12GB',    vram:12, perf:28, tdp:200, length:280, conn:'1x8',  rt:2, price:55000,  note:'1×8-pin и всё' },
  { id:'4070s',   name:'NVIDIA RTX 4070 SUPER 12GB', vram:12, perf:32, tdp:220, length:285, conn:'12vhpwr', rt:2, price:68000, note:'12VHPWR — переходник в комплекте' },
  { id:'rx7800xt',name:'AMD RX 7800 XT 16GB',     vram:16, perf:30, tdp:263, length:287, conn:'2x8',  rt:1, price:52000,  note:'1440p-убийца' },
  { id:'rx7900xtx',name:'AMD RX 7900 XTX 24GB',   vram:24, perf:38, tdp:355, length:287, conn:'2x8',  rt:2, price:95000,  note:'24 ГБ, зверь для 4K' },
  { id:'4080s',   name:'NVIDIA RTX 4080 SUPER 16GB', vram:16, perf:40, tdp:320, length:304, conn:'12vhpwr', rt:3, price:120000, note:'Флагманский уровень' },
  { id:'4090',    name:'NVIDIA RTX 4090 24GB',    vram:24, perf:47, tdp:450, length:304, conn:'12vhpwr', rt:3, price:180000, note:'Король всего. Ест 450Вт' },
];

export const PSUS = [
  { id:'noname450', name:'«Linkworld» ATX 450W (нонейм)', watt:450, eff:'80+ (самоназначенная)', pcie8:0, vhpwr:false, sfx:false, modular:false, price:2500, quality:'bad',  note:'Дешёвый китаец: не для игр' },
  { id:'bronze550', name:'DeepCool PK550D 550W Bronze',   watt:550, eff:'80+ Bronze', pcie8:1, vhpwr:false, sfx:false, modular:false, price:4000, quality:'ok', note:'Один 8-pin для GPU' },
  { id:'bronze650', name:'DeepCool PK650D 650W Bronze',   watt:650, eff:'80+ Bronze', pcie8:2, vhpwr:false, sfx:false, modular:true,  price:5500, quality:'ok', note:'2× PCIe 6+2 pin' },
  { id:'gold750',   name:'Corsair RM750e (2024) 750W Gold', watt:750, eff:'80+ Gold', pcie8:2, vhpwr:true,  sfx:false, modular:true,  price:9500, quality:'good', note:'Есть родной 12V-2×6' },
  { id:'gold850',   name:'be quiet! Pure Power 12 M 850W Gold', watt:850, eff:'80+ Gold', pcie8:2, vhpwr:true, sfx:false, modular:true,  price:12000, quality:'good', note:'Тихий, 12VHPWR + 2×8pin' },
  { id:'plat1000',  name:'Corsair HX1000i 1000W Platinum', watt:1000, eff:'80+ Platinum', pcie8:3, vhpwr:true, sfx:false, modular:true, price:18000, quality:'great', note:'Цифровой мониторинг по USB' },
  { id:'sfx750',    name:'Lian Li SP750 Gold SFX 750W',    watt:750, eff:'80+ Gold', pcie8:2, vhpwr:false, sfx:true,  modular:true,  price:15000, quality:'good', note:'SFX — единственный вариант для SFF-корпусов' },
];

export const CASES = [
  { id:'matrexx30', name:'DeepCool Matrexx 30 mATX', form:['mATX'], max_gpu:320, max_cooler:160, rad:'120', fans_incl:1, bays35:1, price:2800,  note:'Стойка для офисного mATX' },
  { id:'aerocool',  name:'AeroCool Cylon ATX', form:['ATX','mATX'], max_gpu:360, max_cooler:165, rad:'240', fans_incl:2, bays35:2, price:4000, note:'Дешёвый ATX с RGB-полосой' },
  { id:'liano11',   name:'Lian Li O11 Dynamic Evo', form:['ATX','mATX','EATX'], max_gpu:400, max_cooler:167, rad:'360', fans_incl:2, bays35:0, price:12000, note:'Витрина для СЖО, 3×360 мм' },
  { id:'h5flow',    name:'NZXT H5 Flow', form:['ATX','mATX'], max_gpu:365, max_cooler:165, rad:'240', fans_incl:2, bays35:1, price:7500, note:'Продуваемый, любимец геймеров' },
  { id:'north',     name:'Fractal Design North', form:['ATX','mATX'], max_gpu:355, max_cooler:170, rad:'240', fans_incl:2, bays35:2, price:13000, note:'Дерево + стекло, тихий' },
  { id:'a4h2o',     name:'Lian Li A4-H2O mini-ITX', form:['ITX'], max_gpu:322, max_cooler:67, rad:'240', fans_incl:0, bays35:0, price:14000, sfx_only:true, note:'SFF: только SFX БП, только AIO/низкий кулер' },
  { id:'define7',   name:'Fractal Design Define 7', form:['ATX','mATX','EATX'], max_gpu:491, max_cooler:185, rad:'360', fans_incl:3, bays35:6, price:15000, note:'Тихий танк с 5+ жёстких' },
];

export const COOLERS = [
  { id:'stock',  name:'Штатный кулер (в комплекте с CPU)', type:'stock', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:65,  height:65,  rad:0, fans:1, noise:38, price:0,    note:'Сойдёт только для 65Вт офисного' },
  { id:'se214',  name:'ID-Cooling SE-214-XT', type:'tower', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:130, height:150, rad:0, fans:1, noise:28, price:1200, note:'Дешёвый башенный' },
  { id:'ag400',  name:'DeepCool AG400', type:'tower', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:170, height:155, rad:0, fans:1, noise:27, price:2000, note:'Лучший дешёвый выбор' },
  { id:'pa120',  name:'Thermalright Peerless Assassin 120 SE', type:'tower2', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:240, height:155, rad:0, fans:2, noise:26, price:3500, note:'2 башни за 3.5к — легенда' },
  { id:'purerock', name:'be quiet! Pure Rock 2', type:'tower', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:150, height:155, rad:0, fans:1, noise:25, price:4000, note:'Тихий башенный' },
  { id:'nh15',   name:'Noctua NH-D15 G2', type:'tower2', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:280, height:168, rad:0, fans:2, noise:24, price:15000, note:'Воздушный эталон' },
  { id:'nh-l9i', name:'Noctua NH-L9i-17xx', type:'lowprofile', sockets:['LGA1700','LGA1851'], capacity:95, height:37, rad:0, fans:1, noise:23, price:6500, note:'Низкий, для ITX и офиса (только Intel!)' },
  { id:'lf2-240', name:'Arctic Liquid Freezer II 240', type:'aio', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:250, height:0, rad:240, fans:2, noise:22, price:8000, note:'СЖО 240мм, шланги 400мм' },
  { id:'lf3-360', name:'Arctic Liquid Freezer III 360', type:'aio', sockets:['LGA1700','LGA1851','AM4','AM5'], capacity:350, height:0, rad:360, fans:3, noise:21, price:13000, note:'СЖО 360мм для 250Вт+' },
];

export const STORAGE = [
  { id:'nvme-g3-500', name:'Kingston NV1 500GB NVMe Gen3', iface:'nvme', gen:3, size:500,  read:2100, price:3000, note:'Дешёвый NVMe' },
  { id:'sata-1tb',    name:'Crucial BX500 1TB SATA SSD',   iface:'sata', gen:0, size:1000, read:540,  price:6000, note:'Дешёвый SATA' },
  { id:'nvme-g4-1tb', name:'WD Black SN770 1TB NVMe Gen4', iface:'nvme', gen:4, size:1000, read:5150, price:8000, note:'Ген4, отличная цена' },
  { id:'nvme-g4-2tb', name:'WD Black SN850X 2TB NVMe Gen4', iface:'nvme', gen:4, size:2000, read:7300, price:15000, note:'Игровой NVMe' },
  { id:'nvme-990-2tb',name:'Samsung 990 Pro 2TB NVMe Gen4',iface:'nvme', gen:4, size:2000, read:7450, price:19000, note:'Флагман ген4' },
  { id:'nvme-g5-2tb', name:'Crucial T700 2TB NVMe Gen5',   iface:'nvme', gen:5, size:2000, read:12400, price:32000, note:'PCIe 5.0, до 12.4 ГБ/с' },
  { id:'hdd-2tb',     name:'Seagate BarraCuda 2TB HDD',    iface:'sata', gen:0, size:2000, read:190,  price:5000, note:'Склад игр, 7200 об/мин' },
  { id:'hdd-4tb',     name:'WD Blue 4TB HDD',              iface:'sata', gen:0, size:4000, read:170,  price:9000, note:'Архив 5400 об/мин' },
];

export const EXTRAS = [
  { id:'mx4',   name:'Термопаста Arctic MX-4 4г', kind:'paste', price:450,  note:'Лучше штатной на 3–5°C' },
  { id:'fans3', name:'Вентиляторы ID-Cooling 3×120 RGB', kind:'fans', price:2500, note:'+2 вентилятора и RGB для корпуса' },
  { id:'ties',  name:'Стяжки и липучки кабель-менеджмента', kind:'ties', price:300, note:'Чистые кабели = лучше продувка' },
];

export const GAMES = [
  { name:'Киберспорт: «Сетевые баталии 1080p Low»', short:'E-Sports 1080p', anchor:460, a:0.55, b:0.75 },
  { name:'Открытый мир 1440p Ultra', short:'Open World 1440p', anchor:95, a:0.60, b:0.35 },
  { name:'AAA 4K Ultra (растеризация)', short:'AAA 4K', anchor:85, a:0.75, b:0.25 },
  { name:'AAA 4K + RT Ultra', short:'AAA 4K RT', anchor:55, a:0.80, b:0.20, rt:true },
  { name:'Соревновательный 240+ Гц (1080p Low)', short:'240Hz E-Sports', anchor:520, a:0.35, b:0.85 },
];

export const CATEGORIES = [
  { id:'cpu', name:'Процессоры' },
  { id:'mb',  name:'Материнские платы' },
  { id:'ram', name:'Оперативная память' },
  { id:'gpu', name:'Видеокарты' },
  { id:'psu', name:'Блоки питания' },
  { id:'case',name:'Корпуса' },
  { id:'cooler', name:'Охлаждение CPU' },
  { id:'storage', name:'Накопители' },
  { id:'extra', name:'Мелочи' },
];
export const PART_LIST = { cpu: CPUS, mb: MOTHERBOARDS, ram: RAM_KITS, gpu: GPUS, psu: PSUS, case: CASES, cooler: COOLERS, storage: STORAGE, extra: EXTRAS };
