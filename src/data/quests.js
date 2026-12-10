import { state, hasItem } from '../state.js';
import { NPCS } from './characters.js';
import { MONSTERS, ITEMS, CROWN_OF } from './items.js';

// ============================================================ MISI UTAMA
export const SEAL_KINGDOMS = ['E', 'F', 'A', 'H'];
export const SEAL_TASK = {
  E: { ruler: 'elowen', text: 'Bebaskan Benteng Lumut (Elvaria) dari Draknor', target: { fort: 'fort_E' }, done: () => !!state.forts.fort_E },
  F: { ruler: 'haldor', text: 'Kalahkan Cyclops Raksasa di Gua Kristal (Frostheim)', target: { door: 'dungeon_F' }, done: () => !!state.flags.bossF },
  A: { ruler: 'rashid', text: 'Kalahkan Cacing Pasir Raja di Piramida Pasir (Azura)', target: { door: 'dungeon_A' }, done: () => !!state.flags.bossA },
  H: { ruler: 'hayato', text: 'Kalahkan Kenji dalam duel di Dojo Pedang (Hinomoto)', target: { npc: 'kenji' }, done: () => !!state.flags.kenjiDuel },
};
export const KNAME = { S: 'Solaria', E: 'Elvaria', F: 'Frostheim', A: 'Azura', H: 'Hinomoto', D: 'Draknor', M: 'Morgana', W: 'Lembah Naga', T: 'Tundra Salju', C: 'Akademi', P: 'Taman Raya', L: 'Lautan Biru', G: 'Gurun Luas', R: 'Hutan Raya' };

// objektif misi utama saat ini: { chapter, title, text, target }
export function mainObjective() {
  const f = state.flags;
  switch (f.main) {
    case 0:
      return { chapter: 1, title: 'Tiba di Arcadia', text: `Tolong Kapten Aria! Kalahkan goblin di padang (${Math.min(3, f.introKills || 0)}/3)`, target: { spot: 'arrival', dy: -6 } };
    case 1:
      return { chapter: 1, title: 'Istana Solaria', text: 'Ikuti Kapten Aria ke Istana Solaria (kota di timur laut padang)', target: { door: 'castle_S' } };
    case 2:
      return { chapter: 1, title: 'Akademi Kerajaan', text: 'Daftar ke Akademi Kerajaan (wilayah Akademi, timur laut Solaria)', target: { door: 'academy_1' } };
    case 3:
      return { chapter: 1, title: 'Hari Pertama Sekolah', text: `Ikuti 2 pelajaran di Akademi: Sihir (Prof. Selene) atau Pedang (Guru Garret) (${Math.min(2, state.stats.lessons)}/2)`, target: { npc: state.stats.lessons % 2 ? 'garret' : 'selene' } };
    case 4:
      return { chapter: 1, title: 'Ujian Akademi', text: 'Ujian praktik: temui Guru Garret untuk duel latihan', target: { npc: 'garret' } };
    case 5:
      return { chapter: 2, title: 'Bayang Draknor', text: 'Rebut kembali Benteng Fajar (tenggara Solaria) dari pasukan Draknor!', target: { fort: 'fort_S' } };
    case 6: {
      const n = SEAL_KINGDOMS.filter((k) => state.seals[k] === 'given').length;
      const k = nextSealKingdom();
      const sk = state.seals[k];
      const task = SEAL_TASK[k];
      if (!sk) return { chapter: 2, title: 'Aliansi Tujuh Kerajaan', text: `Kumpulkan Segel Kerajaan (${n}/4). Temui penguasa ${KNAME[k]} di istananya`, target: { door: `castle_${k}` } };
      if (!task.done()) return { chapter: 2, title: 'Aliansi Tujuh Kerajaan', text: `(${n}/4) ${task.text}`, target: task.target };
      return { chapter: 2, title: 'Aliansi Tujuh Kerajaan', text: `(${n}/4) Laporkan ke ${NPCS[task.ruler].name} untuk menerima segel`, target: { door: `castle_${k}` } };
    }
    case 7:
      return { chapter: 2, title: 'Aliansi Terbentuk', text: 'Bawa 4 segel kepada Raja Aldric di Istana Solaria', target: { door: 'castle_S' } };
    case 8:
      return { chapter: 3, title: 'Perang Draknor', text: 'Kalahkan Naga Merah Ignis di Gerbang Draknor (utara Hinomoto)', target: { spot: 'dragon_gate' } };
    case 9:
      return { chapter: 3, title: 'Benteng Hitam', text: 'Serbu Benteng Hitam di kota Draknor dan kalahkan Raja Malgrave!', target: { door: 'castle_D' } };
    case 10:
      return { chapter: 4, title: 'Pesta Kemenangan', text: 'Kembali ke Istana Solaria untuk pesta kemenangan', target: { door: 'castle_S' } };
    case 11:
      return { chapter: 4, title: 'Kekuatan Hana', text: `Giri diculik! Asah kekuatan: pelajari 2 skill baru (${Math.min(2, f.learnedAfter || 0)}/2). Akademi, perpustakaan, atau guru di kerajaan lain.`, target: { door: 'academy_1' } };
    case 12: {
      const n = ['tower1', 'tower2', 'tower3'].filter((t) => state.towers[t]).length;
      const next = ['tower1', 'tower2', 'tower3'].find((t) => !state.towers[t]);
      return { chapter: 4, title: 'Tiga Menara Penyihir', text: `Hancurkan Segel Menara Penyihir di Morgana (${n}/3)`, target: { spot: next } };
    }
    case 13:
      return { chapter: 4, title: 'Selamatkan Giri', text: `Masuk Kastil Morgana dan selamatkan Giri! (Ikatan Rhea: ${state.rheaBond}/10)`, target: { door: 'castle_M' } };
    default:
      return { chapter: 5, title: 'Petualangan Bebas', text: state.flags.ending === 1 ? 'Arcadia damai. Selesaikan misi, kumpulkan 7 Mahkota Kuno, dan jelajahi 100%!' : 'Petualangan berlanjut...', target: null };
  }
}

