import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';
import { state } from '../state.js';
import { ICON } from '../data/generated.js';

const KCOL = { S: [0x2a5bb8, 0xffd23f], E: [0x2e7a32, 0xe0f0a0], F: [0x3a6ab0, 0xffffff], A: [0xc8a040, 0x3fb6c9], H: [0xc03a5a, 0xffffff], D: [0x8a1a1a, 0x1b1418], M: [0x6a2a8a, 0xff5dc8] };
const RULER = { E: 'elowen', F: 'haldor', A: 'rashid', H: 'hayato' };

// Cutscene pertemuan dengan NPC penting (misi utama)
export default class MeetScene extends CinemaScene {
  constructor() {
    super('Meet');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    this.initCinema();
    this.run();
  }

  team(gy, n = 7, scale = 2.4) {
    const S = this.S;
    return state.team.slice(0, n).map((id, i) => this.hero(id, this.W * 0.1 + i * 26 * S, gy, scale * S, 12));
  }

  throneRoom(k) {
    const { W, H, S } = this;
    const [c1, c2] = KCOL[k] || KCOL.S;
    this.add2(this.add.rectangle(0, 0, W, H, 0x3a3442).setOrigin(0));
    for (let x = 0; x < W; x += 60 * S) {
      this.add2(this.add.rectangle(x + 20 * S, 0, 22 * S, H * 0.72, 0x5a5262).setOrigin(0));
      const ban = this.add2(this.add.rectangle(x + 31 * S, 30 * S, 16 * S, 60 * S, c1).setOrigin(0.5, 0));
      this.add2(this.add.circle(ban.x, 60 * S, 5 * S, c2));
    }
    this.add2(this.add.rectangle(0, H * 0.72, W, H, 0x7a7a84).setOrigin(0));
    this.add2(this.add.rectangle(W / 2, H * 0.72, 120 * S, H, 0xa0202a).setOrigin(0.5, 0));
    this.add2(this.add.rectangle(W / 2, H * 0.72, 50 * S, 70 * S, 0xc8a040).setOrigin(0.5, 1));
    this.add2(this.add.rectangle(W / 2, H * 0.72 - 6 * S, 34 * S, 54 * S, c1).setOrigin(0.5, 1));
    return H * 0.72 + 30 * S;
  }

  async run() {
    const id = this.data_.id;
    const { W, H, S } = this;
    this.clearStage();
    if (id === 'aria') await this.meetAria();
    else if (id === 'king') await this.meetKing();
    else if (id === 'academy') await this.meetAcademy();
    else if (id.startsWith('ruler_')) await this.meetRuler(id.split('_')[1]);
    else if (id.startsWith('seal_')) await this.giveSeal(id.split('_')[1]);
    this.hideCaption();
    this.cameras.main.fadeOut(300);
    await this.wait(320);
    void W;
    void H;
    void S;
    this.finish();
  }

  async meetAria() {
    const { W, H, S } = this;
    audio.playMusic('friend');
    const gy = H - 70 * S;
    this.sky('#6ab8f0', '#e8f6ff');
    this.moons(0.85, 0.12);
    this.castleSil(W * 0.8, gy - 24 * S, 0.6, 0xd8dce8, 0x2a5bb8);
    this.hills(gy, 0x5fb04a, 2, 20);
    this.ground(gy, 0x4f9c3e);
    this.team(gy + 16 * S);
    const aria = this.npcP('aria', W * 0.72, gy + 16 * S, 3 * S, 4);
    this.cameras.main.fadeIn(400);
    await this.say('Kapten Aria: "Luar biasa! Kalian mengalahkan goblin itu dengan sihir dan senjata aneh!"', 2400);
    await this.say('Kapten Aria: "Aku Aria, Kapten Ksatria Kerajaan Solaria. Dan kalian... berpakaian sangat aneh."', 2400);
    await this.say('Bayu: "Kami dari dunia lain. Tempat bernama Bumi. Kami juga tidak tahu kenapa bisa di sini."', 2400);
    this.tweens.add({ targets: aria, scaleX: 3.2 * S, scaleY: 3.2 * S, duration: 200, yoyo: true });
    await this.say('Kapten Aria: "Dunia lain?! Ramalan kuno... tujuh bintang dari langit asing! Kalian harus menemui Raja Aldric SEKARANG!"', 2800);
    await this.say('Kapten Aria: "Istana Solaria ada di kota sebelah timur laut. Ikuti jalan setapak. Aku akan mengabari Raja!"', 2600);
  }

