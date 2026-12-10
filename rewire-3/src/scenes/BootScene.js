import Phaser from 'phaser';
import { SPRITE_KEYS, OBJECT_FILES } from '../data/generated.js';
import { MONSTERS } from '../data/items.js';
import { audio, MUSIC, SFX } from '../audio.js';

export const DIRS = ['down', 'left', 'right', 'up'];
export const DIR_FRAME = { down: 0, left: 4, right: 8, up: 12 };
// gambar berbentuk lembar animasi (spritesheet)
const SHEETS = {
  items: [16, 16], chest: [16, 16], campfire: [16, 16], dancer: [32, 32], giri_burrito: [32, 32], pet_dragon: [32, 32],
  boss_malgrave: [96, 96], boss_morgath: [96, 96], boss_dragon: [160, 112],
};
Object.values(MONSTERS).forEach((m) => (SHEETS[m.tex] = [32, 32]));

// Memuat semua gambar & suara, lalu membuat animasi
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, 244, 16).setStrokeStyle(2, 0xffd166);
    const bar = this.add.rectangle(width / 2 - 120, height / 2, 0, 12, 0xffd166).setOrigin(0, 0.5);
    this.add.text(width / 2, height / 2 - 32, 'Membuka gerbang ke Arcadia...', { fontFamily: 'monospace', fontSize: '16px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(width / 2, height / 2 + 30, 'made by FvLL', { fontFamily: 'monospace', fontSize: '12px', color: '#ffd166' }).setOrigin(0.5);
    this.load.on('progress', (p) => (bar.width = 240 * p));

    this.load.image('tiles', 'assets/tiles/tileset.png');
    OBJECT_FILES.forEach((key) => {
      const sh = SHEETS[key];
      if (sh) this.load.spritesheet(key, `assets/objects/${key}.png`, { frameWidth: sh[0], frameHeight: sh[1] });
      else this.load.image(key, `assets/objects/${key}.png`);
    });
    SPRITE_KEYS.forEach((id) => {
      this.load.spritesheet(id, `assets/karakter/sprites/${id}.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.image(`${id}_p`, `assets/karakter/portraits/${id}_portrait.png`);
    });
    MUSIC.forEach((m) => this.load.audio(`music_${m}`, `assets/audio/music_${m}.mp3`));
    SFX.forEach((s) => this.load.audio(`sfx_${s}`, `assets/audio/sfx_${s}.mp3`));
  }

  create() {
    audio.init(this.game);
    SPRITE_KEYS.forEach((id) => {
      DIRS.forEach((dir) => {
        const start = DIR_FRAME[dir];
        this.anims.create({ key: `${id}_walk_${dir}`, frames: this.anims.generateFrameNumbers(id, { start, end: start + 3 }), frameRate: 8, repeat: -1 });
      });
    });
    Object.values(MONSTERS).forEach((m) => {
      if (!this.anims.exists(`${m.tex}_move`)) this.anims.create({ key: `${m.tex}_move`, frames: this.anims.generateFrameNumbers(m.tex, { start: 0, end: 3 }), frameRate: 6, repeat: -1 });
    });
    const loop = (key, end, rate) => this.anims.create({ key: `${key}_anim`, frames: this.anims.generateFrameNumbers(key, { start: 0, end }), frameRate: rate, repeat: -1 });
    loop('boss_malgrave', 3, 5);
    loop('boss_morgath', 3, 5);
    loop('boss_dragon', 1, 3);
    loop('dancer', 3, 6);
    loop('giri_burrito', 1, 3);
    loop('pet_dragon', 3, 8);
    loop('campfire', 1, 4);
    // tekstur partikel
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1).fillCircle(4, 4, 4);
    g.generateTexture('fx_dot', 8, 8);
    g.clear().fillStyle(0xffffff, 1).fillRect(0, 0, 3, 3);
    g.generateTexture('fx_px', 3, 3);
    g.clear();
    for (let r = 8; r > 0; r--) g.fillStyle(0xffffff, (9 - r) / 12).fillCircle(8, 8, r);
    g.generateTexture('fx_soft', 16, 16);
    // kelopak sakura & pita bercahaya (partikel Rhea)
    g.clear().fillStyle(0xffffff, 1).fillEllipse(3, 2, 6, 4);
    g.generateTexture('fx_petal', 6, 4);
    g.clear().fillStyle(0xffffff, 1).fillRect(0, 1, 8, 2).fillRect(2, 0, 4, 4);
    g.generateTexture('fx_ribbon', 8, 4);
    // bayangan & lingkaran pilihan
    g.clear().fillStyle(0x000000, 0.3).fillEllipse(10, 4, 20, 8);
    g.generateTexture('shadow', 20, 8);
    g.destroy();
    this.scene.start('Title');
  }
}
