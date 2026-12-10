import Phaser from 'phaser';
import { SPOTS, ROOMS, DOORS, REGIONS, FORTS, CHESTS, OUT_W, HOMES, regionAt } from '../data/map.js';
import { state, saveGame, heroStats, gainExp, addItem, hasItem, removeItem, rel, addFriend, learnSkill, aliveTeam, healTeam, teamLevel, ROLES, isNight, markEnding, timeText } from '../state.js';
import { NPCS, HEROES, npcName } from '../data/characters.js';
import { ITEMS, WEAPONS, CROWN_OF, SHOP } from '../data/items.js';
import { SKILLS, ELEMENTS, ELEMENT_TIER, ELEMENT_MAX, MANA_MAX_TRAIN, MAGIC_CURRICULUM, SWORD_CURRICULUM, LIBRARY_BOOKS, MASTERS } from '../data/skills.js';
import { mainObjective, SEAL_TASK, SEAL_KINGDOMS, SIDE, SIDE_BY_ID, sideAvailable, npcRequest, makeBounties, guildRank, rewardText, countStat, KNAME, HINT_CROWN } from '../data/quests.js';
import { DATE_NPC, dateScript, HANA_DATES, RHEA_DATES } from '../data/dates.js';
import { EGGS, TIKTOK } from '../data/eggs.js';
import { audio } from '../audio.js';
import { ICON } from '../data/generated.js';

const T = 16;
const LEADS = ['giri', 'hana'];

