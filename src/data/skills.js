// Semua skill REWIRE 3. Dipakai di dunia (WorldScene) dan pertarungan boss (BossScene).
// kind: bolt | nova | cone | dash | spin | zone | heal | revive | buff | shield | bind | summon | chain | drain | transform
// stat: 'atk' (fisik) atau 'mag' (sihir). pow = pengali kerusakan. cd = jeda (ms). mp = biaya mana.
export const SKILLS = {
  // ---------------- bawaan karakter
  rune_golem: { name: 'Golem Rune', el: 'rune', kind: 'summon', mp: 20, cd: 14000, pow: 0.7, stat: 'mag', dur: 9000, proj: 'p_bolt', desc: 'Memanggil golem rune kecil yang menembaki musuh selama 9 detik.' },
  rune_ledak: { name: 'Ledakan Rune', el: 'rune', kind: 'nova', mp: 14, cd: 6000, pow: 1.8, stat: 'mag', r: 70, desc: 'Rune meledak di sekeliling Giri.' },
  bintang_jatuh: { name: 'Bintang Jatuh', el: 'star', kind: 'bolt', mp: 10, cd: 3500, pow: 1.2, stat: 'mag', count: 3, spread: 0.25, proj: 'p_star', desc: 'Tiga bintang kecil meluncur ke depan.' },
  cahaya_bulan: { name: 'Cahaya Bulan', el: 'holy', kind: 'heal', mp: 18, cd: 10000, pow: 0.25, desc: 'Memulihkan 25% HP seluruh tim yang masih berdiri.' },
  fajar_suci: { name: 'Fajar Suci', el: 'holy', kind: 'nova', mp: 30, cd: 12000, pow: 3.2, stat: 'mag', r: 115, desc: '[Kekuatan Tersembunyi Hana] Ledakan cahaya fajar yang sangat kuat.' },
  wujud_fajar: { name: 'Wujud Bintang Fajar', el: 'holy', kind: 'transform', mp: 25, cd: 30000, dur: 20000, desc: '[Kekuatan Tersembunyi Hana] Berubah wujud: kerusakan +50% & HP pulih perlahan selama 20 detik.' },
  segel_rune: { name: 'Segel Rune', el: 'rune', kind: 'zone', mp: 14, cd: 7000, pow: 1.2, stat: 'mag', r: 60, status: 'slow', desc: 'Lingkaran segel memperlambat & melukai musuh.' },
  retas_mana: { name: 'Retas Mana', el: 'rune', kind: 'drain', mp: 0, cd: 6000, pow: 1.0, stat: 'mag', proj: 'p_bolt', desc: 'Menembak musuh dan mencuri 15 MP.' },
  hantam_perisai: { name: 'Hantam Perisai', el: 'earth', kind: 'cone', mp: 10, cd: 5000, pow: 1.6, stat: 'atk', r: 46, status: 'stun', desc: 'Hantaman perisai membuat musuh pingsan.' },
  benteng_baja: { name: 'Benteng Baja', el: 'earth', kind: 'shield', mp: 18, cd: 16000, pow: 0.4, dur: 8000, desc: 'Kerusakan yang diterima tim berkurang 40% selama 8 detik.' },
  petir_berantai: { name: 'Petir Berantai', el: 'bolt', kind: 'chain', mp: 14, cd: 4500, pow: 1.5, stat: 'mag', count: 4, desc: 'Petir melompat ke 4 musuh.' },
  badai_listrik: { name: 'Badai Listrik', el: 'bolt', kind: 'nova', mp: 24, cd: 9000, pow: 2.0, stat: 'mag', r: 90, status: 'stun', desc: 'Badai listrik di sekitar Fiony.' },
  penyembuhan: { name: 'Penyembuhan', el: 'holy', kind: 'heal', mp: 16, cd: 8000, pow: 0.35, desc: 'Memulihkan 35% HP seluruh tim yang masih berdiri.' },
  kebangkitan: { name: 'Kebangkitan', el: 'holy', kind: 'revive', mp: 40, cd: 30000, pow: 0.5, desc: 'Menghidupkan kembali satu teman yang gugur dengan 50% HP.' },
  lagu_semangat: { name: 'Lagu Semangat', el: 'sound', kind: 'buff', mp: 16, cd: 18000, pow: 0.3, dur: 15000, buff: 'atk', desc: 'Serangan seluruh tim +30% selama 15 detik.' },
  lagu_tidur: { name: 'Lagu Nina Bobo', el: 'sound', kind: 'nova', mp: 18, cd: 12000, pow: 0.3, stat: 'mag', r: 100, status: 'sleep', desc: 'Musuh di sekitar tertidur 4 detik.' },
  gulung_bedcover: { name: 'Gulung Bedcover', el: 'ribbon', kind: 'bind', mp: 12, cd: 6000, pow: 0.8, stat: 'atk', dur: 5000, desc: '[Rhea] Menggulung musuh dengan bedcover & tali. Musuh tidak bisa bergerak 5 detik.' },
  tebasan_pita: { name: 'Tebasan Pita', el: 'ribbon', kind: 'spin', mp: 10, cd: 3500, pow: 2.2, stat: 'atk', r: 52, desc: '[Rhea] Tebasan pedang berputar dengan pita bercahaya.' },
  // ---------------- pelajaran SIHIR (Prof. Selene) - urutan kurikulum
  bola_api: { name: 'Bola Api', el: 'fire', kind: 'bolt', mp: 8, cd: 2500, pow: 1.4, stat: 'mag', proj: 'p_fire', status: 'burn', desc: 'Bola api yang membakar.' },
  tombak_es: { name: 'Tombak Es', el: 'ice', kind: 'bolt', mp: 10, cd: 3000, pow: 1.3, stat: 'mag', proj: 'p_ice', pierce: true, status: 'freeze', desc: 'Tombak es menembus & membekukan.' },
  angin_puyuh: { name: 'Angin Puyuh', el: 'wind', kind: 'zone', mp: 14, cd: 6000, pow: 1.5, stat: 'mag', r: 56, status: 'push', desc: 'Pusaran angin di musuh terdekat.' },
  duri_bumi: { name: 'Duri Bumi', el: 'earth', kind: 'cone', mp: 12, cd: 5000, pow: 1.7, stat: 'mag', r: 60, status: 'stun', desc: 'Duri batu muncul dari tanah di depan.' },
  perisai_cahaya: { name: 'Perisai Cahaya', el: 'holy', kind: 'shield', mp: 16, cd: 15000, pow: 0.3, dur: 8000, desc: 'Kerusakan yang diterima tim berkurang 30%.' },
  langkah_kilat: { name: 'Langkah Kilat', el: 'wind', kind: 'dash', mp: 8, cd: 4000, pow: 0.8, stat: 'mag', dist: 90, desc: 'Berpindah kilat ke depan.' },
  rantai_bayangan: { name: 'Rantai Bayangan', el: 'dark', kind: 'bind', mp: 16, cd: 8000, pow: 1.2, stat: 'mag', dur: 3000, desc: 'Rantai bayangan mengikat musuh.' },
  hujan_meteor: { name: 'Hujan Meteor', el: 'fire', kind: 'zone', mp: 32, cd: 14000, pow: 3.0, stat: 'mag', r: 80, status: 'burn', desc: 'Meteor menghujani area musuh.' },
  // ---------------- pelajaran PEDANG (Guru Garret)
  tebasan_ganda: { name: 'Tebasan Ganda', el: 'phys', kind: 'cone', mp: 6, cd: 2200, pow: 1.3, stat: 'atk', r: 44, hits: 2, desc: 'Dua tebasan cepat.' },
  tusukan_kilat: { name: 'Tusukan Kilat', el: 'phys', kind: 'dash', mp: 8, cd: 3500, pow: 1.6, stat: 'atk', dist: 80, desc: 'Menerjang ke depan sambil menusuk.' },
  tebasan_bulan: { name: 'Tebasan Bulan Sabit', el: 'phys', kind: 'bolt', mp: 10, cd: 4000, pow: 1.8, stat: 'atk', proj: 'p_wind', pierce: true, desc: 'Gelombang tebasan berbentuk bulan sabit.' },
  pusaran_pedang: { name: 'Pusaran Pedang', el: 'phys', kind: 'spin', mp: 12, cd: 5000, pow: 1.9, stat: 'atk', r: 56, desc: 'Berputar menebas semua musuh di sekitar.' },
  kuda_kuda: { name: 'Kuda-kuda Baja', el: 'phys', kind: 'buff', mp: 10, cd: 14000, pow: 0.4, dur: 10000, buff: 'def', desc: 'Pertahanan tim +40% selama 10 detik.' },
  tebasan_naga: { name: 'Tebasan Naga', el: 'fire', kind: 'cone', mp: 28, cd: 12000, pow: 3.2, stat: 'atk', r: 76, status: 'burn', desc: 'Tebasan pamungkas berbentuk kepala naga.' },
  // ---------------- buku perpustakaan
  kabut_racun: { name: 'Kabut Racun', el: 'poison', kind: 'zone', mp: 12, cd: 7000, pow: 1.0, stat: 'mag', r: 64, status: 'poison', desc: 'Awan racun di sekitar musuh.' },
  pulih_ringan: { name: 'Pulih Ringan', el: 'holy', kind: 'heal', mp: 10, cd: 6000, pow: 0.2, self: true, desc: 'Memulihkan 20% HP diri sendiri.' },
  cahaya_suci: { name: 'Cahaya Suci', el: 'holy', kind: 'bolt', mp: 10, cd: 3000, pow: 1.6, stat: 'mag', proj: 'p_holy', desc: 'Peluru cahaya, sangat kuat melawan mayat hidup.' },
  // ---------------- guru di kerajaan lain
  panah_cahaya: { name: 'Hujan Panah Cahaya', el: 'holy', kind: 'bolt', mp: 14, cd: 4500, pow: 1.1, stat: 'atk', count: 5, spread: 0.5, proj: 'p_arrow', desc: 'Lima panah cahaya sekaligus. (Guru: Sylvia, Elvaria)' },
  zirah_es: { name: 'Zirah Es', el: 'ice', kind: 'shield', mp: 18, cd: 16000, pow: 0.45, dur: 9000, desc: 'Zirah es: kerusakan diterima -45%. (Guru: Freya, Frostheim)' },
  gelombang_pasang: { name: 'Gelombang Pasang', el: 'water', kind: 'cone', mp: 16, cd: 6000, pow: 2.0, stat: 'mag', r: 80, status: 'push', desc: 'Ombak besar mendorong musuh. (Guru: Kapten Rafael, Azura)' },
  iaido: { name: 'Iaido Kilat', el: 'phys', kind: 'dash', mp: 14, cd: 5000, pow: 2.6, stat: 'atk', dist: 110, desc: 'Cabut pedang secepat kilat. (Guru: Kenji, Hinomoto)' },
  raungan_naga: { name: 'Raungan Naga', el: 'fire', kind: 'nova', mp: 20, cd: 12000, pow: 1.2, stat: 'atk', r: 100, status: 'stun', desc: 'Raungan yang membuat musuh pingsan. (Guru: Draco, Lembah Naga)' },
  napas_api: { name: 'Napas Api Naga', el: 'fire', kind: 'cone', mp: 15, cd: 5000, pow: 2.2, stat: 'mag', r: 70, status: 'burn', desc: '[Naga Kecil] Semburan api dari naga peliharaanmu.' },
  pedang_legenda: { name: 'Cahaya Excalion', el: 'holy', kind: 'bolt', mp: 26, cd: 9000, pow: 3.4, stat: 'atk', proj: 'p_holy', pierce: true, big: true, desc: '[Pedang Legenda] Gelombang cahaya raksasa.' },
  // ---------------- KUIL ELEMEN (Lapangan Latihan Mana Akademi, Prof. Rowena)
  dinding_api: { name: 'Dinding Api', el: 'fire', kind: 'zone', mp: 16, cd: 7000, pow: 1.9, stat: 'mag', r: 64, status: 'burn', desc: 'Lingkaran api membakar musuh di area.' },
  sengatan_petir: { name: 'Sengatan Petir', el: 'bolt', kind: 'bolt', mp: 8, cd: 2400, pow: 1.4, stat: 'mag', proj: 'p_bolt', status: 'stun', desc: 'Petir kecil yang menyetrum musuh.' },
  peluru_air: { name: 'Peluru Air', el: 'water', kind: 'bolt', mp: 7, cd: 2000, pow: 1.3, stat: 'mag', proj: 'p_water', count: 2, spread: 0.15, desc: 'Dua peluru air bertekanan tinggi.' },
  pusaran_air: { name: 'Pusaran Air', el: 'water', kind: 'zone', mp: 26, cd: 12000, pow: 2.6, stat: 'mag', r: 84, status: 'slow', desc: 'Pusaran air raksasa menenggelamkan musuh.' },
  tornado: { name: 'Tornado', el: 'wind', kind: 'nova', mp: 26, cd: 11000, pow: 2.5, stat: 'mag', r: 100, status: 'push', desc: 'Tornado mengamuk di sekitar pengguna.' },
  kulit_batu: { name: 'Kulit Batu', el: 'earth', kind: 'shield', mp: 14, cd: 14000, pow: 0.35, dur: 9000, desc: 'Kulit sekeras batu: kerusakan diterima tim -35%.' },
  gempa_bumi: { name: 'Gempa Bumi', el: 'earth', kind: 'nova', mp: 28, cd: 12000, pow: 2.8, stat: 'mag', r: 110, status: 'stun', desc: 'Tanah berguncang hebat, musuh pingsan.' },
  badai_salju: { name: 'Badai Salju', el: 'ice', kind: 'zone', mp: 28, cd: 12000, pow: 2.6, stat: 'mag', r: 86, status: 'freeze', desc: 'Badai salju membekukan area musuh.' },
  penghakiman: { name: 'Penghakiman Cahaya', el: 'holy', kind: 'bolt', mp: 28, cd: 11000, pow: 3.3, stat: 'mag', proj: 'p_holy', pierce: true, big: true, desc: 'Tombak cahaya raksasa menembus semua musuh.' },
  sabit_gelap: { name: 'Sabit Kegelapan', el: 'dark', kind: 'drain', mp: 6, cd: 4000, pow: 1.5, stat: 'mag', proj: 'p_dark', desc: 'Sabit bayangan yang mencuri mana musuh.' },
  lubang_hitam: { name: 'Lubang Hitam', el: 'dark', kind: 'zone', mp: 30, cd: 13000, pow: 2.9, stat: 'mag', r: 90, status: 'slow', desc: 'Pusaran gelap menyedot & melukai musuh.' },
};