  async meetKing() {
    const { W, H, S } = this;
    audio.playMusic('hope');
    const gy = this.throneRoom('S');
    const king = this.npcP('aldric', W / 2, H * 0.72 - 4 * S, 3 * S, 0);
    this.npcP('lumina', W / 2 + 60 * S, H * 0.72, 2.6 * S, 0);
    this.npcP('alden', W / 2 - 60 * S, H * 0.72, 2.6 * S, 0);
    this.npcP('aria', W * 0.86, gy, 2.6 * S, 4);
    this.team(gy, 7, 2.3);
    void king;
    this.cameras.main.fadeIn(400);
    await this.say('Raja Aldric: "Selamat datang, para pengembara. Aria sudah menceritakan semuanya."', 2400);
    await this.say('Raja Aldric: "Ramalan Solaria berkata: tujuh bintang jatuh dari langit asing akan menyatukan tujuh mahkota... dan menyelamatkan Arcadia."', 3000);
    await this.say('Raja Aldric: "Raja Malgrave dari Draknor ingin menguasai seluruh benua. Kami butuh kekuatan kalian."', 2600);
    await this.say('Putri Lumina: "Ayahanda, mereka bahkan belum mengenal sihir dunia ini..."', 2200);
    await this.say('Raja Aldric: "Benar. Karena itu, aku mengundang kalian bertujuh ke AKADEMI KERAJAAN SOLARIA."', 2600);
    await this.say('Raja Aldric: "Akademi itu khusus untuk anak-anak bangsawan. Mulai hari ini, kalian adalah tamu kehormatan kerajaan."', 2800);
    await this.say('Raja Aldric: "Belajarlah sihir, pedang, atau keduanya. Lalu tentukan jalan hidup kalian di Arcadia."', 2600);
    await this.say('Giri: "Jalan hidup...? Kami bahkan belum tahu apa-apa tentang dunia ini."', 2200);
    await this.say('Raja Aldric: "Tidak perlu terburu-buru. Pilihlah saat perjalanan kalian berakhir. Arcadia akan menunggu."', 2600);
    await this.say('Raja Aldric: "Terimalah surat undangan ini. Kereta kuda akan mengantar kalian ke Akademi. Semoga cahaya menyertai kalian."', 2600);
  }

  async meetAcademy() {
    const { W, H, S } = this;
    audio.playMusic('academy');
    this.add2(this.add.rectangle(0, 0, W, H, 0x5a6a8a).setOrigin(0));
    for (let x = 30 * S; x < W; x += 110 * S) {
      this.add2(this.add.rectangle(x, 20 * S, 60 * S, 90 * S, 0x9ad0ff).setOrigin(0.5, 0).setStrokeStyle(4, 0x3a2a20));
      this.add2(this.add.rectangle(x, 20 * S, 4, 90 * S, 0x3a2a20).setOrigin(0.5, 0));
    }
    this.add2(this.add.rectangle(W / 2, 30 * S, 160 * S, 60 * S, 0x1b1624).setOrigin(0.5, 0).setStrokeStyle(4, 0x8a5a2a));
    this.add2(this.add.text(W / 2, 60 * S, 'SELAMAT DATANG\nMURID BARU', { fontFamily: 'monospace', fontSize: `${Math.round(11 * S)}px`, color: '#ffffff', align: 'center' }).setOrigin(0.5));
    const gy = H * 0.74;
    this.add2(this.add.rectangle(0, gy - 20 * S, W, H, 0x8a7a6a).setOrigin(0));
    this.npcP('magnus', W / 2, gy, 3 * S, 0);
    this.npcP('selene', W / 2 - 50 * S, gy, 2.6 * S, 0);
    this.npcP('garret', W / 2 + 50 * S, gy, 2.6 * S, 0);
    const cel = this.npcP('celeste', W * 0.78, gy + 20 * S, 2.4 * S, 4);
    const luc = this.npcP('lucian', W * 0.86, gy + 20 * S, 2.4 * S, 4);
    const team = this.team(gy + 20 * S, 7, 2.3);
    void cel;
    void luc;
    this.cameras.main.fadeIn(400);
    await this.say('Kepsek Magnus: "Jadi kalian tujuh bintang dari ramalan. Selamat datang di Akademi Kerajaan Solaria!"', 2600);
    await this.say('Kepsek Magnus: "Prof. Selene mengajar SIHIR. Guru Garret mengajar PEDANG. Kalian bebas memilih... atau mempelajari keduanya!"', 2800);
    await this.say('Kepsek Magnus: "Semakin banyak belajar, semakin banyak skill yang kalian kuasai. Perpustakaan juga terbuka, satu buku sehari."', 2800);
    await this.say('Celeste: "Hmph. Rakyat jelata dari dunia lain di akademi bangsawan? Jangan menghalangiku."', 2400);
    await this.say('Lucian: "Celeste, sopanlah. ...Nona berkacamata itu menarik."', 2200);
    // Rhea muncul
    audio.sfx('bind', 0.6);
    const rhea = this.person('rhea_akademi', W + 30, gy + 20 * S, 2.6 * S, 4);
    this.tweens.add({ targets: rhea, x: team[0].x + 30 * S, duration: 900, ease: 'Cubic.easeOut' });
    for (let i = 0; i < 12; i++) this.time.delayedCall(i * 70, () => this.add2(this.add.rectangle(W - i * (W - team[0].x) / 12, gy + Phaser.Math.Between(-30, 0) * S, 8 * S, 3 * S, Phaser.Utils.Array.GetRandom([0xff4a7a, 0xffd0e0, 0xffe08a]))));
    await this.wait(950);
    await this.say('???: "Hehe... ketemu~"', 1800);
    await this.say('Murid pindahan berambut pink-putih dengan mata biru dan merah menggenggam tangan Giri.', 2400);
    await this.say('Rhea: "Namaku Rhea. Murid pindahan dari Morgana. Kau... Giri, kan? Mulai hari ini, aku duduk di sebelahmu."', 2800);
    this.heartPop(team[0].x + 30 * S, gy - 30 * S);
    await this.say('Hana: "...Permisi? Itu tangan PACARKU."', 2000);
    await this.say('Rhea: "Fufu. Belum tentu selamanya, kan?"', 2000);
    await this.say('Giri: "(Kenapa aku merasa merinding...?)"', 2000);
    await this.say('(Ikatan dengan Rhea akan sangat penting nanti. Ngobrol & beri hadiah padanya di Akademi!)', 2600);
  }