export function nextSealKingdom() {
  // utamakan kerajaan yang tugasnya sedang berjalan
  const order = SEAL_KINGDOMS.filter((k) => state.seals[k] !== 'given');
  const inProgress = order.find((k) => state.seals[k] === 'asked');
  return inProgress || order[0] || 'E';
}

// ============================================================ MISI SAMPINGAN (side) + misi peran (role)
// step: { t: 'talk'|'kill'|'collect'|'deliver'|'game'|'visit'|'count', ... , text }
const Q = (id, title, giver, k, steps, reward, extra = {}) => ({ id, title, giver, k, steps, reward, cat: 'side', ...extra });
export const SIDE = [
  // ---------------- wilayah baru
  Q('s_kite', 'Layangan Tersangkut', 'timo', 'P', [{ t: 'game', npc: 'timo', game: { type: 'catch', title: 'TANGKAP LAYANGAN TIMO' }, text: 'Bantu Timo menangkap layangannya (Taman Raya)' }], { gold: 60, item: ['kue', 2], hearts: { timo: 2 } }),
  Q('s_eskrim', 'Es Krim untuk Prof. Rowena', 'bella', 'P', [{ t: 'deliver', item: 'kue', npc: 'rowena', text: 'Bawakan 1 Kue untuk Prof. Rowena (Lapangan Latihan Mana Akademi)' }], { gold: 50, hearts: { bella: 1, rowena: 2 } }),
  Q('s_atap', 'Rahasia Atap Akademi', 'felix', 'C', [{ t: 'visit', room: 'academy_roof', text: 'Naik tangga sampai ke Atap Akademi' }, { t: 'talk', npc: 'felix', text: 'Lapor ke Felix' }], { gold: 80, item: ['coklat', 2], hearts: { felix: 2 } }),
  Q('s_dante', 'Tantangan Dante', 'dante', 'C', [{ t: 'game', npc: 'dante', game: { type: 'duel', title: 'DUEL MELAWAN DANTE', rounds: 5, need: 3, speed: 1.15 }, text: 'Kalahkan Dante dalam duel' }], { gold: 90, item: ['ramuanHP2', 1], hearts: { dante: 2 } }),
  Q('s_buku', 'Buku Terlambat', 'oswin', 'C', [{ t: 'deliver', item: 'buku', npc: 'mei', text: 'Antar buku dari Pustakawan Oswin ke Mei (Perpustakaan Besar)' }], { gold: 40, hearts: { oswin: 1, mei: 2 } }),
  Q('s_karavan', 'Karavan Diserang', 'khalid', 'G', [{ t: 'kill', mon: 'sandworm', n: 4, text: 'Kalahkan 4 Cacing Pasir di Gurun Luas' }, { t: 'talk', npc: 'khalid', text: 'Lapor ke Khalid (karavan)' }], { gold: 160, item: ['mutiara', 2], hearts: { khalid: 2 } }),
  Q('s_harta', 'Peta Harta Rami', 'rami', 'G', [{ t: 'count', stat: 'chests', n: 25, text: 'Buka 25 peti harta di seluruh Arcadia' }, { t: 'talk', npc: 'rami', text: 'Kembali ke Rami (reruntuhan gurun)' }], { gold: 250, item: ['cincin', 1], hearts: { rami: 2 } }),
  Q('s_hutan', 'Penjaga Hutan Raya', 'robin', 'R', [{ t: 'kill', mon: 'ogre', n: 4, text: 'Usir 4 Ogre dari Hutan Raya' }, { t: 'talk', npc: 'robin', text: 'Lapor ke Robin' }], { gold: 150, item: ['bulu', 3], hearts: { robin: 2 } }),
  Q('s_ikanes', 'Ikan Danau Beku', 'sven', 'T', [{ t: 'game', npc: 'sven', game: { type: 'fishing', title: 'MEMANCING DI DANAU ES' }, text: 'Memancing bersama Sven di danau beku' }], { gold: 80, item: ['ikan', 3], hearts: { sven: 2 } }),
  Q('s_serigala', 'Serigala Tundra', 'ingrid', 'T', [{ t: 'kill', mon: 'icewolf', n: 5, text: 'Kalahkan 5 Serigala Es di Tundra' }, { t: 'talk', npc: 'ingrid', text: 'Lapor ke Ingrid' }], { gold: 150, item: ['ramuanMP', 2], hearts: { ingrid: 2 } }),
  Q('s_mutiara', 'Mutiara Pelangi', 'kerang', 'L', [{ t: 'collect', item: 'mutiara', n: 3, text: 'Kumpulkan 3 Mutiara' }, { t: 'talk', npc: 'kerang', text: 'Bawa ke Nyonya Kerang (Pulau Kerang)' }], { gold: 200, item: ['kalung', 2], hearts: { kerang: 2 } }),
  Q('s_mercu', 'Lampu Mercusuar', 'mercu', 'L', [{ t: 'deliver', item: 'kristal', npc: 'mercu', text: 'Bawakan 1 Kristal Mana untuk lampu mercusuar' }], { gold: 120, hearts: { mercu: 2 } }),
  Q('s_roti', 'Roti untuk Pak Hugo', 'marta', 'S', [{ t: 'deliver', item: 'roti', npc: 'hugo', give: true, text: 'Antar Roti Hangat dari Nenek Marta ke Pak Hugo (ladang selatan kota)' }], { gold: 40, hearts: { marta: 1, hugo: 1 } }),
  Q('s_goblin', 'Goblin Pencuri Gandum', 'hugo', 'S', [{ t: 'kill', mon: 'goblin', n: 5, text: 'Kalahkan 5 Goblin' }, { t: 'talk', npc: 'hugo', text: 'Lapor ke Pak Hugo' }], { gold: 70, item: ['daging', 2] }),
  Q('s_bunga', 'Bunga untuk Sang Putri', 'rosa', 'S', [{ t: 'deliver', item: 'bunga', npc: 'lumina', give: true, text: 'Berikan buket bunga dari Rosa kepada Putri Lumina (Istana Solaria)' }], { gold: 30, hearts: { rosa: 1, lumina: 2 } }),
  Q('s_mira', 'EKSPLOSI!', 'mira', 'S', [{ t: 'game', npc: 'mira', game: { type: 'reaction', title: 'TANGKAP MIRA YANG PINGSAN' }, text: 'Bantu Mira: tangkap dia saat pingsan setelah ledakan!' }], { gold: 50, item: ['kristal', 2], hearts: { mira: 2 } }),
  Q('s_herbal', 'Herbal untuk Ivy', 'ivy', 'E', [{ t: 'collect', item: 'herbal', n: 5, text: 'Kumpulkan 5 Daun Herbal (dari slime / semak)' }, { t: 'talk', npc: 'ivy', text: 'Bawa ke Ivy' }], { item: ['ramuanHP2', 2], hearts: { ivy: 2 } }),
  Q('s_wyvern', 'Kadal Terbang Nakal', 'faelan', 'E', [{ t: 'kill', mon: 'wyvern', n: 4, text: 'Kalahkan 4 Kadal Terbang' }, { t: 'talk', npc: 'faelan', text: 'Lapor ke Faelan' }], { gold: 120, item: ['bulu', 3] }),
  Q('s_pixie', 'Kue untuk Peri', 'pixie', 'E', [{ t: 'deliver', item: 'kue', npc: 'pixie', text: 'Bawakan Kue Madu untuk Pixie' }], { hint: 'h_sword', hearts: { pixie: 2 } }),
  Q('s_wolf', 'Kawanan Serigala Es', 'sigrid', 'F', [{ t: 'kill', mon: 'icewolf', n: 6, text: 'Kalahkan 6 Serigala Es' }, { t: 'talk', npc: 'sigrid', text: 'Lapor ke Sigrid' }], { gold: 150, outfit: 'musim' }),
  Q('s_soup', 'Bahan Sup Hangat', 'yrsa', 'F', [{ t: 'collect', item: 'daging', n: 3, text: 'Kumpulkan 3 Daging Panggang' }, { t: 'talk', npc: 'yrsa', text: 'Bawa ke Yrsa' }], { item: ['sup', 4], hearts: { yrsa: 2 } }),
  Q('s_eirik', 'Lagu Para Pahlawan', 'eirik', 'F', [{ t: 'game', npc: 'eirik', game: { type: 'rhythm', title: 'BERNYANYI BERSAMA EIRIK' }, text: 'Bernyanyi bersama Eirik' }], { gold: 60, item: ['buku', 1], hearts: { eirik: 2 } }),
  Q('s_fish', 'Ikan Terbesar', 'bahri', 'A', [{ t: 'game', npc: 'bahri', game: { type: 'fishing', title: 'MEMANCING DI DERMAGA' }, text: 'Pancing ikan bersama Pak Bahri' }], { item: ['ikan', 3], key: 'pancing', hearts: { bahri: 1 } }),
  Q('s_pearl', 'Mutiara untuk Zara', 'zara', 'A', [{ t: 'collect', item: 'mutiara', n: 2, text: 'Kumpulkan 2 Mutiara (peti harta / cacing pasir)' }, { t: 'talk', npc: 'zara', text: 'Bawa ke Zara' }], { item: ['kalung', 1], hearts: { zara: 2 } }),
  Q('s_cat', 'Kucing yang Bicara', 'coral', 'A', [{ t: 'visit', egg: 'cat', text: 'Temukan kucing oren yang katanya bisa bicara (dermaga Azura)' }, { t: 'talk', npc: 'coral', text: 'Ceritakan ke Coral' }], { gold: 80 }),
  Q('s_tea', 'Teh untuk Biksu', 'ume', 'H', [{ t: 'deliver', item: 'teh', npc: 'ryu', give: true, text: 'Antar Teh Hijau dari Nenek Ume ke Biksu Ryu (alun-alun)' }], { item: ['onigiri', 3], hearts: { ume: 1, ryu: 1 } }),
  Q('s_imp', 'Imp di Hutan Bambu', 'kaede', 'H', [{ t: 'kill', mon: 'imp', n: 5, text: 'Kalahkan 5 Imp' }, { t: 'talk', npc: 'kaede', text: 'Lapor ke Kaede' }], { gold: 200 }),
  Q('s_kitsu', 'Teka-teki Rubah', 'kitsu', 'H', [{ t: 'game', npc: 'kitsu', game: { type: 'guess', title: 'TEBAK EKOR KITSU', max: 9 }, text: 'Tebak jumlah ekor Kitsu' }], { item: ['bunga', 2], hints: ['h_crownH'], hearts: { kitsu: 2 } }),
  Q('s_rebel', 'Pemberontakan Draknor', 'nyx', 'D', [{ t: 'kill', mon: 'soldier', n: 8, text: 'Kalahkan 8 Prajurit Draknor yang tersisa' }, { t: 'talk', npc: 'nyx', text: 'Lapor ke Nyx' }], { gold: 300 }),
  Q('s_tomb', 'Makam yang Berisik', 'mort', 'M', [{ t: 'visit', room: 'dungeon_M', text: 'Periksa Makam Tua' }, { t: 'talk', npc: 'mort', text: 'Lapor ke Pak Mort' }], { gold: 250 }),
  Q('s_kenta', 'Jalan Pulang?', 'kenta', 'W', [{ t: 'visit', egg: 'truck', text: 'Periksa truk misterius di Lembah Naga' }, { t: 'talk', npc: 'kenta', text: 'Kembali ke Kenta' }], { gold: 100, item: ['onigiri', 2] }),
  Q('s_ogre', 'Gorm Butuh Bantuan', 'gorm', 'W', [{ t: 'kill', mon: 'ogre', n: 3, text: 'Kalahkan 3 Ogre' }, { t: 'talk', npc: 'gorm', text: 'Lapor ke Gorm' }], { gold: 250, item: ['daging', 3] }),
  // ---- misi peran (Jalan Hidup)
  Q('r_hero', 'Sumpah Pahlawan', 'aria', 'S', [{ t: 'kill', mon: 'soldier', n: 6, text: 'Kalahkan 6 Prajurit Draknor' }, { t: 'talk', npc: 'aria', text: 'Lapor ke Kapten Aria' }], { gold: 300, item: ['ramuanHP2', 2] }, { role: 'pahlawan', cat: 'role' }),
  Q('r_adv', 'Pemburu Harta', 'mina', 'S', [{ t: 'count', stat: 'chests', n: 10, text: 'Buka 10 peti harta' }, { t: 'talk', npc: 'mina', text: 'Lapor ke Mina (Guild)' }], { gold: 300, gp: 40 }, { role: 'petualang', cat: 'role' }),
  Q('r_folk', 'Hidup Sederhana', 'hugo', 'S', [{ t: 'game', npc: 'hugo', game: { type: 'catch', title: 'PANEN GANDUM' }, text: 'Bantu Pak Hugo panen' }, { t: 'deliver', item: 'roti', npc: 'marta', text: 'Bawakan roti ke Nenek Marta' }], { gold: 220, item: ['kue', 3] }, { role: 'rakyat', cat: 'role' }),
  Q('r_villain', 'Tangan Panjang', 'pip', 'S', [{ t: 'count', stat: 'pickpocket', n: 3, text: 'Copet 3 warga tanpa ketahuan' }, { t: 'talk', npc: 'pip', text: 'Kembali ke Pip' }], { gold: 250 }, { role: 'penjahat', cat: 'role' }),
  Q('r_king', 'Takhta Rakyat', 'aldric', 'S', [{ t: 'count', stat: 'forts', n: 3, text: 'Rebut 3 benteng dari Draknor' }, { t: 'talk', npc: 'aldric', text: 'Lapor ke Raja Aldric' }], { gold: 500, outfit: 'bangsawan' }, { role: 'raja', cat: 'role' }),
];
export const SIDE_BY_ID = Object.fromEntries(SIDE.map((q) => [q.id, q]));

