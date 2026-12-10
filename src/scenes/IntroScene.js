import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';

const SEVEN = ['giri', 'hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'];

// Intro REWIRE 3: dari atap Markas REWIRE (akhir REWIRE 2) tersedot portal ke Arcadia
export default class IntroScene extends CinemaScene {
  constructor() {
    super('Intro');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    this.cameras.main.setBackgroundColor('#05060c');
    this.initCinema();
    this.run();
  }

  async run() {
    const { W, H, S } = this;
    // 1. kilas balik
    audio.playMusic('mystery');
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x05060c).setOrigin(0));
    this.card('REWIRE 3', 'Petualangan di Dunia Lain', '#ffd166');
    await this.wait(2600);
    this.clearStage();
    const ground = H - 90 * S;
    this.sky('#0a1240', '#3a2a7a');
    this.stars(80, 0.6);
    this.city(ground, 'bright', 77);
    const team = SEVEN.map((id, i) => this.hero(id, W * 0.5 + (i - 3) * 34 * S, ground + 18 * S, 2.6 * S, 0));
    this.cameras.main.fadeIn(700);
    await this.say('Tahun 2089. Setelah mengusir alien Vorrath, ketujuh sahabat merayakan kemenangan di atap Markas REWIRE.', 2600);
    audio.sfx('portal');
    const circle = this.add2(this.add.image(W / 2, H * 0.26, 'magic_circle').setScale(0.2 * S).setTint(0xe8c8ff));
    this.tweens.add({ targets: circle, scale: 3.4 * S, angle: 360, duration: 1800, ease: 'Back.easeOut' });
    this.tweens.add({ targets: circle, angle: '+=360', duration: 4000, repeat: -1, delay: 1800 });
    await this.say('Tiba-tiba, lingkaran sihir raksasa muncul di langit. Bukan teknologi. Bukan alien.', 2400);
    await this.say('Suara perempuan menggema: "Wahai tujuh bintang dari langit asing... dunia kami membutuhkan kalian."', 2600);
    team.forEach((t, i) => this.tweens.add({ targets: t, y: H * 0.28, alpha: 0, angle: (i - 3) * 30, scale: 0.6 * S, duration: 1600, delay: 200 + i * 140, ease: 'Sine.easeIn' }));
    this.cameras.main.shake(1400, 0.012);
    await this.say('Giri: "HANA! PEGANG TANGANKU!"', 1800);
    this.cameras.main.flash(900, 255, 255, 255);
    // 2. jatuh menembus langit fantasi
    this.clearStage();
    audio.playMusic('title3');
    this.sky('#3a2a8a', '#ff9a8a');
    this.moons();
    this.particles('magic', 40);
    const falling = SEVEN.map((id, i) => {
      const p = this.hero(id, W * (0.2 + i * 0.1), -40, 2.2 * S, 12);
      this.tweens.add({ targets: p, y: H + 60, angle: 360 * (i % 2 ? 1 : -1), duration: 2600, delay: i * 120 });
      return p;
    });
    void falling;
    await this.say('Mereka jatuh... menembus awan berwarna jingga... di bawah DUA bulan.', 2600);
    // 3. tiba di padang Solaria, naga melintas
    this.clearStage();
    audio.playMusic('solaria');
    const g2 = H - 84 * S;
    this.sky('#6ab8f0', '#d8f0ff');
    this.moons(0.85, 0.12);
    this.mountains(g2 - 20 * S, 0x7a9ac0, true, 5);
    this.castleSil(W * 0.76, g2 - 26 * S, 0.7, 0xd8dce8, 0x2a5bb8);
    this.hills(g2, 0x5fb04a, 3, 26);
    this.ground(g2, 0x4f9c3e);
    this.treeRow(g2, 0x2e7a32, 6, 'round', 9);
    const lying = SEVEN.map((id, i) => this.hero(id, W * 0.22 + i * 30 * S, g2 + 18 * S, 2.4 * S, i % 2 ? 4 : 8).setAngle(i % 2 ? 90 : -90));
    await this.say('Padang rumput hijau. Sebuah kastil putih di kejauhan.', 2200);
    audio.sfx('dragon');
    const dragon = this.add2(this.add.sprite(W + 160, H * 0.22, 'boss_dragon').setScale(0.9 * S).setFlipX(true).play('boss_dragon_anim'));
    this.tweens.add({ targets: dragon, x: -200, duration: 4200 });
    this.cameras.main.shake(800, 0.006);
    await this.say('...dan seekor NAGA MERAH terbang tepat di atas kepala mereka.', 2400);
    lying.forEach((p, i) => this.tweens.add({ targets: p, angle: 0, duration: 300, delay: i * 80 }));
    await this.wait(700);
    await this.say('Nadiya: "Tidak ada sinyal. Tidak ada internet. Ini... bukan Bumi."', 2200);
    await this.say('Hana: "Dua bulan, naga, kastil... Giri, kita ter-ISEKAI!"', 2200);
    await this.say('Giri: "Oke. Tujuh orang, nol peta, satu naga. Seperti biasa, kan?"', 2200);
    // 4. goblin menyerang ksatria
    audio.playMusic('battle3');
    const aria = this.npcP('aria', W * 0.86, g2 + 18 * S, 2.6 * S, 4);
    const gobs = [0, 1, 2].map((i) => this.add2(this.add.sprite(W * 0.62 + i * 28 * S, g2 + 16 * S, 'm_goblin').setScale(2.4 * S).setOrigin(0.5, 1).play('m_goblin_move')));
    gobs.forEach((gb) => this.bounce(gb, 3, 200));
    void aria;
    await this.say('Kapten Aria: "Tolong! Goblin menyerang patroliku! Siapa pun kalian, bantu aku!"', 2400);
    await this.say('Giri: "Ayo, tim! Pertarungan pertama kita di dunia baru!"', 1800);
    this.hideCaption();
    this.cameras.main.fadeOut(500);
    await this.wait(520);
    this.finish();
  }
}
