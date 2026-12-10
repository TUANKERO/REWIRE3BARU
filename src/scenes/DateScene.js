import Phaser from 'phaser';
import CinemaScene from './CinemaScene.js';
import { audio } from '../audio.js';
import { NPCS, npcTexture } from '../data/characters.js';

// Kencan: latar romantis + pilihan jawaban + interaksi kecil. Mengembalikan nilai 0..3
export default class DateScene extends CinemaScene {
  constructor() {
    super('Date');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    this.initCinema();
    this.run();
  }

  drawBg(bg) {
    const { W, H, S } = this;
    const gy = H - 80 * S;
    const B = {
      meadow: () => { this.sky('#ff9a6a', '#ffe0b0'); this.moons(0.84, 0.12); this.hills(gy, 0x6ab44a, 2, 18); this.ground(gy, 0x5fb04a); this.particles('petal', 16); },
      forest: () => { this.sky('#0a2a1a', '#2a5a3a'); this.stars(40, 0.4); this.treeRow(gy, 0x1e5a2a, 6, 'giant', 4); this.ground(gy, 0x2e4a2a); this.particles('firefly', 30); },
      snow: () => { this.sky('#0a1a3a', '#3a5a8a'); this.stars(60, 0.5); for (let i = 0; i < 3; i++) { const a = this.add2(this.add.ellipse(this.W * (0.3 + i * 0.2), this.H * 0.2, this.W * 0.5, 30 * S, [0x3fd47a, 0x6ad8f0, 0xb060e0][i], 0.25)); this.tweens.add({ targets: a, scaleX: 1.2, alpha: 0.1, duration: 2000, yoyo: true, repeat: -1 }); } this.mountains(gy - 20 * S, 0x8a9ac0, true, 3); this.ground(gy, 0xe8eef6); this.particles('snow', 30); },
      beach: () => { this.sky('#ff7a5a', '#ffd0a0'); this.add2(this.add.circle(W * 0.5, gy - 10 * S, 40 * S, 0xffd23f)); this.add2(this.add.rectangle(0, gy - 10 * S, W, 40 * S, 0x3a7ad0).setOrigin(0)); this.ground(gy + 20 * S, 0xe8cf8a); },
      sakura: () => { this.sky('#1a1040', '#c86a8a'); this.moons(0.5, 0.18); this.treeRow(gy, 0xff9cc2, 7, 'round', 6); this.ground(gy, 0x5a8a4a); this.particles('petal', 40); for (let i = 0; i < 10; i++) { const l = this.add2(this.add.circle(Math.random() * W, gy - Math.random() * 120 * S, 5 * S, 0xffa94d)); this.tweens.add({ targets: l, y: -20, duration: 8000 + i * 500, repeat: -1 }); } },
      castle: () => { this.sky('#1a1040', '#5a3a8a'); this.stars(70, 0.6); this.moons(0.8, 0.15); this.castleSil(W * 0.5, gy, 1, 0xd8dce8, 0x2a5bb8); this.ground(gy, 0x8a8a9a); },
      academy: () => { this.add2(this.add.rectangle(0, 0, W, H, 0x5a4a3a).setOrigin(0)); for (let x = 0; x < W; x += 50 * S) this.add2(this.add.rectangle(x, 30 * S, 40 * S, H * 0.55, 0x3a2410).setOrigin(0)); this.ground(gy, 0x8a6a4a); },
      tavern: () => { this.add2(this.add.rectangle(0, 0, W, H, 0x4a3020).setOrigin(0)); this.add2(this.add.circle(W * 0.15, gy - 20 * S, 30 * S, 0xff6a1f, 0.5)); this.ground(gy, 0x8a5a34); },
      stars: () => { this.sky('#05060c', '#1a1040'); this.stars(140, 1); this.ground(gy, 0x2a2a3a); },
      camp: () => { this.sky('#0a0a20', '#3a2a4a'); this.stars(90, 0.6); this.ground(gy, 0x5a5a3a); const f = this.add2(this.add.sprite(W * 0.5, gy + 4 * S, 'campfire').setScale(3 * S).setOrigin(0.5, 1).play('campfire_anim')); void f; this.particles('ember', 14); },
    };
    (B[bg] || B.meadow)();
    return gy;
  }

  async run() {
    const { W, H, S } = this;
    const d = this.data_;
    const sc = d.script;
    const hd = d.hana;
    const bg = sc ? sc.bg : hd.bg;
    audio.playMusic('date');
    this.clearStage();
    const gy = this.drawBg(bg);
    const leadTex = d.lead === 'hana' ? 'hana' : 'giri';
    const partnerTex = d.npc === 'hana' ? 'hana' : d.npc === 'rhea' ? 'rhea' : npcTexture(d.npc);
    const lead = this.person(leadTex === 'giri' ? 'giri' : 'hana', W * 0.4, gy + 16 * S, 3 * S, 8);
    const partner = this.person(partnerTex, W * 0.6, gy + 16 * S, 3 * S, 4);
    void lead;
    void partner;
    this.cameras.main.fadeIn(600);
    this.card(d.title || 'Kencan', '');
    await this.wait(1800);
    this.clearCardsOnly();
    let good = 0;
    const lines = sc ? sc.intro : hd.lines;
    for (const l of lines) await this.say(l, 2400);
    // interaksi kecil
    const inter = sc ? sc.interactive : hd.inter;
    if (!this.skipped) good += (await this.interact(inter)) ? 1 : 0;
    // pertanyaan
    const q = sc ? sc.question : hd.q;
    const pick = await this.choose(q.q, q.a);
    if (pick === q.best) {
      good += 2;
      this.heartPop(partner.x, partner.y - 70 * S);
      this.heartPop(partner.x + 14 * S, partner.y - 60 * S);
    } else if (pick === q.ok) {
      good += 1;
      this.heartPop(partner.x, partner.y - 70 * S);
    }
    const name = d.npc === 'hana' ? 'Hana' : d.npc === 'rhea' ? 'Rhea' : NPCS[d.npc]?.name;
    if (sc) for (const l of sc.outro) await this.say(l, 2400);
    else await this.say(`${name}: "${pick === q.best ? 'Hehe... kamu memang yang terbaik.' : 'Hmm. Dasar kamu.'}"`, 2200);
    await this.say(`(Hasil kencan: ${'♥'.repeat(Math.min(3, good))}${'♡'.repeat(3 - Math.min(3, good))})`, 2000);
    this.hideCaption();
    this.cameras.main.fadeOut(400);
    await this.wait(420);
    this.finish(Math.min(3, good));
  }

