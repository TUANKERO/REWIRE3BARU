import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';
import { state } from '../state.js';

// cutscene saat pertama kali menemukan wilayah baru
const THEMES = {
  S: { name: 'KERAJAAN SOLARIA', sub: 'Negeri padang emas dan istana biru. Rumah Raja Aldric yang bijaksana.', sky: ['#6ab8f0', '#e8f6ff'], ground: 0x4f9c3e, hill: 0x5fb04a, mtn: 0x7a9ac0, snow: true, castle: [0xd8dce8, 0x2a5bb8], tree: [0x2e7a32, 'round'], fx: 'magic', music: 'solaria' },
  E: { name: 'KERAJAAN ELVARIA', sub: 'Hutan raksasa para elf. Di jantungnya berdiri Pohon Dunia berusia sepuluh ribu tahun.', sky: ['#1e4a3a', '#8ad0a0'], ground: 0x2e5a2a, hill: 0x3f7a3a, mtn: 0x2a4a3a, castle: [0x8ab07a, 0x2e7a32], tree: [0x1e5a2a, 'giant'], fx: 'firefly', music: 'elvaria' },
  F: { name: 'KERAJAAN FROSTHEIM', sub: 'Negeri salju abadi, aurora, dan para kurcaci penempa.', sky: ['#2a3a6a', '#9ab0d8'], ground: 0xe8eef6, hill: 0xd0dcea, mtn: 0x8a9ac0, snow: true, castle: [0xb8c4d8, 0x3a6ab0], tree: [0x2a5a4a, 'pine'], fx: 'snow', music: 'snow', aurora: true },
  D: { name: 'KERAJAAN DRAKNOR', sub: 'Tanah gunung api di bawah tirani Raja Malgrave.', sky: ['#2a0a0a', '#a0301a'], ground: 0x3a3436, hill: 0x2a2224, mtn: 0x1b1418, castle: [0x2a2228, 0x8a1a1a], tree: [0x2a2228, 'pine'], fx: 'ember', music: 'draknor' },
  H: { name: 'KERAJAAN HINOMOTO', sub: 'Negeri bunga sakura, samurai, dan roh rubah penjaga.', sky: ['#ff9aa8', '#ffe8d8'], ground: 0x7ac45a, hill: 0x6ab44a, mtn: 0x8a6a9a, snow: true, castle: [0xf0e8e0, 0xc03a5a], tree: [0xff9cc2, 'round'], fx: 'petal', music: 'hinomoto' },
  M: { name: 'KERAJAAN MORGANA', sub: 'Rawa ungu berkabut tempat Ratu Penyihir Morgath bertakhta.', sky: ['#120a24', '#5a2a8a'], ground: 0x3a2e4a, hill: 0x2a1e3a, mtn: 0x1b1028, castle: [0x2a1a3a, 0x6a2a8a], tree: [0x2a1a2a, 'pine'], fx: 'magic', music: 'morgana', moon: true },
  A: { name: 'KERAJAAN AZURA', sub: 'Permata padang pasir, pelabuhan sibuk, dan laut biru tanpa ujung.', sky: ['#ffb060', '#fff0c8'], ground: 0xe8cf8a, hill: 0xd8bc76, mtn: 0xc89a5a, castle: [0xf0e0b0, 0xc8a040], tree: [0x3a8a3a, 'round'], fx: 'magic', music: 'azura', sea: true },
  W: { name: 'LEMBAH NAGA', sub: 'Tanah liar tanpa raja. Rumah para naga, petualang, dan... sebuah truk?', sky: ['#8a6a4a', '#e8c890'], ground: 0xa8b05a, hill: 0x98a04a, mtn: 0x8a6a4a, tree: [0x6a8a2a, 'round'], fx: 'ember', music: 'wild', dragons: true },
  T: { name: 'TUNDRA SALJU ABADI', sub: 'Padang es tanpa ujung di utara. Aurora menari di atas danau beku.', sky: ['#1a2a5a', '#c0d8f0'], ground: 0xf0f6fc, hill: 0xdce8f4, mtn: 0x9ab0d0, snow: true, tree: [0x2a5a4a, 'pine'], fx: 'snow', music: 'snow', aurora: true },
  C: { name: 'AKADEMI KERAJAAN', sub: 'Kampus megah para bangsawan: gedung tiga lantai, menara jam, lapangan, dan Lapangan Latihan Mana.', sky: ['#5a9ae0', '#f0f4ff'], ground: 0x5fae4a, hill: 0x6fbe5a, mtn: 0x8a9ac8, castle: [0xe8e0d0, 0x3a4a9a], tree: [0x2e7a32, 'round'], fx: 'magic', music: 'academy' },
  P: { name: 'TAMAN RAYA', sub: 'Taman terbesar di Arcadia: danau, labirin pagar, panggung musik, dan bunga yang selalu mekar.', sky: ['#7ac8ff', '#fff4e0'], ground: 0x6ac45a, hill: 0x7ad46a, mtn: 0x8ab0a0, tree: [0xff9cc2, 'round'], fx: 'petal', music: 'friend' },
  L: { name: 'LAUTAN BIRU', sub: 'Samudra luas dengan empat pulau. Arungi bersama kapal Bintang Fajar!', sky: ['#4ab0f0', '#e8f8ff'], ground: 0xe8d8a0, hill: 0xd8c890, mtn: 0x6ab0d0, tree: [0x3a8a3a, 'round'], fx: 'magic', music: 'azura', sea: true },
  G: { name: 'GURUN LUAS', sub: 'Lautan pasir, karavan pedagang, oasis tersembunyi, dan reruntuhan kerajaan kuno.', sky: ['#ff9a40', '#ffe8b0'], ground: 0xe8c878, hill: 0xd8b064, mtn: 0xb88a4a, tree: [0x5a8a3a, 'round'], fx: 'ember', music: 'azura' },
  R: { name: 'HUTAN RAYA', sub: 'Hutan purba yang lebat. Sungai jernih, kunang-kunang, dan gua tua yang terlupakan.', sky: ['#1e4a2a', '#9ad8a0'], ground: 0x2e6a2a, hill: 0x3a7a32, mtn: 0x2a4a32, tree: [0x1e5a2a, 'giant'], fx: 'firefly', music: 'elvaria' },
};