  async meetRuler(k) {
    const { W, H, S } = this;
    const ruler = RULER[k];
    audio.playMusic({ E: 'elvaria', F: 'snow', A: 'azura', H: 'hinomoto' }[k]);
    const gy = this.throneRoom(k);
    this.npcP(ruler, W / 2, H * 0.72 - 4 * S, 3 * S, 0);
    this.team(gy, 7, 2.3);
    this.cameras.main.fadeIn(400);
    const lines = {
      E: ['Ratu Elowen: "Tujuh bintang dari ramalan... Pohon Dunia sudah membisikkan kedatangan kalian."', 'Ratu Elowen: "Elvaria akan bergabung dengan aliansi, tapi pasukan Draknor menduduki Benteng Lumut di hutan kami."', 'Ratu Elowen: "Bebaskan Benteng Lumut, dan Segel Elvaria milik kalian."'],
      F: ['Raja Haldor: "HAH! Jadi kalian pahlawan kecil yang diceritakan Aldric?"', 'Raja Haldor: "Gua Kristal, tambang terbaik kami, dikuasai Cyclops Raksasa sejak Draknor mengusir mereka ke utara."', 'Raja Haldor: "Kalahkan monster itu di bagian terdalam gua, dan Frostheim bersama kalian!"'],
      A: ['Sultan Rashid: "Selamat datang di Azura, permata padang pasir."', 'Sultan Rashid: "Piramida Pasir, makam leluhur kami, dikuasai Cacing Pasir Raja. Perdagangan kami lumpuh."', 'Sultan Rashid: "Usir monster itu, dan Segel Azura akan kuserahkan dengan senang hati."'],
      H: ['Kaisar Hayato: "Kehormatan tidak bisa dibeli dengan kata-kata."', 'Kaisar Hayato: "Murid terbaikku, Kenji, menunggu di Dojo Pedang kota ini."', 'Kaisar Hayato: "Kalahkan dia dalam duel. Jika kalian menang, Hinomoto percaya pada kekuatan kalian."'],
    }[k];
    for (const l of lines) await this.say(l, 2600);
  }

  async giveSeal(k) {
    const { W, H, S } = this;
    const ruler = RULER[k];
    const gy = this.throneRoom(k);
    this.npcP(ruler, W / 2, H * 0.72 - 4 * S, 3 * S, 0);
    this.team(gy, 7, 2.3);
    this.cameras.main.fadeIn(300);
    audio.sfx('gong');
    const seal = this.add2(this.add.image(W / 2, H * 0.4, 'items', 0).setScale(4 * S));
    const frames = { E: 'segelE', F: 'segelF', A: 'segelA', H: 'segelH' };
    seal.setFrame(ICON[frames[k]]);
    this.tweens.add({ targets: seal, scale: 5 * S, angle: 360, duration: 1200 });
    const name = { E: 'Ratu Elowen', F: 'Raja Haldor', A: 'Sultan Rashid', H: 'Kaisar Hayato' }[k];
    await this.say(`${name}: "Kalian telah membuktikan diri. Terimalah segel kerajaan kami. Kami bersama aliansi Solaria!"`, 2800);
  }
}
