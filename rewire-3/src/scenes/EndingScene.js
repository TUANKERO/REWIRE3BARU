import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';
import { state, ROLES, endingsSeen } from '../state.js';

const TEAM7 = ['giri', 'hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'];

// Tiga ending REWIRE 3 + kredit "made by FvLL"
export default class EndingScene extends CinemaScene {
  constructor() {
    super('Ending');
  }

  init(data) {
    this.data_ = data;
    this.ending = data?.ending || 1;
  }

  create() {
    this.cameras.main.setBackgroundColor('#05060c');
    this.initCinema();
    this.run();
  }

  async run() {
    if (this.ending === 1) await this.endingMain();
    else if (this.ending === 2) await this.endingBad();
    else await this.endingSecret();
    await this.credits();
    this.finish();
  }

  async titleCard(num, name, color, sub) {
    const { W, H } = this;
    this.hideCaption();
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x05060c).setOrigin(0));
    this.stars(60, 1);
    this.card(`ENDING ${num}\n${name}`, sub, color);
    audio.sfx('success');
    await this.wait(4200);
  }

  // ================================================================ ENDING 1: SEMUA HIDUP SEJAHTERA
  async endingMain() {
    const { W, H, S } = this;
    audio.playMusic('ending3');
    this.clearStage();
    const gy = H - 80 * S;
    this.sky('#ff9a6a', '#ffe0b0');
    this.moons(0.84, 0.12);
    this.castleSil(W * 0.5, gy - 10 * S, 1, 0xf0f0f8, 0x2a5bb8);
    this.hills(gy, 0x5fb04a, 3, 20);
    this.ground(gy, 0x4f9c3e);
    this.particles('petal', 30);
    const team = [...TEAM7, 'rhea'].map((id, i) => this.hero(id, W * 0.1 + i * 30 * S, gy + 18 * S, 2.6 * S, 0));
    team.forEach((t, i) => this.bounce(t, 3, 260 + i * 25));
    this.cameras.main.fadeIn(800);
    await this.say('Tujuh kerajaan berkumpul di Solaria. Untuk pertama kalinya, Draknor dan Morgana ikut dalam perayaan.', 2800);
    await this.say('Ratu Morgath melepaskan takhtanya dan membantu memulihkan rawa Morgana. Rakyat Draknor membangun kota baru bersama Nyx.', 3000);
    await this.say('Dan Rhea... resmi menjadi anggota kedelapan tim kita.', 2400);
    await this.say('Rhea: "Hana, aku tidak akan menyerah soal Giri, lho. Tapi... kita teman, kan?"', 2600);
    await this.say('Hana: "Teman. Tapi tangannya tetap milikku!"   Giri: "(Kenapa aku yang berkeringat...?)"', 2800);
    // Giri & Hana
    this.clearStage();
    audio.playMusic('date');
    const g2 = H - 90 * S;
    this.sky('#1a1040', '#5a3a8a');
    this.stars(90, 0.7);
    this.moons(0.5, 0.18);
    this.ground(g2, 0x2a3a2a);
    const giri = this.hero('giri', W * 0.44, g2 + 18 * S, 3.2 * S, 8);
    const hana = this.hero('hana', W * 0.56, g2 + 18 * S, 3.2 * S, 4);
    const love = state.hanaHearts;
    if (love >= 8) {
      await this.say('Di bawah dua bulan, Giri dan Hana duduk di bukit yang sama tempat mereka pertama kali tiba di Arcadia.', 2800);
      await this.say('Giri: "Hana. Di Bumi, di 2089, di Arcadia... di dunia mana pun. Aku selalu memilihmu."', 2800);
      this.tweens.add({ targets: [giri, hana], x: W / 2, duration: 900, ease: 'Sine.easeOut' });
      await this.wait(900);
      this.heartPop(W / 2, g2 - 50 * S);
      this.heartPop(W / 2 - 20 * S, g2 - 40 * S);
      await this.say('Hana: "Dan aku selalu memilihmu, Giri. Selamanya."', 2400);
    } else if (love >= 4) {
      await this.say('Giri dan Hana menatap dua bulan dalam diam yang nyaman.', 2400);
      await this.say('Hana: "Kau berutang padaku satu dansa, ingat? Dari pesta yang kacau itu."', 2400);
      this.heartPop(W / 2, g2 - 50 * S);
      await this.say('Giri: "Kalau begitu... maukah kau berdansa denganku, Hana?"', 2200);
    } else {
      await this.say('Giri dan Hana duduk berdampingan. Petualangan membuat mereka jarang punya waktu berdua.', 2600);
      await this.say('Hana: "Setelah semua ini... ajak aku kencan yang benar, ya?"   Giri: "Janji."', 2600);
    }
    // epilog jalan hidup
    const role = state.flags.role || 'pahlawan';
    const epi = {
      pahlawan: 'Giri dikenang sebagai PAHLAWAN TUJUH MAHKOTA. Patungnya berdiri di alun-alun Solaria.',
      petualang: `Guild "${state.guild.name || 'Tujuh Bintang'}" menjadi guild paling terkenal di Arcadia. Setiap anak ingin menjadi petualang.`,
      rakyat: 'Giri membuka bengkel kecil di Solaria. Rakyat datang bukan untuk pahlawan, tapi untuk tetangga yang baik hati.',
      penjahat: 'Diam-diam, Giri menjadi "Pencuri Bayangan" yang mencuri dari bangsawan serakah dan membagikannya pada rakyat. Hehe.',
      raja: 'Rakyat benteng-benteng yang dibebaskan memilih Giri sebagai RAJA mereka. Kerajaan kedelapan pun lahir.',
    }[role];
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x10121f).setOrigin(0));
    this.stars(40, 1);
    await this.say(`Jalan Hidup — ${ROLES[role].name}: ${epi}`, 3600);
    await this.titleCard(1, 'TUJUH MAHKOTA, SATU CAHAYA', '#ffd166', 'Semua selamat. Arcadia damai dan sejahtera.');
    // teaser REWIRE 4
    this.clearStage();
    audio.playMusic('draknor');
    this.add2(this.add.rectangle(0, 0, W, H, 0x0a0206).setOrigin(0));
    this.particles('ember', 30);
    const eye1 = this.add2(this.add.ellipse(W * 0.44, H * 0.45, 30 * S, 4 * S, 0xff2a2a));
    const eye2 = this.add2(this.add.ellipse(W * 0.56, H * 0.45, 30 * S, 4 * S, 0xff2a2a));
    this.tweens.add({ targets: [eye1, eye2], height: 14 * S, duration: 800, delay: 600 });
    await this.say('Di sebuah dimensi gelap, jauh di luar Arcadia...', 2400);
    await this.say('???: "Tujuh bintang... dan kini delapan. Nikmati kedamaian kalian selagi bisa."', 2800);
    await this.say('Raja Malgrave: "Aku akan kembali. Dan kali ini, aku tidak sendirian."', 2800);
    this.hideCaption();
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x05060c).setOrigin(0));
    this.card('BERSAMBUNG...', 'REWIRE 4 — Balas Dendam Sang Raja Kegelapan', '#ff7a7a');
    await this.wait(4200);
  }

  // ================================================================ ENDING 2: PERANG ABADI (buruk)
  async endingBad() {
    const { W, H, S } = this;
    audio.playMusic('witch');
    this.clearStage();
    this.sky('#120a24', '#5a1a3a');
    this.particles('ember', 30);
    const mor = this.add2(this.add.sprite(W * 0.5, H * 0.75, 'boss_morgath').setScale(1.8 * S).setOrigin(0.5, 1).play('boss_morgath_anim'));
    void mor;
    this.cameras.main.fadeIn(800);
    await this.say('Rhea memilih ibunya. Pita-pita sihir menahan para pahlawan, dan Ratu Morgath bangkit kembali.', 2800);
    await this.say('Ratu Morgath: "Kalian pikir Malgrave sudah kalah? Dia MASIH HIDUP. Aku merasakannya di dimensi gelap."', 3000);
    await this.say('Ratu Morgath: "Bersama Draknor, Morgana akan menelan seluruh Arcadia!"', 2600);
    // tim tersedot ke dimensi lain
    this.clearStage();
    this.sky('#05020a', '#2a0a3a');
    const portal = this.add2(this.add.ellipse(W / 2, H * 0.4, 20, 20, 0x1b0a2a).setStrokeStyle(6, 0xb060e0));
    this.tweens.add({ targets: portal, width: 260 * S, height: 160 * S, duration: 1200 });
    this.tweens.add({ targets: portal, angle: 360, duration: 3000, repeat: -1 });
    const friends = ['hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'].map((id, i) => this.hero(id, W * 0.15 + i * 50 * S, H * 0.85, 2.4 * S, 0));
    audio.sfx('portal');
    await this.wait(600);
    friends.forEach((f, i) => this.tweens.add({ targets: f, x: W / 2, y: H * 0.4, scale: 0.3 * S, angle: 720, alpha: 0, duration: 1600, delay: i * 200 }));
    await this.say('Hana dan yang lain tersedot ke DIMENSI LAIN ciptaan Sang Ratu.', 2600);
    await this.say('Hana: "GIRIIIII...!"', 1800);
    // Giri & Rhea terikat bedcover
    this.clearStage();
    audio.playMusic('sad');
    this.add2(this.add.rectangle(0, 0, W, H, 0xffd0e0).setOrigin(0));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0xff9cc2).setOrigin(0));
    const bur = this.add2(this.add.sprite(W * 0.46, H * 0.78, 'giri_burrito').setScale(3 * S).setOrigin(0.5, 1).play('giri_burrito_anim'));
    const rhea = this.person('rhea', W * 0.56, H * 0.8, 3 * S, 4);
    void bur;
    void rhea;
    for (let i = 0; i < 4; i++) this.add2(this.add.rectangle(W * 0.51, H * 0.78 - (20 + i * 16) * S, 120 * S, 4 * S, 0xffe08a));
    this.cameras.main.fadeIn(600);
    await this.say('Di kamar pink Kastil Morgana, Giri dan Rhea terikat bersama dalam satu bedcover. Tali sihirnya tidak akan pernah lepas.', 3200);
    await this.say('Rhea: "Sekarang kita bersama selamanya, Giri... Kenapa kau tidak tersenyum?"', 2800);
    await this.say('Di luar jendela, perang antara tujuh kerajaan berkobar tanpa akhir.', 2600);
    await this.titleCard(2, 'PERANG ABADI', '#ff7a7a', 'Giri terjebak di Arcadia selamanya. Teman-temannya hilang di dimensi lain.\n(Coba lagi: tingkatkan Ikatan Rhea minimal 5 dan pilih untuk menyadarkannya.)');
  }

  // ================================================================ ENDING 3: RAHASIA
  async endingSecret() {
    const { W, H, S } = this;
    audio.playMusic('mystery');
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x10121f).setOrigin(0));
    this.stars(100, 1);
    const cols = [0xffd23f, 0x3fb64a, 0x6ad8f0, 0xff9a3a, 0xff7aa8, 0xc0392b, 0xb060e0];
    const crowns = cols.map((c, i) => {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      return this.add2(this.add.star(W / 2 + Math.cos(a) * 90 * S, H * 0.45 + Math.sin(a) * 70 * S, 5, 6 * S, 14 * S, c));
    });
    this.cameras.main.fadeIn(800);
    await this.say('Tujuh Mahkota Kuno bersinar di atas altar reruntuhan.', 2400);
    crowns.forEach((c, i) => this.tweens.add({ targets: c, x: W / 2, y: H * 0.45, duration: 1500, delay: i * 120 }));
    await this.wait(1600);
    audio.sfx('revive');
    this.cameras.main.flash(800, 255, 255, 255);
    const orb = this.add2(this.add.circle(W / 2, H * 0.45, 20 * S, 0xffffff));
    this.tweens.add({ targets: orb, radius: 300 * S, alpha: 0, duration: 2000 });
    await this.say('Sebuah suara lembut terdengar. Suara yang sama yang memanggil mereka ke Arcadia.', 2600);
    await this.say('Suara: "Terima kasih, tujuh bintang. Kini kalian berhak tahu kebenarannya."', 2600);
    // kebenaran: Arcadia = Bumi masa depan
    this.clearStage();
    audio.playMusic('hope');
    this.sky('#0a1240', '#3a2a7a');
    this.stars(60, 0.6);
    this.city(H - 90 * S, 'ruined', 9);
    this.add2(this.add.text(W / 2, 30 * S, 'BUMI — 10.000 tahun setelah 2089', { fontFamily: 'monospace', fontSize: `${Math.round(13 * S)}px`, color: '#ffd166' }).setOrigin(0.5));
    await this.say('Suara: "Arcadia bukan dunia lain. Arcadia adalah BUMI... sepuluh ribu tahun setelah perang melawan Vorrath."', 3200);
    await this.say('Suara: "Mesin waktu REWIRE meninggalkan jejak energi. Energi itu menjadi SIHIR. Inti Kronos di tubuh Giri adalah sisa terakhirnya."', 3400);
    await this.say('Suara: "Legenda tujuh pahlawan yang menyelamatkan dunia... adalah kisah KALIAN sendiri, yang diwariskan ribuan tahun."', 3200);
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0x10121f).setOrigin(0));
    this.stars(40, 1);
    const all = [...TEAM7, 'rhea'].map((id, i) => this.hero(id, W * 0.1 + i * 30 * S, H * 0.8, 2.6 * S, 0));
    void all;
    await this.say('Bayu: "Jadi... sejarah yang kubaca di Arsip Kuno dulu... ditulis tentang kita?"', 2600);
    await this.say('Nadiya: "Waktu itu lingkaran. Kita pergi ke masa depan untuk menyelamatkan masa lalu kita sendiri."', 2800);
    await this.say('Suara: "Portal pulang ke tahun 2089 kini terbuka. Kalian bisa pulang... kapan pun kalian siap."', 2800);
    await this.say('Giri: "Kapan pun? Kalau begitu... masih ada beberapa petualangan lagi di sini."', 2600);
    await this.say('Rhea: "Kalau kalian pulang, aku ikut! Bedcover-ku juga!"   Semua: "TIDAK!"', 2600);
    await this.titleCard(3, 'LINGKARAN WAKTU', '#9ad0ff', 'Rahasia Arcadia terungkap. Jalan pulang ke Bumi kini terbuka.\nTerima kasih sudah menjelajah sedalam ini!');
  }

  async credits() {
    if (!this.alive) return;
    this.skipped = false;
    const { W, H, S } = this;
    this.hideCaption();
    this.clearStage();
    audio.playMusic(this.ending === 2 ? 'sad' : 'ending3');
    this.add2(this.add.rectangle(0, 0, W, H, 0x05060c).setOrigin(0));
    this.stars(80, 1);
    const lines = [
      ['REWIRE 3', 30, '#ffd166'],
      ['Petualangan di Dunia Lain', 14, '#e8c8ff'],
      ['', 10],
      ['Cerita, Dunia & Karakter', 11, '#9aa8ff'],
      ['FvLL', 18, '#ffffff'],
      ['', 10],
      ['Pemain: Giri · Hana · Nadiya · Natanael · Fiony · Erine · Bayu · Rhea', 10, '#ffffff'],
      ['', 10],
      [`Ending ditemukan: ${[1, 2, 3].map((n) => (endingsSeen().includes(n) ? '★' : '☆')).join(' ')}`, 12, '#ffd166'],
      ['', 10],
      ['made by FvLL', 20, '#ff9cc2'],
      ['Terima kasih sudah bermain!', 14, '#3fd47a'],
    ];
    const c = this.add2(this.add.container(0, H + 20));
    let y = 0;
    lines.forEach(([t, sz, col]) => {
      c.add(this.add.text(W / 2, y, t, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(sz * S)}px`, color: col || '#ffffff', align: 'center', wordWrap: { width: W - 60 } }).setOrigin(0.5, 0));
      y += (sz + 12) * S;
    });
    this.tweens.add({ targets: c, y: H * 0.5 - y / 2, duration: 5000, ease: 'Sine.easeOut' });
    await this.wait(8000);
  }
}
