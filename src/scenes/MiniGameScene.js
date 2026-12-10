import Phaser from 'phaser';
import { audio } from '../audio.js';
import { ICON } from '../data/generated.js';
const HACK_WORDS = ['NAGA', 'PEDANG', 'SIHIR', 'ARCADIA', 'SOLARIA', 'MAHKOTA', 'PAHLAWAN', 'GUILD', 'ISEKAI', 'TRUK', 'RAMUAN', 'KSATRIA'];

const INK = 0x1b1624;
const FONT = 'monospace';

// Semua minigame skill. Dibuka di atas dunia: this.scene.launch('MiniGame', { type, title, ...opsi, onDone })
// Jenis: mash · type · timing · wires · memory · sequence · unscramble · choice · fishing · fireflies · stars · rps · guess · reaction · catch
export default class MiniGameScene extends Phaser.Scene {
  constructor() {
    super('MiniGame');
  }

  init(data) {
    this.cfg = data;
  }

  create() {
    const { width: w, height: h } = this.scale;
    const s = (this.s = Phaser.Math.Clamp(Math.min(w, h) / 380, 1, 1.7));
    this.W = w;
    this.H = h;
    this.done = false;
    this.prevMusic = audio.musicKey;
    if (!this.cfg.keepMusic) audio.playMusic('minigame', this);

    this.add.rectangle(0, 0, w, h, 0x000000, 0.7).setOrigin(0).setInteractive();
    const safe = Math.round((10 + (audio.settings.safe ?? 1) * 12) * Math.min(1.6, s));
    const pw = (this.pw = Math.min(w - safe * 2, 660 * s));
    const ph = (this.ph = Math.min(h - 16, 350 * s));
    this.x0 = (w - pw) / 2;
    this.y0 = (h - ph) / 2;
    const g = this.add.graphics();
    g.fillStyle(0x1d2136, 1).fillRoundedRect(this.x0, this.y0, pw, ph, 14);
    g.lineStyle(3, 0xffd166, 1).strokeRoundedRect(this.x0, this.y0, pw, ph, 14);
    this.txt(this.x0 + 16, this.y0 + 10, this.cfg.title || 'MINIGAME', 16, '#ffd166', { fontStyle: 'bold' });
    this.help = this.txt(this.x0 + 16, this.y0 + 32 * s, '', 11, '#c9cee0', { wordWrap: { width: pw - 140 * s } });
    this.btn(this.x0 + pw - 50 * s, this.y0 + 20 * s, 80 * s, 26 * s, 'BATAL', 0xff8a8a, () => this.finish(false, true));
    this.result = this.txt(w / 2, h / 2, '', 30, '#ffffff', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setDepth(100);

    this.keys = this.input.keyboard;
    this.keys.on('keydown-ESC', () => this.finish(false, true));

    this.started = false;
    this.onStart = null;
    this.tick = null;
    this.timeBar = null;
    const builder = this[`build_${this.cfg.type}`];
    if (!builder) return this.finish(true);
    builder.call(this);
    this.showReady();
  }

  txt(x, y, str, size, color = '#ffffff', extra = {}) {
    return this.add.text(x, y, str, { fontFamily: FONT, fontSize: `${Math.round(size * this.s)}px`, color, ...extra });
  }

  btn(x, y, w, h, label, color, cb, size = 12, always = false) {
    const bg = this.add.rectangle(x, y, w, h, color).setStrokeStyle(2, INK).setInteractive({ useHandCursor: true });
    const t = this.txt(x, y, label, size, '#151823', { fontStyle: 'bold' }).setOrigin(0.5);
    bg.on('pointerdown', () => {
      if (!always && (!this.started || this.done)) return;
      bg.setScale(0.93);
      this.time.delayedCall(70, () => bg.setScale(1));
      cb();
    });
    bg.label = t;
    return bg;
  }

  // tombol keyboard: abaikan tombol yang DITAHAN (auto-repeat) dan sebelum MULAI
  onPress(cb, keys = ['SPACE', 'ENTER', 'F']) {
    keys.forEach((k) =>
      this.keys.on(`keydown-${k}`, (e) => {
        if (e.repeat || !this.started || this.done) return;
        cb();
      })
    );
  }

  onKey(fn) {
    this.keys.on('keydown', (e) => {
      if (e.repeat || !this.started || this.done) return;
      fn(e);
    });
  }

  // layar "SIAP?" supaya tekanan tombol interaksi tidak langsung dihitung
  showReady() {
    const s = this.s;
    const group = this.add.container(0, 0).setDepth(50);
    group.add(this.add.rectangle(this.x0 + 4, this.y0 + 66 * s, this.pw - 8, this.ph - 70 * s, 0x10121f, 0.93).setOrigin(0));
    group.add(this.txt(this.W / 2, this.y0 + this.ph * 0.42, 'SIAP?', 26, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5));
    group.add(this.txt(this.W / 2, this.y0 + this.ph * 0.42 + 30 * s, 'Baca petunjuk di atas, lalu tekan MULAI (atau SPASI)', 11, '#c9cee0').setOrigin(0.5));
    const b = this.btn(this.W / 2, this.y0 + this.ph * 0.72, 170 * s, 48 * s, 'MULAI ▶', 0x3fd47a, () => this.begin(), 18, true);
    group.add([b, b.label]);
    this.readyGroup = group;
    this.readyAt = this.time.now + 250;
    const keyStart = (e) => {
      if (e.repeat || this.started || this.time.now < this.readyAt) return;
      this.begin();
    };
    this.keys.on('keydown-SPACE', keyStart);
    this.keys.on('keydown-ENTER', keyStart);
  }

  begin() {
    if (this.started || this.done) return;
    this.started = true;
    audio.sfx('click');
    this.readyGroup?.destroy();
    if (this.cfg.time) this.startTimer(this.cfg.time);
    this.onStart?.();
  }

  startTimer(sec) {
    const s = this.s;
    const bx = this.x0 + 16;
    const by = this.y0 + this.ph - 12 * s;
    const bw = this.pw - 32;
    this.add.rectangle(bx, by, bw, 6 * s, 0x3a3f4c).setOrigin(0, 0.5);
    this.timeBar = this.add.rectangle(bx, by, bw, 6 * s, 0x3fd47a).setOrigin(0, 0.5);
    this.timeLeft = sec * 1000;
    this.timeTotal = sec * 1000;
  }

  update(t, dt) {
    if (this.done || !this.started) return;
    if (this.timeBar) {
      this.timeLeft -= dt;
      const r = Math.max(0, this.timeLeft / this.timeTotal);
      this.timeBar.width = (this.pw - 32) * r;
      this.timeBar.fillColor = r > 0.5 ? 0x3fd47a : r > 0.25 ? 0xffd166 : 0xff5d5d;
      if (this.timeLeft <= 0) return this.finish(false);
    }
    this.tick?.(dt);
  }

  finish(success, cancelled = false) {
    if (this.done) return;
    this.done = true;
    audio.sfx(success ? 'success' : 'fail');
    this.result.setText(cancelled ? 'DIBATALKAN' : success ? 'BERHASIL!' : 'GAGAL!').setColor(success ? '#3fd47a' : '#ff8a8a');
    this.tweens.add({ targets: this.result, scale: { from: 0.5, to: 1 }, duration: 250, ease: 'Back.easeOut' });
    this.time.delayedCall(cancelled ? 200 : 900, () => {
      if (!this.cfg.keepMusic) audio.playMusic(this.prevMusic, this);
      const cb = this.cfg.onDone;
      this.scene.stop();
      cb?.({ success, cancelled });
    });
  }

  // ================================================================ TEKAN CEPAT (angkat beban)
  build_mash() {
    const s = this.s;
    this.help.setText('Tekan SPASI berulang-ulang (atau ketuk tombol TEKAN!) sampai bar penuh sebelum waktu habis!');
    const cx = this.x0 + this.pw * 0.32;
    const cy = this.y0 + this.ph * 0.58;
    const img = this.add.image(cx, cy, this.cfg.image || 'sword_stone', this.cfg.frame).setScale(3 * s);
    const by = this.y0 + this.ph * 0.25;
    const bh = this.ph * 0.55;
    const bx = this.x0 + this.pw * 0.6;
    this.add.rectangle(bx, by, 26 * s, bh, 0x2b2f3a).setOrigin(0.5, 0).setStrokeStyle(2, 0xffffff);
    const fill = this.add.rectangle(bx, by + bh - 2, 22 * s, bh - 4, 0xffa94d).setOrigin(0.5, 1).setScale(1, 0);
    let power = 0;
    const gain = this.cfg.power || 7;
    const press = () => {
      if (this.done) return;
      power = Math.min(100, power + gain);
      img.x = cx + Phaser.Math.Between(-3, 3);
      audio.sfx('lift', 0.25);
      if (power >= 100) {
        this.tweens.add({ targets: img, y: cy - 40 * s, alpha: 0, duration: 500 });
        audio.sfx('rumble');
        this.finish(true);
      }
    };
    this.btn(this.x0 + this.pw * 0.83, this.y0 + this.ph * 0.6, 120 * s, 80 * s, 'TEKAN!', 0xffa94d, press, 18);
    this.onPress(press);
    this.tick = (dt) => {
      power = Math.max(0, power - (dt / 1000) * (this.cfg.decay || 16));
      fill.setScale(1, power / 100);
      img.y = cy - (power / 100) * 14 * s;
    };
    this.cfg.time = this.cfg.time || 7;
  }

  // ================================================================ KETIK KODE (retas)
  build_type() {
    const s = this.s;
    this.help.setText('Ketik kode yang muncul dengan keyboard, atau ketuk huruf di layar. Salah ketik = waktu berkurang!');
    const words = Phaser.Utils.Array.Shuffle([...HACK_WORDS]).slice(0, this.cfg.words || 2);
    let wi = 0;
    let ci = 0;
    const tx = this.x0 + 20 * s;
    const ty = this.y0 + 74 * s;
    this.add.rectangle(tx - 6, ty - 6, this.pw - 28 * s, 76 * s, 0x07120c).setOrigin(0).setStrokeStyle(2, 0x3fd47a);
    const lineTop = this.txt(tx, ty, '', 12, '#3fd47a');
    const typed = this.txt(tx, ty + 28 * s, '', 22, '#3fd47a', { fontStyle: 'bold' });
    const rest = this.txt(tx, ty + 28 * s, '', 22, '#2f5a3a', { fontStyle: 'bold' });
    const draw = () => {
      lineTop.setText(`> VORRATH_SECURE v9.1   kode ${wi + 1}/${words.length}`);
      const wd = words[wi];
      typed.setText(wd.slice(0, ci));
      rest.setText(wd.slice(ci)).setX(typed.x + typed.width);
    };
    draw();
    const input = (ch) => {
      if (this.done) return;
      const wd = words[wi];
      if (ch === wd[ci]) {
        ci += 1;
        audio.sfx('key', 0.6);
        if (ci >= wd.length) {
          wi += 1;
          ci = 0;
          audio.sfx('zap', 0.5);
          if (wi >= words.length) {
            typed.setText('AKSES DITERIMA');
            rest.setText('');
            return this.finish(true);
          }
        }
        draw();
      } else {
        audio.sfx('fail', 0.3);
        this.cameras.main.shake(120, 0.006);
        this.timeLeft -= 1000;
      }
    };
    this.onKey((e) => {
      if (e.key && e.key.length === 1) input(e.key.toUpperCase());
    });
    // keypad layar
    const letters = new Set(words.join(''));
    const pool = 'ABCDEFGHIJKLMNOPRSTUVWY'.split('');
    while (letters.size < 14) letters.add(Phaser.Utils.Array.GetRandom(pool));
    const keysArr = Phaser.Utils.Array.Shuffle([...letters]);
    const cols = 7;
    const kw = Math.min(56 * s, (this.pw - 40) / cols - 6);
    const kh = 34 * s;
    keysArr.forEach((ch, i) => {
      const x = this.x0 + 20 + kw / 2 + (i % cols) * (kw + 6);
      const y = this.y0 + 182 * s + Math.floor(i / cols) * (kh + 6);
      this.btn(x, y, kw, kh, ch, 0x9aa8ff, () => input(ch), 16);
    });
    this.cfg.time = this.cfg.time || 22;
  }

  // ================================================================ TIMING (stop di zona hijau)
  build_timing() {
    const s = this.s;
    const hits = this.cfg.hits || 3;
    const maxMiss = this.cfg.misses ?? 2;
    const zoneW = this.cfg.zone || 0.18;
    this.help.setText(`Tekan SPASI / tombol STOP saat jarum berada di zona hijau. Butuh ${hits} kali tepat (maks salah ${maxMiss}).`);
    const bx = this.x0 + 30 * s;
    const bw = this.pw - 60 * s;
    const by = this.y0 + this.ph * 0.42;
    this.add.rectangle(bx, by, bw, 34 * s, 0x2b2f3a).setOrigin(0, 0.5).setStrokeStyle(2, 0xffffff);
    const zone = this.add.rectangle(bx, by, bw * zoneW, 30 * s, 0x3fd47a).setOrigin(0, 0.5);
    const needle = this.add.rectangle(bx, by, 5 * s, 46 * s, 0xffffff).setOrigin(0.5);
    const info = this.txt(this.W / 2, by + 36 * s, '', 14, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    if (this.cfg.image) this.add.image(this.x0 + this.pw * 0.2, this.y0 + this.ph * 0.72, this.cfg.image, this.cfg.frame).setScale(2.5 * s);
    let hit = 0;
    let miss = 0;
    let pos = 0;
    let dir = 1;
    const speed = this.cfg.speed || 0.9;
    const newZone = () => zone.setX(bx + Phaser.Math.FloatBetween(0.05, 0.95 - zoneW) * bw);
    const show = () => info.setText(`Tepat ${hit}/${hits}   ·   Meleset ${miss}/${maxMiss}`);
    newZone();
    show();
    const press = () => {
      if (this.done) return;
      const x = bx + pos * bw;
      if (x >= zone.x && x <= zone.x + zone.width) {
        hit += 1;
        audio.sfx(this.cfg.sfx || 'chop', 0.8);
        this.cameras.main.flash(120, 120, 255, 160);
        if (hit >= hits) return this.finish(true);
        newZone();
      } else {
        miss += 1;
        audio.sfx('fail', 0.4);
        this.cameras.main.shake(120, 0.006);
        if (miss > maxMiss) return this.finish(false);
      }
      show();
    };
    this.btn(this.W / 2, this.y0 + this.ph * 0.78, 160 * s, 54 * s, 'STOP!', 0xffd166, press, 18);
    this.onPress(press);
    this.tick = (dt) => {
      pos += (dt / 1000) * speed * dir;
      if (pos > 1) {
        pos = 1;
        dir = -1;
      }
      if (pos < 0) {
        pos = 0;
        dir = 1;
      }
      needle.x = bx + pos * bw;
    };
  }

  // ================================================================ SAMBUNG KABEL
  build_wires() {
    const s = this.s;
    this.help.setText('Sambungkan kabel dengan warna yang sama: ketuk ujung kiri, lalu ujung kanan. (Keyboard: 1-4 kiri, lalu 1-4 kanan)');
    const colors = [0xff5d5d, 0x3fd47a, 0x6ad8f0, 0xffd166];
    const right = Phaser.Utils.Array.Shuffle([0, 1, 2, 3]);
    const lx = this.x0 + this.pw * 0.2;
    const rx = this.x0 + this.pw * 0.8;
    const ys = [0, 1, 2, 3].map((i) => this.y0 + 92 * s + i * 52 * s);
    const g = this.add.graphics();
    let sel = null;
    let made = 0;
    const leftNodes = [];
    const done = new Set();
    const pickLeft = (i) => {
      if (!this.started) return;
      if (done.has(i)) return;
      sel = i;
      leftNodes.forEach((n, k) => n.setStrokeStyle(k === i ? 4 : 2, k === i ? 0xffffff : INK));
      audio.sfx('click', 0.5);
    };
    const pickRight = (j) => {
      if (!this.started) return;
      if (sel === null) return;
      if (right[j] === sel) {
        g.lineStyle(6 * s, colors[sel], 1).lineBetween(lx + 18 * s, ys[sel], rx - 18 * s, ys[j]);
        done.add(sel);
        made += 1;
        audio.sfx('zap', 0.6);
        sel = null;
        if (made >= 4) this.finish(true);
      } else {
        audio.sfx('fail', 0.4);
        this.cameras.main.shake(120, 0.006);
        this.timeLeft -= 1500;
      }
    };
    [0, 1, 2, 3].forEach((i) => {
      const n = this.add.circle(lx, ys[i], 16 * s, colors[i]).setStrokeStyle(2, INK).setInteractive({ useHandCursor: true });
      n.on('pointerdown', () => pickLeft(i));
      leftNodes.push(n);
      this.txt(lx - 34 * s, ys[i], `${i + 1}`, 12, '#c9cee0').setOrigin(0.5);
      const r = this.add.circle(rx, ys[i], 16 * s, colors[right[i]]).setStrokeStyle(2, INK).setInteractive({ useHandCursor: true });
      r.on('pointerdown', () => pickRight(i));
      this.txt(rx + 34 * s, ys[i], `${i + 1}`, 12, '#c9cee0').setOrigin(0.5);
    });
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= 4) (sel === null ? pickLeft : pickRight)(d - 1);
    });
    this.cfg.time = this.cfg.time || 16;
  }

  // ================================================================ MEMORI (bintang / nama)
  build_memory() {
    const s = this.s;
    const labels = this.cfg.labels;
    const n = labels ? labels.length : 6;
    const len = this.cfg.length || 4;
    this.help.setText('Perhatikan urutan yang menyala, lalu ulangi dengan mengetuknya (atau tekan angka 1-' + n + ').');
    const seq = Array.from({ length: len }, () => Phaser.Math.Between(0, n - 1));
    const nodes = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const x = this.W / 2 + Math.cos(ang) * this.pw * 0.3;
      const y = this.y0 + this.ph * 0.56 + Math.sin(ang) * this.ph * 0.27;
      const node = this.add.circle(x, y, 20 * s, labels ? 0x6c7bd6 : 0x2b3060).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
      const label = this.txt(x, y, labels ? labels[i] : '★', labels ? 11 : 18, labels ? '#ffffff' : '#fff2a8', { fontStyle: 'bold' }).setOrigin(0.5);
      this.txt(x + 24 * s, y - 20 * s, `${i + 1}`, 9, '#8a94b0');
      node.on('pointerdown', () => tap(i));
      nodes.push({ node, label });
    }
    const status = this.txt(this.W / 2, this.y0 + 60 * s, 'Perhatikan...', 14, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    let input = false;
    let idx = 0;
    const flash = (i) => {
      const nd = nodes[i].node;
      nd.setFillStyle(0xffd166);
      audio.sfx('blip', 0.8);
      this.time.delayedCall(450, () => nd.setFillStyle(labels ? 0x6c7bd6 : 0x2b3060));
    };
    status.setText('Tekan MULAI, lalu perhatikan urutannya!');
    this.onStart = () => {
      status.setText('Perhatikan...');
      seq.forEach((v, k) => this.time.delayedCall(600 + k * 800, () => flash(v)));
      this.time.delayedCall(600 + len * 800, () => {
        input = true;
        status.setText(`Giliranmu! Ulangi ${len} langkah`);
      });
    };
    const tap = (i) => {
      if (!this.started) return;
      if (!input || this.done) return;
      flash(i);
      if (i !== seq[idx]) return this.finish(false);
      idx += 1;
      status.setText(`${idx}/${len}`);
      if (idx >= len) this.finish(true);
    };
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= n) tap(d - 1);
    });
  }

  // ================================================================ URUTAN RACIKAN (lab)
  build_sequence() {
    const s = this.s;
    this.help.setText('Tuang bahan sesuai resep dari kiri ke kanan. Salah tuang = ulang dari awal! (Keyboard: 1-4)');
    const items = [
      { name: 'Air', c: 0x6ad8f0 },
      { name: 'Daun', c: 0x5abf4a },
      { name: 'Akar', c: 0xc8a070 },
      { name: 'Chip', c: 0xffd166 },
    ];
    const recipe = Array.from({ length: this.cfg.length || 5 }, () => Phaser.Math.Between(0, 3));
    const slots = recipe.map((r, i) => {
      const x = this.W / 2 + (i - (recipe.length - 1) / 2) * 52 * s;
      const y = this.y0 + 84 * s;
      const c = this.add.circle(x, y, 18 * s, items[r].c).setStrokeStyle(3, 0x000000);
      this.txt(x, y + 26 * s, items[r].name, 9, '#c9cee0').setOrigin(0.5);
      return c;
    });
    let step = 0;
    const flask = this.add.rectangle(this.W / 2, this.y0 + this.ph * 0.52, 50 * s, 44 * s, 0xc8d8e0, 0.4).setStrokeStyle(3, 0xffffff);
    const pour = (i) => {
      if (!this.started) return;
      if (this.done) return;
      if (i === recipe[step]) {
        slots[step].setStrokeStyle(4, 0x3fd47a);
        flask.setFillStyle(items[i].c, 0.7);
        audio.sfx('splash', 0.5);
        step += 1;
        if (step >= recipe.length) this.finish(true);
      } else {
        audio.sfx('fail', 0.4);
        this.cameras.main.shake(150, 0.008);
        slots.forEach((sl) => sl.setStrokeStyle(3, 0x000000));
        flask.setFillStyle(0xc8d8e0, 0.4);
        step = 0;
      }
    };
    items.forEach((it, i) => {
      const x = this.W / 2 + (i - 1.5) * 110 * s;
      this.btn(x, this.y0 + this.ph * 0.8, 96 * s, 46 * s, `${i + 1}. ${it.name}`, it.c, () => pour(i), 13);
    });
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= 4) pour(d - 1);
    });
    this.cfg.time = this.cfg.time || 18;
  }

  // ================================================================ SUSUN KATA (arsip)
  build_unscramble() {
    const s = this.s;
    const word = this.cfg.word;
    this.help.setText(`Petunjuk: "${this.cfg.clue}". Susun hurufnya menjadi kata yang benar (ketuk huruf atau ketik).`);
    let letters = Phaser.Utils.Array.Shuffle(word.split(''));
    if (letters.join('') === word) letters = letters.reverse();
    let built = '';
    const out = this.txt(this.W / 2, this.y0 + this.ph * 0.36, '', 28, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const show = () => out.setText(word.split('').map((_, i) => built[i] || '_').join(' '));
    show();
    const used = new Set();
    const tiles = [];
    const tryLetter = (ch, idx) => {
      if (!this.started) return;
      if (this.done) return;
      if (word[built.length] === ch) {
        built += ch;
        audio.sfx('key', 0.7);
        if (idx !== undefined) {
          used.add(idx);
          tiles[idx].setAlpha(0.3);
        } else {
          const k = letters.findIndex((l, i) => l === ch && !used.has(i));
          if (k >= 0) {
            used.add(k);
            tiles[k].setAlpha(0.3);
          }
        }
        show();
        if (built === word) this.finish(true);
      } else {
        audio.sfx('fail', 0.4);
        this.cameras.main.shake(120, 0.006);
        this.timeLeft -= 1500;
      }
    };
    letters.forEach((ch, i) => {
      const x = this.W / 2 + (i - (letters.length - 1) / 2) * 56 * s;
      const b = this.btn(x, this.y0 + this.ph * 0.66, 48 * s, 48 * s, ch, 0xf0e6d2, () => !used.has(i) && tryLetter(ch, i), 20);
      tiles.push(b);
    });
    this.onKey((e) => {
      if (e.key && e.key.length === 1) tryLetter(e.key.toUpperCase());
    });
    this.cfg.time = this.cfg.time || 25;
  }

  // ================================================================ PILIHAN (bujuk, kuis membaca)
  build_choice() {
    const s = this.s;
    const qs = this.cfg.questions;
    const need = this.cfg.need ?? qs.length;
    let qi = 0;
    let correct = 0;
    const group = this.add.container(0, 0);
    this.help.setText(this.cfg.help || 'Pilih jawaban yang paling tepat. (Keyboard: 1-3)');
    const showQ = () => {
      group.removeAll(true);
      const q = qs[qi];
      let y = this.y0 + 62 * s;
      if (q.icon !== undefined) {
        group.add(this.add.image(this.W / 2, y + 26 * s, 'items', q.icon).setScale(3.5 * s));
        y += 64 * s;
      }
      group.add(this.txt(this.W / 2, y, q.q, 13, '#ffffff', { align: 'center', wordWrap: { width: this.pw - 40 } }).setOrigin(0.5, 0));
      const oy = this.y0 + this.ph - 30 * s - q.options.length * 40 * s;
      q.options.forEach((o, i) => {
        const b = this.btn(this.W / 2, oy + i * 40 * s, this.pw - 60 * s, 34 * s, `${i + 1}. ${o}`, 0x9aa8ff, () => answer(i), 11);
        group.add([b, b.label]);
      });
      if (qs.length > 1) group.add(this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, `${qi + 1}/${qs.length}`, 11, '#c9cee0').setOrigin(1, 0));
    };
    const answer = (i) => {
      if (!this.started) return;
      if (this.done) return;
      const ok = i === qs[qi].answer;
      if (ok) correct += 1;
      audio.sfx(ok ? 'coin' : 'fail', 0.6);
      this.cameras.main.flash(150, ok ? 80 : 255, ok ? 255 : 80, 80);
      qi += 1;
      if (qi >= qs.length) return this.finish(correct >= need);
      showQ();
    };
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= (qs[qi]?.options.length || 0)) answer(d - 1);
    });
    showQ();
  }

  // ================================================================ MEMANCING
  build_fishing() {
    const s = this.s;
    this.help.setText('Tunggu sampai muncul tanda "!", lalu tekan SPASI / TARIK secepatnya. Jangan terlalu cepat!');
    this.add.rectangle(this.x0 + 16, this.y0 + this.ph * 0.35, this.pw - 32, this.ph * 0.42, 0x2a5a7a).setOrigin(0);
    const bob = this.add.circle(this.W / 2, this.y0 + this.ph * 0.56, 8 * s, 0xff5d5d).setStrokeStyle(2, 0xffffff);
    this.tweens.add({ targets: bob, y: bob.y + 4, duration: 600, yoyo: true, repeat: -1 });
    const ex = this.txt(this.W / 2, bob.y - 40 * s, '!', 34, '#ffd166', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setVisible(false);
    let phase = 'wait';
    let biteAt = 0;
    this.onStart = () => this.time.delayedCall(Phaser.Math.Between(1500, 4200), () => {
      if (this.done) return;
      phase = 'bite';
      biteAt = this.time.now;
      ex.setVisible(true);
      audio.sfx('splash', 0.7);
      this.tweens.add({ targets: bob, y: bob.y + 12, duration: 120, yoyo: true, repeat: 3 });
      this.time.delayedCall(this.cfg.window || 900, () => {
        if (phase === 'bite') {
          ex.setText('Lepas...');
          this.finish(false);
        }
      });
    });
    const press = () => {
      if (this.done) return;
      if (phase === 'wait') {
        ex.setText('Terlalu cepat!').setVisible(true);
        return this.finish(false);
      }
      if (phase === 'bite') {
        phase = 'got';
        this.add.image(bob.x, bob.y - 20 * s, 'items', ICON.ikan).setScale(3 * s);
        this.finish(true);
      }
    };
    this.btn(this.W / 2, this.y0 + this.ph * 0.88, 160 * s, 42 * s, 'TARIK!', 0xffd166, press, 16);
    this.onPress(press);
  }

  // ================================================================ TANGKAP KUNANG-KUNANG (kencan)
  build_fireflies() {
    const s = this.s;
    const need = this.cfg.need || 6;
    this.help.setText(`Ketuk/klik ${need} kunang-kunang sebelum waktu habis!`);
    this.add.rectangle(this.x0 + 12, this.y0 + 56 * s, this.pw - 24, this.ph - 80 * s, 0x0a1a10).setOrigin(0);
    let got = 0;
    const info = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, `0/${need}`, 14, '#ffd166', { fontStyle: 'bold' }).setOrigin(1, 0);
    for (let i = 0; i < need + 4; i++) {
      const f = this.add.circle(this.x0 + 40 + Math.random() * (this.pw - 80), this.y0 + 80 * s + Math.random() * (this.ph - 130 * s), 7 * s, 0xd8ff60).setInteractive({ useHandCursor: true });
      f.setStrokeStyle(4, 0xfff2a8, 0.4);
      const move = () => {
        if (!f.active) return;
        this.tweens.add({
          targets: f,
          x: Phaser.Math.Clamp(f.x + Phaser.Math.Between(-90, 90), this.x0 + 30, this.x0 + this.pw - 30),
          y: Phaser.Math.Clamp(f.y + Phaser.Math.Between(-60, 60), this.y0 + 70 * s, this.y0 + this.ph - 40 * s),
          duration: Phaser.Math.Between(700, 1300),
          onComplete: move,
        });
      };
      move();
      this.tweens.add({ targets: f, alpha: 0.4, duration: 400, yoyo: true, repeat: -1 });
      f.on('pointerdown', () => {
        if (this.done || !this.started) return;
        f.destroy();
        got += 1;
        audio.sfx('heart', 0.4);
        info.setText(`${got}/${need}`);
        if (got >= need) this.finish(true);
      });
    }
    this.cfg.time = this.cfg.time || 14;
  }

  // ================================================================ SAMBUNG BINTANG (kencan)
  build_stars() {
    const s = this.s;
    const n = 5;
    this.help.setText('Ketuk bintang sesuai urutan nomornya (1 → 5) untuk membentuk rasi bintang. (Keyboard: 1-5)');
    this.add.rectangle(this.x0 + 12, this.y0 + 56 * s, this.pw - 24, this.ph - 70 * s, 0x05081c).setOrigin(0);
    const g = this.add.graphics();
    const pts = [];
    for (let i = 0; i < n; i++) {
      const x = this.x0 + 60 + (i / (n - 1)) * (this.pw - 120) + Phaser.Math.Between(-20, 20);
      const y = this.y0 + 90 * s + Math.random() * (this.ph - 150 * s);
      pts.push({ x, y });
    }
    const order = Phaser.Utils.Array.Shuffle([...Array(n).keys()]);
    let next = 0;
    const tap = (i) => {
      if (!this.started) return;
      if (this.done) return;
      if (order[i] !== next) {
        audio.sfx('fail', 0.3);
        this.cameras.main.shake(100, 0.005);
        return;
      }
      audio.sfx('blip', 0.8);
      if (next > 0) {
        const prev = order.indexOf(next - 1);
        g.lineStyle(3, 0xfff2a8, 0.9).lineBetween(pts[prev].x, pts[prev].y, pts[i].x, pts[i].y);
      }
      next += 1;
      if (next >= n) this.finish(true);
    };
    pts.forEach((p, i) => {
      const st = this.txt(p.x, p.y, '★', 24, '#fff2a8').setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.txt(p.x + 14 * s, p.y - 16 * s, `${order[i] + 1}`, 11, '#9aa8ff', { fontStyle: 'bold' });
      st.on('pointerdown', () => tap(i));
    });
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= n) tap(order.indexOf(d - 1));
    });
  }

  // ================================================================ SUIT (batu-gunting-kertas)
  build_rps() {
    const s = this.s;
    const need = this.cfg.wins || 2;
    const NAMES = ['BATU', 'GUNTING', 'KERTAS'];
    const COLORS = [0x9aa3ad, 0xff9a7a, 0xf0e6d2];
    this.help.setText(`Suit! Menang ${need} kali lebih dulu. Batu > Gunting > Kertas > Batu. (Keyboard: 1-3)`);
    let me = 0;
    let foe = 0;
    let locked = false;
    const score = this.txt(this.W / 2, this.y0 + 64 * s, '', 16, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const myBox = this.add.rectangle(this.x0 + this.pw * 0.28, this.y0 + this.ph * 0.46, 110 * s, 60 * s, 0x2b2f3a).setStrokeStyle(3, 0x3fd47a);
    const foeBox = this.add.rectangle(this.x0 + this.pw * 0.72, this.y0 + this.ph * 0.46, 110 * s, 60 * s, 0x2b2f3a).setStrokeStyle(3, 0xff5d5d);
    const myT = this.txt(myBox.x, myBox.y, '?', 16, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    const foeT = this.txt(foeBox.x, foeBox.y, '?', 16, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    this.txt(myBox.x, myBox.y - 44 * s, 'KAMU', 11, '#3fd47a').setOrigin(0.5);
    this.txt(foeBox.x, foeBox.y - 44 * s, 'LAWAN', 11, '#ff8a8a').setOrigin(0.5);
    const msg = this.txt(this.W / 2, this.y0 + this.ph * 0.46, 'VS', 14, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    const upd = () => score.setText(`${me}  -  ${foe}`);
    upd();
    const play = (i) => {
      if (locked || this.done) return;
      locked = true;
      const f = Phaser.Math.Between(0, 2);
      myT.setText(NAMES[i]);
      foeT.setText(NAMES[f]);
      myBox.setFillStyle(COLORS[i]);
      foeBox.setFillStyle(COLORS[f]);
      myT.setColor('#151823');
      foeT.setColor('#151823');
      let r = 'SERI!';
      if ((i + 1) % 3 === f) {
        me += 1;
        r = 'MENANG!';
        audio.sfx('coin', 0.6);
      } else if (i !== f) {
        foe += 1;
        r = 'KALAH!';
        audio.sfx('hurt', 0.4);
      } else audio.sfx('blip');
      msg.setText(r);
      upd();
      this.time.delayedCall(700, () => {
        if (this.done) return;
        if (me >= need) return this.finish(true);
        if (foe >= need) return this.finish(false);
        locked = false;
        msg.setText('VS');
        myT.setText('?').setColor('#ffffff');
        foeT.setText('?').setColor('#ffffff');
        myBox.setFillStyle(0x2b2f3a);
        foeBox.setFillStyle(0x2b2f3a);
      });
    };
    NAMES.forEach((n, i) => this.btn(this.x0 + this.pw * (0.2 + i * 0.3), this.y0 + this.ph * 0.82, 120 * s, 38 * s, `${i + 1}. ${n}`, COLORS[i], () => play(i), 13));
    this.onKey((e) => {
      const d = parseInt(e.key, 10);
      if (d >= 1 && d <= 3) play(d - 1);
    });
  }

  // ================================================================ TEBAK ANGKA
  build_guess() {
    const s = this.s;
    const max = this.cfg.max || 30;
    const tries = this.cfg.tries || 5;
    const secret = Phaser.Math.Between(1, max);
    let cur = Math.ceil(max / 2);
    let left = tries;
    let lo = 1;
    let hi = max;
    this.help.setText(`Tebak angka 1-${max} dalam ${tries} kesempatan. Atur angka dengan tombol (atau panah ↑↓), lalu TEBAK (SPASI).`);
    const num = this.txt(this.W / 2, this.y0 + this.ph * 0.4, '', 36, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    const info = this.txt(this.W / 2, this.y0 + this.ph * 0.57, '', 13, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const range = this.txt(this.W / 2, this.y0 + 70 * s, '', 11, '#c9cee0').setOrigin(0.5);
    const upd = () => {
      num.setText(String(cur));
      range.setText(`Kemungkinan: ${lo} - ${hi}   ·   Sisa tebakan: ${left}`);
    };
    upd();
    const add = (d) => {
      if (this.done) return;
      cur = Phaser.Math.Clamp(cur + d, 1, max);
      audio.sfx('blip', 0.4);
      upd();
    };
    const guess = () => {
      if (this.done) return;
      left -= 1;
      if (cur === secret) {
        info.setText(`BENAR! Angkanya ${secret}`);
        return this.finish(true);
      }
      if (cur < secret) lo = Math.max(lo, cur + 1);
      else hi = Math.min(hi, cur - 1);
      info.setText(cur < secret ? 'Lebih BESAR ▲' : 'Lebih KECIL ▼');
      audio.sfx('fail', 0.3);
      if (left <= 0) {
        info.setText(`Habis! Angkanya ${secret}`);
        return this.finish(false);
      }
      cur = Math.round((lo + hi) / 2);
      upd();
    };
    const by = this.y0 + this.ph * 0.78;
    [[-10, '-10'], [-1, '-1'], [1, '+1'], [10, '+10']].forEach(([d, l], i) => this.btn(this.x0 + this.pw * (0.14 + i * 0.16), by, 64 * s, 34 * s, l, 0x9aa8ff, () => add(d), 13));
    this.btn(this.x0 + this.pw * 0.84, by, 110 * s, 40 * s, 'TEBAK!', 0x3fd47a, guess, 14);
    this.onPress(guess);
    this.onKey((e) => {
      if (e.key === 'ArrowUp') add(1);
      if (e.key === 'ArrowDown') add(-1);
      if (e.key === 'ArrowRight') add(10);
      if (e.key === 'ArrowLeft') add(-10);
    });
  }

  // ================================================================ ADU REFLEKS
  build_reaction() {
    const s = this.s;
    const rounds = this.cfg.rounds || 3;
    const limit = this.cfg.limit || 650;
    this.help.setText(`Saat layar jadi HIJAU, tekan secepatnya (SPASI / TEKAN). Jangan menekan saat masih MERAH! Butuh ${rounds - 1} dari ${rounds} ronde di bawah ${limit} ms.`);
    const pad = this.add.rectangle(this.W / 2, this.y0 + this.ph * 0.5, this.pw - 60 * s, this.ph * 0.38, 0x5a2030).setStrokeStyle(3, 0xffffff);
    const label = this.txt(pad.x, pad.y, 'SIAP...', 22, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    const res = this.txt(this.W / 2, this.y0 + 64 * s, '', 12, '#ffd166').setOrigin(0.5);
    let round = 0;
    let ok = 0;
    let phase = 'idle';
    let goAt = 0;
    const times = [];
    const next = () => {
      if (this.done) return;
      if (round >= rounds) return this.finish(ok >= rounds - 1);
      phase = 'wait';
      pad.setFillStyle(0x5a2030);
      label.setText(`RONDE ${round + 1}: TUNGGU...`);
      this.waitEv = this.time.delayedCall(Phaser.Math.Between(1000, 2800), () => {
        if (this.done) return;
        phase = 'go';
        goAt = this.time.now;
        pad.setFillStyle(0x1f8a4a);
        label.setText('SEKARANG!');
        audio.sfx('blip');
      });
    };
    const press = () => {
      if (this.done) return;
      if (phase === 'wait') {
        this.waitEv?.remove();
        label.setText('TERLALU CEPAT!');
        audio.sfx('fail', 0.4);
        times.push('X');
      } else if (phase === 'go') {
        const ms = Math.round(this.time.now - goAt);
        times.push(`${ms}ms`);
        if (ms <= limit) {
          ok += 1;
          audio.sfx('coin', 0.5);
        } else audio.sfx('fail', 0.3);
        label.setText(`${ms} ms!`);
      } else return;
      phase = 'idle';
      round += 1;
      res.setText(`Hasil: ${times.join('  ·  ')}`);
      this.time.delayedCall(800, next);
    };
    this.btn(this.W / 2, this.y0 + this.ph * 0.86, 160 * s, 40 * s, 'TEKAN!', 0xffd166, press, 16);
    this.onPress(press);
    pad.setInteractive().on('pointerdown', () => this.started && press());
    this.onStart = next;
  }

  // ================================================================ TANGKAP BARANG JATUH
  build_catch() {
    const s = this.s;
    const need = this.cfg.need || 8;
    const theme = this.cfg.theme || 'star';
    const COL = { star: [0xfff2a8, '★'], petal: [0xff9cc2, '✿'], snow: [0xe8f6ff, '❄'], coin: [0xffd23f, '●'] }[theme] || [0xfff2a8, '★'];
    this.help.setText(`Geser keranjang (sentuh/geser, atau ← →) untuk menangkap ${need} benda. Hindari batu merah!`);
    const ax = this.x0 + 14;
    const aw = this.pw - 28;
    const ay = this.y0 + 56 * s;
    const ah = this.ph - 70 * s;
    this.add.rectangle(ax, ay, aw, ah, 0x10142a).setOrigin(0);
    const basket = this.add.rectangle(this.W / 2, ay + ah - 14 * s, 64 * s, 14 * s, 0xa8784a).setStrokeStyle(2, 0xffffff);
    const info = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, `0/${need}`, 14, '#ffd166', { fontStyle: 'bold' }).setOrigin(1, 0);
    let got = 0;
    let spawnAcc = 0;
    const items = [];
    const keys = this.input.keyboard.addKeys('LEFT,RIGHT,A,D');
    this.input.on('pointermove', (p) => {
      if (!this.started || this.done) return;
      if (p.isDown) basket.x = Phaser.Math.Clamp(p.x, ax + 32 * s, ax + aw - 32 * s);
    });
    this.input.on('pointerdown', (p) => {
      if (!this.started || this.done) return;
      if (p.y > ay) basket.x = Phaser.Math.Clamp(p.x, ax + 32 * s, ax + aw - 32 * s);
    });
    this.tick = (dt) => {
      const sp = 320 * s * (dt / 1000);
      if (keys.LEFT.isDown || keys.A.isDown) basket.x -= sp;
      if (keys.RIGHT.isDown || keys.D.isDown) basket.x += sp;
      basket.x = Phaser.Math.Clamp(basket.x, ax + 32 * s, ax + aw - 32 * s);
      spawnAcc += dt;
      if (spawnAcc > 520) {
        spawnAcc = 0;
        const bad = Math.random() < 0.22;
        const it = bad
          ? this.add.circle(Phaser.Math.Between(ax + 20, ax + aw - 20), ay + 10, 7 * s, 0xc0392b).setStrokeStyle(2, 0x000000)
          : this.txt(Phaser.Math.Between(ax + 20, ax + aw - 20), ay + 10, COL[1], 18, '#' + COL[0].toString(16).padStart(6, '0'), { fontStyle: 'bold' }).setOrigin(0.5);
        it.bad = bad;
        it.vy = Phaser.Math.Between(90, 150) * s;
        items.push(it);
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * (dt / 1000);
        if (Math.abs(it.y - basket.y) < 12 * s && Math.abs(it.x - basket.x) < 36 * s) {
          if (it.bad) {
            got = Math.max(0, got - 1);
            audio.sfx('hurt', 0.4);
            this.cameras.main.shake(100, 0.005);
          } else {
            got += 1;
            audio.sfx('pickup', 0.5);
          }
          info.setText(`${got}/${need}`);
          it.destroy();
          items.splice(i, 1);
          if (got >= need) return this.finish(true);
        } else if (it.y > ay + ah) {
          it.destroy();
          items.splice(i, 1);
        }
      }
    };
    this.cfg.time = this.cfg.time || 20;
  }

  // ================================================================ GAMBAR RUNE (pelajaran sihir)
  build_rune() {
    const s = this.s;
    const lvl = this.cfg.level || 0;
    const n = Math.min(8, 4 + Math.floor(lvl / 1.5));
    this.help.setText(`Perhatikan alur rune yang bercahaya, lalu GAMBAR ulang: sentuh/geser titik-titik sesuai urutan (${n} titik). Salah 2x = gagal.`);
    const ax = this.x0 + 30;
    const ay = this.y0 + 70 * s;
    const aw = this.pw - 60;
    const ah = this.ph - 100 * s;
    this.add.rectangle(ax - 10, ay - 10, aw + 20, ah + 20, 0x10142a).setOrigin(0).setStrokeStyle(2, 0x6a3ab0);
    const grid = [];
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 5; gx++) grid.push([ax + (aw * (gx + 0.5)) / 5, ay + (ah * (gy + 0.5)) / 3]);
    const pts = Phaser.Utils.Array.Shuffle(grid.slice()).slice(0, n);
    const dots = pts.map(([x, y]) => this.add.circle(x, y, 13 * s, 0x2a2f50).setStrokeStyle(3, 0x9a6aff));
    const g = this.add.graphics();
    const status = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, '', 11, '#e8c8ff', { fontStyle: 'bold' }).setOrigin(1, 0);
    let idx = 0;
    let lives = 2;
    let input = false;
    const drawPreview = (k) => {
      g.clear();
      g.lineStyle(5, 0xe8c8ff, 0.9);
      for (let i = 1; i <= k; i++) g.lineBetween(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      dots.forEach((d, i) => d.setFillStyle(i <= k ? 0x9a6aff : 0x2a2f50));
    };
    this.onStart = () => {
      status.setText('Perhatikan...');
      let k = 0;
      const step = Math.max(260, 520 - lvl * 40);
      this.time.addEvent({
        delay: step,
        repeat: n - 1,
        callback: () => {
          drawPreview(k);
          audio.sfx('blip', 0.4);
          k += 1;
          if (k >= n) {
            this.time.delayedCall(700, () => {
              g.clear();
              dots.forEach((d) => d.setFillStyle(0x2a2f50));
              status.setText('Sekarang gambar!');
              input = true;
            });
          }
        },
      });
    };
    const hit = (x, y) => {
      if (!input || this.done) return;
      const i = dots.findIndex((d) => Phaser.Math.Distance.Between(d.x, d.y, x, y) < 20 * s);
      if (i < 0) return;
      if (i === idx) {
        dots[i].setFillStyle(0x3fd47a);
        if (idx > 0) {
          g.lineStyle(5, 0x3fd47a, 1);
          g.lineBetween(pts[idx - 1][0], pts[idx - 1][1], pts[idx][0], pts[idx][1]);
        }
        idx += 1;
        audio.sfx('magic', 0.3);
        if (idx >= n) {
          this.cameras.main.flash(200, 200, 160, 255);
          this.finish(true);
        }
      } else if (i > idx || (i < idx - 1)) {
        if (dots[i].fillColor === 0x3fd47a) return;
        lives -= 1;
        this.cameras.main.shake(120, 0.006);
        audio.sfx('fail', 0.4);
        status.setText(lives > 0 ? `Salah! Sisa kesempatan: ${lives}` : 'Rune pecah!');
        if (lives <= 0) this.finish(false);
      }
    };
    this.input.on('pointerdown', (p) => hit(p.x, p.y));
    this.input.on('pointermove', (p) => p.isDown && hit(p.x, p.y));
    this.cfg.time = this.cfg.time || 20 + n * 2;
  }

  // ================================================================ DUEL PEDANG (tangkis arah serangan)
  build_duel() {
    const s = this.s;
    const rounds = this.cfg.rounds || 5;
    const need = this.cfg.need || 3;
    const spd = this.cfg.speed || 1;
    this.help.setText(`Lawan akan menyerang dari satu arah. Tekan TANGKIS ke arah yang sama sebelum terlambat! (${need}/${rounds} berhasil = menang. Keyboard: ← ↑ →)`);
    const cx = this.W / 2;
    const cy = this.y0 + this.ph * 0.45;
    const foe = this.add.rectangle(cx, cy, 40 * s, 70 * s, 0x3a3a4a).setStrokeStyle(3, 0xff8a8a);
    this.txt(cx, cy - 46 * s, 'LAWAN', 10, '#ff8a8a', { fontStyle: 'bold' }).setOrigin(0.5);
    const sign = this.txt(cx, cy, '', 40, '#ffd166', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5);
    const bar = this.add.rectangle(cx - 80 * s, cy + 52 * s, 160 * s, 8 * s, 0xffd166).setOrigin(0, 0.5).setVisible(false);
    const info = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, `0/${need}`, 14, '#ffd166', { fontStyle: 'bold' }).setOrigin(1, 0);
    let round = 0;
    let wins = 0;
    let dir = null;
    let deadline = 0;
    let windowMs = 0;
    const ARROW = { left: '⬅', up: '⬆', right: '➡' };
    const next = () => {
      if (this.done) return;
      if (round >= rounds) return this.finish(wins >= need);
      dir = null;
      sign.setText('...');
      bar.setVisible(false);
      this.time.delayedCall(Phaser.Math.Between(500, 1100) / spd, () => {
        if (this.done) return;
        dir = Phaser.Utils.Array.GetRandom(['left', 'up', 'right']);
        sign.setText(ARROW[dir]);
        windowMs = Math.max(420, 1100 / spd);
        deadline = this.time.now + windowMs;
        bar.setVisible(true);
        audio.sfx('swing', 0.5);
        this.tweens.add({ targets: foe, x: cx + (dir === 'left' ? -14 : dir === 'right' ? 14 : 0) * s, y: cy + (dir === 'up' ? -10 : 0) * s, duration: 90, yoyo: true });
      });
    };
    const parry = (d) => {
      if (!this.started || this.done || !dir) return;
      round += 1;
      if (d === dir && this.time.now <= deadline) {
        wins += 1;
        audio.sfx('slash', 0.6);
        this.cameras.main.flash(80, 255, 255, 255);
        sign.setText('TANGKIS!');
      } else {
        audio.sfx('hurt', 0.5);
        this.cameras.main.shake(120, 0.008);
        sign.setText('KENA!');
      }
      info.setText(`${wins}/${need}`);
      dir = null;
      if (wins >= need) return this.time.delayedCall(300, () => this.finish(true));
      if (rounds - round < need - wins) return this.time.delayedCall(300, () => this.finish(false));
      this.time.delayedCall(350, next);
    };
    const by = this.y0 + this.ph - 34 * s;
    [['left', '◀ TANGKIS', -1], ['up', '▲ TANGKIS', 0], ['right', 'TANGKIS ▶', 1]].forEach(([d, l, k]) => this.btn(cx + k * 150 * s, by, 130 * s, 40 * s, l, 0x9aa8ff, () => parry(d), 11));
    this.keys.on('keydown-LEFT', () => parry('left'));
    this.keys.on('keydown-A', () => parry('left'));
    this.keys.on('keydown-UP', () => parry('up'));
    this.keys.on('keydown-W', () => parry('up'));
    this.keys.on('keydown-RIGHT', () => parry('right'));
    this.keys.on('keydown-D', () => parry('right'));
    this.tick = () => {
      if (!dir) return;
      const left = deadline - this.time.now;
      bar.width = Math.max(0, (160 * s * left) / windowMs);
      if (left <= 0) parry('late');
    };
    this.onStart = () => next();
  }

  // ================================================================ PANAHAN
  build_archery() {
    const s = this.s;
    const arrows = this.cfg.arrows || 8;
    const need = this.cfg.need || 5;
    this.help.setText(`Ketuk sasaran yang bergerak untuk memanah! ${arrows} anak panah, kena ${need} = menang.`);
    const ax = this.x0 + 16;
    const ay = this.y0 + 58 * s;
    const aw = this.pw - 32;
    const ah = this.ph - 80 * s;
    const field = this.add.rectangle(ax, ay, aw, ah, 0x1e3a24).setOrigin(0).setInteractive();
    const tg = this.add.container(this.W / 2, ay + ah / 2);
    [[18, 0xffffff], [13, 0xc0392b], [8, 0xffffff], [4, 0xc0392b]].forEach(([r, c]) => tg.add(this.add.circle(0, 0, r * s, c)));
    tg.setSize(36 * s, 36 * s);
    const info = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, '', 12, '#ffd166', { fontStyle: 'bold' }).setOrigin(1, 0);
    let left = arrows;
    let hits = 0;
    let t = 0;
    let speed = 1;
    const upd = () => info.setText(`Kena ${hits}/${need} · Panah ${left}`);
    upd();
    const shoot = (x, y) => {
      if (!this.started || this.done || left <= 0) return;
      left -= 1;
      audio.sfx('arrow', 0.5);
      const ok = Phaser.Math.Distance.Between(x, y, tg.x, tg.y) < 19 * s;
      const mark = this.txt(x, y, ok ? '✦' : '×', 16, ok ? '#ffd166' : '#ff8a8a', { fontStyle: 'bold' }).setOrigin(0.5);
      this.tweens.add({ targets: mark, alpha: 0, duration: 600, onComplete: () => mark.destroy() });
      if (ok) {
        hits += 1;
        speed += 0.25;
        audio.sfx('coin', 0.5);
      }
      upd();
      if (hits >= need) return this.finish(true);
      if (left <= 0) this.finish(false);
    };
    field.on('pointerdown', (p) => shoot(p.x, p.y));
    this.tick = (dt) => {
      t += (dt / 1000) * speed;
      tg.x = ax + aw / 2 + Math.sin(t * 1.3) * (aw / 2 - 30 * s);
      tg.y = ay + ah / 2 + Math.sin(t * 2.1) * (ah / 2 - 26 * s);
    };
    this.cfg.time = this.cfg.time || 25;
  }

  // ================================================================ RITME (lagu)
  build_rhythm() {
    const s = this.s;
    const total = this.cfg.notes || 18;
    this.help.setText('Tekan tombol jalur saat nada menyentuh garis emas! (Keyboard: A S D / ← ↓ →). Kena 70% = berhasil.');
    const lanes = 3;
    const ax = this.W / 2 - 120 * s;
    const lw = 80 * s;
    const top = this.y0 + 56 * s;
    const hitY = this.y0 + this.ph - 74 * s;
    const COLS = [0xff7aa8, 0xffd166, 0x6ad8f0];
    for (let i = 0; i < lanes; i++) {
      this.add.rectangle(ax + i * lw + lw / 2, top, lw - 6, hitY - top + 20 * s, 0x10142a).setOrigin(0.5, 0).setStrokeStyle(1, 0x3a3f5a);
    }
    this.add.rectangle(ax, hitY, lw * lanes, 4 * s, 0xffd166).setOrigin(0, 0.5);
    const info = this.txt(this.x0 + this.pw - 16, this.y0 + 40 * s, '', 12, '#ffd166', { fontStyle: 'bold' }).setOrigin(1, 0);
    const notes = [];
    let spawned = 0;
    let hits = 0;
    let acc = 0;
    const speed = 150 * s;
    const upd = () => info.setText(`${hits}/${total}`);
    upd();
    const press = (lane) => {
      if (!this.started || this.done) return;
      const n = notes.find((nn) => nn.lane === lane && Math.abs(nn.obj.y - hitY) < 24 * s);
      if (n) {
        hits += 1;
        audio.sfx('blip', 0.5);
        this.tweens.add({ targets: n.obj, scale: 1.6, alpha: 0, duration: 150, onComplete: () => n.obj.destroy() });
        notes.splice(notes.indexOf(n), 1);
        upd();
      } else audio.sfx('click', 0.3);
    };
    for (let i = 0; i < lanes; i++) this.btn(ax + i * lw + lw / 2, hitY + 34 * s, lw - 8, 36 * s, ['◀', '▼', '▶'][i], COLS[i], () => press(i), 14);
    ['A', 'S', 'D'].forEach((k, i) => this.keys.on(`keydown-${k}`, () => press(i)));
    ['LEFT', 'DOWN', 'RIGHT'].forEach((k, i) => this.keys.on(`keydown-${k}`, () => press(i)));
    this.tick = (dt) => {
      acc += dt;
      if (spawned < total && acc > 650) {
        acc = 0;
        const lane = Phaser.Math.Between(0, 2);
        notes.push({ lane, obj: this.add.circle(ax + lane * lw + lw / 2, top, 13 * s, COLS[lane]).setStrokeStyle(2, 0xffffff) });
        spawned += 1;
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        n.obj.y += speed * (dt / 1000);
        if (n.obj.y > hitY + 30 * s) {
          n.obj.destroy();
          notes.splice(i, 1);
        }
      }
      if (spawned >= total && !notes.length) this.finish(hits >= Math.ceil(total * 0.7));
    };
  }

  // ================================================================ MEMASAK (urutan bahan)
  build_cook() {
    const s = this.s;
    const pool = ['roti', 'daging', 'ikan', 'herbal', 'jamur', 'anggur', 'teh', 'kue'];
    const len = this.cfg.length || 4;
    const recipe = Phaser.Utils.Array.Shuffle(pool.slice()).slice(0, len);
    this.help.setText(`Ingat urutan resep, lalu masukkan bahan ke panci sesuai urutan! (Salah 1x masih boleh)`);
    const cy = this.y0 + this.ph * 0.36;
    const shown = recipe.map((k, i) => this.add.image(this.W / 2 + (i - (len - 1) / 2) * 50 * s, cy, 'items', ICON[k]).setScale(2.6 * s));
    const status = this.txt(this.W / 2, this.y0 + 52 * s, 'Ingat urutannya!', 12, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const pot = this.add.ellipse(this.W / 2, this.y0 + this.ph * 0.58, 110 * s, 34 * s, 0x3a3a42).setStrokeStyle(3, 0x9aa3ad);
    let idx = 0;
    let lives = 2;
    let ready = false;
    const opts = Phaser.Utils.Array.Shuffle(pool.slice());
    const ow = (this.pw - 40) / opts.length;
    opts.forEach((k, i) => {
      const x = this.x0 + 20 + ow * i + ow / 2;
      const y = this.y0 + this.ph - 40 * s;
      const b = this.add.rectangle(x, y, ow - 6, 44 * s, 0x2a2f50).setStrokeStyle(2, 0xffd166).setInteractive({ useHandCursor: true });
      this.add.image(x, y, 'items', ICON[k]).setScale(2 * s);
      b.on('pointerdown', () => {
        if (!ready || this.done) return;
        if (k === recipe[idx]) {
          idx += 1;
          audio.sfx('splash', 0.4);
          this.tweens.add({ targets: pot, scaleY: 1.2, duration: 80, yoyo: true });
          status.setText(`${idx}/${len}`);
          if (idx >= len) this.finish(true);
        } else {
          lives -= 1;
          audio.sfx('fail', 0.4);
          status.setText(lives > 0 ? 'Salah bahan! Sekali lagi boleh.' : 'Masakannya gosong!');
          if (lives <= 0) this.finish(false);
        }
      });
    });
    this.onStart = () => {
      this.time.delayedCall(2200, () => {
        shown.forEach((im) => im.setVisible(false));
        status.setText('Masukkan bahan!');
        ready = true;
      });
    };
    this.cfg.time = this.cfg.time || 22;
  }

  // ================================================================ RACIK RAMUAN (aduk tepat waktu)
  build_brew() {
    const s = this.s;
    this.help.setText('Tekan ADUK saat jarum berada di zona hijau. Butuh 3 adukan tepat (salah 2x = gagal).');
    const cx = this.W / 2;
    const by = this.y0 + this.ph * 0.42;
    const bw = this.pw * 0.7;
    this.add.rectangle(cx, by, bw, 26 * s, 0x2a2f50).setStrokeStyle(2, 0xffffff);
    let zoneW = bw * 0.24;
    const zone = this.add.rectangle(cx, by, zoneW, 22 * s, 0x3fd47a);
    const needle = this.add.rectangle(cx - bw / 2, by, 4 * s, 34 * s, 0xffd166);
    this.add.ellipse(cx, this.y0 + this.ph * 0.66, 80 * s, 50 * s, 0x5a3a8a).setStrokeStyle(3, 0xe8c8ff);
    const info = this.txt(cx, this.y0 + 52 * s, '0/3', 13, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    let t = 0;
    let good = 0;
    let bad = 0;
    let sp = 1.2;
    const stir = () => {
      if (!this.started || this.done) return;
      if (Math.abs(needle.x - zone.x) < zone.width / 2) {
        good += 1;
        audio.sfx('magic', 0.5);
        sp += 0.35;
        zone.width = zoneW = zoneW * 0.8;
        zone.x = cx + Phaser.Math.Between(-bw / 3, bw / 3);
      } else {
        bad += 1;
        audio.sfx('fail', 0.4);
        this.cameras.main.shake(100, 0.006);
      }
      info.setText(`${good}/3${bad ? `  (salah ${bad})` : ''}`);
      if (good >= 3) this.finish(true);
      else if (bad >= 2) this.finish(false);
    };
    this.btn(cx, this.y0 + this.ph - 34 * s, 170 * s, 42 * s, 'ADUK!', 0xb060e0, stir, 14);
    this.onPress(stir);
    this.tick = (dt) => {
      t += (dt / 1000) * sp;
      needle.x = cx + Math.sin(t * 2.2) * (bw / 2);
    };
    this.cfg.time = this.cfg.time || 20;
  }

  // ================================================================ KARTU 21
  build_cards() {
    const s = this.s;
    this.help.setText('Kartu 21: kumpulkan angka sedekat mungkin ke 21 tanpa lewat. AMBIL kartu atau CUKUP. Lawan mengambil sampai 17.');
    const draw = () => Phaser.Utils.Array.GetRandom([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10]);
    const me = [draw(), draw()];
    const foe = [draw()];
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const grp = this.add.container(0, 0);
    const status = this.txt(this.W / 2, this.y0 + this.ph * 0.7, '', 13, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const render = (reveal = false) => {
      grp.removeAll(true);
      const row = (arr, y, label, hide) => {
        grp.add(this.txt(this.x0 + 24, y - 10 * s, `${label}: ${hide ? '?' : sum(arr)}`, 11, '#ffffff'));
        arr.forEach((v, i) => {
          const x = this.x0 + 170 * s + i * 46 * s;
          grp.add(this.add.rectangle(x, y, 38 * s, 52 * s, 0xf0e6d2).setStrokeStyle(2, 0x1b1624));
          grp.add(this.txt(x, y, `${v}`, 16, v === 10 ? '#c0392b' : '#1b1624', { fontStyle: 'bold' }).setOrigin(0.5));
        });
        if (hide) {
          const x = this.x0 + 170 * s + arr.length * 46 * s;
          grp.add(this.add.rectangle(x, y, 38 * s, 52 * s, 0x6a3ab0).setStrokeStyle(2, 0xffd166));
        }
      };
      row(foe, this.y0 + this.ph * 0.3, 'Lawan', !reveal);
      row(me, this.y0 + this.ph * 0.52, 'Kamu', false);
    };
    render();
    const end = () => {
      while (sum(foe) < 17) foe.push(draw());
      render(true);
      const a = sum(me);
      const b = sum(foe);
      const win = a <= 21 && (b > 21 || a > b);
      status.setText(a > 21 ? 'Lewat 21!' : win ? 'Menang!' : a === b ? 'Seri...' : 'Kalah!');
      this.time.delayedCall(900, () => this.finish(win));
    };
    this.btn(this.W / 2 - 90 * s, this.y0 + this.ph - 32 * s, 150 * s, 38 * s, 'AMBIL', 0x3fd47a, () => {
      me.push(draw());
      audio.sfx('page', 0.6);
      render();
      if (sum(me) > 21) end();
    }, 12);
    this.btn(this.W / 2 + 90 * s, this.y0 + this.ph - 32 * s, 150 * s, 38 * s, 'CUKUP', 0xffd166, end, 12);
  }

  // ================================================================ BUKA KUNCI / COPET
  build_lockpick() {
    const s = this.s;
    this.help.setText('Tekan SEKARANG saat jarum melewati celah emas. 3 pin = berhasil. Sekali meleset = ketahuan!');
    const cx = this.W / 2;
    const cy = this.y0 + this.ph * 0.5;
    const R = 60 * s;
    this.add.circle(cx, cy, R + 8 * s, 0x2a2f50).setStrokeStyle(3, 0x9aa3ad);
    const arc = this.add.graphics();
    let target = Math.random() * Math.PI * 2;
    let width = 0.7;
    const drawArc = () => {
      arc.clear();
      arc.lineStyle(10 * s, 0xffd166, 1).beginPath().arc(cx, cy, R, target - width / 2, target + width / 2).strokePath();
    };
    drawArc();
    const needle = this.add.rectangle(cx, cy, R, 4 * s, 0xff5d5d).setOrigin(0, 0.5);
    let ang = 0;
    let sp = 2.4;
    let pins = 0;
    const info = this.txt(cx, this.y0 + 52 * s, 'Pin 0/3', 13, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5);
    const press = () => {
      if (!this.started || this.done) return;
      const d = Math.abs(Phaser.Math.Angle.Wrap(ang - target));
      if (d < width / 2) {
        pins += 1;
        audio.sfx('key', 0.6);
        info.setText(`Pin ${pins}/3`);
        if (pins >= 3) return this.finish(true);
        target = Math.random() * Math.PI * 2;
        width *= 0.8;
        sp *= -1.25;
        drawArc();
      } else {
        audio.sfx('alarm', 0.4);
        this.finish(false);
      }
    };
    this.btn(cx, this.y0 + this.ph - 30 * s, 170 * s, 40 * s, 'SEKARANG!', 0xffd166, press, 13);
    this.onPress(press);
    this.tick = (dt) => {
      ang += sp * (dt / 1000);
      needle.setRotation(ang);
    };
    this.cfg.time = this.cfg.time || 15;
  }

  // ================================================================ KUIS (perpustakaan / raja)
  build_quiz() {
    const BANK = [
      { q: 'Berapa jumlah kerajaan di Benua Arcadia?', options: ['5', '7', '9'], answer: 1 },
      { q: 'Kerajaan para elf bernama...', options: ['Elvaria', 'Azura', 'Frostheim'], answer: 0 },
      { q: 'Elemen yang paling kuat melawan mayat hidup?', options: ['Api', 'Cahaya', 'Air'], answer: 1 },
      { q: 'Siapa penguasa Draknor?', options: ['Raja Haldor', 'Raja Malgrave', 'Kaisar Hayato'], answer: 1 },
      { q: 'Skill yang bisa menghidupkan teman yang gugur?', options: ['Kebangkitan', 'Bola Api', 'Tombak Es'], answer: 0 },
      { q: 'Rune ditulis dengan menghubungkan...', options: ['Titik-titik bercahaya', 'Huruf acak', 'Angka genap'], answer: 0 },
      { q: 'Kerajaan dengan pohon sakura?', options: ['Morgana', 'Hinomoto', 'Azura'], answer: 1 },
      { q: 'Status "beku" membuat musuh...', options: ['Lebih cepat', 'Tidak bisa bergerak sebentar', 'Membakar diri'], answer: 1 },
      { q: '2 Daun Herbal bisa diracik menjadi...', options: ['Ramuan Merah', 'Pedang Api', 'Peta'], answer: 0 },
      { q: 'Akademi Kerajaan berada di kerajaan...', options: ['Solaria', 'Draknor', 'Elvaria'], answer: 0 },
      { q: 'Monster bermata satu disebut...', options: ['Goblin', 'Cyclops', 'Slime'], answer: 1 },
      { q: 'Berapa bulan yang terlihat di langit Arcadia?', options: ['Satu', 'Dua', 'Tiga'], answer: 1 },
      { q: 'Rumus luas lingkaran adalah...', options: ['πr²', '2πr', 'p × l'], answer: 0 },
      { q: 'Valkyrie penjaga Frostheim bernama...', options: ['Freya', 'Sakura', 'Zara'], answer: 0 },
      { q: 'Pajak harian didapat dari...', options: ['Benteng yang direbut', 'Memancing', 'Tidur'], answer: 0 },
    ];
    this.cfg.questions = Phaser.Utils.Array.Shuffle(BANK.slice()).slice(0, 3);
    this.cfg.need = 2;
    this.cfg.help = 'Jawab 3 pertanyaan. Benar 2 = berhasil. (Keyboard 1-3)';
    this.build_choice();
  }
}