export function sideAvailable(q) {
  if (q.role && state.flags.role !== q.role) return false;
  if (q.k === 'D' && state.flags.main < 10) return false;
  if (q.k === 'M' && state.flags.main < 11) return false;
  if (q.giver === 'aldric' && state.flags.main < 2) return false;
  if (q.k === 'C' && state.flags.main < 3) return false;
  if (q.k === 'L' && !state.flags.ship) return false;
  return true;
}

export function stepText(q, st) {
  const s = q.steps[st.step];
  if (!s) return 'Selesai';
  if (s.t === 'kill') return `${s.text} (${Math.min(s.n, st.n || 0)}/${s.n})`;
  if (s.t === 'collect') return `${s.text} (${Math.min(s.n, state.inv[s.item] || 0)}/${s.n})`;
  if (s.t === 'count') return `${s.text} (${Math.min(s.n, countStat(s.stat))}/${s.n})`;
  return s.text;
}

export function countStat(stat) {
  if (stat === 'forts') return Object.keys(state.forts).length;
  return state.stats[stat] || 0;
}

// ============================================================ MISI WARGA (harian, dibuat otomatis)
export function npcRequest(id) {
  const n = NPCS[id];
  if (!n || !n.likes?.length || n.enemy || n.royal) return null;
  const seed = (state.day * 31 + id.length * 7 + id.charCodeAt(0)) % 3;
  if (seed === 0) {
    const item = n.likes[state.day % n.likes.length];
    if (!ITEMS[item] || ITEMS[item].type === 'key') return null;
    return { id: `w_${id}`, title: `Permintaan ${n.name}`, giver: id, k: n.k, cat: 'npc', steps: [{ t: 'deliver', item, npc: id, text: `Bawakan ${ITEMS[item].name} untuk ${n.name}` }], reward: { gold: 25 + ITEMS[item].price, hearts: { [id]: 1 } } };
  }
  if (seed === 1) {
    const pool = { S: 'slime', E: 'slime2', F: 'icewolf', A: 'sandworm', H: 'imp', D: 'soldier', M: 'bat', W: 'wyvern' };
    const mon = pool[n.k] || 'slime';
    return { id: `w_${id}`, title: `Permintaan ${n.name}`, giver: id, k: n.k, cat: 'npc', steps: [{ t: 'kill', mon, n: 4, text: `Kalahkan 4 ${MONSTERS[mon].name}` }, { t: 'talk', npc: id, text: `Lapor ke ${n.name}` }], reward: { gold: 60, hearts: { [id]: 1 } } };
  }
  return { id: `w_${id}`, title: `Ajakan ${n.name}`, giver: id, k: n.k, cat: 'npc', steps: [{ t: 'game', npc: id, game: { type: n.game || 'rps', title: `MAIN BERSAMA ${n.name.toUpperCase()}` }, text: `Main ${n.game || 'suit'} bersama ${n.name}` }], reward: { gold: 40, hearts: { [id]: 2 } } };
}

