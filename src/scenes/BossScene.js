import Phaser from 'phaser';
import { state, heroStats, aliveTeam, teamLevel, healTeam } from '../state.js';
import { HEROES } from '../data/characters.js';
import { SKILLS } from '../data/skills.js';
import { textureFor, ITEMS } from '../data/items.js';
import { audio } from '../audio.js';
import { FX, EL_COLOR } from '../fx.js';
import { Combat } from '../combat.js';
import { DIR_FRAME } from './BootScene.js';

const AW = 520;
const AH = 320;
const BOSSES = {
  dragon: { name: 'NAGA MERAH IGNIS', tex: 'boss_dragon', anim: 'boss_dragon_anim', hp: 1300, atk: 26, def: 10, scale: 0.85, body: [110, 60], music: 'dragon', bg: [0x3a1a10, 0x6a2a14], floor: 0x4a3a30 },
  malgrave: { name: 'RAJA MALGRAVE', tex: 'boss_malgrave', anim: 'boss_malgrave_anim', hp: 1700, atk: 30, def: 14, scale: 1.0, body: [44, 70], music: 'boss3', bg: [0x1b1418, 0x3a1a1a], floor: 0x3a3436, draknor: true },
  morgath: { name: 'RATU PENYIHIR MORGATH', tex: 'boss_morgath', anim: 'boss_morgath_anim', hp: 2100, atk: 32, def: 12, scale: 1.0, body: [44, 74], music: 'witch', bg: [0x120a24, 0x3a1a5a], floor: 0x3a2e4a },
};

// Arena pertarungan boss dengan tim (HP masing-masing karakter, skill, ganti karakter)
export default class BossScene extends Phaser.Scene {
  constructor() {
    super('Boss');
  }

