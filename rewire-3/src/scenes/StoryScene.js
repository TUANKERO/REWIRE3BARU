import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';
import { state } from '../state.js';
import { NPCS } from '../data/characters.js';

const TEAM7 = ['giri', 'hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'];

// Cutscene cerita utama REWIRE 3 (termasuk adegan penculikan Giri)
export default class StoryScene extends CinemaScene {
  constructor() {
    super('Story');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    this.initCinema();
    this.run();
  }

  async run() {
    const id = this.data_.id;
    this.clearStage();
    let result;
    if (this[`s_${id}`]) result = await this[`s_${id}`]();
    this.hideCaption();
    this.cameras.main.fadeOut(300);
    await this.wait(320);
    this.finish(result);
  }

  teamLine(ids, gy, scale = 2.4, frame = 12, x0 = 0.1) {
    return ids.map((id, i) => this.hero(id, this.W * x0 + i * 26 * this.S, gy, scale * this.S, frame));
  }

  // ---------------------------------------------------------------- bab 2: invasi
  async s_invasion() {
    const { W, H, S } = this;
    audio.playMusic('battle3');
    const gy = H - 70 * S;
    this.sky('#3a1a1a', '#c0502a');
    this.particles('ember', 30);
    this.castleSil(W * 0.7, gy - 10 * S, 0.7, 0x3a3442, 0x8a1a1a, 0x1b1418);
    this.hills(gy, 0x3a2a20, 6, 18);
    this.ground(gy, 0x2a2220);
    for (let i = 0; i < 6; i++) {
      const s = this.add2(this.add.sprite(W * 0.5 + i * 30 * S, gy + 14 * S, i === 3 ? 'm_captain' : 'm_soldier').setScale(2.2 * S).setOrigin(0.5, 1).play(i === 3 ? 'm_captain_move' : 'm_soldier_move'));
      this.bounce(s, 2, 300 + i * 30);
    }
    this.cameras.main.fadeIn(400);
    await this.say('Kapten Aria (berlari ke Akademi): "Gawat! Pasukan Draknor merebut BENTENG FAJAR di tenggara Solaria!"', 2800);
    await this.say('Kapten Aria: "Para ksatria terdesak. Kalian lulusan terbaik Akademi hari ini... kami butuh kalian!"', 2600);
    this.clearStage();
    this.sky('#6ab8f0', '#e8f6ff');
    this.ground(gy, 0x8a7a6a);
    this.teamLine(TEAM7, gy + 14 * S, 2.4, 0, 0.2);
    this.person('rhea_akademi', W * 0.85, gy + 14 * S, 2.4 * S, 4);
    await this.say('Giri: "Ayo, tim! Benteng Fajar, kami datang!"', 2000);
    await this.say('Rhea (berbisik): "Hati-hati, Giri... Jangan sampai kau terluka. Kau... terlalu berharga."', 2600);
  }

