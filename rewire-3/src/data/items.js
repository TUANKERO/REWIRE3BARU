import { ICON } from './generated.js';

// ---------------------------------------------------------------- barang
// type: use (dipakai di tas/pertempuran), gift (hadiah), mat (bahan), key (barang penting)
const it = (name, icon, type, price, desc, extra = {}) => ({ name, frame: ICON[icon] ?? 0, type, price, desc, ...extra });
export const ITEMS = {
  ramuanHP: it('Ramuan Merah', 'ramuanHP', 'use', 30, 'Memulihkan 60 HP karakter aktif.', { hp: 60 }),
  ramuanHP2: it('Ramuan Merah Besar', 'ramuanHP2', 'use', 90, 'Memulihkan 200 HP karakter aktif.', { hp: 200 }),
  ramuanMP: it('Ramuan Biru', 'ramuanMP', 'use', 40, 'Memulihkan 40 MP karakter aktif.', { mp: 40 }),
  pembangkit: it('Ramuan Pembangkit', 'pembangkit', 'use', 250, 'Menghidupkan kembali SATU teman yang gugur (50% HP).', { revive: 0.5 }),
  penawar: it('Penawar', 'penawar', 'use', 25, 'Menghapus racun/terbakar, +30 HP.', { hp: 30, cure: true }),
  elixir: it('Elixir Bintang', 'elixir', 'use', 600, 'Memulihkan penuh HP & MP seluruh tim yang hidup.', { full: true }),
  roti: it('Roti Hangat', 'roti', 'use', 10, '+30 HP.', { hp: 30, food: true }),
  daging: it('Daging Panggang', 'daging', 'use', 20, '+50 HP.', { hp: 50, food: true }),
  ikan: it('Ikan Bakar', 'ikan', 'use', 15, '+40 HP.', { hp: 40, food: true }),
  sup: it('Sup Hangat', 'sup', 'use', 35, '+70 HP & +20 MP.', { hp: 70, mp: 20, food: true }),
  onigiri: it('Onigiri', 'onigiri', 'use', 18, '+45 HP.', { hp: 45, food: true }),
  teh: it('Teh Hijau', 'teh', 'use', 20, '+30 MP.', { mp: 30, food: true }),
  kue: it('Kue Madu', 'kue', 'gift', 25, 'Kue manis. Hadiah yang disukai banyak orang. (+35 HP)', { hp: 35 }),
  bunga: it('Buket Bunga', 'bunga', 'gift', 20, 'Hadiah manis.'),
  coklat: it('Coklat', 'coklat', 'gift', 30, 'Hadiah manis.'),
  anggur: it('Anggur Ungu', 'anggur', 'gift', 25, 'Buah mewah kesukaan bangsawan.'),
  buku: it('Buku Puisi', 'buku', 'gift', 40, 'Hadiah untuk yang suka membaca.'),
  kalung: it('Kalung Permata', 'kalung', 'gift', 300, 'Hadiah istimewa. Hati +2.'),
  cincin: it('Cincin Bintang', 'cincin', 'gift', 500, 'Hadiah paling istimewa. Hati +3.'),
  pita: it('Pita Merah', 'pita', 'gift', 35, 'Pita satin merah yang lembut.'),
  kayu: it('Kayu', 'kayu', 'mat', 4, 'Bahan bangunan.'),
  bijih: it('Bijih Besi', 'bijih', 'mat', 8, 'Bahan menempa senjata.'),
  kristal: it('Kristal Mana', 'kristal', 'mat', 18, 'Kristal berisi energi sihir.'),
  kulit: it('Kulit Binatang', 'kulit', 'mat', 7, 'Bahan zirah.'),
  taring: it('Taring', 'taring', 'mat', 9, 'Bahan langka dari monster.'),
  tulang: it('Tulang', 'tulang', 'mat', 5, 'Sisa tengkorak.'),
  sisik: it('Sisik Naga', 'sisik', 'mat', 60, 'Sangat keras dan langka.'),
  bulu: it('Bulu Wyvern', 'bulu', 'mat', 12, 'Ringan seperti angin.'),
  jamur: it('Jamur Ungu', 'jamur', 'mat', 10, 'Bahan ramuan.'),
  herbal: it('Daun Herbal', 'herbal', 'mat', 6, 'Bahan ramuan. 2 herbal = 1 ramuan merah di toko sihir.'),
  mutiara: it('Mutiara', 'mutiara', 'mat', 40, 'Harta laut Azura.'),
  sutra: it('Sutra', 'sutra', 'mat', 25, 'Kain halus.'),
  koin: it('Koin Kuno', 'koin', 'mat', 50, 'Koin dari zaman dulu. Laku dijual.'),
  surat: it('Surat Undangan Akademi', 'surat', 'key', 0, 'Undangan resmi dari Raja Aldric.'),
  peta: it('Peta Arcadia', 'peta', 'key', 0, 'Peta tujuh kerajaan.'),
  pancing: it('Pancingan', 'pancing', 'key', 0, 'Untuk memancing di dermaga.'),
  segelE: it('Segel Elvaria', 'segelE', 'key', 0, 'Bukti aliansi dari Ratu Elowen.'),
  segelF: it('Segel Frostheim', 'segelF', 'key', 0, 'Bukti aliansi dari Raja Haldor.'),
  segelA: it('Segel Azura', 'segelA', 'key', 0, 'Bukti aliansi dari Sultan Rashid.'),
  segelH: it('Segel Hinomoto', 'segelH', 'key', 0, 'Bukti aliansi dari Kaisar Hayato.'),
  telurNaga: it('Telur Naga', 'telurNaga', 'key', 0, 'Hangat. Sesuatu bergerak di dalamnya. Tidurlah beberapa malam agar menetas.'),
  kenangan1: it('Pita Kenangan Rhea', 'pita', 'key', 0, 'Pita yang dulu Rhea pakai di Akademi. Bisa menyentuh hatinya.'),
  kenangan2: it('Surat Rhea', 'surat', 'key', 0, '"Aku ingin punya teman sungguhan..." - tulisan tangan Rhea.'),
  kenangan3: it('Bintang Kertas Rhea', 'bintang', 'key', 0, 'Bintang kertas buatan Rhea. Ada tulisan "Giri" kecil di dalamnya.'),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`mahkota${i}`, it(`Mahkota Kuno ${['Solaria', 'Elvaria', 'Frostheim', 'Azura', 'Hinomoto', 'Draknor', 'Morgana'][i - 1]}`, `mahkota${i}`, 'key', 0, 'Satu dari Tujuh Mahkota Kuno. Taruh di altar reruntuhan barat laut Solaria.')])),
};
export const CROWN_OF = { S: 'mahkota1', E: 'mahkota2', F: 'mahkota3', A: 'mahkota4', H: 'mahkota5', D: 'mahkota6', M: 'mahkota7' };
export const GIFTS = ['kue', 'bunga', 'coklat', 'anggur', 'buku', 'kalung', 'cincin', 'pita', 'daging', 'teh', 'sup', 'onigiri', 'roti', 'ikan', 'herbal', 'jamur', 'kristal', 'bijih', 'mutiara', 'sutra', 'bulu', 'kulit', 'taring', 'sisik', 'tulang', 'koin', 'pedangBesi'];

