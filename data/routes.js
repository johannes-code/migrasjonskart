// Kartdata per steg. Koordinater er [lengdegrad, breddegrad].
// Rutene er SKJEMATISKE – de viser retning og omtrentlig område, ikke eksakte stier.
// Hver rute har [fra, til] = andel av stegets scroll der den tegnes.
// Punkter vises fra `show` (og skjules igjen ved `hide`, om satt).
// Rekkefølgen på stegene bestemmes av rekkefølgen i index.html, ikke her.
window.MIGRATION_STEPS = {
  'for-oss': {
    center: [42, 30],
    zoom: 1.05,
    routes: [
      { id: 'erectus', draw: [0.25, 0.5], kind: 'archaic',
        coords: [[40.5, 11.1], [36, 22], [35, 31], [44.3, 41.3], [60, 40], [80, 38], [95, 36], [109.3, 34.2]] },
      { id: 'neandertal', draw: [0.5, 0.65], kind: 'archaic',
        coords: [[35, 31], [28, 37], [15, 42], [5, 43.5], [-3.5, 42.35]] },
      { id: 'tidlig-sapiens', draw: [0.68, 0.82],
        coords: [[36, 22], [35, 31], [30, 35], [22.4, 36.6]] }
    ],
    points: [
      { name: 'Sahelanthropus (6–7 mill. år)', at: [17.5, 16.2], show: 0, hide: 0.3 },
      { name: 'Lucy (~3,2 mill. år)', at: [40.5, 11.1], show: 0.1, hide: 0.3 },
      { name: 'Dmanisi (~1,8 mill. år)', at: [44.3, 41.3], show: 0.38, hide: 0.68 },
      { name: 'Shangchen (~2,1 mill. år)', at: [109.3, 34.2], show: 0.45, hide: 0.6 },
      { name: 'Sima de los Huesos (~430 000 år)', at: [-3.5, 42.35], show: 0.6 },
      { name: 'Apidima (>210 000 år)', at: [22.4, 36.6], show: 0.78 },
      { name: 'Misliya (~180 000 år)', at: [35, 32.7], show: 0.78 }
    ]
  },
  'afrika': {
    center: [48, 25], // [lon, lat] globusen roteres til
    zoom: 1.1,
    routes: [
      { id: 'afrika-levant', draw: [0.15, 0.45], label: null,
        coords: [[38, 8], [39, 15], [34, 28], [35.5, 32.5]] },
      { id: 'levant-europa', draw: [0.45, 0.75], label: null,
        coords: [[35.5, 32.5], [30, 39], [24, 42], [17, 47], [12.5, 50.3]] },
      { id: 'levant-asia', draw: [0.45, 0.8], label: null,
        coords: [[35.5, 32.5], [48, 30], [60, 26], [78, 22], [92, 24], [105, 25]] },
      { id: 'asia-sibir', draw: [0.6, 0.85], label: null,
        coords: [[48, 30], [56, 38], [63, 46], [68, 52], [71.2, 57.7]] }
    ],
    points: [
      { name: 'Jebel Irhoud (~300 000 år)', at: [-8.87, 31.85], show: 0 },
      { name: 'Øst-Afrika', at: [38, 8], show: 0.1 },
      { name: 'Ranis / Zlatý kůň (~45 000 år)', at: [12.5, 50.3], show: 0.7 },
      { name: "Ust'-Ishim (~45 000 år)", at: [71.2, 57.7], show: 0.82 }
    ]
  },
  'sahul': {
    center: [122, -2],
    zoom: 1.6,
    routes: [
      { id: 'sunda', draw: [0.1, 0.4],
        coords: [[100, 20], [102, 12], [104, 4], [108, -2], [113, -5], [118, -6]] },
      { id: 'wallacea', draw: [0.35, 0.6],
        coords: [[118, -6], [122, -8.5], [126, -9.5], [130, -11], [132.9, -12.5]] },
      { id: 'ny-guinea', draw: [0.45, 0.65],
        coords: [[122, -8.5], [128, -4], [134, -3], [141, -5.5]] }
    ],
    points: [
      { name: 'Wallacea (alltid hav)', at: [122, -4], show: 0.3, hide: 0.7 },
      { name: 'Madjedbebe (~65 000 år?)', at: [132.9, -12.5], show: 0.55 },
      { name: 'Ny-Guinea', at: [141, -5.5], show: 0.62 }
    ]
  },
  'nordeurasia': {
    center: [100, 65],
    zoom: 1.3,
    routes: [
      { id: 'ane-vest', draw: [0.55, 0.8], kind: 'ane',
        coords: [[103, 52.9], [85, 55], [65, 57], [45, 57], [25, 55]] },
      { id: 'ane-ost', draw: [0.35, 0.6], kind: 'ane',
        coords: [[103, 52.9], [120, 58], [145, 62], [165, 64], [-170, 66], [-155, 63]] }
    ],
    points: [
      { name: 'Yana (~31 000 år)', at: [135.4, 70.7], show: 0.05 },
      { name: "Mal'ta (~24 000 år)", at: [103, 52.9], show: 0.2 },
      { name: 'Mot Amerika', at: [-155, 63], show: 0.55 },
      { name: 'Mot Europa', at: [25, 55], show: 0.75 }
    ]
  },
  'landbroer': {
    center: [-170, 62],
    zoom: 2.4,
    seaLevel: { from: 0.1, to: 0.65, max: 134 }, // havet senkes gradvis i takt med scroll
    routes: [],
    points: [
      { name: 'Sibir', at: [160, 66], show: 0 },
      { name: 'Alaska', at: [-152, 66], show: 0 },
      { name: 'Beringia', at: [-169, 64], show: 0.6 }
    ]
  },
  'amerika': {
    center: [-95, 8],
    zoom: 0.95,
    routes: [
      { id: 'beringia-alaska', draw: [0.05, 0.25],
        coords: [[170, 65], [-170, 65.5], [-155, 63]] },
      { id: 'sorover', draw: [0.25, 0.55],
        coords: [[-155, 63], [-140, 59], [-130, 53], [-124, 45], [-118, 36], [-106.3, 32.8]] },
      { id: 'sor-amerika', draw: [0.55, 0.85],
        coords: [[-106.3, 32.8], [-98, 20], [-86, 12], [-79, 2], [-78, -12], [-72, -25], [-73.1, -41.5]] }
    ],
    points: [
      { name: 'Beringia', at: [-170, 65.5], show: 0.05, hide: 0.4 },
      { name: 'White Sands (~22 000 år)', at: [-106.3, 32.8], show: 0.45 },
      { name: 'Monte Verde (~14 500 år)', at: [-73.1, -41.5], show: 0.8 }
    ]
  },
  'istiden': {
    center: [20, 64],
    zoom: 3.4,
    routes: [
      { id: 'skandinavia-sor', draw: [0.1, 0.45],
        coords: [[13.5, 55.8], [12, 57.5], [10.5, 59], [6, 59], [5, 61], [7, 63], [10.5, 64]] },
      { id: 'skandinavia-nordost', draw: [0.1, 0.55], kind: 'east',
        coords: [[40, 64], [37, 67.5], [33, 69.4], [30, 70.2], [26, 71], [19, 70], [14, 68], [12, 66], [10.5, 64]] },
    ],
    points: [
      { name: 'Sør-Sverige (>12 000 år)', at: [13.5, 55.8], show: 0.05 },
      { name: 'Øst-Finnmark (~11 600 år)', at: [30, 70.2], show: 0.3 },
      { name: 'Sør-Norge (~10 300 år)', at: [9, 59.3], show: 0.75 }
    ]
  },
  'lena': {
    center: [72, 56],
    zoom: 1.9,
    routes: [
      { id: 'lena-altaj', draw: [0.1, 0.35], kind: 'gene',
        coords: [[129.7, 62], [118, 58], [104, 53], [89, 51]] },
      { id: 'altaj-vestsibir', draw: [0.3, 0.45], kind: 'gene',
        coords: [[89, 51], [80, 54], [73.4, 55.3]] },
      { id: 'vestsibir-volga', draw: [0.45, 0.65], kind: 'gene',
        coords: [[73.4, 55.3], [62, 56.5], [50, 55.5]] },
      { id: 'volga-karelen', draw: [0.6, 0.8], kind: 'gene',
        coords: [[50, 55.5], [42, 59], [34, 62.5]] }
    ],
    points: [
      { name: 'Lena-elva (~4000 år)', at: [129.7, 62], show: 0.05 },
      { name: 'Altaj–Sajan', at: [89, 51], show: 0.3 },
      { name: 'Seima-Turbino (Vest-Sibir)', at: [73.4, 55.3], show: 0.42 },
      { name: 'Midt-Volga', at: [50, 55.5], show: 0.6 },
      { name: 'Karelen (~3500 år)', at: [34, 62.5], show: 0.78 }
    ]
  },
  'sapmi': {
    center: [30, 64],
    zoom: 3.6,
    routes: [
      { id: 'sibir', draw: [0.05, 0.4], kind: 'gene',
        coords: [[34, 62.5], [33, 65.5], [35, 69]] },
      { id: 'samisk-nord', draw: [0.45, 0.85], kind: 'language',
        coords: [[29, 61.8], [27.5, 65], [25.5, 68.5]] },
      { id: 'samisk-vest', draw: [0.45, 0.85], kind: 'language',
        coords: [[29, 61.8], [24, 63], [18.5, 63.8], [14, 64]] }
    ],
    points: [
      { name: 'Kola (≥3500 år)', at: [35, 69], show: 0.35 },
      { name: 'Midt-Skandinavia (~500 e.Kr.)', at: [14, 64], show: 0.8 }
    ]
  },
  'inuit': {
    center: [-112, 76],
    zoom: 2.6,
    routes: [
      { id: 'paleo', draw: [0.1, 0.45], kind: 'paleo',
        coords: [[178, 65], [-170, 66], [-160, 68], [-140, 69.5], [-120, 69], [-95, 69.5],
                 [-82, 72], [-70, 76.5], [-58, 76], [-53, 70.5]] },
      { id: 'thule', draw: [0.45, 0.75],
        coords: [[-170, 66], [-156.8, 71.3], [-140, 70], [-123, 70.5], [-105, 69],
                 [-92, 72], [-80, 74], [-69, 77]] }
    ],
    points: [
      { name: 'Beringstredet (~5000 år)', at: [-170, 66], show: 0.05, hide: 0.45 },
      { name: 'Alaska (thule-kulturen)', at: [-156.8, 71.3], show: 0.45 },
      { name: 'Grønland (1200-tallet)', at: [-69, 77], show: 0.72 }
    ]
  },
  'gronland': {
    center: [-38, 66],
    zoom: 2.3,
    routes: [
      { id: 'norron', draw: [0.15, 0.4], kind: 'norse',
        coords: [[5.3, 60.4], [-6, 62], [-22, 64.1], [-35, 63], [-45.5, 61.2]] },
      { id: 'thule-gronland', draw: [0.35, 0.6],
        coords: [[-80, 74], [-69, 77], [-58, 73], [-53, 68], [-51.7, 64.2], [-47, 61.5]] }
    ],
    points: [
      { name: 'Østerbygd (~985)', at: [-45.5, 61.2], show: 0.3, hide: 0.7 },
      { name: 'Nordvest-Grønland (1200-tallet)', at: [-69, 77], show: 0.45 },
      { name: 'Hvalsey (1408)', at: [-46, 60.9], show: 0.72 }
    ]
  }
};