  async s_seals() {
    const { W, H, S } = this;
    audio.playMusic('hope');
    this.add2(this.add.rectangle(0, 0, W, H, 0x3a3442).setOrigin(0));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0x7a7a84).setOrigin(0));
    // peta benua di meja
    const map = this.add2(this.add.image(W / 2, H * 0.4, 'items', 0));
    map.setVisible(false);
    const tbl = this.add2(this.add.rectangle(W / 2, H * 0.45, 260 * S, 110 * S, 0xe8d8a8).setStrokeStyle(4, 0x6b4428));
    const marks = [[0.3, 0.4, 0x2e7a32, 'ELVARIA'], [0.5, 0.25, 0x3a6ab0, 'FROSTHEIM'], [0.35, 0.7, 0xc8a040, 'AZURA'], [0.7, 0.45, 0xc03a5a, 'HINOMOTO'], [0.72, 0.2, 0x8a1a1a, 'DRAKNOR']];
    marks.forEach(([x, y, c, n]) => {
      this.add2(this.add.circle(tbl.x - 130 * S + 260 * S * x, tbl.y - 55 * S + 110 * S * y, 7 * S, c));
      this.add2(this.add.text(tbl.x - 130 * S + 260 * S * x, tbl.y - 55 * S + 110 * S * y + 9 * S, n, { fontFamily: 'monospace', fontSize: `${Math.round(7 * S)}px`, color: '#1b1624' }).setOrigin(0.5, 0));
    });
    this.npcP('aldric', W * 0.82, H * 0.8, 2.8 * S, 4);
    this.teamLine(TEAM7, H * 0.86, 2.2, 12, 0.08);
    this.cameras.main.fadeIn(300);
    await this.say('Raja Aldric: "Benteng Fajar kembali! Tapi Malgrave tidak akan berhenti."', 2400);
    await this.say('Raja Aldric: "Gerbang Draknor dilindungi sihir kuno. Hanya SEGEL dari empat kerajaan yang bisa membukanya."', 2800);
    await this.say('Raja Aldric: "Pergilah ke ELVARIA, FROSTHEIM, AZURA, dan HINOMOTO. Bentuk aliansi dan kumpulkan keempat segel!"', 2800);
    await this.say('Bayu: "Diplomasi antar kerajaan... ini bidangku. Ayo berangkat!"', 2200);
    await this.say('(Tip: aktifkan Batu Teleportasi di setiap kota agar bisa berpindah cepat lewat MENU > PETA.)', 2600);
  }

  async s_alliance() {
    const { W, H, S } = this;
    audio.playMusic('title3');
    const gy = H - 70 * S;
    this.sky('#3a2a8a', '#ffb070');
    this.moons();
    this.castleSil(W / 2, gy - 10 * S, 0.9, 0xd8dce8, 0x2a5bb8);
    this.ground(gy, 0x4f9c3e);
    ['elowen', 'haldor', 'aldric', 'rashid', 'hayato'].forEach((id, i) => this.npcP(id, W * (0.25 + i * 0.12), gy + 14 * S, 2.6 * S, 0));
    this.cameras.main.fadeIn(400);
    await this.say('Untuk pertama kalinya dalam seratus tahun, lima penguasa berkumpul di Istana Solaria.', 2600);
    audio.sfx('gong');
    ['#3fb64a', '#6ad8f0', '#ffd23f', '#ff7aa8'].forEach((c, i) => {
      const o = this.add2(this.add.circle(W * (0.3 + i * 0.13), H * 0.3, 10 * S, Phaser.Display.Color.HexStringToColor(c).color));
      this.tweens.add({ targets: o, x: W / 2, y: H * 0.2, scale: 0.3, duration: 1200, delay: i * 200 });
    });
    this.time.delayedCall(1800, () => this.cameras.main.flash(500, 255, 255, 220));
    await this.say('Empat segel bersatu. Cahaya melesat ke utara... dan GERBANG DRAKNOR terbuka.', 2800);
    await this.say('Raja Haldor: "Tapi hati-hati! Naga Merah IGNIS menjaga gerbang itu. Peliharaan kesayangan Malgrave!"', 2800);
    await this.say('Giri: "Naga... Baiklah. Gerbang Draknor ada di utara Hinomoto. Kita berangkat!"', 2400);
  }

  async s_malgrave_escape() {
    const { W, H, S } = this;
    audio.playMusic('draknor');
    this.add2(this.add.rectangle(0, 0, W, H, 0x1b1418).setOrigin(0));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0x3a3436).setOrigin(0));
    this.particles('ember', 20);
    const mal = this.add2(this.add.sprite(W * 0.6, H * 0.74, 'boss_malgrave').setScale(1.4 * S).setOrigin(0.5, 1).play('boss_malgrave_anim'));
    this.teamLine(TEAM7, H * 0.86, 2.3, 8, 0.06);
    this.cameras.main.fadeIn(300);
    mal.setTint(0x9a8a8a);
    await this.say('Raja Malgrave berlutut. Pedang hitamnya patah.', 2200);
    await this.say('Raja Malgrave: "Mustahil... dikalahkan oleh bocah-bocah dari dunia lain..."', 2400);
    audio.sfx('portal');
    const portal = this.add2(this.add.ellipse(W * 0.75, H * 0.5, 10, 20, 0x1b0a2a).setStrokeStyle(4, 0xff2a2a));
    this.tweens.add({ targets: portal, width: 90 * S, height: 150 * S, duration: 900 });
    await this.say('Sebuah portal hitam terbuka di belakangnya.', 1800);
    await this.say('Raja Malgrave: "Ingat ini, tujuh bintang. Ini BELUM berakhir. Aku akan kembali... dan Arcadia akan terbakar!"', 3000);
    this.tweens.add({ targets: mal, x: portal.x, alpha: 0, scale: 0.4 * S, duration: 900 });
    await this.wait(900);
    this.tweens.add({ targets: portal, width: 2, height: 2, alpha: 0, duration: 500 });
    await this.say('Malgrave menghilang. Rakyat Draknor yang tertindas akhirnya bebas.', 2400);
    await this.say('Bayu: "Dia kabur... Kita harus waspada. Tapi untuk sekarang, Solaria menunggu kita merayakan kemenangan!"', 2600);
  }

  // ---------------------------------------------------------------- bab 4: PESTA & PENCULIKAN (animasi)
  // pesta kemenangan (sebelum kejar-kejaran kedua)
  async s_party() {
    const { W, H, S } = this;
    audio.playMusic('party');
    const gy = H - 70 * S;
    this.sky('#0a0a30', '#3a2a6a');
    this.stars(60, 0.5);
    this.moons(0.85, 0.14);
    this.castleSil(W * 0.5, gy - 10 * S, 1, 0xd8dce8, 0x2a5bb8);
    this.ground(gy, 0x2a3a2a);
    for (let i = 0; i < 16; i++) {
      const l = this.add2(this.add.circle(Math.random() * W, H * 0.6 + Math.random() * 40 * S, 5 * S, Phaser.Utils.Array.GetRandom([0xffa94d, 0xffd23f, 0xff7a5a])));
      this.tweens.add({ targets: l, y: -20, duration: Phaser.Math.Between(6000, 10000), delay: i * 300, repeat: -1 });
    }
    const heroes = this.teamLine(TEAM7.slice(1), gy + 16 * S, 2.3, 0, 0.08);
    heroes.forEach((h, i) => this.bounce(h, 3, 220 + i * 20));
    this.hero('giri', W * 0.62, gy + 16 * S, 2.6 * S, 0);
    this.cameras.main.fadeIn(500);
    await this.say('Pesta kemenangan di Istana Solaria. Lampion beterbangan, musik kedai mengalun sampai tengah malam.', 2800);
    await this.say('Natanael: "Untuk Arcadia! Untuk aliansi tujuh kerajaan!"   Semua: "BERSULANG!"', 2400);
    await this.say('Hana: "Giri, nanti dansa denganku, ya! Aku ambil minum dulu."', 2200);
    await this.say('Giri: "Oke! Aku cari udara segar sebentar di taman..."', 2000);
    await this.say('Di balik pilar, sepasang mata biru dan merah berkilau. Pita bercahaya melayang pelan di udara...', 2600);
  }

  async s_kidnap() {
    const { W, H, S } = this;
    audio.playMusic('witch');
    this.sky('#0a0a30', '#2a1a4a');
    this.stars(80, 0.7);
    this.moons(0.3, 0.2);
    this.add2(this.add.rectangle(0, H * 0.7, W, H, 0x2a3a2a).setOrigin(0));
    const bur = this.add2(this.add.sprite(W * 0.45, H * 0.84, 'giri_burrito').setScale(3 * S).setOrigin(0.5, 1).play('giri_burrito_anim'));
    const r = this.person('rhea_bangsawan', W * 0.58, H * 0.84, 3 * S, 4);
    this.cameras.main.fadeIn(400);
    await this.say('Rhea (memeluk gulungan bedcover erat-erat): "Akhirnya... AKHIRNYA! Giri milikku!"', 2400);
    // Ratu Morgath muncul
    audio.sfx('portal');
    const fl = this.add2(this.add.circle(W * 0.75, H * 0.6, 10, 0x8a3ad0, 0.8));
    this.tweens.add({ targets: fl, radius: 60 * S, alpha: 0.2, duration: 700 });
    const mor = this.add2(this.add.sprite(W * 0.78, H * 0.84, 'boss_morgath').setScale(1.5 * S).setOrigin(0.5, 1).setAlpha(0).play('boss_morgath_anim'));
    this.tweens.add({ targets: mor, alpha: 1, duration: 600 });
    await this.wait(600);
    await this.say('Ratu Morgath: "Bagus, putriku. Inti Kronos di tubuh anak ini... akan membuat Morgana menguasai seluruh Arcadia."', 3000);
    await this.say('Ratu Morgath: "Dan dia akan menjadi suamimu, Rhea. Pernikahan yang sempurna."', 2400);
    await this.say('Giri: "SUAMI?! MMPH! HANAAAA!!"', 1800);
    const hana = this.hero('hana', -30, H * 0.84, 3 * S, 8);
    this.tweens.add({ targets: hana, x: W * 0.2, duration: 600 });
    await this.wait(600);
    await this.say('Hana: "GIRI!!"', 1400);
    const circle = this.add2(this.add.image(bur.x, bur.y - 30 * S, 'magic_circle').setScale(2.2 * S).setTint(0xb060e0));
    this.tweens.add({ targets: circle, angle: 360, duration: 1200 });
    audio.sfx('teleport');
    this.cameras.main.flash(500, 180, 80, 255);
    this.tweens.add({ targets: [bur, mor, r], alpha: 0, duration: 700 });
    await this.wait(800);
    // kamar Rhea
    this.clearStage();
    this.add2(this.add.rectangle(0, 0, W, H, 0xffd0e0).setOrigin(0));
    for (let x = 20 * S; x < W; x += 50 * S) this.add2(this.add.circle(x, 40 * S, 6 * S, 0xff7aa8));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0xff9cc2).setOrigin(0));
    const bed = this.add2(this.add.rectangle(W * 0.35, H * 0.7, 150 * S, 60 * S, 0xffffff).setStrokeStyle(4, 0xff7aa8));
    this.add2(this.add.rectangle(W * 0.35, H * 0.7 + 10 * S, 150 * S, 34 * S, 0xff5d9a));
    void bed;
    const door = this.add2(this.add.rectangle(W * 0.85, H * 0.72, 46 * S, 90 * S, 0x8a5a34).setOrigin(0.5, 1).setStrokeStyle(3, 0x5a3a1a));
    const bur2 = this.add2(this.add.sprite(W * 0.35, H * 0.68, 'giri_burrito').setScale(2.8 * S).setOrigin(0.5, 1).play('giri_burrito_anim'));
    const r2 = this.person('rhea', W * 0.58, H * 0.86, 3 * S, 4);
    audio.playMusic('date');
    this.cameras.main.fadeIn(400);
    await this.say('Kastil Morgana. Kamar Rhea. Semuanya... pink.', 2200);
    await this.say('Rhea: "Selamat datang di kamarku, calon suami~ Mulai sekarang, kamarku kamarmu juga!"', 2600);
    await this.say('Giri: "Lepaskan aku! Aku... aku bisa kabur sendiri!"', 2000);
    // Giri melompat-lompat ke pintu
    for (let i = 0; i < 4; i++) {
      this.tweens.add({ targets: bur2, x: bur2.x + 40 * S, y: bur2.y - 18 * S, duration: 160, yoyo: true });
      audio.sfx('blip', 0.4);
      await this.wait(330);
      bur2.x += 40 * S;
    }
    audio.sfx('bind');
    for (let k = 0; k < 5; k++) this.add2(this.add.rectangle(door.x + Phaser.Math.Between(-20, 20) * S, door.y - Phaser.Math.Between(10, 80) * S, 40 * S, 4 * S, 0xff4a7a).setAngle(Phaser.Math.Between(-40, 40)));
    this.tweens.add({ targets: bur2, x: W * 0.4, angle: -360, duration: 600, ease: 'Cubic.easeOut' });
    this.cameras.main.shake(200, 0.01);
    await this.say('Pintu dililit pita sihir. Giri terpental kembali ke kasur. BOING!', 2400);
    // Rhea memeluk gulungan Giri erat-erat
    this.tweens.add({ targets: r2, x: bur2.x + 22 * S, y: bur2.y + 4 * S, duration: 500 });
    await this.wait(500);
    const hearts = this.time.addEvent({
      delay: 140,
      loop: true,
      callback: () => {
        const h = this.add2(this.add.text(Phaser.Math.Between(0, W), -10, '♥', { fontSize: `${Math.round(Phaser.Math.Between(12, 26) * S)}px`, color: Phaser.Utils.Array.GetRandom(['#ff5d9a', '#ff9cc2', '#ffffff']) }));
        this.tweens.add({ targets: h, y: H + 20, angle: Phaser.Math.Between(-90, 90), duration: Phaser.Math.Between(2200, 3600), onComplete: () => h.destroy() });
      },
    });
    this.tweens.add({ targets: bur2, angle: { from: -12, to: 12 }, duration: 160, yoyo: true, repeat: -1 });
    await this.say('Giri menggeliat-geliat di dalam gulungan bedcover satin merah. Talinya makin erat setiap ia bergerak.', 2600);
    await this.say('Rhea (memeluk gulungan itu erat, menempelkan pipinya): "Hangat... Akhirnya kau di sini. Di pelukanku."', 2600);
    await this.say('Giri: "Rhea... tidak bisa... napas... terlalu... erat..."', 2000);
    await this.say('Rhea: "Ups! Maaf, maaf~ Aku terlalu senang!" (melonggarkan pelukan sedikit... sangat sedikit)', 2400);
    await this.say('Rhea: "Lihat dinding itu! Seratus dua puluh tujuh lukisan wajahmu. Aku melukisnya setiap malam sejak hari pertama di Akademi."', 2800);
    await this.say('Giri: "...Itu sangat menyeramkan, Rhea."', 1800);
    await this.say('Rhea: "Nanti kita tinggal di rumah tepi danau. Punya kucing namanya Giri Kecil. Tiap pagi aku buatkan kue!"', 2800);
    await this.say('Rhea (menyuapi kue): "Aaa~ buka mulut. Aku yang membuatnya sendiri!"', 2200);
    await this.say('Giri: "...Enak. TAPI TETAP SAJA INI PENCULIKAN!"', 2000);
    await this.say('Rhea: "Hehe~ Kalau kau kabur, aku kejar lagi. Dan lagi. Dan lagi. SELAMANYA~"', 2400);
    hearts.remove();
    void r2;
    // kembali ke Solaria: kebangkitan Hana
    this.clearStage();
    audio.playMusic('sad');
    const gy3 = H - 70 * S;
    this.sky('#0a0a30', '#2a1a4a');
    this.stars(60, 0.6);
    this.ground(gy3, 0x2a3a2a);
    this.teamLine(['nadiya', 'natanael', 'fiony', 'erine', 'bayu'], gy3 + 16 * S, 2.3, 0, 0.1);
    const hn = this.hero('hana', W * 0.62, gy3 + 16 * S, 3 * S, 0);
    this.cameras.main.fadeIn(400);
    await this.say('Di balkon Solaria yang kini sepi, Hana berlutut memeluk syal Giri.', 2400);
    await this.say('Hana: "Aku... terlalu lemah. Aku bahkan tidak bisa meraih tangannya..."', 2400);
    await this.say('Hana: "Tidak. AKU AKAN MENYELAMATKANNYA!"', 1800);
    audio.playMusic('hope');
    audio.sfx('revive');
    const pillar = this.add2(this.add.rectangle(hn.x, 0, 30 * S, gy3 + 16 * S, 0xfff2a8, 0.6).setOrigin(0.5, 0).setBlendMode('ADD'));
    this.tweens.add({ targets: pillar, width: 70 * S, alpha: 0.9, duration: 800, yoyo: true, repeat: 1 });
    this.particles('magic', 30);
    this.cameras.main.flash(800, 255, 250, 200);
    await this.wait(700);
    hn.setTexture('hana_fajar', 0);
    await this.say('Cahaya fajar meledak dari tubuh Hana. Kekuatan tersembunyi: BINTANG FAJAR.', 2600);
    await this.say('Erine: "Hana... kau bersinar!"', 1800);
    await this.say('Hana: "Tunggu aku, Giri. Kami datang menjemputmu."', 2200);
  }

  async s_rhea_room() {
    const { W, H, S } = this;
    audio.playMusic('date');
    this.add2(this.add.rectangle(0, 0, W, H, 0xffd0e0).setOrigin(0));
    for (let x = 20 * S; x < W; x += 50 * S) this.add2(this.add.circle(x, 40 * S, 6 * S, 0xff7aa8));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0xff9cc2).setOrigin(0));
    this.add2(this.add.rectangle(W * 0.3, H * 0.7, 150 * S, 60 * S, 0xffffff).setStrokeStyle(4, 0xff7aa8));
    const bur = this.add2(this.add.sprite(W * 0.3, H * 0.68, 'giri_burrito').setScale(2.8 * S).setOrigin(0.5, 1).play('giri_burrito_anim'));
    const rhea = this.person('rhea', W * 0.48, H * 0.86, 3 * S, 8);
    void bur;
    this.cameras.main.fadeIn(400);
    await this.say('Kamar Rhea. Giri masih tergulung bedcover di atas kasur pink... sambil mengunyah kue.', 2600);
    audio.sfx('explosion');
    this.cameras.main.shake(300, 0.015);
    const team = this.teamLine(['hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'], H * 0.9, 2.5, 4, 0.62);
    void team;
    await this.say('BRAAAK! Pintu yang dililit pita hancur!', 1800);
    await this.say('Hana: "GIRI!"   Giri: "HANA! Kau datang! ...Kue ini enak, tapi tolong lepaskan aku!"', 2600);
    await this.say('Rhea: "Jangan ambil dia! Giri satu-satunya orang yang mau tersenyum padaku!"', 2400);
    this.tweens.add({ targets: rhea, x: W * 0.4, duration: 300 });
    audio.playMusic('witch');
    const mor = this.add2(this.add.sprite(W * 0.5, H * 0.74, 'boss_morgath').setScale(1.6 * S).setOrigin(0.5, 1).setAlpha(0).play('boss_morgath_anim'));
    this.tweens.add({ targets: mor, alpha: 1, duration: 600 });
    audio.sfx('portal');
    await this.wait(600);
    await this.say('Ratu Morgath: "Lancang! Kalian berani menerobos kamar putriku?!"', 2400);
    await this.say('Ratu Morgath: "Inti Kronos milik MORGANA. Akan kuhancurkan kalian semua!"', 2400);
    await this.say(`(Pertarungan terakhir! Hana memimpin. Ikatan Rhea saat ini: ${state.rheaBond}/10)`, 2400);
  }

  // pernikahan (pasangan dari data_.spouse)
  async s_wedding() {
    const { W, H, S } = this;
    const sp = this.data_.spouse;
    const lead = this.data_.lead || 'giri';
    audio.playMusic('date');
    const gy = H - 70 * S;
    this.sky('#ffd0e0', '#fff8f0');
    this.particles('petal', 40);
    this.castleSil(W * 0.5, gy - 10 * S, 0.9, 0xf0f0f8, 0xff9cc2);
    this.ground(gy, 0x7ac45a);
    // lengkungan bunga
    const arch = this.add2(this.add.graphics());
    arch.lineStyle(8 * S, 0xffffff, 1).beginPath().arc(W / 2, gy - 10 * S, 70 * S, Math.PI, 0).strokePath();
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.25) this.add2(this.add.circle(W / 2 + Math.cos(a) * 70 * S, gy - 10 * S + Math.sin(a) * 70 * S, 6 * S, Phaser.Utils.Array.GetRandom([0xff9cc2, 0xffd23f, 0xffffff])));
    const a = this.hero(lead, W / 2 - 22 * S, gy + 14 * S, 3 * S, 8);
    const b = sp === 'hana' ? this.hero('hana', W / 2 + 22 * S, gy + 14 * S, 3 * S, 4) : this.npcP(sp, W / 2 + 22 * S, gy + 14 * S, 3 * S, 4);
    const guests = ['nadiya', 'natanael', 'fiony', 'erine', 'bayu', 'rhea'].filter((id) => id !== lead && id !== sp && state.team.includes(id));
    guests.forEach((id, i) => this.bounce(this.hero(id, W * 0.08 + i * 24 * S, gy + 20 * S, 2.2 * S, 8), 3, 260 + i * 30));
    this.npcP('aldric', W * 0.88, gy + 16 * S, 2.6 * S, 4);
    this.cameras.main.fadeIn(600);
    const nm = sp === 'hana' ? 'Hana' : this.npcName(sp);
    await this.say(`Taman Istana Solaria dihiasi bunga. Hari ini, ${nm} dan ${this.heroName(lead)} akan menikah.`, 2600);
    await this.say('Raja Aldric: "Di hadapan tujuh kerajaan dan bintang-bintang Arcadia... apakah kalian saling berjanji?"', 2800);
    await this.say(`${this.heroName(lead)}: "Aku berjanji. Selamanya."`, 2000);
    await this.say(`${nm}: "Aku juga berjanji... selamanya."`, 2000);
    audio.sfx('bell');
    this.tweens.add({ targets: [a, b], x: W / 2, duration: 700 });
    for (let i = 0; i < 30; i++) this.time.delayedCall(i * 60, () => this.heartPop(W / 2 + Phaser.Math.Between(-60, 60) * S, gy - Phaser.Math.Between(10, 90) * S));
    this.cameras.main.flash(500, 255, 230, 240);
    await this.wait(800);
    if (lead === 'giri' && sp !== 'hana' && state.team.includes('rhea')) await this.say('Rhea (menangis di barisan tamu): "HUWAAA! Bedcover-ku sudah kusiapkan untuk hari ini... untuk kita..."', 2600);
    if (lead === 'giri' && sp === 'hana' && state.team.includes('rhea')) await this.say('Rhea (menggigit sapu tangan): "Hmph! Selamat, Hana... tapi kalau kau lengah sedikit saja, Giri kugulung!"', 2600);
    this.card('💍 MENIKAH 💍', `${this.heroName(lead)} & ${nm}`, '#ff9cc2');
    await this.wait(2400);
  }

  heroName(id) {
    return { giri: 'Giri', hana: 'Hana', nadiya: 'Nadiya', natanael: 'Natanael', fiony: 'Fiony', erine: 'Erine', bayu: 'Bayu', rhea: 'Rhea' }[id] || id;
  }

  npcName(id) {
    return NPCS[id]?.name || id;
  }

  async s_final_choice() {
    const { W, H, S } = this;
    audio.playMusic('sad');
    this.add2(this.add.rectangle(0, 0, W, H, 0x2a1a3a).setOrigin(0));
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0x3a2e4a).setOrigin(0));
    const mor = this.add2(this.add.sprite(W * 0.72, H * 0.8, 'boss_morgath').setScale(1.4 * S).setOrigin(0.5, 1).setTint(0x8a7a9a).play('boss_morgath_anim'));
    const rhea = this.person('rhea', W * 0.56, H * 0.84, 3 * S, 4);
    const bur = this.add2(this.add.sprite(W * 0.86, H * 0.84, 'giri_burrito').setScale(2.4 * S).setOrigin(0.5, 1));
    this.teamLine(['hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu'], H * 0.9, 2.4, 8, 0.06);
    this.cameras.main.fadeIn(400);
    await this.say('Ratu Morgath jatuh berlutut. Tongkat sihirnya retak.', 2200);
    await this.say('Rhea merentangkan tangan di depan ibunya. Pita-pitanya bergetar, siap menyerang.', 2400);
    await this.say('Rhea: "Jangan sentuh Ibu! Kalau kalian mau mengambil Giri... lewati aku dulu!"', 2400);
    const c = await this.choose(`Apa yang Hana lakukan? (Ikatan Rhea: ${state.rheaBond}/10)`, ['Rhea, ingat hari-hari kita di Akademi! Kau tidak sendirian lagi. (Sadarkan Rhea)', 'Minggir, Rhea! Ini harus berakhir sekarang! (Serang)']);
    if (c === 0 && state.rheaBond >= 5) {
      audio.playMusic('hope');
      await this.say('Hana: "Kau bilang di Akademi tidak ada yang mau berteman denganmu. Itu bohong. KAMI temanmu, Rhea."', 2800);
      await this.say('Hana menunjukkan pita, surat, dan bintang kertas yang dulu Rhea tinggalkan.', 2400);
      await this.say('Rhea: "Itu... milikku. Kalian... menyimpannya?"', 2200);
      this.tweens.add({ targets: rhea, angle: 0, scaleY: rhea.scaleY * 0.95, duration: 300, yoyo: true });
      await this.say('Air mata jatuh. Pita-pita sihir di sekitar Rhea perlahan melunak... berubah menjadi cahaya.', 2600);
      audio.sfx('revive');
      this.cameras.main.flash(600, 255, 220, 240);
      bur.setVisible(false);
      const g = this.hero('giri', bur.x, bur.y, 2.6 * S, 4);
      void g;
      await this.say('Tali-tali bedcover terlepas. Giri bebas!', 2000);
      await this.say('Rhea: "Maafkan aku, Giri... Hana... Aku hanya ingin seseorang memilihku. Sekali saja."', 2600);
      mor.clearTint();
      await this.say('Ratu Morgath: "Rhea... sejak ayahmu tiada, aku hanya memikirkan kekuasaan. Aku lupa... kau butuh ibu, bukan ratu."', 3000);
      await this.say('Kekuatan gelap Morgath memudar. Ratu Penyihir menyerah.', 2400);
      return 1;
    }
    audio.playMusic('witch');
    if (c === 0) {
      await this.say('Hana: "Rhea, ingat hari-hari kita..."', 1800);
      await this.say('Rhea: "Hari-hari apa?! Kalian tidak pernah benar-benar peduli padaku!" (Ikatan Rhea terlalu lemah...)', 2800);
    } else await this.say('Hana menyerang. Rhea menangkis dengan pita-pitanya. Matanya dipenuhi amarah.', 2400);
    await this.say('Ratu Morgath tertawa di tengah lukanya: "Bagus, Rhea... Bagus..."', 2400);
    return 2;
  }
}
