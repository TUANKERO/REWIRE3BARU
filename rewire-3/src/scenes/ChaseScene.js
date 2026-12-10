import Phaser from 'phaser';
import { audio } from '../audio.js';
import { state } from '../state.js';
import { textureFor } from '../data/items.js';

// ADEGAN KEJAR-KEJARAN: Rhea mengejar Giri untuk "menculiknya".
// mode 1 (Festival Akademi): ada mekanik melepaskan diri (tali = tekan cepat, bedcover = geliat kiri-kanan,
//         hipnotis = ketuk hati). Capai gerbang untuk lolos.
// mode 2 (Pesta Kemenangan): TIDAK ADA cara lolos. Sekali kena, Giri terhipnotis, tergulung, terikat.
// hasil: 'escaped' | 'caught'
const WORLD_W = 1500;
const WORLD_H = 300;
const RHEA_LINES_1 = [
  'Giri~! Jangan lari! Aku cuma mau memelukmu!',
  'Bedcover satin ini hangat lho~ khusus untukmu!',
  'Kau tidak bisa kabur dari takdir kita, Giri!',
  'Lihat mataku... biru dan merah... hanya untukmu~',
  'Aku sudah menulis namamu 1.000 kali di buku harianku!',
  'Hana tidak akan tahu... ayo ikut aku sebentar~',
];
const RHEA_LINES_2 = [
  'Malam ini... kau milikku, Giri~',
  'Pestanya ramai, tidak ada yang melihat kita~',
  'Talinya sudah kuberi sihir. Tidak akan putus!',
  'Kamarku sudah kuhias pita untuk menyambutmu!',
  'Tidak ada jalan keluar, sayangku~',
];

export default class ChaseScene extends Phaser.Scene {
  constructor() {
    super('Chase');
  }

  init(data) {
    this.data_ = data;
    this.mode = data.mode || 1;
  }

  create() {
    const { width: w, height: h } = this.scale;
    this.W = w;
    this.H = h;
    this.S = Phaser.Math.Clamp(Math.min(w, h) / 360, 1, 2.2);
    this.done = false;
    this.paused = true;
    this.strikes = 0;
    this.maxStrikes = 3;
    this.qte = null;
    this.stick = { active: false, x: 0, y: 0, ox: 0, oy: 0, id: -1 };
    this.nextCast = 0;
    this.nextLine = 0;
    this.startedAt = 0;
    this.rheaStunUntil = 0;
    this.giriLockUntil = 0;

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.drawArena();
    this.buildActors();
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.setZoom(Math.max(1.4, Math.min(h / (WORLD_H * 0.78), 3.4)));
    cam.startFollow(this.giri, true, 0.12, 0.12);
    this.buildHud();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE');
    this.bindStick();
    audio.playMusic(this.mode === 1 ? 'minigame' : 'witch');
    this.events.once('shutdown', () => (this.done = true));
    this.intro();
  }