// ---------------------------------------------------------------- senjata
// kind: melee | ranged. stat: atk/mag. proj: tekstur peluru (ranged)
const w = (name, kind, stat, power, price, extra = {}) => ({ name, kind, stat, power, price, frame: ICON[extra.icon || ''] ?? 0, ...extra });
export const WEAPONS = {
  pedangBesi: w('Pedang Besi', 'melee', 'atk', 4, 60, { icon: 'pedangBesi' }),
  pedangApi: w('Pedang Api', 'melee', 'atk', 9, 320, { icon: 'pedangApi', el: 'fire', status: 'burn' }),
  katanaAir: w('Katana Air', 'melee', 'atk', 10, 360, { icon: 'katanaAir', el: 'water', status: 'slow' }),
  pedangPetir: w('Pedang Petir', 'melee', 'atk', 12, 480, { icon: 'pedangPetir', el: 'bolt', status: 'stun' }),
  katanaSakura: w('Katana Sakura', 'melee', 'atk', 15, 600, { icon: 'katanaSakura', crit: 0.25 }),
  pedangCahaya: w('Pedang Cahaya', 'melee', 'atk', 17, 720, { icon: 'pedangCahaya', el: 'holy' }),
  pedangNaga: w('Pedang Naga', 'melee', 'atk', 23, 1200, { icon: 'pedangNaga', el: 'fire', status: 'burn' }),
  excalion: w('Excalion (Legenda)', 'melee', 'atk', 32, 0, { icon: 'pedangCahaya', el: 'holy', legend: true }),
  pedangPita: w('Pedang Pita Rhea', 'melee', 'atk', 14, 0, { icon: 'pedangPita', el: 'ribbon', status: 'stun', only: 'rhea' }),
  paluBumi: w('Palu Bumi', 'melee', 'atk', 8, 200, { icon: 'paluBumi', el: 'earth', status: 'stun' }),
  paluPetir: w('Palu Petir', 'melee', 'atk', 14, 560, { icon: 'paluPetir', el: 'bolt', status: 'stun' }),
  tongkatKayu: w('Tongkat Kayu', 'ranged', 'mag', 4, 50, { icon: 'tongkatKayu', proj: 'p_holy' }),
  tongkatApi: w('Tongkat Api', 'ranged', 'mag', 9, 300, { icon: 'tongkatApi', proj: 'p_fire', el: 'fire', status: 'burn' }),
  tongkatEs: w('Tongkat Es', 'ranged', 'mag', 10, 340, { icon: 'tongkatEs', proj: 'p_ice', el: 'ice', status: 'slow' }),
  tongkatBintang: w('Tongkat Bintang', 'ranged', 'mag', 16, 650, { icon: 'tongkatBintang', proj: 'p_star', el: 'star' }),
  bukuBintang: w('Grimoire Bintang', 'ranged', 'mag', 12, 520, { icon: 'bukuBintang', proj: 'p_star', pierce: true }),
  bukuKutukan: w('Grimoire Kutukan', 'ranged', 'mag', 20, 900, { icon: 'bukuKutukan', proj: 'p_dark', el: 'dark', status: 'poison' }),
  busurElf: w('Busur Elf', 'ranged', 'atk', 8, 250, { icon: 'busurElf', proj: 'p_arrow' }),
  busurAngin: w('Busur Angin', 'ranged', 'atk', 13, 520, { icon: 'busurAngin', proj: 'p_arrow', triple: true }),
};

