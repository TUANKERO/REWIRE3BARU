import { HEROES, HERO_ORDER } from './data/characters.js';
import { WEAPONS, OUTFITS, ITEMS } from './data/items.js';
import { SKILLS, classBonus } from './data/skills.js';
import { SPOTS } from './data/map.js';

// Status permainan REWIRE 3 (disimpan di localStorage).
export const SAVE_KEY = 'rewire3_save_v1';
export const ENDINGS_KEY = 'rewire3_endings';
export const MAX_LEVEL = 40;

function newHero(id, lvl = 1) {
  const h = HEROES[id];
  const hero = {
    lvl, exp: 0, hp: 1, mp: 1, alive: true,
    weapon: h.weapon, wlvl: 0, outfit: 'default',
    skills: [...h.innate], equip: [...h.innate, null, null].slice(0, 4),
    studyMagic: 0, studySword: 0, manaTrain: 0, elem: {},
  };
  const st = heroStatsRaw(id, hero);
  hero.hp = st.maxHp;
  hero.mp = st.maxMp;
  return hero;
}

export function defaultState() {
  const heroes = {};
  HERO_ORDER.forEach((id) => (heroes[id] = newHero(id)));
  return {
    version: 1,
    day: 1,
    minutes: 8 * 60,
    gold: 120,
    pos: { ...posOf(SPOTS.arrival) },
    facing: 'up',
    active: 'giri',
    team: ['giri', 'hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'],
    heroes,
    inv: { ramuanHP: 3, roti: 2 },
    weaponsOwned: ['pedangBesi', 'tongkatKayu', 'paluBumi', 'busurElf'],
    outfitsOwned: ['default'],
    flags: { main: 0, role: null },
    seals: {},
    towers: {},
    forts: {},
    chests: {},
    waystones: {},
    cells: {},
    discovered: [],
    roomsVisited: [],
    rel: {},
    hanaHearts: 0,
    rheaBond: 0,
    quests: {},
    tracked: { cat: 'main', id: 'main' },
    daily: { day: 0 },
    spouse: null,
    sailing: false,
    guild: { joined: false, name: null, gp: 0, members: [], companion: null, expedition: null },
    secret: { hints: [], crowns: [], egg: null, sword: false, petOut: false },
    eggs: [],
    kills: {},
    stats: { kills: 0, chests: 0, dates: 0, lessons: 0 },
    flying: false,
    transformedUntil: 0,
  };
}

function posOf(s) {
  return { x: s[0], y: s[1] };
}

export let state = defaultState();

export function newGame() {
  state = defaultState();
  return state;
}

export function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

export function hasSave() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch (e) {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    const base = defaultState();
    state = { ...base, ...data };
    ['flags', 'guild', 'secret', 'stats', 'daily'].forEach((k) => (state[k] = { ...base[k], ...(data[k] || {}) }));
    HERO_ORDER.forEach((id) => (state.heroes[id] = { ...base.heroes[id], ...(data.heroes?.[id] || {}) }));
    return true;
  } catch (e) {
    console.warn('gagal memuat', e);
    return false;
  }
}

// mutasi objek state lewat referensi bersama: modul lain selalu memakai `state` terbaru
export function setState(s) {
  state = s;
}

// ---------------------------------------------------------------- statistik karakter
function heroStatsRaw(id, h) {
  const b = HEROES[id];
  const L = h.lvl - 1;
  const wp = WEAPONS[h.weapon] || WEAPONS.pedangBesi;
  const of = OUTFITS[h.outfit] || OUTFITS.default;
  const cb = classBonus(h);
  const wpow = wp.power + (h.wlvl || 0) * 3;
  return {
    maxHp: Math.round(b.hp + L * (b.hp / 10 + 4)),
    maxMp: Math.round(b.mp + L * (b.mp / 14 + 2) + (h.manaTrain || 0) * 4),
    atk: Math.round((b.atk + L * 2 + (wp.stat === 'atk' ? wpow : 0) + (of.atk || 0)) * cb.atk),
    mag: Math.round((b.mag + L * 2 + (wp.stat === 'mag' ? wpow : 0) + (of.mag || 0) + Object.values(h.elem || {}).reduce((a, v) => a + v, 0)) * cb.mag),
    def: Math.round((b.def + L * 1.2 + (of.def || 0)) * cb.def),
    weapon: wp,
  };
}

export function heroStats(id) {
  return heroStatsRaw(id, state.heroes[id]);
}

export function expNeed(lvl) {
  return Math.round(24 + lvl * lvl * 9);
}

