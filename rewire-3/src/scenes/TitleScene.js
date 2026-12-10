import Phaser from 'phaser';
import { audio } from '../audio.js';
import { hasSave, loadGame, newGame, endingsSeen } from '../state.js';

// Layar judul REWIRE 3: kastil, dua bulan, partikel sihir
export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    const { width: W, height: H } = this.scale;
    const S = Phaser.Math.Clamp(Math.min(W, H) / 360, 1, 2.2);
    this.S = S;
    audio.playMusic('title3');
    const g = this.add.graphics();
    const top = Phaser.Display.Color.HexStringToColor('#1a1040');
    const bot = Phaser.Display.Color.HexStringToColor('#c86a8a');
    for (let i = 0; i < 24; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, bot, 23, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(0, (H / 24) * i, W, H / 24 + 1);
    }
    for (let i = 0; i < 70; i++) {
      const st = this.add.rectangle(Math.random() * W, Math.random() * H * 0.6, 2, 2, 0xffffff, Math.random());
      this.tweens.add({ targets: st, alpha: 0.1, duration: 800 + Math.random() * 1500, yoyo: true, repeat: -1 });
    }
    this.add.circle(W * 0.8, H * 0.2, 30 * S, 0xfff4e0);
    this.add.circle(W * 0.88, H * 0.12, 14 * S, 0xd8c8ff);
    // pegunungan & kastil
    const m = this.add.graphics();
    m.fillStyle(0x3a2a5a, 1);
    for (let x = -60; x < W + 60; x += 140 * S) m.fillTriangle(x, H * 0.78, x + 80 * S, H * 0.78 - 110 * S, x + 160 * S, H * 0.78);
    const c = this.add.graphics();
    const cx = W * 0.22;
    const gy = H * 0.8;
    c.fillStyle(0x1b1430, 1).fillRect(cx - 60 * S, gy - 60 * S, 120 * S, 60 * S);
    [-50, -18, 18, 50].forEach((dx, i) => {
      const h = (i === 1 || i === 2 ? 120 : 90) * S;
      c.fillRect(cx + dx * S - 11 * S, gy - h, 22 * S, h);
      c.fillTriangle(cx + dx * S - 15 * S, gy - h, cx + dx * S, gy - h - 28 * S, cx + dx * S + 15 * S, gy - h);
      const win = this.add.rectangle(cx + dx * S, gy - h + 22 * S, 5 * S, 8 * S, 0xffe28a);
      this.tweens.add({ targets: win, alpha: 0.4, duration: 600 + i * 200, yoyo: true, repeat: -1 });
    });
    this.add.rectangle(0, gy, W, H - gy, 0x120c22).setOrigin(0);
    // naga melintas
    const dragon = this.add.sprite(W + 200, H * 0.3, 'boss_dragon').setScale(0.6 * S).setTint(0x1b1430).setFlipX(true).play('boss_dragon_anim');
    this.tweens.add({ targets: dragon, x: -200, duration: 14000, repeat: -1, delay: 1500 });
    // partikel sihir
    for (let i = 0; i < 30; i++) {
      const p = this.add.circle(Math.random() * W, H + Math.random() * 40, 2 * S, Phaser.Utils.Array.GetRandom([0xffd166, 0xe8c8ff, 0x9ae8ff]), 0.9);
      this.tweens.add({ targets: p, y: -20, x: p.x + Phaser.Math.Between(-60, 60), duration: Phaser.Math.Between(5000, 9000), repeat: -1, delay: Math.random() * 6000 });
    }
    // judul
    const t = this.add.text(W / 2, H * 0.2, 'REWIRE 3', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(48 * S)}px`, color: '#ffd166', stroke: '#1b1624', strokeThickness: 10 }).setOrigin(0.5);
    this.tweens.add({ targets: t, y: t.y - 4 * S, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.text(W / 2, H * 0.2 + 36 * S, 'Petualangan di Dunia Lain', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(15 * S)}px`, color: '#e8c8ff', stroke: '#1b1624', strokeThickness: 5 }).setOrigin(0.5);
    const ends = endingsSeen();
    this.add.text(W / 2, H * 0.2 + 58 * S, `Ending: ${[1, 2, 3].map((n) => (ends.includes(n) ? '★' : '☆')).join(' ')}`, { fontFamily: 'monospace', fontSize: `${Math.round(10 * S)}px`, color: '#ffffff' }).setOrigin(0.5);

    const save = hasSave();
    const bx = W * 0.62;
    let by = H * 0.52;
    if (save) {
      this.btn(bx, by, 'LANJUTKAN', 0x3fd47a, () => this.start(false));
      by += 48 * S;
    }
    this.btn(bx, by, 'MAIN BARU', 0xffd166, () => (save ? this.confirmNew() : this.start(true)));
    this.add.text(W - 12, H - 10, 'made by FvLL', { fontFamily: 'monospace', fontSize: `${Math.round(10 * S)}px`, color: '#ffd166' }).setOrigin(1, 1);
    this.add.text(12, H - 10, 'v3.0', { fontFamily: 'monospace', fontSize: `${Math.round(9 * S)}px`, color: '#c9cee0' }).setOrigin(0, 1);
    this.input.keyboard.once('keydown-ENTER', () => this.start(!save));
  }

  btn(x, y, label, color, cb) {
    const S = this.S;
    const b = this.add.rectangle(x, y, 190 * S, 38 * S, color).setStrokeStyle(3, 0x1b1624).setInteractive({ useHandCursor: true });
    const t = this.add.text(x, y, label, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(15 * S)}px`, color: '#151823' }).setOrigin(0.5);
    b.on('pointerdown', () => {
      audio.sfx('click');
      cb();
    });
    return [b, t];
  }

  confirmNew() {
    const { width: W, height: H } = this.scale;
    const S = this.S;
    const c = this.add.container(0, 0).setDepth(10);
    c.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0).setInteractive());
    c.add(this.add.text(W / 2, H * 0.38, 'Mulai baru akan MENGHAPUS simpanan lama.\nYakin?', { fontFamily: 'monospace', fontSize: `${Math.round(14 * S)}px`, color: '#ffffff', align: 'center' }).setOrigin(0.5));
    c.add(this.btn(W / 2 - 110 * S, H * 0.58, 'YA, BARU', 0xff8a8a, () => this.start(true)));
    c.add(this.btn(W / 2 + 110 * S, H * 0.58, 'BATAL', 0x9aa3ad, () => c.destroy(true)));
  }

  start(fresh) {
    if (this.starting) return;
    this.starting = true;
    if (fresh) {
      newGame();
      try {
        localStorage.removeItem('rewire3_save_v1');
      } catch (e) {
        /* abaikan */
      }
    } else loadGame();
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, () => this.scene.start('World'));
  }
}