// Tiap elemen punya 3 tingkat. Level elemen 1 -> skill 1, level 3 -> skill 2, level 5 -> skill 3.
export const ELEMENTS = {
  fire: { name: 'Api', skills: ['bola_api', 'dinding_api', 'hujan_meteor'] },
  bolt: { name: 'Listrik', skills: ['sengatan_petir', 'petir_berantai', 'badai_listrik'] },
  water: { name: 'Air', skills: ['peluru_air', 'gelombang_pasang', 'pusaran_air'] },
  wind: { name: 'Angin', skills: ['langkah_kilat', 'angin_puyuh', 'tornado'] },
  earth: { name: 'Tanah', skills: ['duri_bumi', 'kulit_batu', 'gempa_bumi'] },
  ice: { name: 'Es', skills: ['tombak_es', 'zirah_es', 'badai_salju'] },
  holy: { name: 'Cahaya', skills: ['cahaya_suci', 'perisai_cahaya', 'penghakiman'] },
  dark: { name: 'Bayangan', skills: ['sabit_gelap', 'rantai_bayangan', 'lubang_hitam'] },
};
export const ELEMENT_TIER = [1, 3, 5];
export const ELEMENT_MAX = 5;
export const MANA_MAX_TRAIN = 20;

// kurikulum akademi (urutan pelajaran ke-1, ke-2, ...)
export const MAGIC_CURRICULUM = ['bola_api', 'tombak_es', 'angin_puyuh', 'duri_bumi', 'perisai_cahaya', 'langkah_kilat', 'rantai_bayangan', 'hujan_meteor'];
export const SWORD_CURRICULUM = ['tebasan_ganda', 'tusukan_kilat', 'tebasan_bulan', 'pusaran_pedang', 'kuda_kuda', 'tebasan_naga'];
export const LIBRARY_BOOKS = ['pulih_ringan', 'cahaya_suci', 'kabut_racun'];
// guru: npc -> skill (syarat: jumlah hati dengan NPC tsb)
export const MASTERS = {
  sylvia: { skill: 'panah_cahaya', hearts: 3, game: 'archery' },
  freya: { skill: 'zirah_es', hearts: 3, game: 'duel' },
  rafael: { skill: 'gelombang_pasang', hearts: 3, game: 'rhythm' },
  kenji: { skill: 'iaido', hearts: 3, game: 'duel' },
  draco: { skill: 'raungan_naga', hearts: 2, game: 'mash' },
};

// kelas dihitung dari jumlah pelajaran sihir & pedang
export function classOf(hero) {
  const m = hero.studyMagic || 0;
  const s = hero.studySword || 0;
  let path = 'Murid Akademi';
  if (m >= 3 && s >= 3) path = 'Ksatria Sihir';
  else if (m >= 3) path = 'Penyihir';
  else if (s >= 3) path = 'Ksatria Pedang';
  else if (m + s === 0) path = 'Pendatang';
  const rank = ['', 'I', 'II', 'III', 'IV', 'V'][Math.min(5, Math.floor((m + s) / 2) + (m + s > 0 ? 1 : 0))] || '';
  return { path, rank, label: rank ? `${path} ${rank}` : path };
}

export function classBonus(hero) {
  const c = classOf(hero).path;
  if (c === 'Ksatria Sihir') return { atk: 1.12, mag: 1.12, def: 1.08 };
  if (c === 'Penyihir') return { atk: 1, mag: 1.2, def: 1 };
  if (c === 'Ksatria Pedang') return { atk: 1.2, mag: 1, def: 1.15 };
  return { atk: 1, mag: 1, def: 1 };
}