// ---------------------------------------------------------------- pakaian (outfit)
export const OUTFITS = {
  default: { name: 'Baju Bumi', def: 0, price: 0, desc: 'Pakaian dari dunia asal.' },
  akademi: { name: 'Seragam Akademi', def: 2, mag: 1, price: 0, desc: 'Seragam resmi Akademi Kerajaan.' },
  petualang: { name: 'Jaket Petualang', def: 4, price: 150, desc: 'Kulit tahan banting.' },
  penyihir: { name: 'Jubah Penyihir', def: 2, mag: 5, price: 320, desc: 'Sihir +5.' },
  ksatria: { name: 'Zirah Ksatria', def: 9, price: 450, desc: 'Pertahanan tinggi.' },
  bangsawan: { name: 'Busana Bangsawan', def: 3, atk: 2, mag: 2, price: 500, desc: 'Elegan untuk pesta istana.' },
  kimono: { name: 'Kimono Hinomoto', def: 3, atk: 3, price: 380, desc: 'Ringan, serangan +3.' },
  musim: { name: 'Mantel Salju', def: 5, price: 260, desc: 'Hangat di Frostheim.' },
};
export const OUTFIT_ORDER = ['default', 'akademi', 'petualang', 'penyihir', 'ksatria', 'bangsawan', 'kimono', 'musim'];
const RHEA_OUTFITS = ['default', 'akademi', 'ksatria', 'bangsawan'];
export function textureFor(id, outfit = 'default', transformed = false) {
  if (id === 'hana' && transformed) return 'hana_fajar';
  if (id === 'rhea') return outfit === 'default' || !RHEA_OUTFITS.includes(outfit) ? 'rhea' : `rhea_${outfit}`;
  return outfit === 'default' ? id : `${id}_${outfit}`;
}
export function portraitFor(id, outfit = 'default') {
  return `${textureFor(id, outfit)}_p`;
}

// ---------------------------------------------------------------- toko per kerajaan
export const SHOP = {
  weapons: {
    S: ['pedangBesi', 'pedangApi', 'tongkatKayu', 'tongkatApi', 'busurElf', 'paluBumi', 'pedangCahaya'],
    E: ['busurElf', 'busurAngin', 'tongkatKayu', 'bukuBintang', 'tongkatEs'],
    F: ['paluBumi', 'paluPetir', 'pedangPetir', 'tongkatEs'],
    A: ['katanaAir', 'pedangApi', 'tongkatApi', 'bukuBintang'],
    H: ['katanaSakura', 'katanaAir', 'tongkatBintang', 'busurAngin'],
    D: ['pedangNaga', 'pedangPetir', 'bukuKutukan'],
    M: ['bukuKutukan', 'tongkatBintang', 'tongkatEs'],
    W: ['pedangApi', 'busurAngin', 'tongkatApi', 'paluPetir'],
  },
  outfits: { S: ['petualang', 'ksatria', 'bangsawan'], E: ['petualang', 'penyihir'], F: ['musim', 'ksatria'], A: ['petualang', 'bangsawan'], H: ['kimono', 'penyihir'], D: ['ksatria'], M: ['penyihir'], W: ['petualang'] },
  magic: ['ramuanHP', 'ramuanHP2', 'ramuanMP', 'penawar', 'pembangkit', 'teh', 'kue', 'bunga', 'coklat', 'buku'],
  magicRare: { M: ['elixir', 'jamur'], E: ['herbal', 'elixir'], D: ['pembangkit'] },
  food: { S: ['roti', 'daging', 'kue', 'anggur'], E: ['roti', 'teh', 'anggur'], F: ['sup', 'daging'], A: ['ikan', 'anggur', 'kalung'], H: ['onigiri', 'teh', 'kue'], D: ['roti'], M: ['coklat', 'anggur'], W: ['daging', 'roti', 'cincin', 'kalung'], C: ['roti', 'kue', 'teh', 'onigiri', 'sup', 'coklat'], P: ['kue', 'coklat', 'bunga', 'teh'], L: ['ikan', 'roti', 'ramuanHP', 'ramuanMP', 'mutiara'], G: ['roti', 'daging', 'teh'], R: ['daging', 'herbal', 'jamur'], T: ['sup', 'ikan', 'daging'] },
  jewel: ['kalung', 'cincin', 'pita'],
};