  init(data) {
    this.data_ = data;
    this.kind = data.kind;
    this.cfg = BOSSES[this.kind];
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.over = false;
    this.facing = 'up';
    this.ctrl = { x: 0, y: 0 };
    this.joyId = null;
    const cfg = this.cfg;
    audio.playMusic(cfg.music);
    this.physics.world.setBounds(0, 0, AW, AH);
    // arena
    const g = this.add.graphics();
    g.fillStyle(cfg.bg[0], 1).fillRect(-400, -400, AW + 800, AH + 800);
    g.fillStyle(cfg.floor, 1).fillRect(0, 0, AW, AH);
    g.lineStyle(4, cfg.bg[1], 1).strokeRect(0, 0, AW, AH);
    for (let x = 0; x < AW; x += 32) for (let y = 0; y < AH; y += 32) if ((x + y) % 64 === 0) g.fillStyle(0xffffff, 0.04).fillRect(x, y, 32, 32);
    this.fx = new FX(this, 900);
    // pemain
    const h = state.heroes[state.active];
    this.player = this.physics.add.sprite(AW / 2, AH - 50, textureFor(state.active, h.outfit, state.active === 'hana' && state.transformedUntil > Date.now()), DIR_FRAME.up).setOrigin(0.5, 0.94);
    this.player.body.setSize(12, 8).setOffset(10, 22);
    this.player.setCollideWorldBounds(true);
    this.combat = new Combat(this, {
      onKill: (e) => e.isBoss && this.win(),
      onHeroDown: (id) => this.heroDown(id),
      ai: (e, p, time, d) => (e.isBoss ? this.bossAI(e, p, time, d) : false),
      canStand: (x, y) => x > 8 && x < AW - 8 && y > 16 && y < AH - 4,
      invulnerable: () => this.over,
      onTransform: () => this.refreshPlayer(),
    });
    // boss
    const lvl = teamLevel();
    const mult = 1 + lvl * 0.09;
    const b = this.physics.add.sprite(AW / 2, 90, cfg.tex, 0).setOrigin(0.5, 0.85).setScale(cfg.scale).play(cfg.anim);
    b.body.setSize(cfg.body[0], cfg.body[1]).setOffset((b.width - cfg.body[0]) / 2, b.height - cfg.body[1] - 6);
    b.setCollideWorldBounds(true);
    Object.assign(b, { type: this.kind, def: { name: cfg.name, draknor: !!cfg.draknor, drops: [] }, lvl, maxHp: Math.round(cfg.hp * mult), atk: Math.round(cfg.atk * (1 + lvl * 0.06)), defense: Math.round(cfg.def * (1 + lvl * 0.05)), speed: 60, ai: 'boss', fly: true, home: { x: AW / 2, y: 90 }, aggro: 9999, status: {}, nextAct: 2000, nextHit: 0, isBoss: true, title: cfg.name });
    b.hp = b.maxHp;
    b.hpBar = this.add.graphics();
    this.combat.enemies.add(b);
    this.boss = b;
    this.phase = 1;
    this.telegraphs = [];
    // kamera
    const cam = this.cameras.main;
    cam.setBounds(-60, -60, AW + 120, AH + 120);
    cam.setZoom(Phaser.Math.Clamp(Math.min(W / (AW * 0.75), H / (AH * 0.95)), 1, 3));
    cam.startFollow(this.player, true, 0.12, 0.12);
    cam.setBackgroundColor('#05060c');
    // HUD (kamera terpisah agar tidak ikut zoom)
    this.hudCam = this.cameras.add(0, 0, W, H);
    this.hud = this.add.container(0, 0);
    this.buildHud();
    this.cameras.main.ignore(this.hud);
    this.hudCam.ignore(this.children.list.filter((o) => o !== this.hud));
    // keyboard
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    const kb = this.input.keyboard;
    kb.on('keydown-F', () => this.attack());
    kb.on('keydown-J', () => this.attack());
    ['ONE', 'TWO', 'THREE', 'FOUR'].forEach((k, i) => kb.on(`keydown-${k}`, () => this.cast(i)));
    kb.on('keydown-Q', () => this.cycle());
    kb.on('keydown-R', () => this.potion());
    // joystick
    this.input.on('pointerdown', (p, over) => {
      if (over.length || this.over) return;
      if (p.x < W * 0.45 && this.joyId === null) {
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
      const dd = Math.hypot(dx, dy);
      if (dd > R) {
        dx = (dx / dd) * R;
        dy = (dy / dd) * R;
      }
      this.joyThumb.setPosition(this.joyBase.x + dx, this.joyBase.y + dy);
      const nx = dx / R;
      const ny = dy / R;
      const dead = Math.hypot(nx, ny) < 0.18;
      this.ctrl.x = dead ? 0 : nx;
      this.ctrl.y = dead ? 0 : ny;
    });
    const rel = (p) => {
      if (p.id !== this.joyId) return;
      this.joyId = null;
      this.ctrl.x = 0;
      this.ctrl.y = 0;
      this.joyBase.setPosition(this.joyHome.x, this.joyHome.y).setAlpha(0.3);
      this.joyThumb.setPosition(this.joyHome.x, this.joyHome.y).setAlpha(0.4);
    };
    this.input.on('pointerup', rel);
    this.input.on('pointerupoutside', rel);
    this.banner(cfg.name, 'Kalahkan bos! Ketuk potret untuk ganti karakter.');
    if (!state.heroes[state.active].alive) this.cycle();
  }

  // semua objek baru otomatis disembunyikan dari kamera HUD
  addToHud(objs) {
    this.hud.add(objs);
  }

  buildHud() {
    const { width: W, height: H } = this.scale;
    const s = (this.s = Phaser.Math.Clamp(Math.min(W, H) / 360, 0.9, 2));
    const lvl = audio.settings.safe ?? 1;
    const L = Math.round((10 + lvl * 14) * s);
    const R = L;
    const T = Math.round((6 + lvl * 6) * s);
    const B = Math.round((6 + lvl * 4) * s);
    const add = (o) => {
      this.hud.add(o);
      return o;
    };
    const txt = (x, y, str, size, color = '#ffffff', extra = {}) => add(this.add.text(x, y, str, { fontFamily: 'monospace', fontSize: `${Math.round(size * s)}px`, color, ...extra }));
    // tim
    this.icons = [];
    const pw = 28 * s;
    state.team.forEach((id, i) => {
      const x = L + i * (pw + 4 * s);
      const fr = add(this.add.rectangle(x + pw / 2, T + pw / 2, pw + 4, pw + 4, 0x1b1624).setStrokeStyle(2, 0x5a6070).setInteractive({ useHandCursor: true }));
      const im = add(this.add.image(x + pw / 2, T + pw / 2, `${textureFor(id, state.heroes[id].outfit)}_p`).setDisplaySize(pw, pw));
      const dead = add(this.add.rectangle(x + pw / 2, T + pw / 2, pw, pw, 0, 0.65).setVisible(false));
      const hp = add(this.add.rectangle(x, T + pw + 4, pw, 4 * s, 0x3fd47a).setOrigin(0, 0.5));
      const mp = add(this.add.rectangle(x, T + pw + 4 + 4 * s, pw, 2.5 * s, 0x5aa8e0).setOrigin(0, 0.5));
      fr.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        this.switchTo(id);
      });
      this.icons.push({ id, fr, im, dead, hp, mp, pw });
    });
    // HP boss (di kanan barisan tim supaya tidak bertumpuk)
    const bx0 = L + state.team.length * (pw + 4 * s) + 14 * s;
    const bw = Math.max(120 * s, W - R - bx0);
    add(this.add.rectangle(bx0 - 2, T + 4 * s, bw + 4, 14 * s, 0x1b1624).setOrigin(0, 0));
    this.bossBar = add(this.add.rectangle(bx0, T + 6 * s, bw, 10 * s, 0xff4a4a).setOrigin(0, 0));
    this.bossBarW = bw;
    txt(bx0 + bw / 2, T + 20 * s, this.cfg.name, 9, '#ffd166', { fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 0);
    // joystick
    this.joyR = 44 * s;
    this.joyHome = { x: L + 12 * s + this.joyR, y: H - B - 10 * s - this.joyR };
    this.joyBase = add(this.add.circle(this.joyHome.x, this.joyHome.y, this.joyR, 0xffffff, 0.12).setStrokeStyle(2, 0xffffff, 0.5).setAlpha(0.3));
    this.joyThumb = add(this.add.circle(this.joyHome.x, this.joyHome.y, 18 * s, 0xffffff, 0.5).setAlpha(0.4));
    // tombol
    const C = { x: W - R - 44 * s, y: H - B - 44 * s };
    const atk = add(this.add.circle(C.x, C.y, 34 * s, 0xff6a5a).setStrokeStyle(3, 0x1b1624).setInteractive({ useHandCursor: true }));
    txt(C.x, C.y, 'SERANG', 10, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5);
    atk.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.attack();
      this.held = true;
    });
    atk.on('pointerup', () => (this.held = false));
    atk.on('pointerout', () => (this.held = false));
    this.sbtn = [];
    [170, 212, 252, 292].forEach((deg, i) => {
      const a = Phaser.Math.DegToRad(deg);
      const x = C.x + Math.cos(a) * 76 * s;
      const y = C.y + Math.sin(a) * 76 * s;
      const c = add(this.add.circle(x, y, 21 * s, 0x2a2f50).setStrokeStyle(2, 0xffd166).setInteractive({ useHandCursor: true }));
      const cd = add(this.add.graphics());
      const t = txt(x, y - 3 * s, '', 7, '#ffffff', { fontStyle: 'bold', align: 'center', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
      const m = txt(x, y + 10 * s, '', 6.5, '#9ad0ff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
      c.on('pointerdown', (p, aa, bb, e) => {
        e?.stopPropagation();
        this.cast(i);
      });
      this.sbtn.push({ c, cd, t, m, x, y, r: 21 * s });
    });
    const pb = add(this.add.circle(C.x - 150 * s, C.y + 6 * s, 22 * s, 0x3a2a4a).setStrokeStyle(2, 0xff8a8a).setInteractive({ useHandCursor: true }));
    add(this.add.image(pb.x, pb.y - 2 * s, 'items', ITEMS.ramuanHP.frame).setScale(1.5 * s));
    this.potT = txt(pb.x + 12 * s, pb.y + 10 * s, '', 7, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
    pb.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.potion();
    });
    const rb = add(this.add.circle(C.x - 150 * s, C.y - 48 * s, 18 * s, 0x6a4a1a).setStrokeStyle(2, 0xffd166).setInteractive({ useHandCursor: true }));
    add(this.add.image(rb.x, rb.y, 'items', ITEMS.pembangkit.frame).setScale(1.3 * s));
    this.revT = txt(rb.x + 11 * s, rb.y + 9 * s, '', 7, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);
    rb.on('pointerdown', (p, a, b, e) => {
      e?.stopPropagation();
      this.revivePotion();
    });
    this.toastT = txt(W / 2, T + 40 * s, '', 9, '#ffffff', { fontStyle: 'bold', backgroundColor: '#000000aa', padding: { x: 6, y: 3 }, align: 'center' }).setOrigin(0.5, 0).setAlpha(0);
  }

  toast(m) {
    this.toastT.setText(m).setAlpha(1);
    this.tweens.killTweensOf(this.toastT);
    this.tweens.add({ targets: this.toastT, alpha: 0, delay: 1800, duration: 400 });
  }

  banner(t, sub) {
    const { width: W, height: H } = this.scale;
    const s = this.s;
    const c = this.add.container(W / 2, H * 0.32);
    c.add(this.add.text(0, 0, t, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(20 * s)}px`, color: '#ff7a7a', stroke: '#1b1624', strokeThickness: 6 }).setOrigin(0.5));
    c.add(this.add.text(0, 24 * s, sub, { fontFamily: 'monospace', fontSize: `${Math.round(10 * s)}px`, color: '#ffffff', stroke: '#1b1624', strokeThickness: 4 }).setOrigin(0.5, 0));
    this.hud.add(c);
    this.tweens.add({ targets: c, alpha: 0, delay: 2200, duration: 500, onComplete: () => c.destroy() });
  }

  refreshPlayer() {
    const h = state.heroes[state.active];
    this.player.setTexture(textureFor(state.active, h.outfit, state.active === 'hana' && state.transformedUntil > Date.now()), DIR_FRAME[this.facing]);
  }

  // ------------------------------------------------------------------ aksi
  attack() {
    if (this.over || this.bound) return;
    this.combat.basicAttack();
  }

  cast(i) {
    if (this.over || this.bound) return;
    const sk = state.heroes[state.active].equip[i];
    if (!sk) return this.toast('Slot skill kosong');
    const why = this.combat.cast(sk);
    if (why) this.toast(why);
  }

  switchTo(id) {
    if (this.over || id === state.active) return;
    if (!state.heroes[id].alive) return this.toast(`${HEROES[id].name} gugur`);
    state.active = id;
    this.refreshPlayer();
    this.fx.burst('spark', this.player.x, this.player.y - 12, 12);
  }

  cycle() {
    const a = aliveTeam();
    if (!a.length) return;
    this.switchTo(a[(a.indexOf(state.active) + 1) % a.length]);
  }

  potion() {
    const id = ['ramuanHP2', 'ramuanHP', 'sup', 'daging', 'ikan', 'onigiri', 'roti'].find((k) => (state.inv[k] || 0) > 0);
    const h = state.heroes[state.active];
    if (!id) return this.toast('Ramuan habis!');
    if (!h.alive) return;
    const st = heroStats(state.active);
    state.inv[id] -= 1;
    if (state.inv[id] <= 0) delete state.inv[id];
    h.hp = Math.min(st.maxHp, h.hp + (ITEMS[id].hp || 0));
    if (ITEMS[id].mp) h.mp = Math.min(st.maxMp, h.mp + ITEMS[id].mp);
    audio.sfx('heal', 0.6);
    this.fx.burst('heal', this.player.x, this.player.y - 12, 16);
  }

  revivePotion() {
    const down = state.team.filter((id) => !state.heroes[id].alive);
    if (!down.length) return this.toast('Tidak ada yang gugur');
    if (!state.inv.pembangkit) return this.toast('Tidak punya Ramuan Pembangkit!');
    state.inv.pembangkit -= 1;
    if (state.inv.pembangkit <= 0) delete state.inv.pembangkit;
    const id = down[0];
    state.heroes[id].alive = true;
    state.heroes[id].hp = Math.round(heroStats(id).maxHp * 0.5);
    audio.sfx('revive');
    this.fx.burst('holy', this.player.x, this.player.y - 12, 30);
    this.toast(`${HEROES[id].name} bangkit!`);
  }

  heroDown(id) {
    const a = aliveTeam();
    if (!a.length) return this.lose();
    this.toast(`${HEROES[id].name} gugur! (Kebangkitan Erine / Ramuan Pembangkit)`);
    state.active = a[0];
    this.refreshPlayer();
    this.combat.hurtUntil = this.time.now + 1200;
  }

  // ------------------------------------------------------------------ pola serangan boss
  tele(x, y, r, delay, dmgMul, color = 0xff3a3a, onHit) {
    const c = this.add.circle(x, y, r, color, 0.18).setStrokeStyle(2, color, 0.8).setDepth(2);
    this.hudCam.ignore(c);
    this.tweens.add({ targets: c, alpha: 0.5, duration: delay, ease: 'Sine.easeIn' });
    this.time.delayedCall(delay, () => {
      c.destroy();
      if (this.over) return;
      this.fx.burst(this.kind === 'morgath' ? 'dark' : 'fire', x, y, 18);
      this.fx.ring(x, y, r, color, 250, 3);
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 6, x, y) < r) {
        if (onHit) onHit();
        else this.combat.hurtHero(this.boss.atk * dmgMul);
      }
    });
  }

  spread(n, speed, offset = 0, tex = 'p_enemy', mul = 0.7) {
    const b = this.boss;
    for (let i = 0; i < n; i++) this.combat.enemyShoot(b, offset + (i / n) * Math.PI * 2, tex, b.atk * mul, speed);
  }

  aimed(n, spreadA, speed, tex = 'p_enemy', mul = 0.8) {
    const b = this.boss;
    const a = Phaser.Math.Angle.Between(b.x, b.y - 20, this.player.x, this.player.y);
    for (let i = 0; i < n; i++) this.combat.enemyShoot(b, a + (i - (n - 1) / 2) * spreadA, tex, b.atk * mul, speed);
  }

  summon(type, n, lvl) {
    for (let i = 0; i < n; i++) {
      const e = this.combat.spawn(type, Phaser.Math.Between(60, AW - 60), Phaser.Math.Between(60, AH / 2), lvl, { aggro: 900 });
      this.hudCam.ignore([e, e.hpBar]);
      this.fx.burst('dark', e.x, e.y - 10, 14);
    }
  }

  bossAI(b, p, time) {
    if (this.over) {
      b.body.setVelocity(0, 0);
      return true;
    }
    const pct = b.hp / b.maxHp;
    const newPhase = pct < 0.33 ? 3 : pct < 0.66 ? 2 : 1;
    if (newPhase !== this.phase) {
      this.phase = newPhase;
      this.cameras.main.shake(400, 0.01);
      audio.sfx(this.kind === 'dragon' ? 'dragon' : 'roar');
      this.banner(`FASE ${newPhase}`, this.kind === 'dragon' ? 'Ignis mengamuk!' : this.kind === 'malgrave' ? 'Malgrave memanggil pasukan!' : 'Sihir sang Ratu menggila!');
      if (this.kind === 'malgrave') this.summon('soldier', 2, b.lvl);
      if (this.kind === 'dragon') this.summon('wyvern', 2, b.lvl);
      if (this.kind === 'morgath') {
        this.summon(newPhase === 2 ? 'imp' : 'wisp', 2, b.lvl);
        if (newPhase === 2) this.rheaInterrupt();
      }
    }
    const slow = b.status.slow > time ? 0.5 : 1;
    const sp = (this.kind === 'dragon' ? 70 : 52) * slow * (1 + (this.phase - 1) * 0.2);
    const flip = p.x < b.x;
    b.setFlipX(this.kind === 'dragon' ? !flip : flip);
    b.setDepth(b.y);
    if (b.charging) return true;
    // gerak
    if (this.kind === 'dragon') {
      const tx = AW / 2 + Math.sin(time / 1400) * (AW / 2 - 90);
      const ty = 80 + Math.sin(time / 900) * 20;
      b.body.setVelocity((tx - b.x) * 1.5, (ty - b.y) * 1.5);
    } else if (this.kind === 'malgrave') {
      const a = Phaser.Math.Angle.Between(b.x, b.y, p.x, p.y);
      const d = Phaser.Math.Distance.Between(b.x, b.y, p.x, p.y);
      b.body.setVelocity(d > 50 ? Math.cos(a) * sp : 0, d > 50 ? Math.sin(a) * sp : 0);
      if (d < 40 && time > b.nextHit) {
        b.nextHit = time + 1100;
        this.combat.hurtHero(b.atk * 0.9);
      }
    } else {
      const tx = b.home.x;
      const ty = b.home.y;
      b.body.setVelocity((tx - b.x) * 2, (ty - b.y) * 2);
    }
    if (time < b.nextAct) return true;
    const gap = [2600, 2100, 1700][this.phase - 1];
    b.nextAct = time + gap;
    const r = Math.random();
    if (this.kind === 'dragon') {
      if (r < 0.4) {
        // napas api: tanda kerucut lalu semburan
        this.tele(p.x, p.y, 34, 800, 1.1, 0xff6a1f);
        this.time.delayedCall(820, () => !this.over && this.aimed(5 + this.phase, 0.16, 170, 'p_fire', 0.6));
        audio.sfx('fire');
      } else if (r < 0.7) {
        for (let i = 0; i < 3 + this.phase; i++) this.tele(Phaser.Math.Between(40, AW - 40), Phaser.Math.Between(AH * 0.35, AH - 30), 30, 1000 + i * 120, 1.0, 0xff6a1f);
      } else this.charge(b, p, 'dragon');
    } else if (this.kind === 'malgrave') {
      if (r < 0.35) {
        this.tele(b.x, b.y, 70, 900, 1.4, 0xff2a2a);
        audio.sfx('swing');
      } else if (r < 0.65) this.spread(8 + this.phase * 2, 120, time / 1000, 'p_dark', 0.6);
      else if (r < 0.85) this.aimed(3, 0.25, 160, 'p_enemy', 0.8);
      else this.charge(b, p, 'malgrave');
    } else {
      if (r < 0.3) {
        // teleport
        this.fx.burst('dark', b.x, b.y - 30, 30);
        b.home = { x: Phaser.Math.Between(80, AW - 80), y: Phaser.Math.Between(60, AH * 0.45) };
        b.setPosition(b.home.x, b.home.y);
        this.fx.burst('dark', b.x, b.y - 30, 30);
        audio.sfx('teleport', 0.5);
      } else if (r < 0.6) this.homing(3 + this.phase);
      else if (r < 0.85) for (let i = 0; i < 2 + this.phase; i++) this.tele(p.x + Phaser.Math.Between(-60, 60), p.y + Phaser.Math.Between(-40, 40), 34, 900 + i * 150, 1.0, 0xb060e0);
      else this.spread(12, 110, time / 700, 'p_dark', 0.55);
    }
    return true;
  }

  charge(b, p, kind) {
    b.charging = true;
    const a = Phaser.Math.Angle.Between(b.x, b.y, p.x, p.y);
    const line = this.add.rectangle(b.x, b.y, 400, 26, 0xff3a3a, 0.2).setOrigin(0, 0.5).setRotation(a).setDepth(2);
    this.hudCam.ignore(line);
    b.body.setVelocity(0, 0);
    this.time.delayedCall(750, () => {
      line.destroy();
      if (this.over || !b.active) return;
      audio.sfx(kind === 'dragon' ? 'dragon' : 'boost', 0.6);
      b.body.setVelocity(Math.cos(a) * 360, Math.sin(a) * 360);
      const hitCheck = this.time.addEvent({
        delay: 40,
        repeat: 14,
        callback: () => {
          if (Phaser.Math.Distance.Between(b.x, b.y - 10, this.player.x, this.player.y) < 40) this.combat.hurtHero(b.atk * 1.2);
        },
      });
      this.time.delayedCall(600, () => {
        hitCheck.remove();
        b.charging = false;
        b.body.setVelocity(0, 0);
      });
    });
  }

  homing(n) {
    const b = this.boss;
    for (let i = 0; i < n; i++) {
      this.time.delayedCall(i * 200, () => {
        if (this.over) return;
        const s = this.combat.enemyShoot(b, Phaser.Math.Angle.Between(b.x, b.y, this.player.x, this.player.y) + Phaser.Math.FloatBetween(-0.6, 0.6), 'p_dark', b.atk * 0.6, 90);
        this.hudCam.ignore(s);
        s.homing = true;
      });
    }
  }

  // Rhea ikut campur: melempar bedcover ke pemain (bisa dihindari)
  rheaInterrupt() {
    const r = this.add.sprite(AW - 40, AH - 40, 'rhea', 4).setOrigin(0.5, 0.94).setDepth(500);
    this.hudCam.ignore(r);
    this.banner('RHEA MENGHALANGI!', 'Hindari bedcover-nya!');
    this.time.delayedCall(900, () => {
      if (this.over) return;
      const tx = this.player.x;
      const ty = this.player.y;
      this.tele(tx, ty, 26, 900, 0, 0xff9cc2, () => this.bindPlayer());
      const cover = this.add.rectangle(r.x, r.y - 20, 18, 14, 0xff9cc2).setStrokeStyle(2, 0xffffff).setDepth(600);
      this.hudCam.ignore(cover);
      this.tweens.add({ targets: cover, x: tx, y: ty - 10, angle: 360, duration: 900, onComplete: () => cover.destroy() });
    });
    this.time.delayedCall(2600, () => {
      this.tweens.add({ targets: r, alpha: 0, duration: 400, onComplete: () => r.destroy() });
    });
  }

  bindPlayer() {
    if (this.bound) return;
    this.bound = true;
    audio.sfx('bind');
    const bur = this.add.sprite(this.player.x, this.player.y, 'giri_burrito').setOrigin(0.5, 0.94).setDepth(this.player.depth + 1).setTint(0xffe0f0);
    this.hudCam.ignore(bur);
    this.player.setVisible(false);
    this.toast('Tergulung bedcover! Tunggu sebentar...');
    this.time.delayedCall(1600, () => {
      bur.destroy();
      this.player.setVisible(true);
      this.bound = false;
    });
  }

  // ------------------------------------------------------------------ menang / kalah
  win() {
    if (this.over) return;
    this.over = true;
    this.combat.enemyList().forEach((e) => !e.isBoss && this.combat.killEnemy(e));
    this.combat.eshots.clear(true, true);
    audio.sfx('explosion');
    this.cameras.main.flash(800, 255, 255, 255);
    this.banner('MENANG!', this.cfg.name + ' dikalahkan!');
    healTeam(0.3, false);
    this.time.delayedCall(2200, () => this.end('win'));
  }

  lose() {
    if (this.over) return;
    this.over = true;
    audio.sfx('fail');
    const { width: W, height: H } = this.scale;
    const s = this.s;
    const c = this.add.container(0, 0);
    c.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.75).setOrigin(0).setInteractive());
    c.add(this.add.text(W / 2, H * 0.34, 'TIM KALAH...', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(24 * s)}px`, color: '#ff7a7a', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5));
    c.add(this.add.text(W / 2, H * 0.44, 'Tips: belajar skill baru, tempa senjata, bawa Ramuan Pembangkit,\ndan pakai Kebangkitan (Erine).', { fontFamily: 'monospace', fontSize: `${Math.round(10 * s)}px`, color: '#ffffff', align: 'center' }).setOrigin(0.5, 0));
    const mk = (x, label, color, cb) => {
      const b = this.add.rectangle(x, H * 0.66, 160 * s, 36 * s, color).setStrokeStyle(3, 0x1b1624).setInteractive({ useHandCursor: true });
      const t = this.add.text(x, H * 0.66, label, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(12 * s)}px`, color: '#151823' }).setOrigin(0.5);
      b.on('pointerdown', cb);
      c.add([b, t]);
    };
    mk(W / 2 - 100 * s, 'COBA LAGI', 0xffd166, () => {
      healTeam(1, true);
      if (!state.heroes[state.active].alive) state.active = aliveTeam()[0];
      this.scene.restart(this.data_);
    });
    mk(W / 2 + 100 * s, 'MUNDUR', 0x9aa3ad, () => this.end('lose'));
    this.hud.add(c);
  }

  end(r) {
    this.combat.destroy();
    const cb = this.data_.onDone;
    this.scene.stop();
    cb?.(r);
  }

  // ------------------------------------------------------------------ pembaruan
  update(time, delta) {
    if (this.held && time > (this.nextHold || 0)) {
      this.nextHold = time + 400;
      this.attack();
    }
    let vx = 0;
    let vy = 0;
    const k = this.keys;
    if (!this.over && !this.bound) {
      if (k.LEFT.isDown || k.A.isDown) vx -= 1;
      if (k.RIGHT.isDown || k.D.isDown) vx += 1;
      if (k.UP.isDown || k.W.isDown) vy -= 1;
      if (k.DOWN.isDown || k.S.isDown) vy += 1;
      if (!vx && !vy) {
        vx = this.ctrl.x;
        vy = this.ctrl.y;
      }
    }
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const sp = 100 * (state.secret.pet ? 1.1 : 1);
    this.player.setVelocity(vx * sp, vy * sp);
    this.player.setDepth(this.player.y);
    const h = state.heroes[state.active];
    const tex = this.player.texture.key;
    if (len > 0.15) {
      this.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : vy < 0 ? 'up' : 'down';
      this.player.anims.play(`${tex}_walk_${this.facing}`, true);
    } else {
      this.player.anims.stop();
      this.player.setFrame(DIR_FRAME[this.facing]);
    }
    if (state.active === 'hana' && tex === 'hana_fajar' && state.transformedUntil < Date.now()) this.refreshPlayer();
    this.combat.update(time, delta);
    // peluru pelacak
    this.combat.eshots.getChildren().forEach((s) => {
      if (s.active && s.homing) {
        const a = Phaser.Math.Angle.Between(s.x, s.y, this.player.x, this.player.y);
        const cur = Math.atan2(s.body.velocity.y, s.body.velocity.x);
        const na = Phaser.Math.Angle.RotateTo(cur, a, 0.03);
        s.body.setVelocity(Math.cos(na) * 95, Math.sin(na) * 95);
      }
    });
    // objek baru (peluru, efek) disembunyikan dari kamera HUD
    this.children.list.forEach((o) => {
      if (!o.__hudChecked && o !== this.hud) {
        o.__hudChecked = true;
        this.hudCam.ignore(o);
      }
    });
    this.updateHud(time);
    void h;
  }

  updateHud(time) {
    const b = this.boss;
    this.bossBar.width = this.bossBarW * Math.max(0, b.hp / b.maxHp);
    this.icons.forEach((ic) => {
      const hh = state.heroes[ic.id];
      const st = heroStats(ic.id);
      ic.hp.width = ic.pw * Math.max(0, hh.hp / st.maxHp);
      ic.mp.width = ic.pw * Math.max(0, hh.mp / st.maxMp);
      ic.dead.setVisible(!hh.alive);
      ic.fr.setStrokeStyle(ic.id === state.active ? 3 : 2, ic.id === state.active ? 0xffd166 : 0x5a6070);
    });
    const hero = state.heroes[state.active];
    this.sbtn.forEach((sb, i) => {
      const sk = hero.equip[i];
      sb.cd.clear();
      if (!sk) {
        sb.t.setText('—');
        sb.m.setText('');
        return;
      }
      const d = SKILLS[sk];
      sb.t.setText(d.name.split(' ').map((w) => w.slice(0, 6)).slice(0, 2).join('\n').toUpperCase());
      sb.m.setText(d.mp ? `${d.mp}` : '');
      sb.c.setStrokeStyle(2, hero.mp < d.mp ? 0xff5d5d : EL_COLOR[d.el] || 0xffd166);
      const left = this.combat.cooldownLeft(state.active, sk);
      if (left > 0) sb.cd.fillStyle(0, 0.6).slice(sb.x, sb.y, sb.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / d.cd), false).fillPath();
    });
    const pots = ['ramuanHP2', 'ramuanHP', 'sup', 'daging', 'ikan', 'onigiri', 'roti'].reduce((a, kk) => a + (state.inv[kk] || 0), 0);
    this.potT.setText(`${pots}`);
    this.revT.setText(`${state.inv.pembangkit || 0}`);
    void time;
  }
}