  clearCardsOnly() {
    this.stage.list.filter((o) => o.type === 'Text').forEach((t) => this.tweens.add({ targets: t, alpha: 0, duration: 300 }));
  }

  // interaksi: petals (tangkap kelopak), stars (sambung bintang), hands (pegang tangan saat jantung berdebar)
  interact(kind) {
    const { W, H, S } = this;
    return new Promise((res) => {
      const grp = this.add.container(0, 0).setDepth(1200);
      const info = this.add.text(W / 2, 44 * S, '', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: `${Math.round(13 * S)}px`, color: '#ffd166', stroke: '#1b1624', strokeThickness: 5, align: 'center' }).setOrigin(0.5);
      grp.add(info);
      let done = false;
      const end = (ok) => {
        if (done) return;
        done = true;
        audio.sfx(ok ? 'heart' : 'fail', 0.6);
        info.setText(ok ? '♥ Manis sekali!' : 'Hampir...');
        this.time.delayedCall(800, () => {
          grp.destroy(true);
          res(ok);
        });
      };
      if (kind === 'petals') {
        let got = 0;
        info.setText('Tangkap 6 kelopak bunga yang jatuh! (ketuk)');
        for (let i = 0; i < 9; i++) {
          const p = this.add.ellipse(Phaser.Math.Between(40, W - 40), -20 - i * 40 * S, 16 * S, 11 * S, 0xffb0d0).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
          grp.add(p);
          this.tweens.add({ targets: p, y: H + 30, x: p.x + Phaser.Math.Between(-60, 60), angle: 360, duration: 5000 + i * 300 });
          p.on('pointerdown', (pt, a, b, e) => {
            e?.stopPropagation();
            p.destroy();
            got += 1;
            audio.sfx('pickup', 0.5);
            info.setText(`${got}/6`);
            if (got >= 6) end(true);
          });
        }
        this.time.delayedCall(9000, () => end(got >= 6));
      } else if (kind === 'stars') {
        info.setText('Hubungkan 5 bintang sesuai urutan nomor! (ketuk)');
        let idx = 0;
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const x = W * (0.2 + i * 0.15);
          const y = H * (0.25 + (i % 2) * 0.15);
          const st = this.add.star(x, y, 5, 7 * S, 15 * S, 0xfff2a8).setInteractive({ useHandCursor: true });
          const n = this.add.text(x, y + 20 * S, `${i + 1}`, { fontFamily: 'monospace', fontSize: `${Math.round(10 * S)}px`, color: '#ffffff' }).setOrigin(0.5);
          grp.add([st, n]);
          pts.push(st);
          st.on('pointerdown', (pt, a, b, e) => {
            e?.stopPropagation();
            if (i !== idx) {
              this.cameras.main.shake(100, 0.004);
              return;
            }
            st.setFillStyle(0xffd23f);
            if (idx > 0) grp.add(this.add.line(0, 0, pts[idx - 1].x, pts[idx - 1].y, x, y, 0xffd23f).setOrigin(0).setLineWidth(3));
            idx += 1;
            audio.sfx('blip', 0.5);
            if (idx >= 5) end(true);
          });
        }
        this.time.delayedCall(10000, () => end(idx >= 5));
      } else {
        info.setText('Ketuk HATI tepat saat membesar! (3 kali)');
        const heart = this.add.text(W / 2, H * 0.36, '♥', { fontFamily: 'monospace', fontSize: `${Math.round(54 * S)}px`, color: '#ff4a7a', stroke: '#ffffff', strokeThickness: 4 }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        grp.add(heart);
        let big = false;
        let hits = 0;
        let miss = 0;
        this.tweens.add({ targets: heart, scale: 1.5, duration: 450, yoyo: true, repeat: -1, hold: 220, onYoyo: () => (big = true), onRepeat: () => (big = false) });
        heart.on('pointerdown', (pt, a, b, e) => {
          e?.stopPropagation();
          if (heart.scale > 1.35) {
            hits += 1;
            audio.sfx('heart', 0.5);
          } else {
            miss += 1;
            audio.sfx('click', 0.4);
          }
          info.setText(`${hits}/3`);
          if (hits >= 3) end(true);
          else if (miss >= 4) end(false);
        });
        void big;
        this.time.delayedCall(9000, () => end(hits >= 3));
      }
    });
  }
}