// ---------------------------------------------------------------- monster
// hp/atk/def dasar, dikali level. drops: [item, peluang]
export const MONSTERS = {
  slime: { name: 'Slime', tex: 'm_slime', hp: 28, atk: 5, def: 1, speed: 38, exp: 6, gold: 3, drops: [['herbal', 0.3], ['kristal', 0.05]], ai: 'hop' },
  slime2: { name: 'Slime Ungu', tex: 'm_slime2', hp: 40, atk: 8, def: 2, speed: 42, exp: 9, gold: 5, drops: [['jamur', 0.3], ['kristal', 0.08]], ai: 'hop' },
  goblin: { name: 'Goblin', tex: 'm_goblin', hp: 36, atk: 8, def: 2, speed: 62, exp: 9, gold: 6, drops: [['kulit', 0.3], ['koin', 0.05], ['roti', 0.1]], ai: 'chase' },
  skeleton: { name: 'Tengkorak', tex: 'm_skeleton', hp: 52, atk: 11, def: 4, speed: 48, exp: 13, gold: 8, drops: [['tulang', 0.5], ['koin', 0.06]], ai: 'chase', undead: true },
  skelarcher: { name: 'Tengkorak Pemanah', tex: 'm_skelarcher', hp: 40, atk: 10, def: 3, speed: 40, exp: 14, gold: 9, drops: [['tulang', 0.5], ['bulu', 0.1]], ai: 'shoot', proj: 'p_arrow', undead: true },
  cyclops: { name: 'Cyclops', tex: 'm_cyclops', hp: 140, atk: 18, def: 6, speed: 34, exp: 32, gold: 20, drops: [['bijih', 0.5], ['kristal', 0.2]], ai: 'shoot', proj: 'p_rock', scale: 1.45 },
  ogre: { name: 'Ogre', tex: 'm_ogre', hp: 170, atk: 22, def: 7, speed: 32, exp: 38, gold: 24, drops: [['daging', 0.4], ['taring', 0.3]], ai: 'chase', scale: 1.55 },
  wyvern: { name: 'Kadal Terbang', tex: 'm_wyvern', hp: 60, atk: 13, def: 3, speed: 70, exp: 18, gold: 10, drops: [['bulu', 0.5], ['sisik', 0.03]], ai: 'fly' },
  soldier: { name: 'Prajurit Draknor', tex: 'm_soldier', hp: 80, atk: 15, def: 9, speed: 50, exp: 22, gold: 14, drops: [['bijih', 0.3], ['ramuanHP', 0.1]], ai: 'chase', draknor: true },
  captain: { name: 'Kapten Draknor', tex: 'm_captain', hp: 220, atk: 22, def: 12, speed: 52, exp: 60, gold: 50, drops: [['ramuanHP2', 0.4], ['sisik', 0.1]], ai: 'chase', draknor: true, scale: 1.25 },
  bat: { name: 'Kelelawar', tex: 'm_bat', hp: 44, atk: 12, def: 2, speed: 80, exp: 14, gold: 7, drops: [['bulu', 0.3]], ai: 'fly' },
  wisp: { name: 'Roh Gentayangan', tex: 'm_wisp', hp: 55, atk: 14, def: 4, speed: 46, exp: 18, gold: 9, drops: [['kristal', 0.25]], ai: 'shoot', proj: 'p_dark', undead: true, fly: true },
  imp: { name: 'Imp', tex: 'm_imp', hp: 60, atk: 14, def: 4, speed: 66, exp: 18, gold: 11, drops: [['jamur', 0.3], ['kristal', 0.1]], ai: 'chase' },
  icewolf: { name: 'Serigala Es', tex: 'm_icewolf', hp: 58, atk: 13, def: 3, speed: 78, exp: 16, gold: 9, drops: [['kulit', 0.5], ['taring', 0.3]], ai: 'chase' },
  sandworm: { name: 'Cacing Pasir', tex: 'm_sandworm', hp: 75, atk: 14, def: 5, speed: 44, exp: 18, gold: 12, drops: [['mutiara', 0.08], ['kulit', 0.3]], ai: 'chase' },
};
