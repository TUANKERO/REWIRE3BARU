import Phaser from 'phaser';
import { state, heroStats, expNeed, saveGame, ROLES, rel } from '../state.js';
import { HEROES, NPCS } from '../data/characters.js';
import { SKILLS, classOf } from '../data/skills.js';
import { ITEMS, WEAPONS, OUTFITS, OUTFIT_ORDER, SHOP, GIFTS, CROWN_OF, textureFor } from '../data/items.js';
import { mainObjective, SIDE, sideAvailable, makeBounties, guildRank, GUILD_NAMES, GUILD_RANKS, HIDDEN, HINT_TEXT, KNAME, SEAL_KINGDOMS, rewardText } from '../data/quests.js';
import { OUT_W, OUT_H, REGIONS, SPOTS, FORTS } from '../data/map.js';
import { EGGS } from '../data/eggs.js';
import { HANA_DATES } from '../data/dates.js';
import { audio } from '../audio.js';
import { endingsSeen } from '../state.js';
import { explorePct } from '../explore.js';
import { ICON } from '../data/generated.js';

const BG = 0x1d2136;
const GOLD = 0xffd166;
const INK = 0x1b1624;
const RHEA_OUTFITS = ['default', 'akademi', 'ksatria', 'bangsawan'];

// panel-panel besar (MENU, toko, guild, dll.) untuk UIScene
export const PanelMixin = {
  // kerangka panel: bayangan penuh layar + kotak di dalam area aman + tombol TUTUP besar di bawah
  frame(modal, title) {
    this.closePanel(true);
    this.setModal(modal);
    const { width: w, height: h } = this.scale;
    const s = this.s;
    const c = this.add.container(0, 0).setDepth(28);
    const shade = this.add.rectangle(0, 0, w, h, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closePanel());
    c.add(shade);
    const x0 = this.L;
    const y0 = this.Tp;
    const pw = w - this.L - this.R;
    const ph = h - this.Tp - this.B;
    c.add(this.add.rectangle(x0, y0, pw, ph, BG, 0.98).setOrigin(0).setStrokeStyle(3, GOLD).setInteractive());
    if (title) c.add(this.txt(x0 + 12, y0 + 8, title, 12, '#ffd166', { fontStyle: 'bold' }));
    const cb = this.button(c, x0 + pw / 2, y0 + ph - 18 * s, Math.min(200 * s, pw * 0.4), 28 * s, '✕ TUTUP', 0xff8a8a, () => this.closePanel(), 11);
    cb.setDepth(5);
    this.panel = c;
    this.pf = { x0, y0, pw, ph, top: y0 + (title ? 30 * s : 10), bottom: y0 + ph - 38 * s };
    return c;
  },

  // ================================================================== MENU utama (tab)
  openMenu(tab = 'tim') {
    const c = this.frame('menu', null);
    const s = this.s;
    const { x0, y0, pw } = this.pf;
    const tabs = [['tim', 'TIM'], ['skill', 'SKILL'], ['tas', 'TAS'], ['misi', 'MISI'], ['peta', 'PETA'], ['guild', 'GUILD'], ['relasi', 'RELASI'], ['koleksi', 'KOLEKSI'], ['atur', 'ATUR']];
    const tw = (pw - 16) / tabs.length;
    tabs.forEach(([id, label], i) => {
      this.button(c, x0 + 8 + tw * i + tw / 2, y0 + 16 * s, tw - 4, 24 * s, label, id === tab ? GOLD : 0x4a5070, () => this.openMenu(id), 9, id === tab ? '#151823' : '#ffffff');
    });
    this.pf.top = y0 + 34 * s;
    this.menuTab = tab;
    this.content = this.add.container(0, 0);
    c.add(this.content);
    this[`tab_${tab}`]?.();
  },

  refreshTab() {
    if (this.modal !== 'menu') return;
    this.content.removeAll(true);
    this[`tab_${this.menuTab}`]?.();
  },

  // ------------------------------------------------------------------ TIM
  tab_tim() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    if (!this.selHero || !state.team.includes(this.selHero)) this.selHero = state.active;
    const lw = Math.min(150 * s, pw * 0.26);
    state.team.forEach((id, i) => {
      const h = state.heroes[id];
      const y = top + 8 + i * 25 * s;
      const sel = id === this.selHero;
      this.button(c, x0 + 10 + lw / 2, y + 10 * s, lw, 22 * s, `${HEROES[id].name} Lv${h.lvl}${h.alive ? '' : ' ✝'}${id === state.active ? ' ★' : ''}`, sel ? GOLD : 0x4a5070, () => {
        this.selHero = id;
        this.refreshTab();
      }, 8.5, sel ? '#151823' : '#ffffff');
    });
    const id = this.selHero;
    const h = state.heroes[id];
    const st = heroStats(id);
    const hx = x0 + lw + 24;
    const ps = Math.min(84 * s, bottom - top - 60 * s);
    c.add(this.add.rectangle(hx + ps / 2, top + 8 + ps / 2, ps + 4, ps + 4, INK));
    c.add(this.add.image(hx + ps / 2, top + 8 + ps / 2, `${textureFor(id, h.outfit)}_p`).setDisplaySize(ps, ps));
    const tx = hx + ps + 14;
    const cl = classOf(h);
    const lines = [
      `${HEROES[id].name} · ${HEROES[id].title}`,
      `Kelas: ${cl.label}  (Sihir ${h.studyMagic} · Pedang ${h.studySword})`,
      `Level ${h.lvl}   EXP ${h.exp}/${expNeed(h.lvl)}`,
      `HP ${Math.max(0, h.hp)}/${st.maxHp}   MP ${h.mp}/${st.maxMp}`,
      `SERANG ${st.atk}   SIHIR ${st.mag}   TAHAN ${st.def}`,
    ];
    c.add(this.txt(tx, top + 8, lines.join('\n'), 9, '#ffffff', { lineSpacing: 4, wordWrap: { width: x0 + pw - tx - 12 } }));
    c.add(this.txt(tx, top + 8 + 86 * s, HEROES[id].bio, 8, '#c9cee0', { wordWrap: { width: x0 + pw - tx - 12 } }));
    // senjata & pakaian
    const wy = Math.max(top + ps + 30 * s, top + 150 * s);
    const weapons = state.weaponsOwned.filter((wid) => !WEAPONS[wid].only || WEAPONS[wid].only === id);
    if (!weapons.includes(h.weapon)) weapons.unshift(h.weapon);
    const outfits = state.outfitsOwned.filter((o) => id !== 'rhea' || RHEA_OUTFITS.includes(o));
    const row = (y, label, val, list, cur, set) => {
      c.add(this.txt(hx, y, label, 9, '#ffd166', { fontStyle: 'bold' }));
      const mid = hx + 200 * s;
      this.button(c, hx + 92 * s, y + 6 * s, 26 * s, 22 * s, '◀', 0x9aa8ff, () => {
        const i = list.indexOf(cur);
        set(list[(i - 1 + list.length) % list.length]);
        this.refreshTab();
        this.bus.emit('refreshPlayer');
      }, 10);
      c.add(this.txt(mid, y + 6 * s, val, 9, '#ffffff', { align: 'center', wordWrap: { width: 140 * s } }).setOrigin(0.5));
      this.button(c, hx + 308 * s, y + 6 * s, 26 * s, 22 * s, '▶', 0x9aa8ff, () => {
        const i = list.indexOf(cur);
        set(list[(i + 1) % list.length]);
        this.refreshTab();
        this.bus.emit('refreshPlayer');
      }, 10);
    };
    const wp = WEAPONS[h.weapon];
    row(wy, 'SENJATA', `${wp.name}${h.wlvl ? ` +${h.wlvl}` : ''} (${wp.kind === 'melee' ? 'jarak dekat' : 'jarak jauh'})`, weapons, h.weapon, (v) => (h.weapon = v));
    row(wy + 28 * s, 'PAKAIAN', `${OUTFITS[h.outfit].name} (TAHAN +${OUTFITS[h.outfit].def})`, outfits, h.outfit, (v) => (h.outfit = v));
    const by = wy + 62 * s;
    if (id !== state.active) {
      this.button(c, hx + 80 * s, by, 150 * s, 24 * s, 'JADIKAN AKTIF', 0x3fd47a, () => {
        this.bus.emit('switchHero', id);
        this.refreshTab();
      }, 9);
    }
    const role = ROLES[state.flags.role];
    if (role) {
      c.add(this.txt(hx + 170 * s, by - 9 * s, `Jalan Hidup: ${role.icon} ${role.name}\n${role.desc}`, 7.5, '#c9cee0', { wordWrap: { width: x0 + pw - hx - 190 * s } }));
      if (state.flags.role === 'raja') this.button(c, hx + 80 * s, by + 28 * s, 150 * s, 24 * s, '👑 BERI TITAH', GOLD, () => {
        this.bus.emit('decree');
        this.closePanel();
      }, 9);
    }
  },

  // ------------------------------------------------------------------ SKILL
  tab_skill() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    if (!this.selHero || !state.team.includes(this.selHero)) this.selHero = state.active;
    if (this.selSlot == null) this.selSlot = 0;
    const id = this.selHero;
    const h = state.heroes[id];
    // pilih karakter
    const bw = Math.min(80 * s, (pw - 20) / state.team.length - 4);
    state.team.forEach((hid, i) => {
      this.button(c, x0 + 10 + bw / 2 + i * (bw + 4), top + 12 * s, bw, 22 * s, HEROES[hid].name, hid === id ? GOLD : 0x4a5070, () => {
        this.selHero = hid;
        this.refreshTab();
      }, 8.5, hid === id ? '#151823' : '#ffffff');
    });
    // 4 slot
    c.add(this.txt(x0 + 12, top + 30 * s, 'SLOT TOMBOL (pilih slot, lalu ketuk skill di bawah):', 8.5, '#ffd166'));
    const sw = Math.min(150 * s, (pw - 40) / 4);
    for (let i = 0; i < 4; i++) {
      const sk = h.equip[i];
      this.button(c, x0 + 14 + sw / 2 + i * (sw + 6), top + 56 * s, sw, 26 * s, `${i + 1}. ${sk ? SKILLS[sk].name : '(kosong)'}`, i === this.selSlot ? GOLD : 0x2a5bb8, () => {
        this.selSlot = i;
        this.refreshTab();
      }, 8, i === this.selSlot ? '#151823' : '#ffffff');
    }
    // daftar skill
    const list = h.skills;
    const cols = 3;
    const cw = (pw - 30) / cols;
    const ch = 40 * s;
    const startY = top + 78 * s;
    const perPage = cols * Math.max(1, Math.floor((bottom - startY - 30 * s) / (ch + 4)));
    const page = Math.min(this.skillPage || 0, Math.max(0, Math.ceil(list.length / perPage) - 1));
    list.slice(page * perPage, page * perPage + perPage).forEach((sk, i) => {
      const d = SKILLS[sk];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = x0 + 12 + col * cw;
      const y = startY + row * (ch + 4);
      const eq = h.equip.includes(sk);
      const bg = this.add.rectangle(x, y, cw - 6, ch, eq ? 0x2a4a3a : 0x2a2f50).setOrigin(0).setStrokeStyle(1, eq ? 0x3fd47a : 0x5a6070).setInteractive({ useHandCursor: true });
      bg.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        const old = h.equip.indexOf(sk);
        if (old >= 0) h.equip[old] = h.equip[this.selSlot];
        h.equip[this.selSlot] = sk;
        this.selSlot = (this.selSlot + 1) % 4;
        audio.sfx('click');
        this.refreshTab();
      });
      c.add(bg);
      c.add(this.txt(x + 5, y + 3, `${d.name}  ${d.mp ? `MP ${d.mp}` : ''} · ${Math.round(d.cd / 100) / 10}d`, 8, '#ffd166', { fontStyle: 'bold' }));
      c.add(this.txt(x + 5, y + 14 * s, d.desc, 7, '#c9cee0', { wordWrap: { width: cw - 16 } }));
    });
    this.pager(c, list.length, perPage, page, (p) => {
      this.skillPage = p;
      this.refreshTab();
    });
  },

  pager(c, total, per, page, set) {
    const pages = Math.ceil(total / per);
    if (pages <= 1) return;
    const s = this.s;
    const { x0, pw, bottom } = this.pf;
    const y = bottom - 6 * s;
    this.button(c, x0 + pw - 110 * s, y, 40 * s, 20 * s, '◀', 0x9aa8ff, () => set(Math.max(0, page - 1)), 9);
    c.add(this.txt(x0 + pw - 70 * s, y, `${page + 1}/${pages}`, 8.5, '#ffffff').setOrigin(0.5));
    this.button(c, x0 + pw - 30 * s, y, 40 * s, 20 * s, '▶', 0x9aa8ff, () => set(Math.min(pages - 1, page + 1)), 9);
  },

  // ------------------------------------------------------------------ TAS
  tab_tas() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const ids = Object.keys(state.inv).filter((k) => state.inv[k] > 0 && ITEMS[k]);
    const order = { use: 0, gift: 1, mat: 2, key: 3 };
    ids.sort((a, b) => order[ITEMS[a].type] - order[ITEMS[b].type]);
    c.add(this.txt(x0 + 12, top + 4, `Koin: ${state.gold}   ·   Ketuk barang untuk melihat / memakai`, 9, '#ffd23f'));
    const cell = 38 * s;
    const gridW = Math.min(pw * 0.55, 420 * s);
    const cols = Math.max(4, Math.floor(gridW / (cell + 4)));
    const rows = Math.max(1, Math.floor((bottom - top - 40 * s) / (cell + 4)));
    const per = cols * rows;
    const page = Math.min(this.bagPage || 0, Math.max(0, Math.ceil(ids.length / per) - 1));
    ids.slice(page * per, page * per + per).forEach((k, i) => {
      const x = x0 + 12 + (i % cols) * (cell + 4);
      const y = top + 22 * s + Math.floor(i / cols) * (cell + 4);
      const sel = this.selItem === k;
      const bg = this.add.rectangle(x, y, cell, cell, sel ? 0x4a4a2a : 0x2a2f50).setOrigin(0).setStrokeStyle(1, sel ? GOLD : 0x5a6070).setInteractive({ useHandCursor: true });
      bg.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        this.selItem = k;
        this.refreshTab();
      });
      c.add(bg);
      c.add(this.add.image(x + cell / 2, y + cell / 2 - 3, 'items', ITEMS[k].frame).setScale(1.6 * s));
      c.add(this.txt(x + cell - 3, y + cell - 2, `${state.inv[k]}`, 8, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(1, 1));
    });
    this.pager(c, ids.length, per, page, (p) => {
      this.bagPage = p;
      this.refreshTab();
    });
    if (this.selItem && state.inv[this.selItem]) {
      const it = ITEMS[this.selItem];
      const dx = x0 + 24 + cols * (cell + 4);
      c.add(this.txt(dx, top + 22 * s, `${it.name}  x${state.inv[this.selItem]}`, 11, '#ffd166', { fontStyle: 'bold', wordWrap: { width: x0 + pw - dx - 12 } }));
      c.add(this.txt(dx, top + 42 * s, `${it.desc}\n\nJenis: ${{ use: 'Bisa dipakai', gift: 'Hadiah', mat: 'Bahan (bisa dijual di toko)', key: 'Barang penting' }[it.type]}`, 9, '#ffffff', { wordWrap: { width: x0 + pw - dx - 12 } }));
      if (it.type === 'use' || it.hp) {
        this.button(c, dx + 70 * s, top + 130 * s, 130 * s, 26 * s, 'PAKAI', 0x3fd47a, () => {
          this.bus.emit('useItem', this.selItem);
          this.time.delayedCall(60, () => this.refreshTab());
        }, 10);
      }
    }
  },

  // ------------------------------------------------------------------ MISI
  tab_misi() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const sub = this.questTab || 'utama';
    const subs = [['utama', 'UTAMA'], ['side', 'SAMPINGAN'], ['npc', 'WARGA'], ['guild', 'GUILD'], ['rahasia', '??? RAHASIA']];
    const sw = Math.min(110 * s, (pw - 20) / subs.length - 4);
    subs.forEach(([id, l], i) => {
      this.button(c, x0 + 12 + sw / 2 + i * (sw + 4), top + 12 * s, sw, 22 * s, l, id === sub ? 0xffa94d : 0x4a5070, () => {
        this.questTab = id;
        this.refreshTab();
      }, 8.5, id === sub ? '#151823' : '#ffffff');
    });
    const y0 = top + 32 * s;
    const lw = pw - 24;
    const trackBtn = (y, cat, id) => {
      const on = state.tracked?.id === id;
      this.button(c, x0 + pw - 60 * s, y, 90 * s, 22 * s, on ? '✓ DILACAK' : 'LACAK', on ? 0x3fd47a : 0x9aa8ff, () => {
        state.tracked = { cat, id };
        this.world.refreshMarkers?.();
        this.refreshTab();
      }, 8.5);
    };
    if (sub === 'utama') {
      const o = mainObjective();
      c.add(this.txt(x0 + 12, y0, `BAB ${o.chapter}: ${o.title}`, 12, '#ffd166', { fontStyle: 'bold' }));
      c.add(this.txt(x0 + 12, y0 + 20 * s, o.text, 10, '#ffffff', { wordWrap: { width: lw - 110 * s } }));
      trackBtn(y0 + 8 * s, 'main', 'main');
      const seals = SEAL_KINGDOMS.map((k) => `${KNAME[k]}: ${state.seals[k] === 'given' ? '✓' : state.seals[k] === 'asked' ? '…' : '—'}`).join('   ');
      const info = [
        `Segel Kerajaan  ${seals}`,
        `Benteng direbut: ${Object.keys(state.forts).length}/${FORTS.length}   ·   Menara penyihir: ${Object.keys(state.towers).length}/3`,
        `Ikatan Rhea: ${state.rheaBond}/10   (penting untuk ending terbaik!)`,
        `Kencan Giri & Hana: ${state.hanaDates || 0}/${HANA_DATES.length}   ·   Hati Hana: ${state.hanaHearts}/10`,
        '',
        'TIP: panah emas di layar & titik emas di minimap menunjuk tujuan misi yang DILACAK.',
        'Misi sampingan/warga/guild bisa dilacak juga, lalu ganti lagi ke misi utama kapan saja.',
      ];
      c.add(this.txt(x0 + 12, y0 + 60 * s, info.join('\n'), 9, '#c9cee0', { lineSpacing: 4, wordWrap: { width: lw } }));
      return;
    }
    if (sub === 'rahasia') {
      const hints = state.secret.hints;
      if (!hints.length) {
        c.add(this.txt(x0 + 12, y0, '??? Belum ada rahasia yang terungkap.\n\nKonon warga yang sedang mengobrol berdua kadang membicarakan hal-hal menarik... Berdirilah di dekat mereka.', 10, '#c9cee0', { wordWrap: { width: lw }, lineSpacing: 4 }));
        return;
      }
      const crowns = Object.values(CROWN_OF).filter((ci) => state.inv[ci] || state.secret.crowns.includes(ci)).length;
      const lines = [];
      if (hints.some((h) => h.startsWith('h_crown') || h === 'h_altar')) lines.push(`♛ ${HIDDEN.crowns.title} — ${crowns}/7 ditemukan, ${state.secret.crowns.length}/7 di altar`, `   ${HIDDEN.crowns.desc}`);
      if (hints.includes('h_egg')) lines.push(`🥚 ${HIDDEN.egg.title} — ${state.secret.egg === 'hatched' ? 'MENETAS! ✓' : state.secret.egg ? `dirawat ${state.secret.eggNights || 0}/3 malam` : 'belum ditemukan'}`);
      if (hints.includes('h_sword')) lines.push(`⚔ ${HIDDEN.sword.title} — ${state.secret.sword ? 'DICABUT ✓' : 'belum'}`);
      lines.push('', 'PETUNJUK YANG DIDENGAR:');
      hints.forEach((h) => lines.push(`• ${HINT_TEXT[h] || h}`));
      c.add(this.txt(x0 + 12, y0, lines.join('\n'), 8.5, '#ffffff', { wordWrap: { width: lw }, lineSpacing: 3 }));
      return;
    }
    const cats = sub === 'side' ? ['side', 'role'] : [sub];
    const active = Object.entries(state.quests).filter(([id, q]) => cats.includes(q.cat) && !q.done);
    let y = y0;
    if (!active.length) c.add(this.txt(x0 + 12, y, sub === 'npc' ? 'Belum ada misi warga. Bicaralah dengan warga bertanda "?"' : sub === 'guild' ? 'Belum ada buruan. Ambil di Papan Buruan Guild (alun-alun setiap kota).' : 'Belum ada misi sampingan aktif.', 9.5, '#c9cee0', { wordWrap: { width: lw } }));
    active.slice(0, 5).forEach(([id, q]) => {
      const def = this.world.questDef(id);
      const step = this.world.questStep(id);
      if (!def || !step) return;
      const prog = step.t === 'kill' ? ` (${q.n || 0}/${step.n})` : step.t === 'collect' ? ` (${Math.min(step.n, state.inv[step.item] || 0)}/${step.n})` : '';
      c.add(this.txt(x0 + 12, y, `${def.title}  [${KNAME[def.k] || ''}]`, 9.5, '#ffd166', { fontStyle: 'bold' }));
      c.add(this.txt(x0 + 12, y + 14 * s, `${step.text}${prog}\nHadiah: ${rewardText(def.reward)}`, 8.5, '#ffffff', { wordWrap: { width: lw - 120 * s } }));
      trackBtn(y + 10 * s, q.cat, id);
      y += 44 * s;
    });
    if (sub === 'side' && y < bottom - 30 * s) {
      const avail = SIDE.filter((q) => sideAvailable(q) && !state.quests[q.id]);
      c.add(this.txt(x0 + 12, y + 4, `TERSEDIA (${avail.length}) — cari NPC bertanda "!":`, 9, '#ffa94d', { fontStyle: 'bold' }));
      const names = avail.slice(0, 12).map((q) => `${q.title} — ${NPCS[q.giver].name} (${KNAME[q.k]})`).join('\n');
      c.add(this.txt(x0 + 12, y + 18 * s, names, 8, '#c9cee0', { wordWrap: { width: lw }, lineSpacing: 2 }));
    }
  },

  // ------------------------------------------------------------------ PETA (+ teleport)
  tab_peta() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const listW = 150 * s;
    const availW = pw - listW - 30;
    const availH = bottom - top - 8;
    const sc = Math.min(availW / OUT_W, availH / OUT_H);
    const mw = OUT_W * sc;
    const mh = OUT_H * sc;
    const mx = x0 + 10;
    const my = top + 4;
    c.add(this.add.rectangle(mx - 2, my - 2, mw + 4, mh + 4, INK).setOrigin(0));
    c.add(this.add.image(mx, my, 'minimap3').setOrigin(0).setDisplaySize(mw, mh));
    c.add(this.add.image(mx, my, 'fog3').setOrigin(0).setDisplaySize(mw, mh));
    Object.entries(REGIONS).forEach(([k, r]) => {
      const seen = state.discovered.includes(k);
      const pct = this.explorePctOf(k);
      c.add(this.txt(mx + ((r.x0 + r.x1) / 2) * sc, my + (r.y0 + 6) * sc, seen ? `${KNAME[k]} ${pct}%` : '???', 8, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 0));
    });
    FORTS.forEach((f) => c.add(this.add.rectangle(mx + f.x * sc, my + f.y * sc, 5 * s, 5 * s, state.forts[f.id] ? 0x2a5bb8 : 0x8a1a1a).setStrokeStyle(1, 0xffffff)));
    const ways = Object.keys(SPOTS).filter((k) => k.startsWith('way_'));
    ways.forEach((id) => {
      const sp = SPOTS[id];
      const on = state.waystones[id];
      c.add(this.add.circle(mx + sp[0] * sc, my + sp[1] * sc, 3.5 * s, on ? 0x6ad8f0 : 0x5a5a72).setStrokeStyle(1, INK));
    });
    const w = this.world;
    if (!w.room) c.add(this.add.circle(mx + (w.player.x / 16) * sc, my + (w.player.y / 16) * sc, 3.5 * s, 0xff3a3a).setStrokeStyle(1, 0xffffff));
    const tg = this.resolveTarget();
    if (tg) c.add(this.add.star(mx + tg.outdoor.x * sc, my + tg.outdoor.y * sc, 5, 2 * s, 5 * s, GOLD).setStrokeStyle(1, INK));
    // daftar teleport
    const lx = x0 + pw - listW - 10;
    c.add(this.txt(lx, top + 4, 'TELEPORT:', 9.5, '#6ad8f0', { fontStyle: 'bold' }));
    const unlocked = ways.filter((id) => state.waystones[id]);
    if (!unlocked.length) c.add(this.txt(lx, top + 20 * s, 'Sentuh Batu Teleportasi (alun-alun tiap kota) untuk mengaktifkannya.', 8, '#c9cee0', { wordWrap: { width: listW } }));
    unlocked.forEach((id, i) => {
      const k = id.split('_')[1];
      this.button(c, lx + listW / 2, top + 30 * s + i * 27 * s, listW, 23 * s, KNAME[k], 0x6ad8f0, () => {
        this.closePanel();
        this.bus.emit('fastTravel', id);
      }, 9);
    });
    c.add(this.txt(lx, bottom - 50 * s, '● kamu  ★ tujuan\n■ benteng  ● teleport', 7.5, '#c9cee0'));
  },

  explorePctOf(k) {
    return explorePct(k);
  },

  // ------------------------------------------------------------------ GUILD
  tab_guild() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top } = this.pf;
    const g = state.guild;
    if (!g.joined || !g.name) {
      c.add(this.txt(x0 + 12, top + 8, 'Kau belum punya guild.\n\nPergi ke GUILD PETUALANG di kota Solaria (gedung di selatan alun-alun) dan bicara dengan Mina untuk mendaftar & mendirikan guild sendiri.\n\nDengan guild kamu bisa: mengambil misi buruan, naik rank F → S, merekrut warga yang akrab (♥4+) sebagai anggota, memilih REKAN yang ikut bertarung, dan mengirim EKSPEDISI.', 10, '#ffffff', { wordWrap: { width: pw - 24 }, lineSpacing: 4 }));
      return;
    }
    const rank = guildRank(g.gp);
    const nextR = GUILD_RANKS.find(([, p]) => p > g.gp);
    c.add(this.txt(x0 + 12, top + 6, `GUILD "${g.name}"   Rank ${rank}   Poin ${g.gp}${nextR ? ` (rank ${nextR[0]} di ${nextR[1]})` : ' (MAKS)'}`, 11, '#ffd166', { fontStyle: 'bold' }));
    c.add(this.txt(x0 + 12, top + 24 * s, `Anggota: ${state.team.map((id) => HEROES[id].name).join(', ')}${g.members.length ? `, ${g.members.map((m) => NPCS[m].name).join(', ')}` : ''}`, 8.5, '#ffffff', { wordWrap: { width: pw - 24 } }));
    c.add(this.txt(x0 + 12, top + 50 * s, 'REKAN BERTARUNG (warga anggota guild yang ikut menemanimu):', 9, '#9ad0ff'));
    const opts = [null, ...g.members];
    opts.slice(0, 10).forEach((m, i) => {
      const on = g.companion === m;
      this.button(c, x0 + 12 + 60 * s + (i % 5) * 124 * s, top + 74 * s + Math.floor(i / 5) * 28 * s, 118 * s, 24 * s, m ? NPCS[m].name : 'Tanpa rekan', on ? 0x3fd47a : 0x4a5070, () => {
        g.companion = m;
        this.bus.emit('setCompanion');
        this.refreshTab();
      }, 8.5, on ? '#151823' : '#ffffff');
    });
    const ey = top + 140 * s;
    if (g.expedition) c.add(this.txt(x0 + 12, ey, `EKSPEDISI berjalan: ${g.expedition.members.map((m) => NPCS[m].name).join(', ')} — kembali hari ke-${g.expedition.returnDay}.`, 9, '#ffa94d', { wordWrap: { width: pw - 24 } }));
    else {
      const send = g.members.filter((m) => m !== g.companion).slice(0, 3);
      c.add(this.txt(x0 + 12, ey, 'EKSPEDISI: kirim hingga 3 anggota (bukan rekan) untuk mencari harta. Kembali besok.', 9, '#ffa94d', { wordWrap: { width: pw - 200 * s } }));
      if (send.length) this.button(c, x0 + pw - 90 * s, ey + 8 * s, 160 * s, 24 * s, `KIRIM (${send.length})`, 0xffa94d, () => {
        g.expedition = { members: send, returnDay: state.day + 1 };
        saveGame();
        this.refreshTab();
      }, 9);
    }
  },

  // ------------------------------------------------------------------ RELASI
  tab_relasi() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    c.add(this.txt(x0 + 12, top + 4, `♥ Giri & Hana: ${state.hanaHearts}/10  ·  Kencan ${state.hanaDates || 0}/${HANA_DATES.length} (cari penanda hati di tempat romantis, sore-malam)\n✦ Ikatan Rhea: ${state.rheaBond}/10`, 9, '#ff9cc2', { wordWrap: { width: pw - 24 }, lineSpacing: 3 }));
    const ids = Object.keys(state.rel).filter((id) => NPCS[id] && (state.rel[id].hearts > 0 || state.rel[id].xp > 0));
    ids.sort((a, b) => state.rel[b].hearts - state.rel[a].hearts);
    const cols = 2;
    const cw = (pw - 30) / cols;
    const y0 = top + 36 * s;
    const per = cols * Math.max(1, Math.floor((bottom - y0 - 24 * s) / (22 * s)));
    const page = Math.min(this.relPage || 0, Math.max(0, Math.ceil(ids.length / per) - 1));
    if (!ids.length) c.add(this.txt(x0 + 12, y0, 'Belum akrab dengan siapa pun. Ngobrol, beri hadiah, dan ajak main warga setiap hari!', 9, '#c9cee0', { wordWrap: { width: pw - 24 } }));
    ids.slice(page * per, page * per + per).forEach((id, i) => {
      const r = state.rel[id];
      const n = NPCS[id];
      const x = x0 + 12 + (i % cols) * cw;
      const y = y0 + Math.floor(i / cols) * 22 * s;
      const hearts = '♥'.repeat(r.hearts) + '♡'.repeat(10 - r.hearts);
      c.add(this.txt(x, y, `${n.name} (${KNAME[n.k]})${r.lover ? ' 💕' : ''}${state.guild.members.includes(id) ? ' 🛡' : ''}`, 8.5, n.datable ? '#ffb0d0' : '#ffffff'));
      c.add(this.txt(x + cw - 12, y, hearts, 8, '#ff6a8a').setOrigin(1, 0));
    });
    this.pager(c, ids.length, per, page, (p) => {
      this.relPage = p;
      this.refreshTab();
    });
  },

  // ------------------------------------------------------------------ KOLEKSI
  tab_koleksi() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top } = this.pf;
    const regs = Object.keys(REGIONS).map((k) => `${KNAME[k].padEnd(12)} ${state.discovered.includes(k) ? `${String(this.explorePctOf(k)).padStart(3)}%` : '  ???'}`);
    c.add(this.txt(x0 + 12, top + 4, `EKSPLORASI\n${regs.join('\n')}`, 9, '#9ad0ff', { lineSpacing: 3 }));
    const found = EGGS.filter((e) => state.eggs.includes(e.id));
    const crowns = Object.values(CROWN_OF).filter((ci) => state.inv[ci] || state.secret.crowns.includes(ci)).length;
    const ends = endingsSeen();
    const lines = [
      `EASTER EGG: ${found.length}/${EGGS.length}`,
      ...found.map((e) => `  ✓ ${e.title}`),
      '',
      `MAHKOTA KUNO: ${crowns}/7`,
      `ENDING: ${[1, 2, 3].map((n) => (ends.includes(n) ? '★' : '☆')).join(' ')}  (1 Utama · 2 Buruk · 3 Rahasia)`,
      `STATISTIK: ${state.stats.kills} musuh · ${state.stats.chests} peti · ${state.stats.lessons} pelajaran · ${state.stats.dates} kencan · Hari ${state.day}`,
    ];
    c.add(this.txt(x0 + pw * 0.42, top + 4, lines.join('\n'), 8.5, '#ffffff', { lineSpacing: 3, wordWrap: { width: pw * 0.56 } }));
  },

  // ------------------------------------------------------------------ ATUR
  tab_atur() {
    const c = this.content;
    const s = this.s;
    const { x0, pw, top } = this.pf;
    const row = (y, label, val, dec, inc) => {
      c.add(this.txt(x0 + 16, y, label, 10, '#ffffff'));
      this.button(c, x0 + 250 * s, y + 7 * s, 36 * s, 24 * s, '−', 0x9aa8ff, dec, 12);
      c.add(this.txt(x0 + 320 * s, y + 7 * s, val, 10, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5));
      this.button(c, x0 + 390 * s, y + 7 * s, 36 * s, 24 * s, '+', 0x9aa8ff, inc, 12);
    };
    const st = audio.settings;
    row(top + 10, 'Musik', `${Math.round(st.music * 100)}%`, () => { audio.setMusicVolume(Math.round((st.music - 0.1) * 10) / 10); this.refreshTab(); }, () => { audio.setMusicVolume(Math.round((st.music + 0.1) * 10) / 10); this.refreshTab(); });
    row(top + 42 * s, 'Efek suara', `${Math.round(st.sfx * 100)}%`, () => { audio.setSfxVolume(Math.round((st.sfx - 0.1) * 10) / 10); this.refreshTab(); }, () => { audio.setSfxVolume(Math.round((st.sfx + 0.1) * 10) / 10); this.refreshTab(); });
    const safeNames = ['Kecil', 'Sedang', 'Besar', 'Sangat Besar'];
    row(top + 74 * s, 'Jarak aman tepi layar', safeNames[st.safe ?? 1], () => { st.safe = Math.max(0, (st.safe ?? 1) - 1); audio.save(); this.build(); this.openMenu('atur'); }, () => { st.safe = Math.min(3, (st.safe ?? 1) + 1); audio.save(); this.build(); this.openMenu('atur'); });
    c.add(this.txt(x0 + 16, top + 102 * s, 'Naikkan "Jarak aman" bila tombol di pinggir layar tertutup jam/baterai/kamera HP.', 8, '#c9cee0', { wordWrap: { width: pw - 32 } }));
    this.button(c, x0 + 110 * s, top + 140 * s, 180 * s, 28 * s, '💾 SIMPAN GAME', 0x3fd47a, () => {
      saveGame();
      this.toast('Game tersimpan!');
    }, 10);
    this.button(c, x0 + 310 * s, top + 140 * s, 180 * s, 28 * s, '⌂ KE LAYAR JUDUL', 0xff8a8a, () => {
      saveGame();
      this.closePanel(true);
      this.scene.stop('World');
      this.scene.start('Title');
      this.scene.stop();
    }, 10);
    c.add(this.txt(x0 + 16, top + 170 * s, 'Kontrol keyboard: WASD gerak · F serang · 1-4 skill · E aksi · Q ganti karakter · R ramuan · G naga · TAB menu · M peta', 8, '#c9cee0', { wordWrap: { width: pw - 32 } }));
    c.add(this.txt(x0 + pw - 12, top + 4, 'REWIRE 3 · made by FvLL', 8, '#ffd166').setOrigin(1, 0));
  },

  // ================================================================== TOKO
  openShop({ type, k, title, discount = 0 }) {
    const c = this.frame('shop', title || 'Toko');
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const disc = Math.max(discount, state.flags.role === 'rakyat' ? 0.25 : 0);
    const mode = this.shopMode || 'buy';
    const goods = [];
    if (type === 'weapons') {
      (SHOP.weapons[k] || []).forEach((id) => goods.push({ kind: 'weapon', id, name: WEAPONS[id].name, price: WEAPONS[id].price, frame: WEAPONS[id].frame, desc: `${WEAPONS[id].kind === 'melee' ? 'Dekat' : 'Jauh'} · ${WEAPONS[id].stat === 'atk' ? 'Serang' : 'Sihir'} +${WEAPONS[id].power}${WEAPONS[id].el ? ` · ${WEAPONS[id].el}` : ''}` }));
      (SHOP.outfits[k] || []).forEach((id) => goods.push({ kind: 'outfit', id, name: OUTFITS[id].name, price: OUTFITS[id].price, frame: ICON.zirah, desc: OUTFITS[id].desc }));
    } else {
      const list = type === 'magic' ? [...SHOP.magic, ...(SHOP.magicRare[k] || [])] : type === 'jewel' ? SHOP.jewel : SHOP.food[k] || SHOP.food.S;
      list.forEach((id) => goods.push({ kind: 'item', id, name: ITEMS[id].name, price: ITEMS[id].price, frame: ITEMS[id].frame, desc: ITEMS[id].desc }));
    }
    this.button(c, x0 + pw - 210 * s, top - 14 * s, 90 * s, 22 * s, 'BELI', mode === 'buy' ? GOLD : 0x4a5070, () => { this.shopMode = 'buy'; this.openShop({ type, k, title, discount }); }, 9);
    this.button(c, x0 + pw - 110 * s, top - 14 * s, 90 * s, 22 * s, 'JUAL', mode === 'sell' ? GOLD : 0x4a5070, () => { this.shopMode = 'sell'; this.openShop({ type, k, title, discount }); }, 9);
    c.add(this.txt(x0 + pw * 0.45, top - 22 * s, `Koin: ${state.gold}${disc ? `  (diskon ${Math.round(disc * 100)}%)` : ''}`, 10, '#ffd23f', { fontStyle: 'bold' }));
    const rowH = 30 * s;
    const per = Math.max(1, Math.floor((bottom - top - 10) / rowH)) * 2;
    const cw = (pw - 30) / 2;
    if (mode === 'sell') {
      const mats = Object.keys(state.inv).filter((id) => ITEMS[id] && (ITEMS[id].type === 'mat' || ITEMS[id].type === 'gift') && state.inv[id] > 0);
      if (!mats.length) c.add(this.txt(x0 + 12, top + 6, 'Tidak ada bahan/hadiah untuk dijual.', 10, '#c9cee0'));
      mats.slice(0, per).forEach((id, i) => {
        const it = ITEMS[id];
        const x = x0 + 12 + (i % 2) * cw;
        const y = top + 4 + Math.floor(i / 2) * rowH;
        const price = Math.max(1, Math.round(it.price * 0.5));
        c.add(this.add.image(x + 10 * s, y + 11 * s, 'items', it.frame).setScale(1.4 * s));
        c.add(this.txt(x + 24 * s, y + 4, `${it.name} x${state.inv[id]}`, 9, '#ffffff'));
        this.button(c, x + cw - 50 * s, y + 11 * s, 86 * s, 22 * s, `+${price}G`, 0x3fd47a, () => {
          state.inv[id] -= 1;
          if (state.inv[id] <= 0) delete state.inv[id];
          state.gold += price;
          audio.sfx('coin');
          this.openShop({ type, k, title, discount });
        }, 9);
      });
      return;
    }
    goods.slice(0, per).forEach((g, i) => {
      const x = x0 + 12 + (i % 2) * cw;
      const y = top + 4 + Math.floor(i / 2) * rowH;
      const price = Math.round(g.price * (1 - disc));
      const owned = (g.kind === 'weapon' && state.weaponsOwned.includes(g.id)) || (g.kind === 'outfit' && state.outfitsOwned.includes(g.id));
      c.add(this.add.image(x + 10 * s, y + 11 * s, 'items', g.frame).setScale(1.4 * s));
      c.add(this.txt(x + 24 * s, y + 1, g.name + (g.kind === 'item' && state.inv[g.id] ? ` (punya ${state.inv[g.id]})` : ''), 9, '#ffffff', { fontStyle: 'bold' }));
      c.add(this.txt(x + 24 * s, y + 13 * s, g.desc, 7, '#c9cee0', { wordWrap: { width: cw - 130 * s } }));
      this.button(c, x + cw - 50 * s, y + 11 * s, 86 * s, 22 * s, owned ? 'PUNYA ✓' : `${price}G`, owned ? 0x9aa3ad : state.gold >= price ? GOLD : 0xff8a8a, () => {
        if (owned) return this.toast('Sudah punya. Pasang lewat MENU > TIM.');
        if (state.gold < price) return this.toast('Koin tidak cukup!');
        state.gold -= price;
        if (g.kind === 'weapon') state.weaponsOwned.push(g.id);
        else if (g.kind === 'outfit') state.outfitsOwned.push(g.id);
        else state.inv[g.id] = (state.inv[g.id] || 0) + 1;
        audio.sfx('coin');
        this.toast(`Membeli ${g.name}!${g.kind !== 'item' ? ' Pasang di MENU > TIM.' : ''}`);
        saveGame();
        this.openShop({ type, k, title, discount });
      }, 9);
    });
  },

  // ================================================================== PAPAN BURUAN GUILD
  openBounties() {
    const c = this.frame('bounty', 'PAPAN BURUAN GUILD');
    const s = this.s;
    const { x0, pw, top } = this.pf;
    if (!state.guild.joined) {
      c.add(this.txt(x0 + 12, top + 8, 'Kau belum terdaftar di Guild Petualang.\nDaftar dulu di gedung GUILD PETUALANG kota Solaria (bicara dengan Mina).', 10, '#ffffff', { wordWrap: { width: pw - 24 }, lineSpacing: 4 }));
      return;
    }
    c.add(this.txt(x0 + 12, top, `Rank ${guildRank(state.guild.gp)} · ${state.guild.gp} poin · Buruan baru setiap hari`, 9, '#ffd166'));
    makeBounties().forEach((b, i) => {
      const id = `g_${state.day}_${b.id}`;
      const q = state.quests[id];
      const y = top + 22 * s + i * 52 * s;
      c.add(this.add.rectangle(x0 + 12, y, pw - 24, 46 * s, 0x2a2f50).setOrigin(0).setStrokeStyle(1, 0x5a6070));
      c.add(this.txt(x0 + 20, y + 5, `${b.title}  [${KNAME[b.k]}]`, 10, '#ffd166', { fontStyle: 'bold' }));
      c.add(this.txt(x0 + 20, y + 22 * s, `${b.steps[0].text}\nHadiah: ${rewardText(b.reward)}`, 8.5, '#ffffff'));
      const label = q ? (q.done ? 'SELESAI ✓' : `${q.n || 0}/${b.steps[0].n}`) : 'AMBIL';
      this.button(c, x0 + pw - 80 * s, y + 23 * s, 120 * s, 26 * s, label, q ? (q.done ? 0x3fd47a : 0x9aa3ad) : GOLD, () => {
        if (q) return;
        this.world.acceptBounty(b);
        this.openBounties();
      }, 9);
    });
  },

  // ================================================================== MEJA GUILD (Mina)
  openGuildDesk() {
    const c = this.frame('guild', 'GUILD PETUALANG ARCADIA');
    const s = this.s;
    const { x0, pw, top } = this.pf;
    const g = state.guild;
    if (!g.joined) {
      c.add(this.txt(x0 + 12, top + 4, 'Mina: "Daftar jadi petualang? Gratis! Kalian mulai dari rank F."', 10, '#ffffff', { wordWrap: { width: pw - 24 } }));
      this.button(c, x0 + pw / 2, top + 60 * s, 200 * s, 30 * s, 'DAFTAR', GOLD, () => {
        g.joined = true;
        saveGame();
        this.openGuildDesk();
      }, 11);
      return;
    }
    if (!g.name) {
      if (this.guildNameIdx == null) this.guildNameIdx = 0;
      c.add(this.txt(x0 + 12, top + 4, 'Mina: "Mau mendirikan guild sendiri? Pilih namanya!"', 10, '#ffffff'));
      this.button(c, x0 + pw / 2 - 150 * s, top + 50 * s, 40 * s, 28 * s, '◀', 0x9aa8ff, () => { this.guildNameIdx = (this.guildNameIdx + GUILD_NAMES.length - 1) % GUILD_NAMES.length; this.openGuildDesk(); }, 11);
      c.add(this.txt(x0 + pw / 2, top + 50 * s, `"${GUILD_NAMES[this.guildNameIdx]}"`, 13, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5));
      this.button(c, x0 + pw / 2 + 150 * s, top + 50 * s, 40 * s, 28 * s, '▶', 0x9aa8ff, () => { this.guildNameIdx = (this.guildNameIdx + 1) % GUILD_NAMES.length; this.openGuildDesk(); }, 11);
      this.button(c, x0 + pw / 2, top + 100 * s, 220 * s, 30 * s, 'DIRIKAN GUILD!', 0x3fd47a, () => {
        g.name = GUILD_NAMES[this.guildNameIdx];
        audio.sfx('success');
        saveGame();
        this.toast(`Guild "${g.name}" berdiri! 7 pahlawan jadi anggota pertama.`);
        this.openMenu('guild');
      }, 11);
      return;
    }
    this.openMenu('guild');
  },

  // ================================================================== HADIAH
  openGiftPicker({ npc }) {
    const c = this.frame('gift', `Beri hadiah untuk ${NPCS[npc].name}`);
    const s = this.s;
    const { x0, pw, top } = this.pf;
    const have = GIFTS.filter((id) => state.inv[id] > 0 && ITEMS[id]);
    const likes = NPCS[npc].likes || [];
    if (!have.length) c.add(this.txt(x0 + 12, top + 8, 'Tidak ada barang yang bisa dijadikan hadiah. Beli kue/bunga/coklat di toko!', 10, '#c9cee0', { wordWrap: { width: pw - 24 } }));
    c.add(this.txt(x0 + pw - 12, top - 22 * s, `Kesukaan: ${likes.slice(0, 3).map((l) => ITEMS[l]?.name || l).join(', ')}`, 8.5, '#ff9cc2').setOrigin(1, 0));
    have.slice(0, 18).forEach((id, i) => {
      const x = x0 + 12 + (i % 3) * ((pw - 24) / 3);
      const y = top + 4 + Math.floor(i / 3) * 34 * s;
      const bw = (pw - 24) / 3 - 8;
      this.button(c, x + bw / 2, y + 14 * s, bw, 28 * s, `${ITEMS[id].name} x${state.inv[id]}${likes.includes(id) ? ' ♥' : ''}`, likes.includes(id) ? 0xff9cc2 : 0xc9d4ff, () => {
        this.closePanel();
        this.bus.emit('npcAction', { npc, id: 'giveGift', item: id });
      }, 8.5);
    });
  },

  // ================================================================== JALAN HIDUP
  openRoleChooser({ cost = 0 }) {
    const c = this.frame('role', 'PILIH JALAN HIDUP');
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const ids = Object.keys(ROLES);
    const cw = (pw - 24) / ids.length;
    ids.forEach((id, i) => {
      const r = ROLES[id];
      const x = x0 + 12 + i * cw;
      const cur = state.flags.role === id;
      const bg = this.add.rectangle(x + 3, top, cw - 6, bottom - top - 8, cur ? 0x3a4a2a : 0x2a2f50).setOrigin(0).setStrokeStyle(2, cur ? 0x3fd47a : GOLD).setInteractive({ useHandCursor: true });
      bg.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        if (cur) return this.toast('Itu Jalan Hidupmu sekarang.');
        if (state.gold < cost) return this.toast('Koin tidak cukup!');
        state.gold -= cost;
        state.flags.role = id;
        audio.sfx('success');
        saveGame();
        this.toast(`Jalan Hidup baru: ${r.name}!`);
        this.closePanel();
        this.world.refreshMarkers?.();
      });
      c.add(bg);
      c.add(this.txt(x + cw / 2, top + 10 * s, `${r.icon}\n${r.name}`, 11, '#ffd166', { fontStyle: 'bold', align: 'center' }).setOrigin(0.5, 0));
      c.add(this.txt(x + 10, top + 50 * s, r.desc, 8, '#ffffff', { wordWrap: { width: cw - 26 }, lineSpacing: 2 }));
    });
    if (cost) c.add(this.txt(x0 + 12, top - 22 * s, `Biaya ganti: ${cost} koin (punya ${state.gold})`, 9, '#ffd23f').setOrigin(0, 0));
  },

  // ================================================================== EASTER EGG
  showMeme(eg) {
    const c = this.frame('meme', eg.title);
    const s = this.s;
    const { x0, pw, top, bottom } = this.pf;
    const ih = Math.min(bottom - top - 60 * s, 180 * s);
    c.add(this.add.image(x0 + pw / 2, top + ih / 2 + 4, eg.img).setDisplaySize(ih * 1.33, ih));
    c.add(this.txt(x0 + pw / 2, top + ih + 12, eg.lines.join('\n'), 9.5, '#ffffff', { align: 'center', wordWrap: { width: pw - 40 } }).setOrigin(0.5, 0));
  },

  showTiktok(t) {
    const c = this.frame('tiktok', 'BATU AJAIB (PONSEL) KENTA');
    const s = this.s;
    const { x0, pw, top } = this.pf;
    c.add(this.add.image(x0 + 70 * s, top + 70 * s, 'phone').setScale(3.4 * s));
    c.add(this.txt(x0 + 140 * s, top + 10 * s, `Follow TikTok\n${t.handle}`, 16, '#ff4a7a', { fontStyle: 'bold', lineSpacing: 6 }));
    c.add(this.txt(x0 + 140 * s, top + 70 * s, 'Kenta: "Ini akun sang Pencipta Dunia! Katanya kalau di-follow,\nkeberuntunganmu naik 100%... di dunia nyata."\n\n— made by FvLL —', 9, '#ffffff', { wordWrap: { width: pw - 160 * s }, lineSpacing: 3 }));
    this.button(c, x0 + 220 * s, top + 160 * s, 180 * s, 28 * s, 'BUKA TIKTOK ↗', 0xff4a7a, () => {
      try {
        window.open(t.url, '_blank');
      } catch (e) {
        /* abaikan */
      }
    }, 10, '#ffffff');
    if (!state.flags.tiktokBonus) {
      state.flags.tiktokBonus = true;
      state.gold += 100;
      this.toast('Bonus penggemar: +100 koin!');
    }
  },

  jumpscare() {
    this.closePanel(true);
    this.setModal('scare');
    const { width: w, height: h } = this.scale;
    const c = this.add.container(0, 0).setDepth(60);
    c.add(this.add.rectangle(0, 0, w, h, 0x000000, 1).setOrigin(0));
    const g = this.add.image(w / 2, h / 2, 'ghost_big').setScale(0.4);
    c.add(g);
    audio.sfx('scream');
    this.world.cameras.main.shake(700, 0.02);
    this.cameras.main.flash(200, 255, 0, 0);
    this.tweens.add({ targets: g, scale: Math.min(w, h) / 70, duration: 280, ease: 'Back.easeOut' });
    this.time.delayedCall(1700, () => {
      c.destroy(true);
      this.setModal(null);
      this.bus.emit('dialog', { lines: [{ who: state.active, text: 'AAAAAAAAA!!!' }, { who: 'hana', text: 'Hihihi... wajahmu tadi! (Easter egg hantu ditemukan!)' }] });
    });
  },
};

export { OUT_W, OUT_H, rel, OUTFIT_ORDER };