// EXP dibagi ke semua anggota tim yang hidup. Mengembalikan daftar yang naik level.
export function gainExp(n) {
  const ups = [];
  state.team.forEach((id) => {
    const h = state.heroes[id];
    if (!h.alive) return;
    h.exp += n;
    while (h.lvl < MAX_LEVEL && h.exp >= expNeed(h.lvl)) {
      h.exp -= expNeed(h.lvl);
      h.lvl += 1;
      const st = heroStats(id);
      h.hp = st.maxHp;
      h.mp = st.maxMp;
      ups.push(id);
    }
  });
  return ups;
}

export function teamLevel() {
  const ls = state.team.map((id) => state.heroes[id].lvl);
  return Math.round(ls.reduce((a, b) => a + b, 0) / Math.max(1, ls.length));
}

export function aliveTeam() {
  return state.team.filter((id) => state.heroes[id].alive);
}

export function healTeam(frac = 1, revive = false) {
  state.team.forEach((id) => {
    const h = state.heroes[id];
    const st = heroStats(id);
    if (!h.alive && !revive) return;
    if (!h.alive) h.alive = true;
    h.hp = Math.min(st.maxHp, Math.max(h.hp, 0) + Math.round(st.maxHp * frac));
    h.mp = Math.min(st.maxMp, h.mp + Math.round(st.maxMp * frac));
  });
}

export function learnSkill(id, skill) {
  const h = state.heroes[id];
  if (!SKILLS[skill] || h.skills.includes(skill)) return false;
  h.skills.push(skill);
  const free = h.equip.indexOf(null);
  if (free >= 0) h.equip[free] = skill;
  return true;
}

// ---------------------------------------------------------------- tas
export function addItem(id, n = 1) {
  if (!ITEMS[id]) return;
  state.inv[id] = (state.inv[id] || 0) + n;
}
export function hasItem(id, n = 1) {
  return (state.inv[id] || 0) >= n;
}
export function removeItem(id, n = 1) {
  if (!hasItem(id, n)) return false;
  state.inv[id] -= n;
  if (state.inv[id] <= 0) delete state.inv[id];
  return true;
}

// ---------------------------------------------------------------- relasi NPC
export function rel(id) {
  if (!state.rel[id]) state.rel[id] = { hearts: 0, xp: 0, talkDay: 0, giftDay: 0, playDay: 0, dates: 0, lover: false, guild: false };
  return state.rel[id];
}
// tambah poin pertemanan (5 poin = 1 hati, maks 10 hati)
export function addFriend(id, pts) {
  const r = rel(id);
  const before = r.hearts;
  r.xp += pts;
  while (r.xp >= 5 && r.hearts < 10) {
    r.xp -= 5;
    r.hearts += 1;
  }
  if (r.hearts >= 10) r.xp = 0;
  return r.hearts - before;
}

// ---------------------------------------------------------------- eksplorasi
export function markCell(region, cell) {
  const arr = state.cells[region] || (state.cells[region] = []);
  if (!arr.includes(cell)) {
    arr.push(cell);
    return true;
  }
  return false;
}

export function endingsSeen() {
  try {
    return JSON.parse(localStorage.getItem(ENDINGS_KEY) || '[]');
  } catch (e) {
    return [];
  }
}
export function markEnding(n) {
  const s = endingsSeen();
  if (!s.includes(n)) s.push(n);
  try {
    localStorage.setItem(ENDINGS_KEY, JSON.stringify(s));
  } catch (e) {
    /* abaikan */
  }
}

export function timeText() {
  const h = Math.floor(state.minutes / 60) % 24;
  const m = Math.floor(state.minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function isNight() {
  return state.minutes >= 19 * 60 || state.minutes < 5 * 60;
}

export const ROLES = {
  pahlawan: { name: 'Pahlawan', desc: 'Kerusakan +20% melawan pasukan Draknor. Warga lebih cepat akrab (+1 poin teman).', icon: '⚔' },
  petualang: { name: 'Petualang', desc: 'Hadiah misi Guild +50% dan peti harta berisi lebih banyak koin.', icon: '🧭' },
  rakyat: { name: 'Rakyat Biasa', desc: 'Diskon 25% di semua toko. Hadiah minigame warga dua kali lipat.', icon: '🌾' },
  penjahat: { name: 'Penjahat Licik', desc: 'Bisa MENCOPET warga (minigame) dan menakut-nakuti. Toko gelap Silas memberi diskon.', icon: '🗡' },
  raja: { name: 'Raja', desc: 'Setiap benteng yang direbut memberi pajak harian 2,5x lipat. Bisa memberi TITAH (buff tim) sekali sehari.', icon: '👑' },
};