// ============================================================ BURUAN GUILD (harian)
const BOUNTY_MON = { S: ['slime', 'goblin'], E: ['slime2', 'wyvern', 'goblin'], F: ['icewolf', 'skeleton', 'cyclops'], A: ['sandworm', 'skelarcher'], H: ['imp', 'skeleton', 'wyvern'], D: ['soldier', 'ogre'], M: ['bat', 'wisp', 'imp'], W: ['ogre', 'cyclops', 'wyvern'] };
export function makeBounties() {
  const ks = Object.keys(BOUNTY_MON).filter((k) => state.discovered.includes(k) || k === 'S');
  const out = [];
  for (let i = 0; i < 3; i++) {
    const k = ks[(state.day + i * 3) % ks.length];
    const mons = BOUNTY_MON[k];
    const mon = mons[(state.day + i) % mons.length];
    const n = 3 + ((state.day + i) % 4);
    const lv = MONSTERS[mon].exp;
    out.push({ id: `b${i}`, title: `Buruan: ${MONSTERS[mon].name}`, k, cat: 'guild', steps: [{ t: 'kill', mon, n, text: `Kalahkan ${n} ${MONSTERS[mon].name} (${KNAME[k]})` }], reward: { gold: 30 + n * lv, gp: 6 + n * 2 } });
  }
  return out;
}
export const GUILD_RANKS = [['F', 0], ['E', 30], ['D', 80], ['C', 160], ['B', 280], ['A', 450], ['S', 700]];
export function guildRank(gp) {
  let r = 'F';
  GUILD_RANKS.forEach(([n, p]) => {
    if (gp >= p) r = n;
  });
  return r;
}
export const GUILD_NAMES = ['Tujuh Bintang', 'Pedang Fajar', 'Sayap Arcadia', 'Rune Kronos', 'Serigala Perak', 'Naga Biru', 'Kompas Emas', 'Pita Merah', 'Cahaya Bulan', 'REWIRE'];