export const StoryMixin = {
  // ================================================================== awal permainan
  async afterLoad() {
    const f = state.flags;
    if (!f.started) {
      f.started = true;
      await this.playCutscene('Intro');
      this.placeAt({ x: SPOTS.arrival[0], y: SPOTS.arrival[1] }, 'up');
      this.spawnIntroGoblins();
      await this.talk([
        { who: 'giri', text: 'Aduh... kepalaku. Di mana ini? Langitnya punya DUA bulan!' },
        { who: 'hana', text: 'Giri! Kau baik-baik saja? Yang lain juga di sini!' },
        { who: 'aria', text: 'Hei, kalian! Tolong! Goblin menyerang patroliku!' },
        { who: 'giri', text: '(Tekan SERANG untuk menyerang. Tombol skill ada di sekitarnya. Kalahkan 3 goblin!)' },
      ]);
      saveGame();
    } else if (f.main === 0) this.spawnIntroGoblins();
    this.lastRegion = null;
    this.ready = true;
    this.updateMusic();
    this.refreshMarkers();
  },

  spawnIntroGoblins() {
    if (this.introSpawned) return;
    this.introSpawned = true;
    const [ax, ay] = SPOTS.arrival;
    const need = 3 - (state.flags.introKills || 0);
    for (let i = 0; i < need; i++) {
      const e = this.combat.spawn('goblin', (ax + 2 + i * 2) * T, (ay - 5) * T, 1, { tag: 'intro', aggro: 220, atkMul: 0.6 });
      e.home = { x: e.x, y: e.y };
    }
  },

  async discoverRegion(k) {
    if (!this.ready || state.discovered.includes(k)) return;
    state.discovered.push(k);
    if (this.waveBattle) return;
    await this.playCutscene('Discover', { k });
    saveGame();
  },

  // ================================================================== pintu & cerita
  async beforeEnter(roomId) {
    const f = state.flags;
    if (roomId === 'castle_D' && f.main < 9) {
      await this.say(state.active, 'Benteng Hitam dijaga ketat. Kita belum siap menyerbu.');
      this.nudgeBack();
      return true;
    }
    if (roomId === 'castle_M' && f.main < 13 && !f.morgathBeaten) {
      await this.say(state.active, 'Pintu kastil dilindungi tiga segel sihir. Segelnya ada di tiga menara di sekitar Morgana.');
      this.nudgeBack();
      return true;
    }
    if (roomId === 'castle_S' && f.main === 1) return false;
    return false;
  },

  async rideToAcademy() {
    this.busy = true;
    audio.sfx('door', 0.6);
    this.cameras.main.fadeOut(400);
    await this.wait(450);
    if (this.room) this.room = null;
    const g = SPOTS.academy_gate;
    this.placeAt({ x: g[0] + 2, y: g[1] + 1 }, 'right');
    state.waystones.way_C = true;
    this.applyRoomView?.();
    this.onRoomChanged();
    this.cameras.main.fadeIn(500);
    this.busy = false;
    this.bus.emit('banner', { title: 'AKADEMI KERAJAAN', sub: 'Wilayah kampus para bangsawan' });
    await this.talk([
      { who: 'hana', text: 'Wah... ini AKADEMI?! Lebih besar dari kota!' },
      { who: 'giri', text: 'Ada lapangan, menara jam, asrama, perpustakaan... dan gedung utama tiga lantai.' },
      { who: 'nadiya', text: 'Batu teleportasi kampus sudah aktif. Kita bisa pulang-pergi lewat PETA.' },
      { who: 'hana', text: '(Masuk ke Gedung Utama Akademi untuk mendaftar. Ikuti panah!)' },
    ]);
  },

  nudgeBack() {
    this.player.body.reset(this.player.x, this.player.y + 12);
    this.facing = 'down';
    this.warpLock = this.time.now + 600;
  },

  async afterEnter(roomId) {
    const f = state.flags;
    if (roomId === 'castle_S') {
      if (f.main === 1) {
        await this.playCutscene('Meet', { id: 'king' });
        f.main = 2;
        addItem('surat');
        addItem('peta');
        this.refreshWorld();
        await this.talk([
          { who: 'aldric', text: 'Jalan hidup kalian di Arcadia akan kalian pilih kelak, setelah perjalanan ini usai.' },
          { who: 'aldric', text: 'Kereta kuda kerajaan sudah siap. Akademi ada di wilayahnya sendiri, di timur laut Solaria.' },
        ]);
        await this.rideToAcademy();
        saveGame();
      } else if (f.main === 7) {
        await this.playCutscene('Story', { id: 'alliance' });
        f.main = 8;
        f.draknorOpen = true;
        this.refreshWorld();
        saveGame();
      } else if (f.main === 10) {
        await this.festivalKidnap();
      }
    }
    if (roomId === 'academy_1' && f.main === 2) {
      await this.playCutscene('Meet', { id: 'academy' });
      f.main = 3;
      if (!state.outfitsOwned.includes('akademi')) state.outfitsOwned.push('akademi');
      state.team.forEach((id) => (state.heroes[id].outfit = 'akademi'));
      this.refreshPlayerTexture();
      this.refreshWorld();
      await this.talk([{ who: 'hana', text: 'Seragam akademi! Kita resmi jadi murid, Giri!' }, { who: 'giri', text: '(Ikuti 2 pelajaran: bicara dengan Prof. Selene untuk SIHIR atau Guru Garret untuk PEDANG.)' }]);
      saveGame();
    }
    const k = roomId.split('_')[1];
    if (roomId === `castle_${k}` && SEAL_KINGDOMS.includes(k) && f.main === 6 && !state.seals[k]) {
      await this.playCutscene('Meet', { id: `ruler_${k}` });
      state.seals[k] = 'asked';
      this.refreshWorld();
      saveGame();
    }
    if (roomId === 'castle_D' && f.main === 9) {
      saveGame();
      const r = await this.startBoss('malgrave');
      if (r === 'win') {
        await this.playCutscene('Story', { id: 'malgrave_escape' });
        f.main = 10;
        f.malgraveBeaten = true;
        this.refreshWorld();
        saveGame();
      }
    }
    if (roomId === 'castle_M' && f.main === 13) await this.finalBattle();
    if (roomId === 'dungeon_F' && state.seals.F === 'asked' && !f.bossF) this.spawnDungeonBoss('dungeon_F', 'cyclops', 'Cyclops Raksasa', 'bossF', 14);
    if (roomId === 'dungeon_A' && state.seals.A === 'asked' && !f.bossA) this.spawnDungeonBoss('dungeon_A', 'sandworm', 'Cacing Pasir Raja', 'bossA', 12);
    if (roomId === 'dungeon_M' && !f.bossM) this.spawnDungeonBoss('dungeon_M', 'skeleton', 'Raja Tengkorak', 'bossM', 20);
    if (roomId === 'dungeon_W' && !f.bossW) this.spawnDungeonBoss('dungeon_W', 'wyvern', 'Ratu Wyvern', 'bossW', 18);
    this.questVisit({ room: roomId });
  },

  spawnDungeonBoss(roomId, type, title, tag, lvl) {
    if (this.combat.enemyList().some((e) => e.tag === tag)) return;
    const s = ROOMS[roomId].spots.deep;
    const e = this.combat.spawn(type, s[0] * T + 8, (s[1] + 1) * T + 8, lvl, { tag, title, scale: 1.8, hpMul: 6, atkMul: 1.3, aggro: 220 });
    e.isMiniBoss = true;
    this.bus.emit('banner', { title, sub: 'Musuh kuat menunggu di ujung ruangan!', color: '#ff7a7a' });
  },

  async onTaggedKill(e) {
    const f = state.flags;
    if (e.tag === 'intro') {
      f.introKills = (f.introKills || 0) + 1;
      if (f.introKills >= 3 && f.main === 0) {
        await this.wait(600);
        await this.playCutscene('Meet', { id: 'aria' });
        f.main = 1;
        this.refreshWorld();
        saveGame();
      }
      return;
    }
    if (['bossF', 'bossA', 'bossM', 'bossW'].includes(e.tag)) {
      f[e.tag] = true;
      const loot = { bossF: ['kristal', 3], bossA: ['mutiara', 2], bossM: ['elixir', 1], bossW: ['sisik', 3] }[e.tag];
      addItem(loot[0], loot[1]);
      await this.talk([{ who: state.active, text: `${e.title} kalah! Dapat ${ITEMS[loot[0]].name} x${loot[1]}.` }]);
      if (e.tag === 'bossF' || e.tag === 'bossA') await this.talk([{ who: 'bayu', text: 'Ayo kembali ke istana untuk melapor dan menerima segel!' }]);
      this.refreshMarkers();
      saveGame();
    }
  },

  // ================================================================== pemicu cerita berdasarkan posisi
  checkStoryTriggers(time) {
    if (this.busy || this.warping || time < (this.nextTrig || 0)) return;
    this.nextTrig = time + 300;
    const f = state.flags;
    const px = this.player.x;
    const py = this.player.y;
    if (f.main === 8 && !this.room) {
      const s = SPOTS.dragon_gate;
      if (Phaser.Math.Distance.Between(px, py, s[0] * T, s[1] * T) < 5 * T) this.dragonFight();
    }
    // Rhea yang terobsesi pada Giri muncul tiba-tiba di wilayah Akademi (sekali sehari)
    if (f.main >= 3 && f.main <= 10 && !this.waveBattle && !this.daily().rheaPop) {
      const inC = this.room ? this.room.startsWith('academy') : regionAt(Math.floor(px / T), Math.floor(py / T)) === 'C';
      if (!inC) this.rheaPopAt = 0;
      else if (!this.rheaPopAt) this.rheaPopAt = time + 12000;
      else if (time > this.rheaPopAt) {
        this.rheaPopAt = 0;
        this.rheaPopup();
      }
    }
    // benteng
    if (!this.room && !this.waveBattle) {
      FORTS.forEach((ft) => {
        if (state.forts[ft.id]) return;
        if (ft.id === 'fort_S' ? f.main < 5 : f.main < 6) return;
        if (Phaser.Math.Distance.Between(px, py, ft.x * T + 8, ft.y * T + 8) < 5 * T) this.fortBattle(ft);
      });
    }
  },

  async rheaPopup() {
    const f = state.flags;
    this.daily().rheaPop = true;
    const n = f.rheaPops || 0;
    f.rheaPops = n + 1;
    const p = this.player;
    const spr = this.add.sprite(p.x + 40, p.y - 6, 'rhea_akademi', 4).setOrigin(0.5, 0.94).setDepth(p.y);
    spr.setAlpha(0);
    this.tweens.add({ targets: spr, alpha: 1, x: p.x + 22, duration: 350 });
    this.fx.burst('ribbon', p.x + 22, p.y - 16, 16);
    audio.sfx('heart');
    const G = state.team.includes('giri') ? 'giri' : state.active;
    const SC = [
      [{ who: 'rhea_npc', text: 'Giri~! Kebetulan sekali! ...Bukan kebetulan. Aku mengikutimu dari gerbang. Hehe.' }, { who: G, text: 'D-dari gerbang?! Itu tiga ratus meter!' }, { who: 'rhea_npc', text: 'Tiga ratus dua belas meter. Aku menghitung langkahmu~' }],
      [{ who: 'rhea_npc', text: 'Giri, aku membuat bekal untukmu! Telur gulungnya kubentuk hati. Nasi-nya juga hati. Sosisnya... hati.' }, { who: 'hana', text: '...Kenapa SEMUANYA hati?!' }, { who: 'rhea_npc', text: 'Karena hatiku milik Giri, Hana. Jelas, kan?' }, { who: 'hana', text: 'GRRR...' }],
      [{ who: 'rhea_npc', text: 'Giri, ini helai rambutmu yang jatuh di kelas kemarin. Aku menyimpannya di liontin~' }, { who: G, text: '...Tolong kembalikan.' }, { who: 'rhea_npc', text: 'Tidak mau~ Ini harta karunku!' }],
      [{ who: 'rhea_npc', text: '(berbisik di belakang telinga Giri) Dor~' }, { who: G, text: 'WAAAH! Sejak kapan kau di situ?!' }, { who: 'rhea_npc', text: 'Sejak pelajaran pertama. Aku selalu di sini, Giri. SELALU~' }],
      [{ who: 'hana', text: 'Rhea! Berhenti menempel pada Giri! Dia harus belajar!' }, { who: 'rhea_npc', text: 'Kenapa? Kau pacarnya? Belum, kan? Berarti aku masih punya kesempatan~' }, { who: 'hana', text: '...! (wajah Hana merah padam)' }, { who: 'rhea_npc', text: 'Hihi~ Sampai nanti, calon suamiku!' }],
      [{ who: 'rhea_npc', text: 'Giri, coba tebak. Bedcover satin merahku baru dicuci. Wangi mawar. Ukurannya pas sekali untuk... menggulung seseorang.' }, { who: G, text: '(merinding) Aku... harus ke kelas. Dah!' }],
      [{ who: 'rhea_npc', text: 'Aku menulis puisi untukmu: "Giri, Giri, Giri, Giri, Giri..." ...Halamannya ada 40.' }, { who: G, text: 'Itu... bukan puisi, Rhea.' }, { who: 'rhea_npc', text: 'Itu PUISI CINTA!' }],
      [{ who: 'hana', text: 'Giri, ayo pulang bareng.' }, { who: 'rhea_npc', text: '(muncul di sisi lain Giri) Giri, ayo pulang bareng AKU.' }, { who: G, text: '(terjepit di antara Hana dan Rhea) ...Tolong.' }, { who: 'nadiya', text: '(dari jauh) Hahaha! Semoga beruntung, Giri!' }],
    ];
    await this.talk(SC[n % SC.length]);
    state.rheaBond = Math.min(10, state.rheaBond + 1);
    this.bus.emit('toast', `Ikatan Rhea +1 (${state.rheaBond}/10)`);
    this.tweens.add({ targets: spr, alpha: 0, duration: 300, onComplete: () => spr.destroy() });
    this.fx.burst('ribbon', spr.x, spr.y - 16, 16);
    saveGame();
  },

  async dragonFight() {
    if (this.inBoss) return;
    saveGame();
    const r = await this.startBoss('dragon');
    if (r === 'win') {
      state.flags.main = 9;
      state.flags.dragonBeaten = true;
      addItem('sisik', 3);
      await this.talk([{ who: 'natanael', text: 'Naga itu... akhirnya tumbang!' }, { who: 'bayu', text: 'Jalan ke Benteng Hitam terbuka. Kota Draknor di utara!' }]);
      this.refreshWorld();
      saveGame();
    } else {
      this.player.body.reset(this.player.x, this.player.y + 6 * T);
    }
  },

  async startBoss(kind) {
    this.inBoss = true;
    this.endWave(false);
    const r = await this.playCutscene('Boss', { kind });
    this.inBoss = false;
    this.refreshPlayerTexture();
    if (r !== 'win') {
      // kalah: tim dipulihkan sebagian
      state.team.forEach((id) => {
        const h = state.heroes[id];
        h.alive = true;
        h.hp = Math.max(h.hp, Math.round(heroStats(id).maxHp * 0.5));
      });
      if (!state.heroes[state.active]?.alive) state.active = aliveTeam()[0];
      this.refreshPlayerTexture();
    }
    return r;
  },

  fortBattle(ft) {
    const lvl = { S: 3, E: 6, F: 10, A: 8, H: 10, W: 13 }[ft.k] || 6;
    this.startWave({
      id: ft.id,
      title: `PEREBUTAN ${ft.name.toUpperCase()}`,
      cx: ft.x * T + 8,
      cy: ft.y * T + 8,
      leaveDist: 14 * T,
      waves: [[['soldier', 3, lvl]], [['soldier', 2, lvl + 1], ['captain', 1, lvl + 1]]],
      onWin: async () => {
        state.forts[ft.id] = true;
        state.gold += 150;
        gainExp(60 + lvl * 10);
        this.refreshWorld();
        await this.talk([{ who: state.active, text: `${ft.name} berhasil direbut! Benteng ini sekarang milik aliansi. (+150 koin, pajak harian)` }]);
        if (ft.id === 'fort_S' && state.flags.main === 5) {
          await this.playCutscene('Story', { id: 'seals' });
          state.flags.main = 6;
          this.refreshWorld();
        }
        saveGame();
      },
    });
  },

  async towerBattle(it) {
    if (state.towers[it.id]) return this.say(state.active, 'Segel menara ini sudah hancur.');
    if (state.flags.main < 12) return this.say(state.active, 'Lingkaran sihir ungu berdenyut... Energi Ratu Penyihir terasa di sini.');
    this.startWave({
      id: it.id,
      title: 'SEGEL MENARA PENYIHIR',
      cx: it.x,
      cy: it.y,
      leaveDist: 14 * T,
      waves: [[['imp', 3, 17], ['wisp', 1, 17]], [['bat', 3, 18], ['imp', 2, 18]]],
      onWin: async () => {
        state.towers[it.id] = true;
        this.fx.burst('dark', it.x, it.y - 10, 40);
        this.cameras.main.flash(300, 200, 120, 255);
        this.refreshWorld();
        if (it.id === 'tower3' && !state.flags.got_kenangan3) {
          state.flags.got_kenangan3 = true;
          addItem('kenangan3');
          state.rheaBond = Math.min(10, state.rheaBond + 2);
          await this.talk([{ who: 'hana', text: 'Ada bintang kertas di reruntuhan segel... tulisannya "Giri". Rhea yang membuatnya?' }, { who: 'hana', text: '(Kenangan Rhea +1. Ikatan Rhea +2.)' }]);
        }
        const n = ['tower1', 'tower2', 'tower3'].filter((t) => state.towers[t]).length;
        await this.talk([{ who: 'nadiya', text: `Segel menara hancur! (${n}/3)` }]);
        if (n >= 3 && state.flags.main === 12) {
          state.flags.main = 13;
          await this.talk([{ who: 'hana', text: 'Ketiga segel hancur! Kastil Morgana terbuka. Tunggu aku, Giri!' }]);
        }
        saveGame();
      },
    });
  },

  // ================================================================== pesta & penculikan (bab 4)
  // kejar-kejaran pertama: Festival Akademi (bisa lolos)
  async festivalChase() {
    const f = state.flags;
    const res = await this.playCutscene('Chase', { mode: 1 });
    f.chase1 = res || 'escaped';
    state.rheaBond = Math.min(10, state.rheaBond + 1);
    if (f.chase1 === 'escaped') {
      await this.talk([
        { who: 'giri', text: 'Hah... hah... aku... lolos...' },
        { who: 'hana', text: 'GIRI! Kenapa kau berlari seperti dikejar naga?! ...Dan kenapa ada pita merah di rambutmu?' },
        { who: 'rhea_npc', text: '(dari balik lapak) Cih~ Lain kali, Giri. Lain kali kau PASTI jadi milikku. Hihi~' },
        { who: 'hana', text: 'Rhea dari kelas C?! Hei! Giri itu... dia itu... MILIKKU! Eh. Maksudku, temanku!' },
        { who: 'erine', text: '(Hana dan Rhea saling melotot. Percikan cahaya dan pita bercahaya beradu di udara.)' },
      ]);
    } else {
      await this.talk([
        { who: 'giri', text: 'MMMPH! (tergulung bedcover satin, diseret pelan-pelan oleh Rhea...)' },
        { who: 'hana', text: 'BERHENTI DI SANA! Lepaskan Giri sekarang juga!' },
        { who: 'rhea_npc', text: 'Kyaa! Hana?! ...Hmph, baiklah. Kali ini kukembalikan. Tapi ingat, Giri~ Aku tidak akan menyerah!' },
        { who: 'bayu', text: '(Rhea menghilang dalam pusaran pita. Bedcover-nya... tertinggal. Wangi mawar.)' },
        { who: 'hana', text: 'Giri, mulai sekarang kau jalan di sebelahku terus. Mengerti?!' },
      ]);
    }
    saveGame();
  },

  async festivalKidnap() {
    const f = state.flags;
    await this.playCutscene('Story', { id: 'party' });
    await this.playCutscene('Chase', { mode: 2 });
    await this.playCutscene('Story', { id: 'kidnap' });
    f.main = 11;
    f.kidnapped = true;
    f.morganaOpen = true;
    f.learnedAfter = 0;
    state.team = state.team.filter((id) => id !== 'giri');
    state.active = 'hana';
    state.heroes.hana.alive = true;
    learnSkill('hana', 'fajar_suci');
    learnSkill('hana', 'wujud_fajar');
    const h = state.heroes.hana;
    h.equip = ['fajar_suci', 'wujud_fajar', h.equip[0], h.equip[1]].filter((v, i, a) => v && a.indexOf(v) === i).concat([null, null, null, null]).slice(0, 4);
    this.refreshPlayerTexture();
    this.refreshWorld();
    await this.talk([
      { who: 'hana', text: 'Giri... Aku pasti menyelamatkanmu. Aku janji.' },
      { who: 'erine', text: 'Hana, cahaya di tubuhmu... itu kekuatan tersembunyi!' },
      { who: 'hana', text: '(Skill baru: FAJAR SUCI & WUJUD BINTANG FAJAR. Hana kini pemeran utama!)' },
      { who: 'bayu', text: 'Kabut Morgana sudah terbuka. Tapi kita harus lebih kuat dulu. Belajarlah di Akademi atau dari para guru.' },
      { who: 'bayu', text: 'Dan... Rhea. Kalau kita bisa menyentuh hatinya, mungkin pertarungan ini bisa berakhir tanpa kebencian. (Ikatan Rhea penting!)' },
    ]);
    saveGame();
  },

  async finalBattle() {
    const f = state.flags;
    saveGame();
    await this.playCutscene('Story', { id: 'rhea_room' });
    const r = await this.startBoss('morgath');
    if (r !== 'win') {
      this.player.body.reset(this.player.x, this.player.y);
      return;
    }
    f.morgathBeaten = true;
    const ending = await this.playCutscene('Story', { id: 'final_choice' });
    if (ending === 1) {
      f.ending = 1;
      f.ending1 = true;
      markEnding(1);
      await this.playCutscene('Ending', { ending: 1 });
      this.applyGoodEnding();
    } else {
      f.ending = 2;
      markEnding(2);
      await this.playCutscene('Ending', { ending: 2 });
      // ending buruk: kembali ke layar judul; simpanan tetap sebelum pertarungan terakhir
      f.morgathBeaten = false;
      this.scene.stop('UI');
      this.scene.start('Title');
    }
  },

  applyGoodEnding() {
    const f = state.flags;
    f.main = 14;
    f.kidnapped = false;
    if (!state.team.includes('giri')) state.team.unshift('giri');
    if (!state.team.includes('rhea')) state.team.push('rhea');
    const lv = teamLevel();
    state.heroes.rhea.lvl = Math.max(state.heroes.rhea.lvl, lv);
    const st = heroStats('rhea');
    state.heroes.rhea.hp = st.maxHp;
    state.heroes.rhea.mp = st.maxMp;
    state.heroes.rhea.alive = true;
    state.heroes.giri.lvl = Math.max(state.heroes.giri.lvl, lv);
    healTeam(1, true);
    state.active = 'giri';
    if (!state.weaponsOwned.includes('pedangPita')) state.weaponsOwned.push('pedangPita');
    const s = SPOTS.way_S;
    this.placeAt({ x: s[0], y: s[1] + 1 }, 'down');
    this.refreshWorld();
    this.talk([
      { who: 'rhea', text: 'Mulai sekarang... izinkan aku ikut berpetualang bersama kalian!' },
      { who: 'giri', text: '(RHEA bergabung! 8 karakter bisa dimainkan. Skill: Gulung Bedcover & Tebasan Pita.)' },
      { who: 'hana', text: 'Arcadia damai... tapi masih banyak misteri. Tujuh Mahkota Kuno, misalnya.' },
      { who: 'aldric', text: 'Para pahlawan... perjalanan kalian sudah usai. Kini saatnya memilih JALAN HIDUP kalian di Arcadia.' },
    ]).then(() => {
      saveGame();
      if (!f.role) this.bus.emit('chooseRole', { cost: 0 });
    });
  },

  // ================================================================== tombol AKSI
  async doAction() {
    if (this.busy || this.warping) return;
    const it = this.nearInteract;
    if (!it) return;
    switch (it.kind) {
      case 'npc':
        return this.openNpc(it.id);
      case 'chest':
        return this.openChest(it);
      case 'waystone':
        return this.useWaystone(it);
      case 'board':
        return this.bus.emit('openBounties');
      case 'stall':
        return this.bus.emit('openShop', { type: it.shop, k: it.k, title: it.label });
      case 'campfire':
        return this.rest('campfire');
      case 'fort':
        if (state.forts[it.id]) return this.say(state.active, `${it.fort.name}: milik aliansi. Pajak dikumpulkan setiap pagi.`);
        return this.say(state.active, state.flags.main < 5 ? 'Bendera Draknor berkibar di benteng ini...' : 'Mendekatlah untuk menyerbu benteng!');
      case 'tower':
        return this.towerBattle(it);
      case 'barrier':
        return this.say(state.active, it.b.kind === 'draknor' ? 'Gerbang besi Draknor tertutup rapat. Kita butuh aliansi kerajaan untuk menembusnya.' : 'Kabut ungu sihir Ratu Penyihir menghalangi jalan. Tidak bisa ditembus... untuk sekarang.');
      case 'egg':
        return this.triggerEgg(it.egg);
      case 'crown':
        return this.pickCrown(it);
      case 'altar':
        return this.useAltar();
      case 'dragonEgg':
        return this.pickDragonEgg();
      case 'sword':
        return this.pullSword();
      case 'memory':
        return this.pickMemory(it);
      case 'hanaDate':
        return this.startHanaDate();
      case 'port':
        return this.boardShip(it.port);
      case 'dock':
        return this.disembark(it.port);
      case 'shrine':
        return this.useShrine(it.el);
      case 'mana':
        return this.trainMana();
      case 'clock':
        return this.say(state.active, `Menara Jam Akademi berdentang. Sekarang pukul ${timeText()}.`);
      default:
    }
  },

  async openChest(it) {
    if (state.chests[it.id]) return this.bus.emit('toast', 'Peti ini sudah kosong.');
    state.chests[it.id] = true;
    it.img.setFrame(1);
    audio.sfx('chest');
    this.fx.burst('spark', it.x, it.y - 12, 16);
    const tier = it.chest.tier;
    let gold = Math.round((20 + tier * 25 + Phaser.Math.Between(0, 20)) * (1 + teamLevel() * 0.05));
    if (state.flags.role === 'petualang') gold = Math.round(gold * 1.5);
    state.gold += gold;
    const pool = [['ramuanHP', 1], ['ramuanMP', 1], ['herbal', 2], ['kristal', 1], ['bijih', 2], ['kue', 1], ['koin', 1], ['ramuanHP2', 1], ['mutiara', 1], ['pembangkit', 1], ['kalung', 1]];
    const pick = pool[Math.min(pool.length - 1, Phaser.Math.Between(0, 4 + tier * 2))];
    addItem(pick[0], pick[1]);
    state.stats.chests += 1;
    this.bus.emit('toast', `Peti harta: ${gold} koin + ${ITEMS[pick[0]].name} x${pick[1]}`);
    saveGame();
  },

  async useWaystone(it) {
    if (!state.waystones[it.id]) {
      state.waystones[it.id] = true;
      it.img.setTexture('waystone_on');
      audio.sfx('teleport');
      this.fx.burst('rune', it.x, it.y - 20, 30);
      this.cameras.main.flash(200, 120, 220, 255);
      healTeam(1, false);
      await this.say(state.active, `Batu Teleportasi ${KNAME[it.k]} aktif! Sekarang kau bisa teleport ke sini dari batu mana pun atau dari PETA. (HP & MP tim pulih)`);
      saveGame();
      return;
    }
    healTeam(1, false);
    this.bus.emit('openTravel');
  },

  // ================================================================== istirahat / hari baru
  async rest(where) {
    if (this.waveBattle) return this.bus.emit('toast', 'Tidak bisa istirahat saat bertempur!');
    this.busy = true;
    this.cameras.main.fadeOut(500);
    await this.wait(550);
    if (state.minutes > 5 * 60) this.newDay();
    state.minutes = 7 * 60;
    healTeam(1, false);
    if (state.secret.egg === 'egg') {
      state.secret.eggNights = (state.secret.eggNights || 0) + 1;
    }
    this.cameras.main.fadeIn(600);
    this.busy = false;
    saveGame();
    const lines = [{ who: state.active, text: where === 'inn' ? 'Tidur nyenyak di penginapan! HP & MP tim pulih. (Teman yang gugur tetap harus dihidupkan dengan Kebangkitan / Ramuan Pembangkit.)' : 'Istirahat di dekat api unggun. HP & MP pulih.' }];
    if (state.secret.egg === 'egg' && state.secret.eggNights >= 3) {
      state.secret.egg = 'hatched';
      state.secret.pet = true;
      state.team.forEach((id) => learnSkill(id, 'napas_api'));
      ['giri', 'rhea'].forEach((id) => learnSkill(id, 'napas_api'));
      lines.push({ who: 'hana', text: 'Telurnya... menetas! Seekor naga kecil! Lucunyaaa!' }, { who: state.active, text: '(Naga Kecil ikut bertarung! Skill NAPAS API NAGA dipelajari. Tekan tombol NAGA / [G] untuk menunggang dan TERBANG di atas air & pepohonan!)' });
      this.refreshAllies();
    } else if (state.secret.egg === 'egg') lines.push({ who: state.active, text: `Telur naga terasa makin hangat... (${state.secret.eggNights}/3 malam)` });
    await this.talk(lines);
    this.bus.emit('refreshHud');
  },

  newDay() {
    state.day += 1;
    const msgs = [];
    const forts = Object.keys(state.forts).length;
    if (forts) {
      const tax = Math.round(forts * 40 * (state.flags.role === 'raja' ? 2.5 : 1));
      state.gold += tax;
      msgs.push(`Pajak ${forts} benteng: +${tax} koin`);
    }
    const ex = state.guild.expedition;
    if (ex && state.day >= ex.returnDay) {
      const loot = ['kristal', 'mutiara', 'sisik', 'bijih', 'herbal', 'kulit'];
      ex.members.forEach((m, i) => addItem(loot[(state.day + i) % loot.length], 1 + (i % 2)));
      const g = 60 * ex.members.length;
      state.gold += g;
      state.guild.gp += 5 * ex.members.length;
      msgs.push(`Ekspedisi guild kembali: +${g} koin & bahan langka`);
      state.guild.expedition = null;
    }
    // misi warga & buruan hari ini diatur ulang
    Object.keys(state.quests).forEach((id) => {
      const q = state.quests[id];
      if ((q.cat === 'npc' || q.cat === 'guild') && !q.done && q.day !== state.day) delete state.quests[id];
      if ((q.cat === 'npc' || q.cat === 'guild') && q.done) delete state.quests[id];
    });
    state.daily = { day: state.day };
    if (msgs.length) this.time.delayedCall(800, () => this.bus.emit('toast', msgs.join(' · ')));
    this.refreshMarkers();
  },

  daily() {
    if (state.daily.day !== state.day) state.daily = { day: state.day };
    return state.daily;
  },

  // ================================================================== NPC: menu interaksi
  async openNpc(id) {
    const spr = this.npcSprite(id);
    if (spr) this.faceNpc(spr);
    const n = NPCS[id];
    if (n.enemy) return this.say(id, n.lines[0]);
    // langkah misi yang menuju NPC ini langsung diproses dulu
    if (await this.questTalkTo(id)) return;
    const opts = this.npcOptions(id);
    this.bus.emit('npcMenu', { id, options: opts });
  },

  npcOptions(id) {
    const n = NPCS[id];
    const r = rel(id);
    const d = this.daily();
    const f = state.flags;
    const o = [{ id: 'talk', label: '💬 Ngobrol' }];
    // cerita utama
    if (n.royal && SEAL_KINGDOMS.includes(n.k) && f.main === 6 && state.seals[n.k] === 'asked' && SEAL_TASK[n.k].done()) o.unshift({ id: 'seal', label: '★ Terima Segel Kerajaan' });
    if (id === 'garret' && f.main === 4) o.unshift({ id: 'exam', label: '★ UJIAN: Duel Latihan' });
    if (id === 'kenji' && state.seals.H === 'asked' && !f.kenjiDuel) o.unshift({ id: 'kenjiDuel', label: '★ Tantang Duel Kenji' });
    // misi
    const side = SIDE.find((q) => q.giver === id && sideAvailable(q) && !state.quests[q.id]);
    if (side) o.push({ id: 'side', q: side.id, label: `! Misi: ${side.title}` });
    const req = npcRequest(id);
    if (req && !state.quests[req.id] && !d[`req_${id}`]) o.push({ id: 'request', label: `? ${req.title}` });
    // belajar
    if (id === 'selene') o.push({ id: 'lessonMagic', label: '📖 Pelajaran SIHIR' });
    if (id === 'garret') o.push({ id: 'lessonSword', label: '⚔ Pelajaran PEDANG' });
    if (id === 'magnus') o.push({ id: 'library', label: '📚 Baca Buku Perpustakaan' });
    if (MASTERS[id]) o.push({ id: 'master', label: `✦ Belajar ${SKILLS[MASTERS[id].skill].name}` });
    // layanan
    if (n.innkeeper) o.push({ id: 'inn', label: '🛏 Menginap (20 koin)' });
    if (n.priest) o.push({ id: 'pray', label: '✨ Berkah Kuil' });
    if (n.smith) o.push({ id: 'shopW', label: '🛒 Toko Senjata & Baju' }, { id: 'forge', label: '🔨 Tempa Senjata' });
    if (n.brewer) o.push({ id: 'shopM', label: '🛒 Toko Sihir' }, { id: 'brew', label: '⚗ Racik Ramuan' });
    if (n.shopFood) o.push({ id: 'shopF', label: '🛒 Beli Makanan' });
    if (n.guild) o.push({ id: 'guild', label: '🛡 Guild Petualang' });
    if (id === 'aldric' && f.main >= 14) o.push({ id: 'role', label: f.role ? '👑 Ganti Jalan Hidup (100 koin)' : '👑 Pilih Jalan Hidup' });
    if (n.ship && !f.ship && f.main >= 3) o.unshift({ id: 'ship', label: '⚓ Kapal Bintang Fajar' });
    if (n.teacher === 'element') o.push({ id: 'elemInfo', label: '✦ Cek Afinitas Elemen' });
    if (r.lover && !state.spouse && n.datable) o.push({ id: 'propose', label: '💍 Lamar' });
    if (state.spouse === id) o.push({ id: 'spouse', label: '💞 Waktu Bersama Pasangan' });
    // relasi
    if (n.likes?.length) {
      if (!d[`gift_${id}`]) o.push({ id: 'gift', label: '🎁 Beri Hadiah' });
      if (n.game && !d[`play_${id}`]) o.push({ id: 'play', label: '🎮 Ajak Main' });
    }
    if (this.canDate(id)) o.push({ id: 'date', label: '♥ Ajak Kencan' });
    if (state.guild.name && !n.royal && !state.guild.members.includes(id) && r.hearts >= 4 && id !== 'rhea_npc') o.push({ id: 'recruit', label: '🛡 Ajak Gabung Guild' });
    if (f.role === 'penjahat' && !n.royal && !d[`steal_${id}`] && id !== 'rhea_npc') o.push({ id: 'steal', label: '🗡 Copet (licik)' });
    return o;
  },

  canDate(id) {
    const n = NPCS[id];
    if (!n.datable || !DATE_NPC[id]) return false;
    if (!LEADS.includes(state.active)) return false;
    const lead = HEROES[state.active];
    if (lead.gender === n.gender) return false;
    const r = rel(id);
    const level = Math.min(3, (r.dates || 0) + 1);
    if (r.dates >= 3) return false;
    const need = [3, 6, 9][level - 1];
    return r.hearts >= need && !this.daily()[`date_${id}`];
  },

  markerFor(id) {
    const n = NPCS[id];
    if (!n) return '';
    const f = state.flags;
    const tr = this.trackedTarget?.();
    if (tr?.npc === id) return '▼';
    if (n.royal && SEAL_KINGDOMS.includes(n.k) && f.main === 6 && state.seals[n.k] === 'asked' && SEAL_TASK[n.k].done()) return '★';
    if ((id === 'garret' && f.main === 4) || (id === 'kenji' && state.seals.H === 'asked' && !f.kenjiDuel)) return '★';
    if (Object.entries(state.quests).some(([qid, q]) => !q.done && this.questStep(qid)?.npc === id && ['talk', 'deliver', 'game'].includes(this.questStep(qid)?.t))) return '?';
    if (SIDE.some((q) => q.giver === id && sideAvailable(q) && !state.quests[q.id])) return '!';
    if (n.ship && !f.ship && f.main >= 3) return '⚓';
    if (this.canDate(id)) return '♥';
    return '';
  },

  async npcAction({ npc: id, id: act, item, q }) {
    const n = NPCS[id];
    const r = rel(id);
    const d = this.daily();
    const lines = n.lines || ['...'];
    switch (act) {
      case 'talk': {
        const line = lines[(state.day + (r.talks || 0)) % lines.length];
        r.talks = (r.talks || 0) + 1;
        const out = [{ who: id, text: line }];
        if (!d[`talk_${id}`]) {
          d[`talk_${id}`] = true;
          if (id === 'rhea_npc') {
            state.rheaBond = Math.min(10, state.rheaBond + 1);
            out.push({ who: id, text: state.active === 'giri' ? '(Rhea tersenyum lebar. Pipinya memerah.)' : '(Rhea melirik ke arah Giri...)' }, { who: state.active, text: `(Ikatan Rhea +1 → ${state.rheaBond}/10)` });
          } else {
            const up = addFriend(id, 3 + (state.flags.role === 'pahlawan' ? 1 : 0));
            if (up) out.push({ who: state.active, text: `(Hati ${n.name} naik! ♥ ${r.hearts}/10)` });
          }
        }
        await this.talk(out);
        break;
      }
      case 'gift':
        return this.bus.emit('giftPicker', { npc: id });
      case 'giveGift': {
        if (!removeItem(item)) return;
        d[`gift_${id}`] = true;
        const liked = n.likes?.includes(item);
        const pts = item === 'cincin' ? 15 : item === 'kalung' ? 10 : liked ? 8 : 4;
        if (id === 'rhea_npc') {
          state.rheaBond = Math.min(10, state.rheaBond + (liked ? 2 : 1));
          await this.talk([{ who: id, text: liked ? 'Untukku?! Aku akan menyimpannya selamanya!' : 'Terima kasih... hehe.' }, { who: state.active, text: `(Ikatan Rhea → ${state.rheaBond}/10)` }]);
          break;
        }
        addFriend(id, pts);
        await this.talk([{ who: id, text: liked ? `Waaah, ${ITEMS[item].name}! Aku sangat menyukainya!` : `Terima kasih atas ${ITEMS[item].name}-nya.` }, { who: state.active, text: `(Hati ${n.name}: ♥ ${r.hearts}/10)` }]);
        this.questDeliverCheck(id, item);
        break;
      }
      case 'play': {
        d[`play_${id}`] = true;
        const res = await this.playGame({ type: n.game, title: `MAIN BERSAMA ${n.name.toUpperCase()}`, npc: id });
        if (res?.success) {
          const gold = 15 * (state.flags.role === 'rakyat' ? 2 : 1);
          state.gold += gold;
          addFriend(id, 5);
          await this.talk([{ who: id, text: 'Kau hebat! Ayo main lagi besok!' }, { who: state.active, text: `(+${gold} koin, hati ${n.name}: ♥ ${r.hearts}/10)` }]);
        } else await this.talk([{ who: id, text: 'Hehe, aku menang! Coba lagi besok, ya.' }]);
        break;
      }
      case 'side': {
        const def = SIDE_BY_ID[q] || SIDE.find((qq) => qq.giver === id && sideAvailable(qq) && !state.quests[qq.id]);
        if (def) return this.acceptSide(def);
        return;
      }
      case 'request': {
        const req = npcRequest(id);
        d[`req_${id}`] = true;
        state.quests[req.id] = { step: 0, n: 0, cat: 'npc', def: req, day: state.day };
        state.tracked = { cat: 'npc', id: req.id };
        await this.talk([{ who: id, text: `Bisa bantu aku? ${req.steps[0].text}.` }, { who: state.active, text: '(Misi warga diterima & dilacak. Cek di MENU > MISI.)' }]);
        this.refreshMarkers();
        break;
      }
      case 'lessonMagic':
        return this.lesson('magic');
      case 'lessonSword':
        return this.lesson('sword');
      case 'library':
        return this.readBook();
      case 'master':
        return this.learnFromMaster(id);
      case 'exam': {
        const res = await this.playGame({ type: 'duel', title: 'UJIAN AKADEMI: DUEL LATIHAN', rounds: 5, need: 3, speed: 1 });
        if (!res?.success) return this.say('garret', 'Belum cukup! Fokus pada waktunya. Coba lagi!');
        await this.say('garret', 'LULUS! Kau benar-benar murid Akademi Solaria sekarang!');
        state.flags.main = 5;
        gainExp(80);
        await this.festivalChase();
        await this.playCutscene('Story', { id: 'invasion' });
        this.refreshWorld();
        saveGame();
        break;
      }
      case 'kenjiDuel': {
        const res = await this.playGame({ type: 'duel', title: 'DUEL MELAWAN KENJI', rounds: 6, need: 4, speed: 1.35 });
        if (!res?.success) return this.say('kenji', 'Pedangmu masih ragu. Kembalilah saat siap.');
        state.flags.kenjiDuel = true;
        addFriend('kenji', 5);
        await this.talk([{ who: 'kenji', text: 'Aku... kalah. Kau layak. Laporlah pada Kaisar Hayato.' }]);
        this.refreshMarkers();
        saveGame();
        break;
      }
      case 'seal': {
        const k = n.k;
        state.seals[k] = 'given';
        addItem(`segel${k}`);
        gainExp(100);
        await this.playCutscene('Meet', { id: `seal_${k}` });
        const cnt = SEAL_KINGDOMS.filter((kk) => state.seals[kk] === 'given').length;
        await this.talk([{ who: state.active, text: `Dapat ${ITEMS[`segel${k}`].name}! (${cnt}/4)` }]);
        if (cnt >= 4) {
          state.flags.main = 7;
          await this.talk([{ who: 'bayu', text: 'Keempat segel terkumpul! Ayo kembali ke Raja Aldric di Solaria!' }]);
        }
        this.refreshWorld();
        saveGame();
        break;
      }
      case 'inn':
        if (state.gold < 20) return this.say(id, 'Maaf, menginap 20 koin.');
        state.gold -= 20;
        return this.rest('inn');
      case 'pray': {
        healTeam(0.5, false);
        const out = [{ who: id, text: 'Semoga cahaya menyertai kalian. (HP tim yang hidup pulih 50%)' }];
        if (!hasItem('pembangkit') && !d.blessing) {
          d.blessing = true;
          addItem('pembangkit');
          out.push({ who: id, text: 'Bawalah Ramuan Pembangkit ini. Berkah kuil, satu per hari.' });
        }
        await this.talk(out);
        break;
      }
      case 'shopW':
        return this.bus.emit('openShop', { type: 'weapons', k: n.k, npc: id, title: `Toko ${n.name}`, discount: id === 'silas' && state.flags.role === 'penjahat' ? 0.25 : 0 });
      case 'shopM':
        return this.bus.emit('openShop', { type: 'magic', k: n.k, npc: id, title: `Toko Sihir ${n.name}` });
      case 'shopF':
        return this.bus.emit('openShop', { type: 'food', k: n.k, npc: id, title: `Makanan ${n.name}` });
      case 'forge':
        return this.forge(id);
      case 'brew':
        return this.brew(id);
      case 'guild':
        return this.bus.emit('openGuild');
      case 'role':
        return this.bus.emit('chooseRole', { cost: state.flags.role ? 100 : 0 });
      case 'ship': {
        state.flags.ship = true;
        await this.talk([
          { who: 'jago', text: 'Arr! Kalian murid akademi yang terkenal itu? Kapal Bintang Fajar siap mengantar kalian ke mana saja!' },
          { who: 'jago', text: 'Naik dari DERMAGA berjangkar (⚓) mana pun. Di laut, kemudikan kapal, lalu tekan AKSI dekat dermaga untuk berlabuh.' },
          { who: 'hana', text: 'Kapal sungguhan! Layarnya bergambar bintang fajar... cantik sekali.' },
          { who: 'giri', text: '(Kapal Bintang Fajar terbuka! Jelajahi Lautan Biru dan 4 pulaunya.)' },
        ]);
        saveGame();
        return;
      }
      case 'elemInfo': {
        const h = state.heroes[state.active];
        const lines = Object.entries(ELEMENTS).map(([k, E]) => `${E.name} ${h.elem?.[k] || 0}`).join(' · ');
        return this.talk([
          { who: 'rowena', text: `Afinitas ${HEROES[state.active].name}: ${lines}.` },
          { who: 'rowena', text: `Latihan mana: ${h.manaTrain || 0}/${MANA_MAX_TRAIN}. Kuil mengajarkan sihir baru di Lv 1, 3, dan 5.` },
        ]);
      }
      case 'propose':
        return this.propose(id);
      case 'spouse':
        return this.spouseTime(id);
      case 'date':
        return this.startDate(id);
      case 'recruit': {
        state.guild.members.push(id);
        await this.talk([{ who: id, text: `Bergabung dengan guild "${state.guild.name}"? Tentu saja!` }, { who: state.active, text: '(Anggota baru! Atur REKAN yang ikut bertarung di MENU > GUILD.)' }]);
        saveGame();
        break;
      }
      case 'steal': {
        d[`steal_${id}`] = true;
        const res = await this.playGame({ type: 'lockpick', title: `MENCOPET ${n.name.toUpperCase()}` });
        if (res?.success) {
          const g = Phaser.Math.Between(20, 60);
          state.gold += g;
          state.stats.pickpocket = (state.stats.pickpocket || 0) + 1;
          await this.talk([{ who: state.active, text: `(Berhasil! +${g} koin. ${n.name} tidak sadar.)` }]);
        } else {
          rel(id).xp = 0;
          rel(id).hearts = Math.max(0, rel(id).hearts - 1);
          await this.talk([{ who: id, text: 'HEI! Pencuri! Tanganmu di mana itu?!' }, { who: state.active, text: '(Ketahuan! Hati -1)' }]);
        }
        break;
      }
      default:
    }
    this.refreshMarkers();
  },

  // ================================================================== belajar skill
  async lesson(kind) {
    const id = state.active;
    const h = state.heroes[id];
    const d = this.daily();
    const key = `lesson_${kind}_${id}`;
    const curr = kind === 'magic' ? MAGIC_CURRICULUM : SWORD_CURRICULUM;
    const teacher = kind === 'magic' ? 'selene' : 'garret';
    if (d[key]) return this.say(teacher, `${HEROES[id].name} sudah ikut pelajaran ${kind === 'magic' ? 'sihir' : 'pedang'} hari ini. Ganti karakter lain, atau kembali besok!`);
    const next = curr.find((s) => !h.skills.includes(s));
    const lvl = kind === 'magic' ? h.studyMagic : h.studySword;
    const res = await this.playGame(kind === 'magic' ? { type: 'rune', title: `PELAJARAN SIHIR #${lvl + 1}`, level: lvl } : { type: 'duel', title: `PELAJARAN PEDANG #${lvl + 1}`, rounds: 4 + Math.min(3, lvl), need: 3, speed: 1 + lvl * 0.06 });
    if (!res?.success) return this.say(teacher, 'Tidak apa-apa, belajar itu proses. Coba lagi!');
    d[key] = true;
    if (kind === 'magic') h.studyMagic += 1;
    else h.studySword += 1;
    state.stats.lessons += 1;
    gainExp(30);
    const out = [];
    if (next) {
      learnSkill(id, next);
      this.countLearned();
      out.push({ who: teacher, text: `Bagus sekali! ${HEROES[id].name} mempelajari skill baru: ${SKILLS[next].name}!` }, { who: id, text: `(${SKILLS[next].desc} Atur di MENU > SKILL.)` });
    } else out.push({ who: teacher, text: 'Kau sudah menguasai semua pelajaran! Latihanmu menambah pengalaman.' });
    await this.talk(out);
    if (state.flags.main === 3 && state.stats.lessons >= 2) {
      state.flags.main = 4;
      await this.talk([{ who: 'magnus', text: 'Dua pelajaran selesai! Saatnya ujian praktik. Temui Guru Garret di lapangan latihan.' }]);
    }
    this.refreshMarkers();
    saveGame();
  },

  // ================================================================== Lapangan Latihan Mana
  async trainMana() {
    const id = state.active;
    const h = state.heroes[id];
    const d = this.daily();
    if ((h.manaTrain || 0) >= MANA_MAX_TRAIN) return this.say('rowena', `${HEROES[id].name} sudah mencapai batas latihan mana. Kolam manamu sudah luas sekali!`);
    if (d[`mana_${id}`]) return this.say('rowena', `${HEROES[id].name} sudah berlatih mana hari ini. Mana perlu istirahat. Ganti karakter atau datang besok!`);
    if (!state.flags.manaIntro) {
      state.flags.manaIntro = true;
      await this.talk([
        { who: 'rowena', text: 'Selamat datang di Lapangan Latihan Mana. Aku Prof. Rowena, penjaga delapan Kuil Elemen.' },
        { who: 'rowena', text: 'Berdiri di lingkaran ini dan ikuti irama aliran mana. Setiap latihan memperluas kolam manamu secara PERMANEN.' },
        { who: 'rowena', text: 'Lalu kunjungi kuil-kuil di sekeliling: Api, Listrik, Air, Angin, Tanah, Es, Cahaya, Bayangan. Tiap kuil mengajarkan sihir elemennya.' },
      ]);
    }
    const n = h.manaTrain || 0;
    const res = await this.playGame({ type: 'rhythm', title: `LATIHAN MANA #${n + 1}`, level: Math.min(6, Math.floor(n / 3)) });
    if (!res?.success) return this.say('rowena', 'Aliran manamu goyah. Tarik napas, lalu coba lagi.');
    d[`mana_${id}`] = true;
    h.manaTrain = n + 1;
    const st = heroStats(id);
    h.mp = st.maxMp;
    gainExp(20);
    this.fx.burst('holy', this.player.x, this.player.y - 12, 24);
    audio.sfx('levelup');
    await this.say('rowena', `Bagus! MP maksimal ${HEROES[id].name} naik permanen menjadi ${st.maxMp}. (${h.manaTrain}/${MANA_MAX_TRAIN})`);
    saveGame();
  },

  async useShrine(el) {
    const id = state.active;
    const h = state.heroes[id];
    const E = ELEMENTS[el];
    h.elem = h.elem || {};
    const lv = h.elem[el] || 0;
    const d = this.daily();
    if (lv >= ELEMENT_MAX) return this.say(id, `Aku sudah menguasai elemen ${E.name} sepenuhnya.`);
    if (!state.flags.manaIntro) return this.say('rowena', 'Kuil ini menyimpan kekuatan elemen. Latih dulu manamu di lingkaran tengah, Nak.');
    if (d[`shrine_${el}_${id}`]) return this.say(id, `Kuil ${E.name} sudah kulatih hari ini. Besok lagi!`);
    const next = E.skills[ELEMENT_TIER.findIndex((t) => t > lv)] ;
    const ok = await this.ask(id, `Kuil Elemen ${E.name} (Lv ${lv}/${ELEMENT_MAX}). Latihan butuh 15 MP. Mulai?`, ['Latihan!', 'Nanti saja']);
    if (ok !== 0) return;
    if (h.mp < 15) return this.say(id, 'MP-ku tidak cukup... minum ramuan MP dulu.');
    h.mp -= 15;
    const res = await this.playGame({ type: 'rune', title: `KUIL ${E.name.toUpperCase()} · TINGKAT ${lv + 1}`, level: lv + 1 });
    if (!res?.success) return this.say(id, 'Elemennya belum mau menurut. Coba lagi nanti.');
    d[`shrine_${el}_${id}`] = true;
    h.elem[el] = lv + 1;
    gainExp(25);
    this.fx.burst(el === 'bolt' ? 'thunder' : el, this.player.x, this.player.y - 12, 20);
    const out = [{ who: id, text: `Afinitas ${E.name} naik ke Lv ${lv + 1}! (Serangan sihir +1)` }];
    const tierIdx = ELEMENT_TIER.indexOf(lv + 1);
    if (tierIdx >= 0) {
      const sk = E.skills[tierIdx];
      if (learnSkill(id, sk)) {
        this.countLearned();
        out.push({ who: 'rowena', text: `${HEROES[id].name} mempelajari sihir ${E.name}: ${SKILLS[sk].name}!` }, { who: id, text: `(${SKILLS[sk].desc})` });
      }
    } else if (next) out.push({ who: 'rowena', text: `Sihir berikutnya (${SKILLS[next].name}) terbuka di Lv ${ELEMENT_TIER.find((t) => t > lv + 1)}.` });
    const total = Object.values(h.elem).filter((v) => v >= 1).length;
    if (total >= 8 && !state.flags[`elemAll_${id}`]) {
      state.flags[`elemAll_${id}`] = true;
      out.push({ who: 'rowena', text: 'Delapan elemen! Kau benar-benar penyihir serba bisa.' });
    }
    await this.talk(out);
    state.stats.lessons += 1;
    this.refreshMarkers();
    saveGame();
  },

  countLearned() {
    if (state.flags.main === 11) {
      state.flags.learnedAfter = (state.flags.learnedAfter || 0) + 1;
      if (state.flags.learnedAfter >= 2) {
        state.flags.main = 12;
        this.time.delayedCall(400, () => this.talk([{ who: 'hana', text: 'Aku sudah lebih kuat! Sekarang ke Morgana: hancurkan tiga segel menara penyihir!' }]));
      }
    }
  },

  async readBook() {
    const d = this.daily();
    if (d.book) return this.say('magnus', 'Satu buku sehari. Pikiran juga butuh istirahat.');
    const id = state.active;
    const h = state.heroes[id];
    const next = LIBRARY_BOOKS.find((s) => !h.skills.includes(s));
    const res = await this.playGame({ type: 'quiz', title: 'PERPUSTAKAAN AKADEMI' });
    if (!res?.success) return this.say('magnus', 'Bacalah lebih teliti, Nak.');
    d.book = true;
    gainExp(25);
    if (next) {
      learnSkill(id, next);
      this.countLearned();
      await this.talk([{ who: 'magnus', text: `${HEROES[id].name} mempelajari ${SKILLS[next].name} dari buku kuno!` }]);
    } else await this.talk([{ who: 'magnus', text: 'Kau sudah membaca semua buku sihir. +Pengalaman.' }]);
    saveGame();
  },

  async learnFromMaster(id) {
    const m = MASTERS[id];
    const r = rel(id);
    const h = state.heroes[state.active];
    if (h.skills.includes(m.skill)) return this.say(id, `${HEROES[state.active].name} sudah menguasai ${SKILLS[m.skill].name}. Coba karakter lain!`);
    if (r.hearts < m.hearts) return this.say(id, `Aku hanya mengajari teman dekat. (Butuh ♥ ${m.hearts}, sekarang ♥ ${r.hearts})`);
    const res = await this.playGame({ type: m.game, title: `BELAJAR ${SKILLS[m.skill].name.toUpperCase()}` });
    if (!res?.success) return this.say(id, 'Belum. Ulangi lagi!');
    learnSkill(state.active, m.skill);
    this.countLearned();
    await this.talk([{ who: id, text: `Sempurna! ${HEROES[state.active].name} menguasai ${SKILLS[m.skill].name}!` }]);
    saveGame();
  },

  async forge(id) {
    const h = state.heroes[state.active];
    const wp = WEAPONS[h.weapon];
    const lv = h.wlvl || 0;
    if (lv >= 5) return this.say(id, `${wp.name} sudah +5. Tidak bisa lebih kuat lagi!`);
    const cost = 60 * (lv + 1);
    const ore = (lv + 1) * 2;
    const yes = await this.ask(id, `Tempa ${wp.name} +${lv} → +${lv + 1}? Biaya: ${cost} koin + ${ore} Bijih Besi. (Punya: ${state.gold} koin, ${state.inv.bijih || 0} bijih)`, ['Tempa!', 'Nanti saja']);
    if (yes !== 0) return;
    if (state.gold < cost || !hasItem('bijih', ore)) return this.say(id, 'Koin atau bijihnya kurang.');
    const res = await this.playGame({ type: 'mash', title: 'MENEMPA SENJATA', image: 'items', frame: ITEMS.bijih.frame });
    if (!res?.success) return this.say(id, 'Logamnya mendingin terlalu cepat. Coba lagi!');
    state.gold -= cost;
    removeItem('bijih', ore);
    h.wlvl = lv + 1;
    audio.sfx('success');
    await this.say(id, `Jadi! ${wp.name} +${h.wlvl}. Serangan +3!`);
    saveGame();
  },

  async brew(id) {
    const opts = ['2 Herbal → Ramuan Merah', '2 Jamur → Ramuan Biru', '3 Herbal + 1 Kristal → Ramuan Pembangkit', 'Batal'];
    const c = await this.ask(id, `Mau meracik apa? (Herbal ${state.inv.herbal || 0}, Jamur ${state.inv.jamur || 0}, Kristal ${state.inv.kristal || 0})`, opts);
    const rec = [[{ herbal: 2 }, 'ramuanHP'], [{ jamur: 2 }, 'ramuanMP'], [{ herbal: 3, kristal: 1 }, 'pembangkit']][c];
    if (!rec) return;
    if (!Object.entries(rec[0]).every(([k, v]) => hasItem(k, v))) return this.say(id, 'Bahannya kurang.');
    const res = await this.playGame({ type: 'brew', title: `MERACIK ${ITEMS[rec[1]].name.toUpperCase()}` });
    if (!res?.success) return this.say(id, 'Ramuannya meledak. Hihi. Coba lagi!');
    Object.entries(rec[0]).forEach(([k, v]) => removeItem(k, v));
    addItem(rec[1], 1);
    await this.say(id, `Berhasil! Dapat ${ITEMS[rec[1]].name}.`);
    saveGame();
  },

  // ================================================================== kencan
  async startDate(id) {
    const n = NPCS[id];
    const r = rel(id);
    const level = (r.dates || 0) + 1;
    const sc = dateScript(id, n.name, level, HEROES[state.active].name);
    this.daily()[`date_${id}`] = true;
    if (state.active === 'giri' && state.team.includes('hana') && Math.random() < 0.5) await this.talk([{ who: 'hana', text: `...Giri. Kencan dengan ${n.name}? Hmph. Aku tidak cemburu. SAMA SEKALI tidak.` }]);
    const good = await this.playCutscene('Date', { npc: id, lead: state.active, script: sc, title: `Kencan dengan ${n.name}` });
    r.dates = level;
    state.stats.dates += 1;
    addFriend(id, (good || 0) * 4 + 2);
    if (level === 3 && good >= 2) r.lover = true;
    saveGame();
    this.refreshMarkers();
  },

  refreshDateMarker() {
    this.hanaMarker?.img?.destroy();
    if (this.hanaMarker) this.removeInteract(this.hanaMarker);
    this.hanaMarker = null;
    const i = state.hanaDates || 0;
    if (state.flags.kidnapped || state.flags.main < 3) return;
    let dd = HANA_DATES[i];
    if (i >= HANA_DATES.length) {
      // semua kencan selesai: tempat melamar Hana (setelah cerita tamat)
      if (state.spouse || state.flags.main < 14) return;
      dd = { where: 'C', title: 'Lamar Hana di Atap Akademi?' };
    }
    const s = this.hanaDateSpot(dd.where);
    const x = s[0] * T + 8;
    const y = s[1] * T + 14;
    const img = this.add.image(x, y - 8, 'items', ICON.hati).setDepth(y).setScale(1.3);
    this.tweens.add({ targets: img, y: y - 14, duration: 700, yoyo: true, repeat: -1 });
    this.hanaMarker = this.addInteract({ kind: 'hanaDate', x, y, r: 22, img, label: `Kencan Hana: ${dd.title}` });
  },

  async startHanaDate() {
    const i = state.hanaDates || 0;
    if (i >= HANA_DATES.length) return this.propose('hana');
    const dd = HANA_DATES[i];
    if (state.active !== 'giri') return this.say('hana', 'Hmm? Aku menunggu Giri di sini... (Ganti ke Giri)');
    if (!state.team.includes('hana') || !state.heroes.hana.alive) return this.say('giri', 'Hana sedang tidak bisa... nanti saja.');
    if (state.minutes < 15 * 60 || state.minutes > 23 * 60) return this.say('giri', 'Kencan paling cocok sore sampai malam (15:00-23:00).');
    const good = await this.playCutscene('Date', { npc: 'hana', lead: 'giri', hana: dd, title: dd.title });
    state.hanaDates = i + 1;
    state.hanaHearts = Math.min(10, state.hanaHearts + 1 + (good || 0));
    state.stats.dates += 1;
    this.refreshDateMarker();
    saveGame();
  },

  // ================================================================== PERNIKAHAN (satu pasangan)
  async propose(id) {
    const isHana = id === 'hana';
    const name = isHana ? 'Hana' : NPCS[id].name;
    const lead = isHana ? 'giri' : state.active;
    if (state.spouse) return this.say(state.active, 'Aku sudah menikah. Kesetiaan itu penting!');
    if (isHana && state.active !== 'giri') return this.say('hana', '(Hana menunggu Giri... ganti ke Giri.)');
    if (!isHana && NPCS[id].gender === HEROES[state.active].gender) return this.say(id, 'Hehe, kita sahabat baik saja, ya!');
    if (!hasItem('cincin')) return this.say(state.active, `Aku butuh CINCIN untuk melamar ${name}. (Beli di toko perhiasan atau tempa di pandai besi.)`);
    if (state.flags.main < 14) return this.say(state.active, 'Arcadia belum damai... lamaran harus menunggu sampai perjalanan kita selesai.');
    if (isHana ? state.hanaHearts < 8 : rel(id).hearts < 10) return this.say(id === 'hana' ? 'hana' : id, isHana ? 'Giri... aku butuh sedikit waktu lagi. (Hati Hana minimal 8)' : '(Sepertinya belum saatnya. Hati harus penuh: 10/10)');
    const ok = await this.ask(lead, `Melamar ${name}? Kau hanya bisa menikah dengan SATU orang.`, ['💍 Ya, lamar!', 'Belum siap']);
    if (ok !== 0) return;
    removeItem('cincin');
    state.spouse = id;
    state.spouseHero = lead;
    state.spouseDay = state.day;
    if (!isHana) rel(id).lover = true;
    await this.playCutscene('Story', { id: 'wedding', spouse: id, lead });
    await this.talk([
      { who: isHana ? 'hana' : id, text: isHana ? 'Giri... mulai hari ini kita keluarga. Di dunia mana pun.' : `Mulai hari ini, aku ${name}, milikmu selamanya.` },
      { who: lead, text: `(${name} kini PASANGAN HIDUPMU! Temui setiap hari untuk hadiah & bonus. Status: MENIKAH 💍)` },
    ]);
    state.stats.dates += 1;
    this.refreshDateMarker();
    this.refreshMarkers();
    saveGame();
  },

  async spouseTime(id) {
    const d = this.daily();
    if (d.spouse) return this.say(id, 'Hari ini sudah menyenangkan. Sampai jumpa di rumah, sayang~');
    d.spouse = true;
    const gifts = [['kue', 2], ['ramuanHP2', 1], ['ramuanMP', 2], ['bunga', 1], ['elixir', 1]];
    const g = gifts[state.day % gifts.length];
    addItem(g[0], g[1]);
    healTeam(1, false);
    addFriend(id, 2);
    await this.talk([
      { who: id, text: Phaser.Utils.Array.GetRandom(['Selamat datang! Aku memasak makanan kesukaanmu.', 'Jangan terlalu memaksakan diri, ya. Aku menunggumu pulang.', 'Hari ini kita jalan-jalan ke Taman Raya, yuk?', 'Aku bangga padamu. Pahlawan Arcadia... dan pasanganku.']) },
      { who: state.active, text: `(Bekal dari pasangan: ${ITEMS[g[0]].name} x${g[1]}. HP & MP tim pulih!)` },
    ]);
    saveGame();
  },

  // ================================================================== rahasia
  async pickCrown(it) {
    addItem(it.item);
    audio.sfx('success');
    this.fx.burst('holy', it.x, it.y - 10, 30);
    this.refreshSecret();
    const n = Object.values(CROWN_OF).filter((c) => state.inv[c] || state.secret.crowns.includes(c)).length;
    await this.talk([{ who: state.active, text: `${ITEMS[it.item].name}! (${n}/7 Mahkota Kuno)` }, { who: 'bayu', text: n < 7 ? 'Legenda bilang mahkota-mahkota ini harus dibawa ke altar kuno.' : 'Ketujuh mahkota lengkap! Bawa ke altar reruntuhan barat laut Solaria!' }]);
    if (!state.secret.hints.includes('h_altar') && n >= 2) this.gainHint('h_altar');
    saveGame();
  },

  async useAltar() {
    const sec = state.secret;
    Object.values(CROWN_OF).forEach((c) => {
      if (state.inv[c] && !sec.crowns.includes(c)) {
        removeItem(c);
        sec.crowns.push(c);
      }
    });
    const n = sec.crowns.length;
    if (n < 7) return this.say(state.active, `Altar kuno dengan tujuh lubang mahkota. Terpasang: ${n}/7. (Petunjuk mahkota didapat dari obrolan warga.)`);
    if (!state.flags.ending1) return this.say(state.active, 'Ketujuh mahkota bersinar... tapi altar menunggu sesuatu. Mungkin setelah Arcadia benar-benar damai?');
    if (state.flags.secretSeen) return this.say(state.active, 'Altar tujuh mahkota bersinar lembut. Rahasia Arcadia sudah terungkap.');
    state.flags.secretSeen = true;
    markEnding(3);
    saveGame();
    await this.playCutscene('Ending', { ending: 3 });
    saveGame();
  },

  async pickDragonEgg() {
    state.secret.egg = 'egg';
    state.secret.eggNights = 0;
    addItem('telurNaga');
    this.refreshSecret();
    await this.talk([{ who: state.active, text: 'Telur naga! Hangat... dan bergerak sedikit.' }, { who: 'erine', text: 'Kita harus menjaganya tetap hangat. Tidurlah di penginapan atau api unggun 3 malam!' }]);
    saveGame();
  },

  async pullSword() {
    if (state.secret.sword) return this.say(state.active, 'Batu tempat Excalion dulu tertancap.');
    if (!state.secret.hints.includes('h_sword')) return this.say(state.active, 'Sebuah pedang bercahaya tertancap di batu... tidak bergeming sedikit pun.');
    const h = state.heroes[state.active];
    if (h.lvl < 15) return this.say(state.active, `Pedangnya tidak bergeming. ${HEROES[state.active].name} belum cukup kuat. (Butuh Level 15, sekarang Lv${h.lvl})`);
    const res = await this.playGame({ type: 'mash', title: 'CABUT PEDANG LEGENDA', power: 4, time: 8 });
    if (!res?.success) return this.say(state.active, 'Hampir! Coba lagi!');
    state.secret.sword = true;
    state.weaponsOwned.push('excalion');
    h.weapon = 'excalion';
    learnSkill(state.active, 'pedang_legenda');
    this.swordStone.img.setTexture('crown_altar').setScale(0.5);
    audio.sfx('revive');
    this.cameras.main.flash(500, 255, 250, 200);
    await this.talk([{ who: state.active, text: 'EXCALION! Pedang legenda tercabut!' }, { who: state.active, text: '(Senjata Excalion dipasang. Skill CAHAYA EXCALION dipelajari!)' }]);
    saveGame();
  },

  async pickMemory(it) {
    state.flags[`got_${it.item}`] = true;
    addItem(it.item);
    state.rheaBond = Math.min(10, state.rheaBond + 2);
    this.refreshSecret();
    const txt = it.item === 'kenangan1' ? 'Pita yang dulu Rhea pakai di Akademi... Wren bilang Rhea menangis saat meninggalkannya.' : 'Surat Rhea: "Aku ingin punya teman sungguhan. Bukan karena perintah Ibu..."';
    await this.talk([{ who: 'hana', text: txt }, { who: 'hana', text: `(Ikatan Rhea +2 → ${state.rheaBond}/10)` }]);
    saveGame();
  },

  // ================================================================== easter egg
  async triggerEgg(eg) {
    if (!state.eggs.includes(eg.id)) state.eggs.push(eg.id);
    this.questVisit({ egg: eg.id });
    if (eg.kind === 'jumpscare') {
      if (!isNight()) return this.say(state.active, 'Rumah kosong yang berdebu. Siang hari terasa biasa saja...');
      await this.talk(eg.lines.map((t) => ({ who: state.active, text: t })));
      this.bus.emit('jumpscare');
      return;
    }
    if (eg.kind === 'rickroll') {
      await this.talk(eg.lines.map((t) => ({ who: state.active, text: t })));
      return this.playCutscene('Rickroll');
    }
    if (eg.kind === 'meme') return this.bus.emit('showMeme', eg);
    if (eg.kind === 'tiktok') {
      await this.talk(eg.lines.map((t) => ({ who: state.active, text: t })));
      return this.bus.emit('showTiktok', TIKTOK);
    }
    if (eg.kind === 'fountain') {
      const d = this.daily();
      d.fountain = (d.fountain || 0) + 1;
      if (d.fountain >= 7 && !d.fountainPaid) {
        d.fountainPaid = true;
        state.gold += 77;
        audio.sfx('coin');
        return this.say(state.active, 'Air mancur bersinar! Koin-koin muncrat keluar... +77 koin! (Rahasia: ketuk 7 kali)');
      }
      return this.say(state.active, `${eg.lines[0]} (Kau melempar pandangan penuh harap... ${d.fountain}x)`);
    }
    return this.talk(eg.lines.map((t, i) => ({ who: eg.kind === 'throne' && i === 2 ? 'aldric' : state.active, text: t })));
  },

  // ================================================================== barang
  itemDef(id) {
    return ITEMS[id];
  },

  async applyItem(id) {
    const it = ITEMS[id];
    if (!it || !hasItem(id)) return;
    const h = state.heroes[state.active];
    const st = heroStats(state.active);
    if (it.revive) {
      const down = state.team.filter((x) => !state.heroes[x].alive);
      if (!down.length) return this.bus.emit('toast', 'Tidak ada teman yang gugur.');
      const who = down.length === 1 ? down[0] : down[await this.ask(state.active, 'Hidupkan siapa?', down.map((x) => HEROES[x].name))];
      if (!who) return;
      removeItem(id);
      state.heroes[who].alive = true;
      state.heroes[who].hp = Math.round(heroStats(who).maxHp * it.revive);
      audio.sfx('revive');
      this.fx.burst('holy', this.player.x, this.player.y - 12, 30);
      return this.bus.emit('toast', `${HEROES[who].name} hidup kembali!`);
    }
    if (it.full) {
      removeItem(id);
      healTeam(1, false);
      audio.sfx('heal');
      return this.bus.emit('toast', 'Seluruh tim pulih sepenuhnya!');
    }
    if (it.hp || it.mp) {
      if (!h.alive) return this.bus.emit('toast', 'Karakter aktif sedang gugur.');
      if (h.hp >= st.maxHp && (!it.mp || h.mp >= st.maxMp)) return this.bus.emit('toast', 'HP sudah penuh.');
      removeItem(id);
      if (it.hp) h.hp = Math.min(st.maxHp, h.hp + it.hp);
      if (it.mp) h.mp = Math.min(st.maxMp, h.mp + it.mp);
      audio.sfx('heal', 0.6);
      this.fx.burst('heal', this.player.x, this.player.y - 12, 14);
      return this.bus.emit('toast', `${it.name}: ${it.hp ? `+${it.hp} HP ` : ''}${it.mp ? `+${it.mp} MP` : ''}`);
    }
    this.bus.emit('toast', it.desc);
  },

  decree() {
    if (state.flags.role !== 'raja') return;
    const d = this.daily();
    if (d.decree) return this.bus.emit('toast', 'Titah sudah diberikan hari ini.');
    d.decree = true;
    this.combat.buff.atk = this.time.now + 60000;
    this.combat.buff.atkPow = 0.25;
    this.combat.buff.def = this.time.now + 60000;
    this.combat.buff.defPow = 0.25;
    audio.sfx('gong');
    this.bus.emit('banner', { title: 'TITAH RAJA!', sub: 'Serangan & pertahanan tim +25% selama 60 detik', color: '#ffd23f' });
  },

  // ================================================================== mesin misi (sampingan, warga, guild)
  questDef(id) {
    const q = state.quests[id];
    if (!q) return null;
    return q.def || SIDE_BY_ID[id];
  },

  questStep(id) {
    const q = state.quests[id];
    const def = this.questDef(id);
    if (!q || !def || q.done) return null;
    return def.steps[q.step];
  },

  async acceptSide(def) {
    state.quests[def.id] = { step: 0, n: 0, cat: def.cat };
    if (def.steps[0].t === 'deliver' && def.steps[0].give) addItem(def.steps[0].item, 1);
    state.tracked = { cat: def.cat, id: def.id };
    await this.talk([{ who: def.giver, text: `${def.title}: ${def.steps[0].text}.` }, { who: state.active, text: `(Misi diterima & dilacak. Hadiah: ${rewardText(def.reward)})` }]);
    this.checkQuestAuto(def.id);
    this.refreshMarkers();
    saveGame();
  },

  // bicara dengan NPC yang menjadi target langkah misi
  async questTalkTo(npcId) {
    for (const [qid, q] of Object.entries(state.quests)) {
      const s = this.questStep(qid);
      if (!s || s.npc !== npcId) continue;
      if (s.t === 'talk') {
        await this.advanceQuest(qid);
        return true;
      }
      if (s.t === 'deliver') {
        if (!hasItem(s.item)) {
          await this.say(npcId, `Kau belum membawa ${ITEMS[s.item].name}...`);
          return false;
        }
        removeItem(s.item);
        await this.say(npcId, `Wah, ${ITEMS[s.item].name}! Terima kasih banyak!`);
        await this.advanceQuest(qid);
        return true;
      }
      if (s.t === 'game') {
        const res = await this.playGame({ ...s.game, npc: npcId });
        if (!res?.success) {
          await this.say(npcId, 'Hampir! Coba lagi kapan-kapan.');
          return true;
        }
        await this.advanceQuest(qid);
        return true;
      }
      if (s.t === 'collect' && hasItem(s.item, s.n)) {
        removeItem(s.item, s.n);
        await this.advanceQuest(qid);
        return true;
      }
    }
    return false;
  },

  questDeliverCheck() {},

  questVisit(o) {
    Object.keys(state.quests).forEach((qid) => {
      const s = this.questStep(qid);
      if (!s || s.t !== 'visit') return;
      if ((o.room && s.room === o.room) || (o.egg && s.egg === o.egg)) this.advanceQuest(qid);
    });
  },

  onKillQuest(e) {
    Object.keys(state.quests).forEach((qid) => {
      const s = this.questStep(qid);
      if (!s || s.t !== 'kill' || s.mon !== e.type) return;
      const q = state.quests[qid];
      q.n = (q.n || 0) + 1;
      if (q.n >= s.n) this.advanceQuest(qid);
      else if (q.n % 2 === 0 || q.n === s.n - 1) this.bus.emit('toast', `${this.questDef(qid).title}: ${q.n}/${s.n}`);
    });
  },

  // langkah collect/count yang otomatis terpenuhi
  checkQuestAuto(qid) {
    const s = this.questStep(qid);
    if (!s) return;
    if (s.t === 'count' && countStat(s.stat) >= s.n) this.advanceQuest(qid);
  },

  async advanceQuest(qid) {
    const q = state.quests[qid];
    const def = this.questDef(qid);
    if (!q || !def || q.done) return;
    q.step += 1;
    q.n = 0;
    if (q.step >= def.steps.length) {
      q.done = true;
      await this.giveReward(def);
    } else {
      const s = def.steps[q.step];
      this.bus.emit('toast', `${def.title}: ${s.text}`);
      this.checkQuestAuto(qid);
    }
    this.refreshMarkers();
    saveGame();
  },

  async giveReward(def) {
    const r = def.reward || {};
    let gold = r.gold || 0;
    if (def.cat === 'guild' && state.flags.role === 'petualang') gold = Math.round(gold * 1.5);
    state.gold += gold;
    if (r.item) addItem(r.item[0], r.item[1]);
    if (r.key) addItem(r.key, 1);
    if (r.outfit && !state.outfitsOwned.includes(r.outfit)) state.outfitsOwned.push(r.outfit);
    if (r.gp) state.guild.gp += r.gp;
    if (r.hearts) Object.entries(r.hearts).forEach(([id, n]) => addFriend(id, n * 5));
    if (r.hint) this.gainHint(r.hint);
    (r.hints || []).forEach((h) => this.gainHint(h));
    gainExp(40 + Math.round(gold / 3));
    audio.sfx('success');
    this.bus.emit('banner', { title: 'MISI SELESAI!', sub: `${def.title} · ${rewardText({ ...r, gold })}`, color: '#3fd47a' });
    if (state.tracked.id === def.id) state.tracked = { cat: 'main', id: 'main' };
  },

  acceptBounty(b) {
    if (!state.guild.joined) return this.bus.emit('toast', 'Daftar dulu di Guild Petualang (Solaria)!');
    const id = `g_${state.day}_${b.id}`;
    if (state.quests[id]) return;
    state.quests[id] = { step: 0, n: 0, cat: 'guild', def: { ...b, id }, day: state.day };
    state.tracked = { cat: 'guild', id };
    this.bus.emit('toast', `Buruan diterima: ${b.title}`);
    saveGame();
  },

  // ================================================================== target panah petunjuk
  trackedTarget() {
    const tr = state.tracked;
    if (!tr || tr.cat === 'main') {
      const o = mainObjective();
      return o.target;
    }
    const s = this.questStep(tr.id);
    if (!s) return null;
    if (s.npc) return { npc: s.npc };
    if (s.room) return { door: s.room };
    if (s.egg) {
      const eg = EGGS.find((e) => e.id === s.egg);
      if (eg.where.room) return { door: eg.where.room };
      return { pos: [eg.where.x, eg.where.y] };
    }
    if (s.t === 'kill') {
      const k = this.questDef(tr.id).k;
      const zones = this.zones.filter((z) => z.types.includes(s.mon) && !z.room);
      if (zones.length) {
        const best = zones.reduce((a, b) => (Phaser.Math.Distance.Between(this.player.x, this.player.y, a.x * T, a.y * T) < Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x * T, b.y * T) ? a : b));
        return { pos: [best.x, best.y] };
      }
      return k && REGIONS[k] ? { pos: [Math.round((REGIONS[k].x0 + REGIONS[k].x1) / 2), Math.round((REGIONS[k].y0 + REGIONS[k].y1) / 2)] } : null;
    }
    return null;
  },

  // posisi tile dari target (untuk panah & jarak). Mengembalikan {x,y} tile atau null
  targetTile(tg) {
    if (!tg) return null;
    if (tg.spot) {
      const s = SPOTS[tg.spot];
      return s ? { x: s[0], y: s[1] + (tg.dy || 0) } : null;
    }
    if (tg.pos) return { x: tg.pos[0], y: tg.pos[1] };
    if (tg.fort) {
      const f = FORTS.find((ff) => ff.id === tg.fort);
      return { x: f.x, y: f.y };
    }
    if (tg.door) {
      if (this.room === tg.door) return null;
      const d = DOORS.find((dd) => dd.room === tg.door);
      return d ? { x: d.x, y: d.y + 1 } : null;
    }
    if (tg.npc) {
      const s = this.npcSprite(tg.npc);
      if (!s) return null;
      return { x: Math.floor(s.x / T), y: Math.floor(s.y / T) };
    }
    return null;
  },
};

export { HINT_CROWN, OUT_W, HOMES, KNAME, guildRank, makeBounties, CHESTS };
