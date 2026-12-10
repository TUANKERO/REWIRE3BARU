import Phaser from 'phaser';
import { state, heroStats, timeText, saveGame } from '../state.js';
import { HEROES, NPCS, npcTexture, npcName } from '../data/characters.js';
import { SKILLS } from '../data/skills.js';
import { textureFor, ITEMS } from '../data/items.js';
import { MAP, TILE_COLORS, OUT_W, OUT_H, ROOMS, REGIONS, CELL, CELLS_X, REGION_CELLS, CHESTS, roomAt, outdoorPos, regionAt } from '../data/map.js';
import { mainObjective, KNAME } from '../data/quests.js';
import { controls } from '../controls.js';
import { audio } from '../audio.js';
import { EL_COLOR } from '../fx.js';
import { PanelMixin } from '../ui/panels.js';
import { explorePct } from '../explore.js';

const FONT = 'monospace';
const INK = 0x1b1624;
const BG = 0x1d2136;
const GOLD = 0xffd166;

export function portraitKey(id) {
  if (HEROES[id]) {
    const h = state.heroes[id];
    return `${textureFor(id, h?.outfit || 'default')}_p`;
  }
  if (NPCS[id]) return `${npcTexture(id)}_p`;
  return null;
}

export { explorePct };

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.bus = this.game.events;
    this.world = this.scene.get('World');
    this.modal = null;
    this.toasts = [];
    this.joyId = null;
    this.lastClose = 0;
    controls.x = 0;
    controls.y = 0;
    controls.blocked = false;
    this.makeMinimapTexture();
    this.build();

    this.listen('dialog', (d) => this.openDialog(d));
    this.listen('choice', (c) => this.openChoice(c));
    this.listen('toast', (m) => this.toast(m));
    this.listen('banner', (b) => this.banner(b));
    this.listen('npcMenu', (m) => this.openNpcMenu(m));
    this.listen('giftPicker', (g) => this.openGiftPicker(g));
    this.listen('openShop', (s) => this.openShop(s));
    this.listen('openTravel', () => this.openMenu('peta'));
    this.listen('openBounties', () => this.openBounties());
    this.listen('openGuild', () => this.openGuildDesk());
    this.listen('chooseRole', (o) => this.openRoleChooser(o));
    this.listen('showMeme', (eg) => this.showMeme(eg));
    this.listen('showTiktok', (t) => this.showTiktok(t));
    this.listen('jumpscare', () => this.jumpscare());
    this.listen('refreshHud', () => this.build());
    this.listen('uiModal', (m) => {
      if (m) {
        this.closePanel(true);
        this.setModal(m);
      } else if (this.modal === 'minigame') this.setModal(null);
    });

    const kb = this.input.keyboard;
    ['keydown-E', 'keydown-SPACE', 'keydown-ENTER'].forEach((k) => kb.on(k, () => this.pressAction()));
    kb.on('keydown-F', () => this.free() && this.bus.emit('attack'));
    kb.on('keydown-J', () => this.free() && this.bus.emit('attack'));
    kb.on('keydown-ONE', () => this.free() && this.bus.emit('skill', 0));
    kb.on('keydown-TWO', () => this.free() && this.bus.emit('skill', 1));
    kb.on('keydown-THREE', () => this.free() && this.bus.emit('skill', 2));
    kb.on('keydown-FOUR', () => this.free() && this.bus.emit('skill', 3));
    kb.on('keydown-Q', () => this.free() && this.bus.emit('cycleHero'));
    kb.on('keydown-R', () => this.free() && this.bus.emit('quickPotion'));
    kb.on('keydown-G', () => this.free() && this.bus.emit('toggleFly'));
    kb.on('keydown-M', () => (this.modal === 'menu' ? this.closePanel() : this.free() && this.openMenu('peta')));
    kb.on('keydown-TAB', () => (this.modal === 'menu' ? this.closePanel() : this.free() && this.openMenu('tim')));
    kb.on('keydown-ESC', () => this.modal && !['dialog', 'minigame', 'choice'].includes(this.modal) && this.closePanel());

    this.input.on('pointerdown', (p, over) => {
      if (over.length > 0) return;
      if (this.modal === 'dialog') return this.advanceDialog();
      if (this.modal) return;
      if (p.x < this.scale.width * 0.45 && p.y > this.scale.height * 0.35 && this.joyId === null) {
        this.joyId = p.id;
        this.joyBase.setPosition(p.x, p.y).setAlpha(0.8);
        this.joyThumb.setPosition(p.x, p.y).setAlpha(0.9);
      }
    });
    this.input.on('pointermove', (p) => {
      if (p.id !== this.joyId) return;
      const R = this.joyR;
      let dx = p.x - this.joyBase.x;
      let dy = p.y - this.joyBase.y;
      const d = Math.hypot(dx, dy);
      if (d > R) {
        dx = (dx / d) * R;
        dy = (dy / d) * R;
      }
      this.joyThumb.setPosition(this.joyBase.x + dx, this.joyBase.y + dy);
      const nx = dx / R;
      const ny = dy / R;
      const dead = Math.hypot(nx, ny) < 0.18;
      controls.x = dead ? 0 : nx;
      controls.y = dead ? 0 : ny;
    });
    const release = (p) => p.id === this.joyId && this.resetJoystick();
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));
    this.events.on('wake', () => {
      this.resetJoystick();
      this.build();
    });
    this.time.addEvent({ delay: 2000, loop: true, callback: () => this.updateFog() });
  }

  listen(event, fn) {
    this.bus.on(event, fn, this);
    this.events.once('shutdown', () => this.bus.off(event, fn, this));
  }

  free() {
    return !this.modal && !this.world.busy;
  }

  onResize() {
    this.closePanel(true);
    this.build();
  }

  // jarak aman dari tepi layar (supaya tidak tertutup jam/baterai/kamera HP)
  computeInsets() {
    const { width: w, height: h } = this.scale;
    this.s = Phaser.Math.Clamp(Math.min(w, h) / 360, 0.9, 2);
    const s = this.s;
    const lvl = audio.settings.safe ?? 1;
    const css = this.cssInsets();
    this.L = Math.max(css.l, Math.round((10 + lvl * 14) * s));
    this.R = Math.max(css.r, Math.round((10 + lvl * 14) * s));
    this.Tp = Math.max(css.t, Math.round((6 + lvl * 6) * s));
    this.B = Math.max(css.b, Math.round((6 + lvl * 4) * s));
  }

  cssInsets() {
    try {
      if (!this.probe) {
        this.probe = document.createElement('div');
        this.probe.style.cssText = 'position:fixed;left:0;top:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);visibility:hidden;pointer-events:none';
        document.body.appendChild(this.probe);
      }
      const cs = getComputedStyle(this.probe);
      const r = this.scale.width / window.innerWidth;
      return { t: parseFloat(cs.paddingTop) * r || 0, r: parseFloat(cs.paddingRight) * r || 0, b: parseFloat(cs.paddingBottom) * r || 0, l: parseFloat(cs.paddingLeft) * r || 0 };
    } catch (e) {
      return { t: 0, r: 0, b: 0, l: 0 };
    }
  }

  // ------------------------------------------------------------------ alat bantu
  txt(x, y, str, size, color = '#ffffff', extra = {}) {
    return this.add.text(x, y, str, { fontFamily: FONT, fontSize: `${Math.round(size * this.s)}px`, color, ...extra });
  }

  button(parent, x, y, w, h, label, color, cb, size = 11, txtColor = '#151823') {
    const bg = this.add.rectangle(x, y, w, h, color).setStrokeStyle(2, INK).setInteractive({ useHandCursor: true });
    const t = this.txt(x, y, label, size, txtColor, { fontStyle: 'bold', align: 'center', wordWrap: { width: w - 6 } }).setOrigin(0.5);
    bg.on('pointerdown', (p, lx, ly, e) => {
      e?.stopPropagation();
      bg.setScale(0.94);
      this.time.delayedCall(70, () => bg.active && bg.setScale(1));
      audio.sfx('click', 0.5);
      cb();
    });
    if (parent) parent.add([bg, t]);
    bg.label = t;
    return bg;
  }

  setModal(m) {
    this.modal = m;
    controls.blocked = !!m;
    if (m) this.resetJoystick();
    if (!m) this.lastClose = Date.now();
    this.hud?.setVisible(!m || m === 'npc');
    this.ctrl?.setVisible(!m);
  }

  resetJoystick() {
    this.joyId = null;
    controls.x = 0;
    controls.y = 0;
    this.joyBase?.setPosition(this.joyHome.x, this.joyHome.y).setAlpha(0.3);
    this.joyThumb?.setPosition(this.joyHome.x, this.joyHome.y).setAlpha(0.4);
  }

  pressAction() {
    if (this.modal === 'dialog') return this.advanceDialog();
    if (this.modal) return;
    if (Date.now() - this.lastClose < 250) return;
    this.bus.emit('action');
  }

  // ------------------------------------------------------------------ minimap & kabut
  makeMinimapTexture() {
    if (this.textures.exists('minimap3')) return;
    const tex = this.textures.createCanvas('minimap3', OUT_W, OUT_H);
    const ctx = tex.getContext();
    const img = ctx.createImageData(OUT_W, OUT_H);
    const cache = {};
    for (let y = 0; y < OUT_H; y++) {
      const row = MAP[y];
      for (let x = 0; x < OUT_W; x++) {
        const c = row[x];
        let col = cache[c];
        if (!col) {
          const hex = TILE_COLORS[c] || '#000000';
          col = cache[c] = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
        }
        const i = (y * OUT_W + x) * 4;
        img.data[i] = col[0];
        img.data[i + 1] = col[1];
        img.data[i + 2] = col[2];
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    const fog = this.textures.createCanvas('fog3', CELLS_X, Math.ceil(OUT_H / CELL));
    this.fogTex = fog;
    this.updateFog();
  }

  updateFog() {
    const fog = this.textures.get('fog3');
    if (!fog || !fog.getContext) return;
    const ctx = fog.getContext();
    const cy = Math.ceil(OUT_H / CELL);
    ctx.clearRect(0, 0, CELLS_X, cy);
    const seen = new Set();
    Object.values(state.cells).forEach((arr) => arr.forEach((c) => seen.add(c)));
    ctx.fillStyle = 'rgba(8,8,16,0.82)';
    for (let i = 0; i < CELLS_X * cy; i++) if (!seen.has(i)) ctx.fillRect(i % CELLS_X, Math.floor(i / CELLS_X), 1, 1);
    fog.refresh();
  }

  // ------------------------------------------------------------------ HUD
  build() {
    this.computeInsets();
    const { width: w, height: h } = this.scale;
    const s = this.s;
    this.hud?.destroy(true);
    this.ctrl?.destroy(true);
    this.hud = this.add.container(0, 0).setDepth(10);
    this.ctrl = this.add.container(0, 0).setDepth(11);
    const L = this.L;
    const R = this.R;
    const Tp = this.Tp;
    const B = this.B;

    // ---- tim (kiri atas)
    this.partyIcons = [];
    const pw = 30 * s;
    state.team.forEach((id, i) => {
      const x = L + i * (pw + 4 * s);
      const y = Tp;
      const frame = this.add.rectangle(x + pw / 2, y + pw / 2, pw + 4, pw + 4, INK).setStrokeStyle(2, 0x5a6070).setInteractive({ useHandCursor: true });
      const img = this.add.image(x + pw / 2, y + pw / 2, portraitKey(id)).setDisplaySize(pw, pw);
      const dead = this.add.rectangle(x + pw / 2, y + pw / 2, pw, pw, 0x000000, 0.65).setVisible(false);
      const deadT = this.txt(x + pw / 2, y + pw / 2, '✝', 16, '#ff8a8a', { fontStyle: 'bold' }).setOrigin(0.5).setVisible(false);
      const hpBg = this.add.rectangle(x, y + pw + 4, pw, 4 * s, 0x3a1a1a).setOrigin(0, 0.5);
      const hp = this.add.rectangle(x, y + pw + 4, pw, 4 * s, 0x3fd47a).setOrigin(0, 0.5);
      const mp = this.add.rectangle(x, y + pw + 4 + 4 * s, pw, 2.5 * s, 0x5aa8e0).setOrigin(0, 0.5);
      const lv = this.txt(x + pw - 1, y + 1, '', 7, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(1, 0);
      frame.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        if (!this.modal) this.bus.emit('switchHero', id);
      });
      this.hud.add([frame, img, dead, deadT, hpBg, hp, mp, lv]);
      this.partyIcons.push({ id, frame, img, dead, deadT, hp, mp, lv, pw });
    });
    // ---- pelacak misi
    const ty = Tp + pw + 16 * s;
    const tw = Math.min(250 * s, w * 0.36);
    this.trackBg = this.add.rectangle(L, ty, tw, 46 * s, 0x10121f, 0.72).setOrigin(0).setStrokeStyle(1, GOLD, 0.6).setInteractive({ useHandCursor: true });
    this.trackBg.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      if (!this.modal) this.openMenu('misi');
    });
    this.trackTitle = this.txt(L + 6, ty + 4, '', 8.5, '#ffd166', { fontStyle: 'bold', wordWrap: { width: tw - 12 } });
    this.trackText = this.txt(L + 6, ty + 16 * s, '', 8, '#ffffff', { wordWrap: { width: tw - 12 }, lineSpacing: 1 });
    this.hud.add([this.trackBg, this.trackTitle, this.trackText]);
    this.trackW = tw;
    this.trackY = ty;

    // ---- kanan atas: minimap, wilayah, jam, koin, MENU
    const mmw = Math.round(112 * s);
    const mmh = Math.round(83 * s);
    const mx = w - R - mmw;
    const my = Tp;
    this.mm = { x: mx, y: my, w: mmw, h: mmh };
    const mmBg = this.add.rectangle(mx - 2, my - 2, mmw + 4, mmh + 4, INK).setOrigin(0).setStrokeStyle(2, GOLD).setInteractive({ useHandCursor: true });
    mmBg.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      if (!this.modal) this.openMenu('peta');
    });
    const mmImg = this.add.image(mx, my, 'minimap3').setOrigin(0).setDisplaySize(mmw, mmh);
    const fogImg = this.add.image(mx, my, 'fog3').setOrigin(0).setDisplaySize(mmw, mmh);
    this.mmDot = this.add.circle(mx, my, 2.5 * s, 0xff3a3a).setStrokeStyle(1, 0xffffff);
    this.mmTarget = this.add.circle(mx, my, 2.5 * s, GOLD).setStrokeStyle(1, INK);
    this.mmIndoor = this.txt(mx + mmw / 2, my + mmh / 2, '', 9, '#ffd166', { fontStyle: 'bold', align: 'center', backgroundColor: '#000000aa', wordWrap: { width: mmw - 8 } }).setOrigin(0.5);
    this.regionTxt = this.txt(mx + mmw, my + mmh + 5, '', 8, '#ffffff', { fontStyle: 'bold', align: 'right' }).setOrigin(1, 0);
    this.clockTxt = this.txt(mx + mmw, my + mmh + 17 * s, '', 8, '#c9cee0', { align: 'right' }).setOrigin(1, 0);
    this.hud.add([mmBg, mmImg, fogImg, this.mmDot, this.mmTarget, this.mmIndoor, this.regionTxt, this.clockTxt]);
    const menuB = this.button(this.hud, mx - 40 * s, my + 16 * s, 64 * s, 30 * s, '☰ MENU', GOLD, () => !this.modal && this.openMenu('tim'), 10);
    this.menuBtn = menuB;
    this.goldTxt = this.txt(mx - 40 * s, my + 40 * s, '', 9, '#ffd23f', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5, 0);
    this.hud.add(this.goldTxt);

    // ---- panah petunjuk & banner
    this.arrow = this.add.triangle(0, 0, 0, -9 * s, 7 * s, 7 * s, -7 * s, 7 * s, GOLD).setStrokeStyle(2, INK).setDepth(9).setVisible(false);
    this.arrowTxt = this.txt(0, 0, '', 8, '#ffd166', { fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(9).setVisible(false);
    this.hud.add([this.arrow, this.arrowTxt]);

    // ---- kontrol (bawah)
    this.joyR = 46 * s;
    this.joyHome = { x: L + 12 * s + this.joyR, y: h - B - 10 * s - this.joyR };
    this.joyBase = this.add.circle(this.joyHome.x, this.joyHome.y, this.joyR, 0xffffff, 0.12).setStrokeStyle(2, 0xffffff, 0.5).setAlpha(0.3);
    this.joyThumb = this.add.circle(this.joyHome.x, this.joyHome.y, 19 * s, 0xffffff, 0.5).setAlpha(0.4);
    this.ctrl.add([this.joyBase, this.joyThumb]);
    const C = { x: w - R - 44 * s, y: h - B - 44 * s };
    this.atkC = C;
    const atk = this.add.circle(C.x, C.y, 34 * s, 0xff6a5a).setStrokeStyle(3, INK).setInteractive({ useHandCursor: true });
    const atkT = this.txt(C.x, C.y, 'SERANG', 10, '#ffffff', { fontStyle: 'bold', stroke: '#1b1624', strokeThickness: 3 }).setOrigin(0.5);
    atk.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      atk.setScale(0.92);
      this.time.delayedCall(80, () => atk.setScale(1));
      this.bus.emit('attack');
      this.atkHeld = true;
    });
    atk.on('pointerup', () => (this.atkHeld = false));
    atk.on('pointerout', () => (this.atkHeld = false));
    this.ctrl.add([atk, atkT]);
    // 4 tombol skill melingkar
    this.skillBtns = [];
    [170, 212, 252, 292].forEach((deg, i) => {
      const a = Phaser.Math.DegToRad(deg);
      const r = 76 * s;
      const x = C.x + Math.cos(a) * r;
      const y = C.y + Math.sin(a) * r;
      const rad = 21 * s;
      const c = this.add.circle(x, y, rad, 0x2a2f50).setStrokeStyle(2, GOLD).setInteractive({ useHandCursor: true });
      const cd = this.add.graphics();
      const t = this.txt(x, y - 3 * s, '', 7, '#ffffff', { fontStyle: 'bold', align: 'center', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
      const mpT = this.txt(x, y + 10 * s, '', 6.5, '#9ad0ff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
      const key = this.txt(x - rad + 2, y - rad, `${i + 1}`, 6.5, '#ffd166', { stroke: '#000', strokeThickness: 2 });
      c.on('pointerdown', (p, aa, bb, e) => {
        e?.stopPropagation();
        c.setScale(0.9);
        this.time.delayedCall(80, () => c.setScale(1));
        this.bus.emit('skill', i);
      });
      this.ctrl.add([c, cd, t, mpT, key]);
      this.skillBtns.push({ c, cd, t, mpT, x, y, rad });
    });
    // AKSI
    const ax = C.x - 150 * s;
    const ay = C.y + 6 * s;
    this.actBtn = this.add.circle(ax, ay, 26 * s, 0x3fd47a).setStrokeStyle(3, INK).setInteractive({ useHandCursor: true });
    this.actTxt = this.txt(ax, ay, 'AKSI', 8.5, '#10241a', { fontStyle: 'bold', align: 'center', wordWrap: { width: 50 * s } }).setOrigin(0.5);
    this.actBtn.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.actBtn.setScale(0.92);
      this.time.delayedCall(80, () => this.actBtn.setScale(1));
      this.pressAction();
    });
    this.ctrl.add([this.actBtn, this.actTxt]);
    // ramuan cepat & naga
    const px2 = ax;
    const py2 = ay - 52 * s;
    this.potBtn = this.add.circle(px2, py2, 17 * s, 0x3a2a4a).setStrokeStyle(2, 0xff8a8a).setInteractive({ useHandCursor: true });
    this.potIcon = this.add.image(px2, py2 - 2 * s, 'items', ITEMS.ramuanHP.frame).setScale(1.3 * s);
    this.potTxt = this.txt(px2 + 10 * s, py2 + 8 * s, '', 7, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
    this.potBtn.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.bus.emit('quickPotion');
    });
    this.ctrl.add([this.potBtn, this.potIcon, this.potTxt]);
    this.flyBtn = this.add.circle(px2 - 42 * s, py2 + 4 * s, 17 * s, 0xa03a1a).setStrokeStyle(2, GOLD).setInteractive({ useHandCursor: true });
    this.flyTxt = this.txt(px2 - 42 * s, py2 + 4 * s, 'NAGA', 7, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    this.flyBtn.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.bus.emit('toggleFly');
    });
    this.ctrl.add([this.flyBtn, this.flyTxt]);
    // teks label aksi (di atas tombol AKSI)
    this.nearTxt = this.txt(ax, ay - 34 * s, '', 8, '#ffffff', { fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 4, y: 2 }, align: 'center' }).setOrigin(0.5, 1);
    this.ctrl.add(this.nearTxt);
    this.setModal(this.modal);
    this.refreshHud(true);
  }

  // ------------------------------------------------------------------ pembaruan HUD tiap frame
  update(time) {
    if (!this.hud) return;
    if (this.atkHeld && time > (this.nextHold || 0)) {
      this.nextHold = time + 400;
      if (!this.modal) this.bus.emit('attack');
    }
    this.refreshHud(false, time);
    this.updateToasts();
  }

  refreshHud(force, time = this.time.now) {
    if (!force && time < (this.nextHud || 0)) return;
    this.nextHud = time + 100;
    const s = this.s;
    const w = this.world;
    // party
    if (this.partyIcons.length !== state.team.length || this.partyIcons.some((p, i) => p.id !== state.team[i])) return this.build();
    this.partyIcons.forEach((pi) => {
      const h = state.heroes[pi.id];
      const st = heroStats(pi.id);
      pi.hp.width = pi.pw * Math.max(0, h.hp / st.maxHp);
      pi.hp.fillColor = h.hp / st.maxHp > 0.5 ? 0x3fd47a : h.hp / st.maxHp > 0.25 ? 0xffd166 : 0xff5d5d;
      pi.mp.width = pi.pw * Math.max(0, h.mp / st.maxMp);
      pi.dead.setVisible(!h.alive);
      pi.deadT.setVisible(!h.alive);
      pi.lv.setText(`${h.lvl}`);
      const act = pi.id === state.active;
      pi.frame.setStrokeStyle(act ? 3 : 2, act ? GOLD : 0x5a6070);
      const key = portraitKey(pi.id);
      if (pi.img.texture.key !== key && this.textures.exists(key)) pi.img.setTexture(key).setDisplaySize(pi.pw, pi.pw);
    });
    // pelacak misi
    const tr = state.tracked;
    let title = '';
    let text = '';
    if (!tr || tr.cat === 'main') {
      const o = mainObjective();
      title = `★ BAB ${o.chapter}: ${o.title}`;
      text = o.text;
    } else {
      const def = w.questDef?.(tr.id);
      const step = w.questStep?.(tr.id);
      if (!def || !step) state.tracked = { cat: 'main', id: 'main' };
      else {
        title = `${{ side: '! SAMPINGAN', npc: '? WARGA', guild: '⚔ GUILD', role: '♛ PERAN' }[tr.cat] || ''}: ${def.title}`;
        const q = state.quests[tr.id];
        text = step.t === 'kill' ? `${step.text} (${q.n || 0}/${step.n})` : step.t === 'collect' ? `${step.text} (${Math.min(step.n, state.inv[step.item] || 0)}/${step.n})` : step.text;
      }
    }
    // jarak & panah
    const tgt = this.resolveTarget();
    if (tgt) text += `   → ${tgt.dist} m`;
    this.trackTitle.setText(title);
    this.trackText.setText(text);
    this.trackBg.height = Math.max(34 * s, this.trackText.y - this.trackY + this.trackText.height + 6);
    this.updateArrow(tgt);
    // minimap
    const p = w.player;
    const tx = p.x / 16;
    const ty = p.y / 16;
    const room = w.room;
    if (room) {
      this.mmDot.setVisible(false);
      this.mmIndoor.setText(ROOMS[room].title).setVisible(true);
    } else {
      this.mmIndoor.setVisible(false);
      this.mmDot.setVisible(true).setPosition(this.mm.x + (tx / OUT_W) * this.mm.w, this.mm.y + (ty / OUT_H) * this.mm.h);
    }
    if (tgt?.tile) {
      const o = tgt.outdoor;
      this.mmTarget.setVisible(true).setPosition(this.mm.x + (o.x / OUT_W) * this.mm.w, this.mm.y + (o.y / OUT_H) * this.mm.h);
    } else this.mmTarget.setVisible(false);
    const k = regionAt(Math.floor(tx), Math.floor(ty));
    if (k) this.regionTxt.setText(`${KNAME[k]} · ${explorePct(k)}%`);
    this.clockTxt.setText(`Hari ${state.day} · ${timeText()}`);
    this.goldTxt.setText(`${state.gold} G`);
    // skill
    const hero = state.heroes[state.active];
    this.skillBtns.forEach((b, i) => {
      const sk = hero.equip[i];
      b.cd.clear();
      if (!sk || !SKILLS[sk]) {
        b.t.setText('—');
        b.mpT.setText('');
        b.c.setFillStyle(0x2a2f50, 0.6);
        return;
      }
      const def = SKILLS[sk];
      const short = def.name.split(' ').map((wd) => wd.slice(0, 6)).slice(0, 2).join('\n');
      b.t.setText(short.toUpperCase());
      b.mpT.setText(def.mp ? `${def.mp}` : '');
      const col = EL_COLOR[def.el] || 0x9aa8ff;
      b.c.setFillStyle(Phaser.Display.Color.ValueToColor(col).darken(45).color, 1);
      b.c.setStrokeStyle(2, hero.mp < def.mp ? 0xff5d5d : col);
      const left = w.combat ? w.combat.cooldownLeft(state.active, sk) : 0;
      if (left > 0) {
        const fr = left / def.cd;
        b.cd.fillStyle(0x000000, 0.6).slice(b.x, b.y, b.rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fr, false).fillPath();
      }
    });
    // AKSI
    const ni = w.nearInteract;
    const lbl = ni ? { npc: 'BICARA', chest: 'BUKA', waystone: 'TELEPORT', board: 'LIHAT', stall: 'BELI', campfire: 'ISTIRAHAT', egg: 'PERIKSA', crown: 'AMBIL', memory: 'AMBIL', dragonEgg: 'AMBIL', sword: 'CABUT', altar: 'PASANG', tower: 'SERANG', fort: 'LIHAT', barrier: 'LIHAT', hanaDate: 'KENCAN', port: 'BERLAYAR', dock: 'BERLABUH', shrine: 'LATIHAN', mana: 'LATIHAN', clock: 'LIHAT' }[ni.kind] || 'AKSI' : 'AKSI';
    this.actTxt.setText(lbl);
    this.actBtn.setAlpha(ni ? 1 : 0.55);
    this.nearTxt.setText(ni ? ni.label : '').setVisible(!!ni);
    const pots = ['ramuanHP', 'ramuanHP2', 'roti', 'daging', 'ikan', 'onigiri', 'sup', 'kue'].reduce((a, kk) => a + (state.inv[kk] || 0), 0);
    this.potTxt.setText(`${pots}`);
    const pet = !!state.secret.pet;
    this.flyBtn.setVisible(pet);
    this.flyTxt.setVisible(pet).setText(state.flying ? 'TURUN' : 'NAGA');
  }

  // tentukan posisi target misi dalam koordinat dunia (menangani target di dalam/luar ruangan)
  resolveTarget() {
    const w = this.world;
    if (!w.trackedTarget) return null;
    const tg = w.trackedTarget();
    const t = w.targetTile(tg);
    if (!t) return null;
    const room = w.room;
    const tRoom = roomAt(t.x, t.y);
    let aim = t;
    if (room && tRoom !== room) {
      const ex = ROOMS[room].exit;
      aim = { x: ex.x, y: ex.y };
    } else if (!room && tRoom) aim = outdoorPos(t.x, t.y);
    const outdoor = tRoom ? outdoorPos(t.x, t.y) : t;
    const p = w.player;
    const dist = Math.round(Math.hypot(aim.x * 16 + 8 - p.x, aim.y * 16 + 8 - p.y) / 16);
    return { tile: t, aim, outdoor, dist };
  }

  updateArrow(tgt) {
    if (!tgt || this.modal) {
      this.arrow.setVisible(false);
      this.arrowTxt.setVisible(false);
      return;
    }
    const w = this.world;
    const cam = w.cameras.main;
    const wx = tgt.aim.x * 16 + 8;
    const wy = tgt.aim.y * 16 + 4;
    const sx = (wx - cam.worldView.x) * cam.zoom;
    const sy = (wy - cam.worldView.y) * cam.zoom;
    const { width: W, height: H } = this.scale;
    const s = this.s;
    const top = this.trackY + this.trackBg.height + 14 * s;
    const minX = this.L + 20 * s;
    const maxX = W - this.R - 20 * s;
    const minY = Math.max(top, this.mm.y + this.mm.h + 40 * s);
    const maxY = H - this.B - 110 * s;
    const on = sx > minX && sx < maxX && sy > minY && sy < maxY;
    if (on) {
      if (tgt.dist <= 1) {
        this.arrow.setVisible(false);
        this.arrowTxt.setVisible(false);
        return;
      }
      const bob = Math.sin(this.time.now / 180) * 4 * s;
      this.arrow.setVisible(true).setPosition(sx, sy - 26 * s + bob).setRotation(Math.PI);
      this.arrowTxt.setVisible(false);
    } else {
      const cx = W / 2;
      const cy = H / 2;
      const a = Math.atan2(sy - cy, sx - cx);
      let ex = cx + Math.cos(a) * 1000;
      let ey = cy + Math.sin(a) * 1000;
      ex = Phaser.Math.Clamp(ex, minX, maxX);
      ey = Phaser.Math.Clamp(ey, minY, maxY);
      this.arrow.setVisible(true).setPosition(ex, ey).setRotation(a + Math.PI / 2);
      this.arrowTxt.setVisible(true).setPosition(ex - Math.cos(a) * 18 * s, ey - Math.sin(a) * 18 * s).setText(`${tgt.dist}m`);
    }
  }

  // ------------------------------------------------------------------ notifikasi
  toast(msg) {
    const { width: w } = this.scale;
    const s = this.s;
    const t = this.txt(w / 2, 0, msg, 9.5, '#ffffff', { fontStyle: 'bold', backgroundColor: '#10121fdd', padding: { x: 8, y: 4 }, align: 'center', wordWrap: { width: Math.min(w * 0.5, 420 * s) } }).setOrigin(0.5, 0).setDepth(50);
    t.born = this.time.now;
    this.toasts.push(t);
    if (this.toasts.length > 3) this.toasts.shift().destroy();
  }

  updateToasts() {
    const s = this.s;
    let y = this.Tp + 44 * s;
    this.toasts = this.toasts.filter((t) => {
      const age = this.time.now - t.born;
      if (age > 3800) {
        t.destroy();
        return false;
      }
      t.setAlpha(age > 3300 ? (3800 - age) / 500 : 1);
      t.y = y;
      y += t.height + 4;
      return true;
    });
  }

  banner({ title, sub, color }) {
    const { width: w, height: h } = this.scale;
    const s = this.s;
    this.bannerObj?.destroy();
    const c = this.add.container(w / 2, h * 0.3).setDepth(20);
    const t1 = this.txt(0, 0, title, 18, color || '#ffd166', { fontStyle: 'bold', stroke: '#1b1624', strokeThickness: 6, align: 'center' }).setOrigin(0.5);
    const t2 = this.txt(0, 22 * s, sub || '', 10, '#ffffff', { stroke: '#1b1624', strokeThickness: 4, align: 'center', wordWrap: { width: w * 0.7 } }).setOrigin(0.5, 0);
    c.add([t1, t2]);
    c.setAlpha(0);
    this.bannerObj = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 300 });
    this.tweens.add({ targets: c, alpha: 0, delay: 2400, duration: 500, onComplete: () => c.destroy() });
  }

  // ------------------------------------------------------------------ dialog
  openDialog({ lines, onDone }) {
    if (this.modal && this.modal !== 'dialog' && this.modal !== 'npc') this.closePanel(true);
    if (this.modal === 'npc') this.closePanel(true);
    if (this.modal === 'dialog') {
      // antrikan
      this.dlgQueue = (this.dlgQueue || []).concat([{ lines, onDone }]);
      return;
    }
    this.dlg = { lines: lines.map((l) => (typeof l === 'string' ? { who: state.active, text: l } : l)), i: 0, onDone };
    this.setModal('dialog');
    this.showDialogLine();
  }

  showDialogLine() {
    const { width: w, height: h } = this.scale;
    const s = this.s;
    this.dlgBox?.destroy(true);
    const line = this.dlg.lines[this.dlg.i];
    const c = this.add.container(0, 0).setDepth(30);
    const bh = 82 * s;
    const x0 = this.L;
    const bw = w - this.L - this.R;
    const y0 = h - this.B - bh;
    const bg = this.add.rectangle(x0, y0, bw, bh, BG, 0.96).setOrigin(0).setStrokeStyle(3, GOLD).setInteractive();
    bg.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.advanceDialog();
    });
    c.add(bg);
    let tx = x0 + 12;
    const pk = portraitKey(line.who);
    if (pk && this.textures.exists(pk)) {
      const ps = bh - 14;
      c.add(this.add.rectangle(x0 + 8 + ps / 2, y0 + bh / 2, ps + 4, ps + 4, INK));
      c.add(this.add.image(x0 + 8 + ps / 2, y0 + bh / 2, pk).setDisplaySize(ps, ps));
      tx = x0 + 18 + ps;
    }
    const name = npcName(line.who);
    c.add(this.txt(tx, y0 + 7, name, 10, '#ffd166', { fontStyle: 'bold' }));
    const body = this.txt(tx, y0 + 7 + 15 * s, '', 10, '#ffffff', { wordWrap: { width: x0 + bw - tx - 16 }, lineSpacing: 3 });
    c.add(body);
    c.add(this.txt(x0 + bw - 10, y0 + bh - 6, '▼ ketuk', 7.5, '#c9cee0').setOrigin(1, 1));
    this.dlgBox = c;
    // efek mengetik
    const full = line.text;
    let i = 0;
    this.dlgTyping = true;
    this.dlgFull = full;
    this.dlgBody = body;
    this.dlgEvent?.remove();
    this.dlgEvent = this.time.addEvent({
      delay: 18,
      repeat: full.length - 1,
      callback: () => {
        i += 1;
        body.setText(full.slice(0, i));
        if (i >= full.length) this.dlgTyping = false;
      },
    });
    audio.sfx('blip', 0.3);
  }

  advanceDialog() {
    if (!this.dlg) return;
    if (this.dlgTyping) {
      this.dlgEvent?.remove();
      this.dlgBody.setText(this.dlgFull);
      this.dlgTyping = false;
      return;
    }
    this.dlg.i += 1;
    if (this.dlg.i < this.dlg.lines.length) return this.showDialogLine();
    const cb = this.dlg.onDone;
    this.dlg = null;
    this.dlgBox?.destroy(true);
    this.dlgBox = null;
    const q = this.dlgQueue?.shift();
    this.setModal(null);
    if (q) this.time.delayedCall(10, () => this.openDialog(q));
    cb?.();
  }

  openChoice({ who, question, options, onDone }) {
    this.closePanel(true);
    this.setModal('choice');
    const { width: w, height: h } = this.scale;
    const s = this.s;
    const c = this.add.container(0, 0).setDepth(30);
    const bw = Math.min(w - this.L - this.R, 540 * s);
    const x0 = w / 2 - bw / 2;
    c.add(this.add.rectangle(0, 0, w, h, 0x000000, 0.4).setOrigin(0).setInteractive());
    const q = this.txt(x0 + 10, 0, `${npcName(who)}: ${question}`, 9.5, '#ffd166', { wordWrap: { width: bw - 20 } });
    const bh = q.height + 22 + options.length * 31 * s;
    const y0 = Math.max(this.Tp, h - this.B - bh);
    const bg = this.add.rectangle(x0, y0, bw, bh, BG, 0.97).setOrigin(0).setStrokeStyle(3, GOLD);
    q.y = y0 + 8;
    c.add([bg, q]);
    options.forEach((o, i) => {
      const grey = /batal|nanti/i.test(o);
      this.button(c, w / 2, y0 + q.height + 14 + 14 * s + i * 31 * s, bw - 30, 26 * s, o, grey ? 0x9aa3ad : 0x9aa8ff, () => {
        this.pendingChoice = null;
        c.destroy(true);
        this.panel = null;
        this.setModal(null);
        onDone(i);
      }, 9.5);
    });
    this.panel = c;
    this.pendingChoice = onDone;
  }

  // ------------------------------------------------------------------ menu NPC
  openNpcMenu({ id, options }) {
    this.closePanel(true);
    this.setModal('npc');
    const { width: w, height: h } = this.scale;
    const s = this.s;
    const c = this.add.container(0, 0).setDepth(25);
    const shade = this.add.rectangle(0, 0, w, h, 0x000000, 0.25).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closePanel());
    c.add(shade);
    const n = NPCS[id];
    const cols = options.length > 6 ? 2 : 1;
    const bw = (cols === 2 ? 170 : 210) * s;
    const rows = Math.ceil((options.length + 1) / cols);
    const pw = bw * cols + 24 + (cols - 1) * 8;
    const ph = 64 * s + rows * 30 * s;
    const x0 = w - this.R - pw;
    const y0 = Math.max(this.Tp, h / 2 - ph / 2);
    c.add(this.add.rectangle(x0, y0, pw, ph, BG, 0.97).setOrigin(0).setStrokeStyle(3, GOLD).setInteractive());
    const pk = portraitKey(id);
    c.add(this.add.image(x0 + 12 + 20 * s, y0 + 10 + 20 * s, pk).setDisplaySize(40 * s, 40 * s));
    const r = state.rel[id];
    const hearts = id === 'rhea_npc' ? `Ikatan ${state.rheaBond}/10` : `♥ ${r?.hearts || 0}/10${r?.lover ? ' · Kekasih' : ''}`;
    c.add(this.txt(x0 + 20 + 40 * s, y0 + 10, n.name, 11, '#ffd166', { fontStyle: 'bold' }));
    c.add(this.txt(x0 + 20 + 40 * s, y0 + 26 * s, `${n.role}`, 8, '#c9cee0', { wordWrap: { width: pw - 60 * s - 30 } }));
    c.add(this.txt(x0 + 20 + 40 * s, y0 + 40 * s, hearts, 8, '#ff9cc2'));
    const all = [...options, { id: 'close', label: '✕ Tutup' }];
    all.forEach((o, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = x0 + 12 + col * (bw + 8) + bw / 2;
      const by = y0 + 64 * s + row * 30 * s + 12 * s;
      const color = o.id === 'close' ? 0x9aa3ad : o.label.startsWith('★') ? GOLD : o.label.startsWith('!') ? 0xffa94d : o.label.startsWith('♥') ? 0xff9cc2 : 0xc9d4ff;
      this.button(c, bx, by, bw, 25 * s, o.label, color, () => {
        this.closePanel();
        if (o.id !== 'close') this.bus.emit('npcAction', { npc: id, id: o.id, q: o.q });
      }, 9);
    });
    this.panel = c;
  }

  closePanel(silent = false) {
    if (this.pendingChoice) {
      const f = this.pendingChoice;
      this.pendingChoice = null;
      this.time.delayedCall(1, () => f(-1));
    }
    this.panel?.destroy(true);
    this.panel = null;
    this.subPanel?.destroy(true);
    this.subPanel = null;
    if (this.modal && this.modal !== 'dialog' && this.modal !== 'minigame') this.setModal(null);
    if (!silent) audio.sfx('click', 0.3);
  }
}

Object.assign(UIScene.prototype, PanelMixin);
export { REGIONS, CHESTS, saveGame };