// ============================================================ MISI RAHASIA (dari obrolan warga)
export const HIDDEN = {
  crowns: { title: 'Tujuh Mahkota Kuno', desc: 'Legenda: tujuh mahkota tersembunyi di tujuh kerajaan. Jika disatukan di altar kuno, rahasia Arcadia akan terungkap.' },
  egg: { title: 'Telur yang Ditinggalkan', desc: 'Ada telur naga yatim di Sarang Naga (tenggara Lembah Naga). Rawat sampai menetas!' },
  sword: { title: 'Pedang dalam Batu', desc: 'Pedang legendaris tertancap di lembah tersembunyi timur Elvaria. Hanya pahlawan level 15 ke atas yang bisa mencabutnya.' },
};
export const HINT_TEXT = {
  h_crownS: 'Mahkota Solaria: kilauan emas di dekat danau timur laut Solaria.',
  h_altar: 'Altar Mahkota: reruntuhan kuno di pojok barat laut Solaria.',
  h_crownE: 'Mahkota Elvaria: pojok barat daya Elvaria, dekat kolam kecil.',
  h_sword: 'Pedang dalam Batu: lembah tersembunyi di timur Elvaria, dikelilingi pohon raksasa. Masuk lewat celah di sisi barat.',
  h_crownF: 'Mahkota Frostheim: tebing timur laut Frostheim, dekat perbatasan Draknor.',
  h_crownA: 'Mahkota Azura: ujung barat pantai Azura.',
  h_crownH: 'Mahkota Hinomoto: pojok tenggara Hinomoto.',
  h_crownD: 'Mahkota Draknor: pojok timur laut Draknor.',
  h_crownM: 'Mahkota Morgana: pojok barat laut Morgana.',
  h_egg: 'Telur Naga: di bagian terdalam Sarang Naga (tenggara Lembah Naga).',
};
export const HINT_CROWN = { h_crownS: 'S', h_crownE: 'E', h_crownF: 'F', h_crownA: 'A', h_crownH: 'H', h_crownD: 'D', h_crownM: 'M' };