export default class DiscoverScene extends CinemaScene {
  constructor() {
    super('Discover');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    this.initCinema();
    this.run();
  }

  async run() {
    const { W, H, S } = this;
    const th = THEMES[this.data_.k] || THEMES.S;
    audio.playMusic(th.music);
    this.clearStage();
    const gy = H - 80 * S;
    this.sky(th.sky[0], th.sky[1]);
    if (th.moon) {
      this.add2(this.add.circle(W * 0.75, H * 0.2, 34 * S, 0xe8d8ff));
      this.stars(60, 0.5);
    } else this.moons(0.82, 0.14);
    if (th.aurora) {
      for (let i = 0; i < 3; i++) {
        const a = this.add2(this.add.ellipse(W * (0.3 + i * 0.2), H * 0.2, W * 0.5, 30 * S, [0x3fd47a, 0x6ad8f0, 0xb060e0][i], 0.25));
        this.tweens.add({ targets: a, scaleX: 1.2, alpha: 0.1, duration: 2000 + i * 400, yoyo: true, repeat: -1 });
      }
    }
    this.mountains(gy - 30 * S, th.mtn, !!th.snow, this.data_.k.charCodeAt(0));
    if (th.castle) this.castleSil(W * 0.72, gy - 20 * S, 0.8, th.castle[0], th.castle[1]);
    this.hills(gy, th.hill, 4, 22);
    if (th.sea) this.add2(this.add.rectangle(0, gy + 30 * S, W, H, 0x3a7ad0).setOrigin(0));
    this.ground(gy, th.ground);
    if (th.sea) this.add2(this.add.rectangle(0, gy + 34 * S, W, H, 0x3a7ad0).setOrigin(0));
    this.treeRow(gy + 6 * S, th.tree[0], 7, th.tree[1], 11);
    this.particles(th.fx, 34);
    if (th.dragons) {
      for (let i = 0; i < 3; i++) {
        const d = this.add2(this.add.sprite(-100 - i * 120, H * (0.15 + i * 0.08), 'boss_dragon').setScale((0.3 + i * 0.1) * S).setTint(0x3a2a20).play('boss_dragon_anim'));
        this.tweens.add({ targets: d, x: W + 200, duration: 6000 + i * 1500, repeat: -1 });
      }
    }
    const heroes = state.team.slice(0, 7);
    heroes.forEach((id, i) => this.hero(id, W * 0.12 + i * 26 * S, gy + 20 * S, 2.2 * S, 12));
    this.cameras.main.fadeIn(500);
    audio.sfx('bell', 0.6);
    this.card(th.name, th.sub, '#ffd166');
    await this.wait(3400);
    this.hideCaption();
    this.cameras.main.fadeOut(300);
    await this.wait(320);
    this.finish();
  }
}