  // ------------------------------------------------------------------ arena
  drawArena() {
    const g = this.add.graphics().setDepth(-10);
    const night = this.mode === 2;
    g.fillStyle(night ? 0x1e2e3e : 0x5fae4a, 1).fillRect(0, 0, WORLD_W, WORLD_H);
    // jalan batu di tengah
    g.fillStyle(night ? 0x4a4a5a : 0xc8b890, 1).fillRect(0, WORLD_H * 0.38, WORLD_W, WORLD_H * 0.24);
    for (let x = 0; x < WORLD_W; x += 16) g.fillStyle(night ? 0x3a3a4a : 0xb0a078, 1).fillRect(x, WORLD_H * 0.38, 1, WORLD_H * 0.24);
    // pagar atas & bawah
    g.fillStyle(night ? 0x2a3a2a : 0x2e7a32, 1).fillRect(0, 0, WORLD_W, 18).fillRect(0, WORLD_H - 18, WORLD_W, 18);
    this.walls = this.physics.add.staticGroup();
    const wall = (x, y, ww, hh, col, label) => {
      const r = this.add.rectangle(x, y, ww, hh, col).setStrokeStyle(2, 0x1b1624).setDepth(y + hh / 2);
      this.walls.add(r);
      if (label) this.add.text(x, y - hh / 2 - 6, label, { fontFamily: 'monospace', fontSize: '7px', color: '#ffffff', stroke: '#1b1624', strokeThickness: 2, resolution: 4 }).setOrigin(0.5).setDepth(9000);
      return r;
    };
    wall(WORLD_W / 2, 9, WORLD_W, 18, night ? 0x2a3a2a : 0x2e7a32);
    wall(WORLD_W / 2, WORLD_H - 9, WORLD_W, 18, night ? 0x2a3a2a : 0x2e7a32);
    const rnd = new Phaser.Math.RandomDataGenerator([`chase${this.mode}`]);
    const stallCols = [0xff7a5a, 0x5a9aff, 0xffd23f, 0x9a5aff, 0x3fd47a];
    const names = this.mode === 1 ? ['Takoyaki', 'Es Krim Bella', 'Panah Hadiah', 'Ramalan', 'Kue Bu Nana', 'Ikan Mas', 'Topeng'] : ['Meja Hidangan', 'Air Mancur', 'Pilar', 'Patung Raja', 'Meja Anggur', 'Pagar Mawar'];
    for (let x = 170; x < WORLD_W - 140; x += 130) {
      const top = rnd.frac() < 0.5;
      const y = top ? rnd.between(40, 90) : rnd.between(210, 262);
      wall(x + rnd.between(-20, 20), y, rnd.between(34, 56), rnd.between(22, 34), this.mode === 1 ? rnd.pick(stallCols) : 0x8a8aa0, rnd.pick(names));
      if (rnd.frac() < 0.45) wall(x + 60, WORLD_H / 2 + rnd.between(-30, 30), 18, 18, this.mode === 1 ? 0x8a5a34 : 0xb8bcc8);
    }
    // lampion festival
    for (let x = 20; x < WORLD_W; x += 46) {
      const l = this.add.circle(x, 22 + (x % 3) * 3, 4, Phaser.Utils.Array.GetRandom([0xffa94d, 0xffd23f, 0xff7a5a, 0xff9cc2])).setDepth(9001);
      this.tweens.add({ targets: l, y: l.y + 2, duration: 700 + (x % 5) * 80, yoyo: true, repeat: -1 });
    }
    // gerbang tujuan
    this.goalX = WORLD_W - 50;
    const gate = this.add.graphics().setDepth(WORLD_H);
    gate.fillStyle(0xd8dce8, 1).fillRect(this.goalX, WORLD_H * 0.3, 14, WORLD_H * 0.4);
    gate.fillStyle(0xffd23f, 1).fillRect(this.goalX - 4, WORLD_H * 0.28, 22, 8);
    this.add.text(this.goalX + 7, WORLD_H * 0.24, this.mode === 1 ? 'GERBANG\nKABUR!' : 'GERBANG', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '8px', color: '#ffd23f', align: 'center', stroke: '#1b1624', strokeThickness: 3, resolution: 4 }).setOrigin(0.5, 1).setDepth(9001);
    if (this.mode === 2) {
      // gerbang sudah dililit pita Rhea
      for (let i = 0; i < 6; i++) this.add.rectangle(this.goalX + 7, WORLD_H * 0.34 + i * 18, 36, 3, 0xff4a7a).setAngle(i % 2 ? 18 : -18).setDepth(WORLD_H + 1);
      wall(this.goalX + 7, WORLD_H / 2, 20, WORLD_H * 0.44, 0xff4a7a);
    }
  }

  buildActors() {
    const gTex = textureFor('giri', state.heroes.giri?.outfit || 'akademi');
    this.gTex = this.textures.exists(gTex) ? gTex : 'giri';
    this.rTex = this.mode === 1 ? 'rhea_akademi' : 'rhea_bangsawan';
    this.giri = this.physics.add.sprite(70, WORLD_H / 2, this.gTex, 8).setOrigin(0.5, 0.9);
    this.giri.body.setSize(12, 8).setOffset(10, 22).setCollideWorldBounds(true);
    this.rhea = this.physics.add.sprite(-40, WORLD_H / 2 + 10, this.rTex, 8).setOrigin(0.5, 0.9);
    this.rhea.body.setSize(12, 8).setOffset(10, 22);
    this.physics.add.collider(this.giri, this.walls);
    this.physics.add.collider(this.rhea, this.walls);
    // partikel tali bercahaya di belakang Rhea
    this.time.addEvent({
      delay: 120,
      loop: true,
      callback: () => {
        if (!this.rhea.visible) return;
        const p = this.add.image(this.rhea.x + Phaser.Math.Between(-6, 6), this.rhea.y - Phaser.Math.Between(2, 22), 'fx_soft').setTint(Phaser.Utils.Array.GetRandom([0xff4a7a, 0xffe08a, 0xff9cc2])).setScale(0.35).setBlendMode('ADD').setDepth(this.rhea.y + 1);
        this.tweens.add({ targets: p, y: p.y + 10, alpha: 0, duration: 600, onComplete: () => p.destroy() });
      },
    });
    this.bubble = this.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '7px', color: '#1b1624', backgroundColor: '#ffd0e0', padding: { x: 3, y: 2 }, wordWrap: { width: 120 }, resolution: 4 }).setOrigin(0.5, 1).setDepth(9500).setVisible(false);
    this.projectiles = [];
  }

  // ------------------------------------------------------------------ HUD (kamera terpisah tanpa zoom)
  buildHud() {
    const { W, H, S } = this;
    this.buildingHud = true;
    this.hud = this.add.container(0, 0).setDepth(20000);
    this.hudCam = this.cameras.add(0, 0, W, H).setName('hud');
    this.cameras.main.ignore(this.hud);
    this.children.list.forEach((o) => o !== this.hud && this.hudCam.ignore(o));
    // objek dunia yang dibuat belakangan tidak boleh ikut tergambar di kamera HUD
    this.events.on('addedtoscene', (o) => {
      if (!this.buildingHud) this.hudCam.ignore(o);
    });
    const T = (x, y, t, size, col = '#ffffff', o = {}) => {
      const tx = this.add.text(x, y, t, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(size * S)}px`, color: col, stroke: '#1b1624', strokeThickness: 4, ...o });
      this.hud.add(tx);
      return tx;
    };
    this.titleT = T(W / 2, 10 * S, this.mode === 1 ? 'FESTIVAL AKADEMI: KABUR DARI RHEA!' : 'PESTA KEMENANGAN: RHEA MENGEJAR!', 12, '#ff9cc2').setOrigin(0.5, 0);
    this.infoT = T(W / 2, 28 * S, '', 9, '#ffffff').setOrigin(0.5, 0);
    this.barBg = this.add.rectangle(W / 2, 44 * S, W * 0.5, 6 * S, 0x1b1624).setStrokeStyle(2, 0xffffff);
    this.bar = this.add.rectangle(W / 2 - W * 0.25, 44 * S, 1, 6 * S, 0xffd23f).setOrigin(0, 0.5);
    this.hud.add([this.barBg, this.bar]);
    this.capBg = this.add.rectangle(W / 2, H - 8, W - 16, 58 * S, 0x0a0614, 0.9).setOrigin(0.5, 1).setVisible(false);
    this.cap = T(W / 2, H - 8 - 29 * S, '', 13, '#ffffff', { fontStyle: 'normal', strokeThickness: 0, align: 'center', wordWrap: { width: W - 60 } }).setOrigin(0.5);
    this.hud.add(this.capBg);
    this.hud.bringToTop(this.cap);
    const skip = T(W - 12, 10 * S, 'LEWATI ▶▶', 11, '#ffd166', { backgroundColor: '#00000099', padding: { x: 6, y: 3 }, strokeThickness: 0 }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
    skip.on('pointerdown', (p, x, y, e) => {
      e?.stopPropagation();
      this.end(this.mode === 1 ? 'escaped' : 'caught', true);
    });
    this.skipBtn = skip;
    // joystick visual
    this.stickBase = this.add.circle(0, 0, 34 * S, 0xffffff, 0.15).setStrokeStyle(2, 0xffffff, 0.5).setVisible(false);
    this.stickKnob = this.add.circle(0, 0, 14 * S, 0xffffff, 0.45).setVisible(false);
    this.hud.add([this.stickBase, this.stickKnob]);
    this.hint = T(16 * S, H - 16 * S, 'Geser layar / WASD untuk lari', 8, '#c9cee0', { fontStyle: 'normal' }).setOrigin(0, 1);
    this.buildingHud = false;
  }

  hudAdd(o) {
    this.hud.add(o);
    this.cameras.main.ignore(o);
    return o;
  }

  bindStick() {
    this.input.addPointer(2);
    this.input.on('pointerdown', (p, over) => {
      if (over.length || this.qte || this.paused) {
        if (this.paused && this.capWait) this.capWait();
        return;
      }
      if (this.stick.active) return;
      Object.assign(this.stick, { active: true, id: p.id, ox: p.x, oy: p.y, x: 0, y: 0 });
      this.stickBase.setPosition(p.x, p.y).setVisible(true);
      this.stickKnob.setPosition(p.x, p.y).setVisible(true);
    });
    this.input.on('pointermove', (p) => {
      if (!this.stick.active || p.id !== this.stick.id) return;
      const dx = p.x - this.stick.ox;
      const dy = p.y - this.stick.oy;
      const max = 34 * this.S;
      const len = Math.hypot(dx, dy);
      const k = len > max ? max / len : 1;
      this.stick.x = (dx * k) / max;
      this.stick.y = (dy * k) / max;
      this.stickKnob.setPosition(this.stick.ox + dx * k, this.stick.oy + dy * k);
    });
    const up = (p) => {
      if (p.id !== this.stick.id) return;
      this.stick.active = false;
      this.stick.x = 0;
      this.stick.y = 0;
      this.stickBase.setVisible(false);
      this.stickKnob.setVisible(false);
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
  }

  // ------------------------------------------------------------------ teks
  async say(text, hold = 1800) {
    if (this.done) return;
    this.capBg.setVisible(true);
    this.cap.setText(text);
    await new Promise((res) => {
      const t = this.time.delayedCall(hold, () => {
        this.capWait = null;
        res();
      });
      this.capWait = () => {
        t.remove();
        this.capWait = null;
        res();
      };
    });
    this.capBg.setVisible(false);
    this.cap.setText('');
  }

  speak(text) {
    this.bubble.setText(text).setVisible(true);
    this.bubbleUntil = this.time.now + 2200;
  }

  async intro() {
    this.cameras.main.fadeIn(400);
    if (this.mode === 1) {
      await this.say('Festival Akademi. Semua orang sibuk dengan lapak dan kembang api... Giri sendirian membeli takoyaki.', 2600);
      this.rhea.setPosition(this.giri.x - 50, this.giri.y);
      this.rhea.setFrame(8);
      this.giri.setFrame(4);
      await this.say('Rhea: "Giri~ Akhirnya kita berdua saja. Aku sudah menunggu hari ini SELAMA-LAMANYA!"', 2400);
      await this.say('Rhea: "Ayo ke kamarku. Bedcover satin merahnya sudah kusiapkan... dan talinya juga~"', 2400);
      await this.say('Giri: "T-tali?! Untuk apa talinya?! ...AKU LARI!"', 1800);
      await this.say('Lari ke GERBANG di ujung festival! Hindari tali, bedcover, dan tatapan hipnotis Rhea!', 2400);
    } else {
      await this.say('Taman Istana, tengah malam. Pesta kemenangan masih riuh di aula. Giri keluar sebentar mencari udara segar.', 2600);
      this.rhea.setPosition(this.giri.x - 50, this.giri.y);
      this.giri.setFrame(4);
      await this.say('Rhea: "Giri... kau sudah lupa? Waktu festival, kau berhasil kabur dariku."', 2400);
      await this.say('Rhea: "Tapi malam ini... gerbangnya sudah kuikat. Teman-temanmu sedang berdansa. Tidak ada yang akan menolongmu~"', 2800);
      await this.say('Giri: "...Oh tidak. Oh tidak tidak tidak."', 1800);
    }
    this.paused = false;
    this.startedAt = this.time.now;
    this.nextCast = this.time.now + 1500;
  }

  // ------------------------------------------------------------------ pembaruan
  update(time, delta) {
    if (this.done) return;
    this.bar.width = Phaser.Math.Clamp((this.giri.x / this.goalX) * this.W * 0.5, 1, this.W * 0.5);
    if (this.bubble.visible) {
      this.bubble.setPosition(this.rhea.x, this.rhea.y - 34);
      if (time > this.bubbleUntil) this.bubble.setVisible(false);
    }
    this.giri.setDepth(this.giri.y);
    this.rhea.setDepth(this.rhea.y);
    if (this.paused || this.qte) {
      this.giri.setVelocity(0, 0);
      this.rhea.setVelocity(0, 0);
      return;
    }
    this.infoT.setText(this.mode === 1 ? `Lepas diri gagal: ${'♥'.repeat(this.maxStrikes - this.strikes)}${'♡'.repeat(this.strikes)}   Jarak ke gerbang: ${Math.max(0, Math.round((this.goalX - this.giri.x) / 16))} m` : `Jarak ke gerbang: ${Math.max(0, Math.round((this.goalX - this.giri.x) / 16))} m`);
    // Giri
    let vx = this.stick.x;
    let vy = this.stick.y;
    const k = this.keys;
    if (k.LEFT.isDown || k.A.isDown) vx = -1;
    if (k.RIGHT.isDown || k.D.isDown) vx = 1;
    if (k.UP.isDown || k.W.isDown) vy = -1;
    if (k.DOWN.isDown || k.S.isDown) vy = 1;
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const gsp = time < this.giriLockUntil ? 0 : 118;
    this.giri.setVelocity(vx * gsp, vy * gsp);
    this.animate(this.giri, this.gTex, vx, vy);
    // Rhea mengejar
    const dx = this.giri.x - this.rhea.x;
    const dy = this.giri.y - this.rhea.y;
    const d = Math.hypot(dx, dy) || 1;
    const elapsed = time - this.startedAt;
    let rsp = this.mode === 1 ? 92 + Math.min(20, elapsed / 2000) : 104 + Math.min(30, elapsed / 1000);
    if (d > 220) rsp *= 1.5; // menyusul kalau terlalu jauh
    if (time < this.rheaStunUntil) rsp = 0;
    this.rhea.setVelocity((dx / d) * rsp, (dy / d) * rsp);
    this.animate(this.rhea, this.rTex, dx / d, dy / d, rsp > 0);
    if (time > this.nextLine) {
      this.nextLine = time + 3600;
      this.speak(Phaser.Utils.Array.GetRandom(this.mode === 1 ? RHEA_LINES_1 : RHEA_LINES_2));
    }
    // sihir Rhea
    if (time > this.nextCast && time > this.rheaStunUntil) {
      this.nextCast = time + (this.mode === 1 ? Phaser.Math.Between(1900, 2600) : Phaser.Math.Between(1300, 1800));
      const pick = Phaser.Math.Between(0, 2);
      if (pick === 0) this.castRope();
      else if (pick === 1) this.castCover();
      else this.castHypno();
    }
    this.updateProjectiles(time, delta);
    // mode 2: setelah 22 detik Rhea teleport ke depan Giri
    if (this.mode === 2 && elapsed > 22000 && !this.teleported) {
      this.teleported = true;
      audio.sfx('portal');
      this.rhea.setPosition(Math.min(this.goalX - 20, this.giri.x + 40), this.giri.y);
      this.speak('Mau ke mana, sayang~?');
      this.castHypno(true);
    }
    if (this.mode === 1 && this.giri.x >= this.goalX - 14) this.end('escaped');
  }

  animate(spr, tex, vx, vy, moving = Math.hypot(vx, vy) > 0.15) {
    if (!moving) {
      spr.anims.stop();
      return;
    }
    const dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : vy < 0 ? 'up' : 'down';
    spr.anims.play(`${tex}_walk_${dir}`, true);
  }

  // ------------------------------------------------------------------ tiga sihir Rhea
  castRope() {
    audio.sfx('swing', 0.6);
    this.speak('Tali Cinta~!');
    const a = Phaser.Math.Angle.Between(this.rhea.x, this.rhea.y - 10, this.giri.x, this.giri.y - 10);
    const p = this.add.image(this.rhea.x, this.rhea.y - 10, 'p_ribbon').setScale(1.4).setRotation(a).setTint(0xffe08a).setDepth(9000);
    this.projectiles.push({ kind: 'rope', obj: p, vx: Math.cos(a) * (this.mode === 1 ? 190 : 230), vy: Math.sin(a) * (this.mode === 1 ? 190 : 230), life: 1600 });
  }

  castCover() {
    audio.sfx('wind', 0.6);
    this.speak('Bedcover satin, terbanglah~!');
    const tx = this.giri.x + this.giri.body.velocity.x * 0.35;
    const ty = this.giri.y + this.giri.body.velocity.y * 0.35;
    const shadow = this.add.ellipse(tx, ty, 54, 30, 0xff4a7a, 0.3).setStrokeStyle(2, 0xff4a7a).setDepth(5);
    const sheet = this.add.rectangle(this.rhea.x, this.rhea.y - 30, 16, 12, 0xd01a4a).setStrokeStyle(2, 0xffd0e0).setDepth(9000);
    this.tweens.add({ targets: sheet, x: tx, y: ty - 12, width: 54, height: 34, angle: 540, duration: this.mode === 1 ? 950 : 750, ease: 'Sine.easeInOut' });
    this.time.delayedCall(this.mode === 1 ? 950 : 750, () => {
      if (this.done) return;
      this.tweens.add({ targets: sheet, alpha: 0, duration: 300, onComplete: () => sheet.destroy() });
      shadow.destroy();
      if (this.qte || this.paused) return;
      if (Math.abs(this.giri.x - tx) < 30 && Math.abs(this.giri.y - ty) < 18) this.hit('cover');
    });
  }

  castHypno(force = false) {
    audio.sfx('heart', 0.6);
    if (!force) this.speak('Tatap mataku, Giri~');
    const ring = this.add.circle(this.rhea.x, this.rhea.y - 12, 6, 0xff5dc8, 0).setStrokeStyle(3, 0xff5dc8, 0.9).setDepth(8000);
    for (let i = 0; i < 6; i++) {
      const h = this.add.text(this.rhea.x, this.rhea.y - 12, '♥', { fontSize: '10px', color: '#ff5dc8', resolution: 4 }).setOrigin(0.5).setDepth(8001);
      const a = (i / 6) * Math.PI * 2;
      this.tweens.add({ targets: h, x: h.x + Math.cos(a) * 110, y: h.y + Math.sin(a) * 110, alpha: 0, duration: 1200, onComplete: () => h.destroy() });
    }
    const cx = this.rhea.x;
    const cy = this.rhea.y - 12;
    let hitDone = false;
    this.tweens.addCounter({
      from: 6,
      to: 110,
      duration: 1200,
      onUpdate: (tw) => {
        const r = tw.getValue();
        ring.setRadius(r);
        ring.setStrokeStyle(3, 0xff5dc8, 1 - r / 130);
        if (hitDone || this.qte || this.paused || this.done) return;
        const d = Phaser.Math.Distance.Between(cx, cy, this.giri.x, this.giri.y - 8);
        if (force ? d < r + 8 : Math.abs(d - r) < 9) {
          hitDone = true;
          this.hit('hypno');
        }
      },
      onComplete: () => ring.destroy(),
    });
  }

  updateProjectiles(time, delta) {
    const dt = delta / 1000;
    this.projectiles = this.projectiles.filter((p) => {
      p.life -= delta;
      p.obj.x += p.vx * dt;
      p.obj.y += p.vy * dt;
      if (p.life <= 0) {
        p.obj.destroy();
        return false;
      }
      if (Phaser.Math.Distance.Between(p.obj.x, p.obj.y, this.giri.x, this.giri.y - 10) < 12) {
        p.obj.destroy();
        this.hit(p.kind);
        return false;
      }
      return true;
    });
  }

  // ------------------------------------------------------------------ terkena
  hit(kind) {
    if (this.qte || this.paused || this.done) return;
    this.cameras.main.shake(150, 0.008);
    audio.sfx('bind', 0.8);
    this.giri.setVelocity(0, 0);
    if (this.mode === 2) return this.captureSequence(kind);
    this.startQte(kind);
  }

  startQte(kind) {
    const { W, H, S } = this;
    this.stick.active = false;
    this.stickBase.setVisible(false);
    this.stickKnob.setVisible(false);
    const visual = this.addStatusVisual(kind);
    this.buildingHud = true;
    const box = this.hudAdd(this.add.container(0, 0));
    const dim = this.add.rectangle(0, 0, W, H, 0x1b0a1a, 0.55).setOrigin(0);
    box.add(dim);
    const info = {
      rope: ['TERIKAT TALI!', 'Tekan LEPAS! secepat mungkin (Spasi)', 10, 4000],
      cover: ['DIGULUNG BEDCOVER SATIN!', 'Menggeliat! Tekan ◀ dan ▶ bergantian (A / D)', 12, 4200],
      hypno: ['TERHIPNOTIS KECANTIKAN RHEA!', 'Sadarlah! Ketuk semua hati yang muncul', 6, 4200],
    }[kind];
    const title = this.add.text(W / 2, H * 0.2, info[0], { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(18 * S)}px`, color: '#ff9cc2', stroke: '#1b1624', strokeThickness: 6 }).setOrigin(0.5);
    const sub = this.add.text(W / 2, H * 0.2 + 26 * S, info[1], { fontFamily: 'monospace', fontSize: `${Math.round(11 * S)}px`, color: '#ffffff', stroke: '#1b1624', strokeThickness: 4 }).setOrigin(0.5);
    const meterBg = this.add.rectangle(W / 2, H * 0.36, W * 0.5, 12 * S, 0x1b1624).setStrokeStyle(2, 0xffffff);
    const meter = this.add.rectangle(W / 2 - W * 0.25, H * 0.36, 1, 12 * S, 0x3fd47a).setOrigin(0, 0.5);
    const timeBar = this.add.rectangle(W / 2 - W * 0.25, H * 0.36 + 12 * S, W * 0.5, 4 * S, 0xffd23f).setOrigin(0, 0.5);
    box.add([title, sub, meterBg, meter, timeBar]);
    const q = { kind, need: info[2], got: 0, box, visual, last: 0, ends: this.time.now + info[3] };
    this.qte = q;
    const progress = () => {
      q.got += 1;
      meter.width = Math.min(1, q.got / q.need) * W * 0.5;
      audio.sfx('blip', 0.4);
      this.tweens.add({ targets: this.giri, x: this.giri.x + Phaser.Math.Between(-2, 2), duration: 50, yoyo: true });
      if (q.got >= q.need) this.endQte(true);
    };
    const btn = (x, y, w, h, label, fn) => {
      const r = this.add.rectangle(x, y, w, h, 0xff4a7a).setStrokeStyle(3, 0xffffff).setInteractive({ useHandCursor: true });
      const t = this.add.text(x, y, label, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(16 * S)}px`, color: '#ffffff' }).setOrigin(0.5);
      r.on('pointerdown', (p, a, b, e) => {
        e?.stopPropagation();
        r.setScale(0.92);
        this.time.delayedCall(70, () => r.setScale(1));
        fn();
      });
      box.add([r, t]);
      return r;
    };
    if (kind === 'rope') {
      btn(W / 2, H * 0.66, 170 * S, 70 * S, 'LEPAS!', progress);
      q.key = () => progress();
      this.input.keyboard.on('keydown-SPACE', q.key);
    } else if (kind === 'cover') {
      const side = (s) => {
        if (q.last === s) return;
        q.last = s;
        progress();
      };
      btn(W * 0.28, H * 0.66, 110 * S, 70 * S, '◀', () => side(-1));
      btn(W * 0.72, H * 0.66, 110 * S, 70 * S, '▶', () => side(1));
      q.keyL = () => side(-1);
      q.keyR = () => side(1);
      this.input.keyboard.on('keydown-A', q.keyL);
      this.input.keyboard.on('keydown-LEFT', q.keyL);
      this.input.keyboard.on('keydown-D', q.keyR);
      this.input.keyboard.on('keydown-RIGHT', q.keyR);
    } else {
      const spawnHeart = () => {
        if (this.qte !== q) return;
        this.buildingHud = true;
        const x = Phaser.Math.Between(W * 0.15, W * 0.85);
        const y = Phaser.Math.Between(H * 0.45, H * 0.85);
        const h = this.add.text(x, y, '♥', { fontSize: `${Math.round(34 * S)}px`, color: '#ff5dc8', stroke: '#ffffff', strokeThickness: 4 }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        box.add(h);
        this.tweens.add({ targets: h, scale: 1.15, duration: 300, yoyo: true, repeat: -1 });
        h.on('pointerdown', (p, a, b, e) => {
          e?.stopPropagation();
          h.destroy();
          progress();
          spawnHeart();
        });
        this.buildingHud = false;
      };
      spawnHeart();
      q.key = () => progress();
      this.input.keyboard.on('keydown-SPACE', q.key);
    }
    this.buildingHud = false;
    q.timer = this.time.addEvent({
      delay: 50,
      loop: true,
      callback: () => {
        const left = Math.max(0, q.ends - this.time.now);
        timeBar.width = (left / info[3]) * W * 0.5;
        if (left <= 0) this.endQte(false);
      },
    });
  }

  addStatusVisual(kind) {
    const g = this.giri;
    const objs = [];
    if (kind === 'rope') {
      for (let i = 0; i < 3; i++) objs.push(this.add.rectangle(g.x, g.y - 8 - i * 7, 18, 2, 0xffe08a).setDepth(g.y + 2));
    } else if (kind === 'cover') {
      g.setVisible(false);
      objs.push(this.add.sprite(g.x, g.y + 2, 'giri_burrito').setOrigin(0.5, 0.9).setDepth(g.y + 2).play('giri_burrito_anim'));
    } else {
      objs.push(this.add.text(g.x, g.y - 34, '♥ ♥', { fontSize: '9px', color: '#ff5dc8', resolution: 4 }).setOrigin(0.5).setDepth(9999));
      g.setTint(0xffb0d8);
    }
    objs.forEach((o) => this.tweens.add({ targets: o, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: -1 }));
    return objs;
  }

  clearStatus(q) {
    q.visual.forEach((o) => o.destroy());
    this.giri.setVisible(true).clearTint();
  }

  endQte(ok) {
    const q = this.qte;
    if (!q) return;
    q.timer.remove();
    ['SPACE'].forEach((k) => q.key && this.input.keyboard.off(`keydown-${k}`, q.key));
    if (q.keyL) {
      this.input.keyboard.off('keydown-A', q.keyL);
      this.input.keyboard.off('keydown-LEFT', q.keyL);
      this.input.keyboard.off('keydown-D', q.keyR);
      this.input.keyboard.off('keydown-RIGHT', q.keyR);
    }
    q.box.destroy();
    this.clearStatus(q);
    this.qte = null;
    if (ok) {
      audio.sfx('success', 0.6);
      this.rheaStunUntil = this.time.now + 1400;
      this.speak(Phaser.Utils.Array.GetRandom(['Kyaa! Kok bisa lepas?!', 'Hmph! Lain kali talinya kutambah!', 'Giri~ jangan malu-malu!']));
      this.rhea.setVelocity(0, 0);
      const a = Phaser.Math.Angle.Between(this.rhea.x, this.rhea.y, this.giri.x, this.giri.y);
      this.rhea.x -= Math.cos(a) * 26;
      this.rhea.y -= Math.sin(a) * 26;
      this.giriLockUntil = 0;
      return;
    }
    this.strikes += 1;
    audio.sfx('fail', 0.6);
    if (this.strikes >= this.maxStrikes) return this.end('caught');
    this.speak('Hampir saja kau jadi milikku~!');
    this.rheaStunUntil = this.time.now + 900;
    this.giriLockUntil = this.time.now + 400;
  }

  // mode 2: tidak bisa lolos. hipnotis -> digulung bedcover -> diikat tali
  async captureSequence() {
    this.paused = true;
    this.stick.active = false;
    this.stickBase.setVisible(false);
    this.stickKnob.setVisible(false);
    this.skipBtn.setVisible(false);
    const g = this.giri;
    this.rhea.setVelocity(0, 0);
    this.tweens.add({ targets: this.rhea, x: g.x - 22, y: g.y, duration: 500 });
    g.setTint(0xffb0d8);
    for (let i = 0; i < 8; i++) {
      const h = this.add.text(g.x + Phaser.Math.Between(-16, 16), g.y - 20, '♥', { fontSize: '9px', color: '#ff5dc8', resolution: 4 }).setOrigin(0.5).setDepth(9999);
      this.tweens.add({ targets: h, y: h.y - 30, alpha: 0, duration: 1200, delay: i * 120, onComplete: () => h.destroy() });
    }
    await this.say('Mata biru dan merah Rhea berkilau... Giri terhipnotis. Kakinya tidak mau bergerak.', 2400);
    audio.sfx('wind');
    const sheet = this.add.rectangle(this.rhea.x, this.rhea.y - 40, 12, 10, 0xd01a4a).setStrokeStyle(2, 0xffd0e0).setDepth(9999);
    this.tweens.add({ targets: sheet, x: g.x, y: g.y - 12, width: 46, height: 36, angle: 720, duration: 700 });
    await new Promise((r) => this.time.delayedCall(720, r));
    sheet.destroy();
    g.setVisible(false);
    const bur = this.add.sprite(g.x, g.y + 2, 'giri_burrito').setOrigin(0.5, 0.9).setDepth(g.y + 2).play('giri_burrito_anim');
    this.cameras.main.shake(200, 0.01);
    for (let i = 0; i < 4; i++) {
      audio.sfx('bind', 0.7);
      const band = this.add.rectangle(bur.x, bur.y - 6 - i * 6, 22, 2, 0xffe08a).setDepth(bur.depth + 1);
      band.setScale(0.1, 1);
      this.tweens.add({ targets: band, scaleX: 1, duration: 180 });
      await new Promise((r) => this.time.delayedCall(240, r));
    }
    this.tweens.add({ targets: bur, angle: { from: -10, to: 10 }, duration: 140, yoyo: true, repeat: 8 });
    await this.say('Giri: "MMMPH! Bedcover satin... diikat tali bercahaya... LAGI?!"', 2200);
    await this.say('Rhea: "Hehe~ Kali ini tidak ada yang bisa menyelamatkanmu. Kau milikku selamanya, Giri!"', 2600);
    this.end('caught');
  }

  end(result, skipped = false) {
    if (this.done) return;
    this.done = true;
    if (this.qte) {
      this.qte.timer?.remove();
      this.qte = null;
    }
    const finish = () => {
      this.scene.stop();
      this.data_.onDone?.(result);
    };
    if (skipped) return finish();
    if (result === 'escaped') audio.sfx('success');
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, finish);
  }
}