// pasangan warga yang bergosip (berdiri berdekatan). hint = petunjuk misi rahasia
export const GOSSIP = [
  { a: 'marta', b: 'rosa', hint: 'h_crownS', lines: [['rosa', 'Nek, aku lihat kilauan emas di dekat danau timur laut!'], ['marta', 'Mungkin itu Mahkota Solaria dari legenda tujuh mahkota...'], ['rosa', 'Tujuh mahkota? Ada tujuh?!'], ['marta', 'Satu di setiap kerajaan. Kata orang, disatukan di altar kuno.']] },
  { a: 'pip', b: 'marta', hint: 'h_altar', lines: [['pip', 'Nek, kakek dulu jaga reruntuhan apa sih?'], ['marta', 'Altar kuno di pojok barat laut Solaria. Ada tujuh lubang berbentuk mahkota.'], ['pip', 'Seram! Tapi keren!']] },
  { a: 'elric', b: 'pixie', hint: 'h_crownE', lines: [['pixie', 'Elric! Aku menemukan mahkota di pojok barat daya, dekat kolam!'], ['elric', 'Jangan dimainkan, Pixie. Itu pusaka kuno.'], ['pixie', 'Hihi, aku tinggalkan di sana kok!']] },
  { a: 'elric', b: 'pixie', hint: 'h_sword', lines: [['elric', 'Kau tahu legenda pedang dalam batu di timur?'], ['pixie', 'Lembah rahasia yang dikelilingi pohon raksasa! Masuknya dari celah barat!'], ['elric', 'Hanya pahlawan kuat yang bisa mencabutnya. Level 15, kata tetua.']] },
  { a: 'bjorn', b: 'eirik', hint: 'h_crownF', lines: [['eirik', 'Bjorn, kau lihat cahaya emas di tebing timur laut kemarin?'], ['bjorn', 'Dekat perbatasan Draknor? Aku kira itu mata naga!'], ['eirik', 'Itu mahkota, bodoh. Akan kujadikan lagu.']] },
  { a: 'layla', b: 'finn', hint: 'h_crownA', lines: [['finn', 'Kak Layla, benar ada batu berkilau di ujung barat pantai?'], ['layla', 'Bukan batu, Finn. Bentuknya seperti mahkota kecil.'], ['finn', 'Mahkota?! Aku mau jadi raja bajak laut!']] },
  { a: 'ryu', b: 'kaede', hint: 'h_crownH', lines: [['ryu', 'Kaede, kau mengawasi pojok tenggara lagi?'], ['kaede', '...Ada mahkota tua di sana. Jangan beri tahu siapa pun.'], ['ryu', 'Tenang. Aku hanya bicara pada angin.']] },
  { a: 'nyx', b: 'grak', hint: 'h_crownD', lines: [['grak', 'Nyx, cahaya di pojok timur laut itu apa?'], ['nyx', 'Mahkota Draknor yang asli. Malgrave menyembunyikannya karena takut.'], ['grak', 'Biar para pahlawan yang mengambilnya.']] },
  { a: 'hex', b: 'mort', hint: 'h_crownM', lines: [['mort', 'Hex! Aku ingat! Mahkota itu di pojok barat laut Morgana!'], ['hex', 'Pak Mort, itu yang keseratus kalinya.'], ['mort', 'Kali ini aku yakin!']] },
  { a: 'draco', b: 'kenta', hint: 'h_egg', lines: [['kenta', 'Draco, telur naga itu masih di Sarang Naga?'], ['draco', 'Di bagian terdalam. Induknya tidak kembali.'], ['kenta', 'Kasihan... Kalau dirawat dan ditidurkan beberapa malam, menetas tidak?'], ['draco', 'Bisa. Asal dijaga hangat.']] },
  { a: 'gorm', b: 'elara', lines: [['gorm', 'Elara, Gorm lapar.'], ['elara', 'Kau baru makan lima menit lalu.'], ['gorm', 'Itu lima menit LALU.']] },
  { a: 'pip', b: 'rosa', lines: [['pip', 'Kak Rosa, katanya pahlawan dari langit itu pacaran!'], ['rosa', 'Giri dan Hana? Manis sekali!'], ['pip', 'Tapi murid pindahan berambut pink selalu memandangi Giri...']] },
];

// ============================================================ HADIAH MISI
export function rewardText(r) {
  const out = [];
  if (r.gold) out.push(`${r.gold} koin`);
  if (r.item) out.push(`${ITEMS[r.item[0]]?.name} x${r.item[1]}`);
  if (r.key) out.push(ITEMS[r.key]?.name);
  if (r.outfit) out.push('pakaian baru');
  if (r.gp) out.push(`${r.gp} poin guild`);
  if (r.hint || r.hints) out.push('petunjuk rahasia');
  return out.join(', ');
}

export { CROWN_OF, hasItem };
