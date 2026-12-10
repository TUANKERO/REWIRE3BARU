import Phaser from 'phaser';
import { MAP, TILE_CHARS, SOLID_CHARS, OUT_W, OUT_H, MAP_W, MAP_H, DOORS, ROOMS, OBJS, SPOTS, HOMES, SIGNS, BARRIERS, CHESTS, FORTS, CELL, CELLS_X, CELL_REGION, REGIONS, STAIRS, PORTS, regionAt, roomAt } from '../data/map.js';
import { EL_COLOR } from '../fx.js';
import { state, saveGame, heroStats, aliveTeam, markCell, isNight, healTeam, teamLevel } from '../state.js';
import { NPCS, HEROES, npcTexture } from '../data/characters.js';
import { textureFor } from '../data/items.js';
import { EGGS } from '../data/eggs.js';
import { controls } from '../controls.js';
import { audio } from '../audio.js';
import { FX } from '../fx.js';
import { Combat, allyPower } from '../combat.js';
import { DIR_FRAME } from './BootScene.js';
import { StoryMixin } from '../world/story.js';
import { SpawnMixin } from '../world/spawns.js';

export const T = 16;
const SPEED = 92;
const TICK_MS = 500; // 1 detik nyata = 2 menit game -> 1 hari = 12 menit
export const TILE_INDEX = Object.fromEntries([...TILE_CHARS].map((c, i) => [c, i]));
const FLY_OVER = '~$%TEPLRQUGoOIBM?*|';
const KMUSIC = Object.fromEntries(Object.entries(REGIONS).map(([k, r]) => [k, r.music]));
export const ELEM_NAME = { fire: 'Api', bolt: 'Listrik', water: 'Air', wind: 'Angin', earth: 'Tanah', ice: 'Es', holy: 'Cahaya', dark: 'Bayangan' };
const WATER = '~ö';

export const cx1 = (p) => p.x * T + 8;
export const bottom = (p) => p.y * T + 15;

export default class WorldScene extends Phaser.Scene {
  constructor() {
    super('World');
  }

  create() {
    this.bus = this.game.events;
    this.busy = false;
    this.warping = false;
    this.room = null;
    this.facing = state.facing || 'down';
    this.interactables = [];
    this.npcs = [];
    this.listeners = [];
    this.clockAcc = 0;
    this.nearInteract = null;
    this.waveBattle = null;

    // ---------------- peta
    const data = MAP.map((row) => [...row].map((c) => TILE_INDEX[c] ?? 0));
    const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
    const tileset = map.addTilesetImage('tiles', 'tiles', T, T, 0, 0);
    this.layer = map.createLayer(0, tileset, 0, 0).setDepth(0);
    this.layer.setCollision([...SOLID_CHARS].map((c) => TILE_INDEX[c]));
    this.tmap = map;
    this.physics.world.setBounds(0, 0, MAP_W * T, MAP_H * T);
    this.fx = new FX(this);

    // ---------------- pemain
    const p = this.physics.add.sprite(0, 0, textureFor(state.active, state.heroes[state.active].outfit), 0).setOrigin(0.5, 0.94);
    p.body.setSize(12, 8).setOffset(10, 22);
    p.setCollideWorldBounds(true);
    this.player = p;
    this.shadow = this.add.image(0, 0, 'shadow').setVisible(false);
    this.flyIdx = new Set([...FLY_OVER].map((c) => TILE_INDEX[c]));
    this.physics.add.collider(p, this.layer, null, (pl, tile) => !(state.flying && this.flyIdx.has(tile.index)));
    this.combat = new Combat(this, {
      onKill: (e) => this.onEnemyKilled(e),
      onHeroDown: (id) => this.onHeroDown(id),
      onRevive: (id) => this.bus.emit('toast', `${HEROES[id].name} bangkit kembali!`),
      canStand: (x, y) => this.canStand(x, y),
      invulnerable: () => this.busy || this.warping || controls.blocked || state.sailing,
      frozen: () => this.busy || controls.blocked,
      playerHidden: () => this.busy,
      onTransform: () => this.refreshPlayerTexture(),
    });
    this.statics = this.physics.add.staticGroup();
    this.physics.add.collider(p, this.statics);

    // ---------------- isi dunia
    this.buildObjects();
    this.buildNPCs();
    this.initSpawns();
    this.refreshWorld();

    // ---------------- kamera & tampilan
    const cam = this.cameras.main;
    cam.startFollow(p, true, 0.15, 0.15);
    cam.setZoom(this.calcZoom());
    cam.setBackgroundColor('#0c0a12');
    this.nightOverlay = this.add.rectangle(0, 0, 10, 10, 0x0a0a30, 0).setOrigin(0).setScrollFactor(0).setDepth(19000);
    this.roomMask = this.add.graphics().setDepth(20000);
    this.scale.on('resize', this.onResize, this);
    this.onResize();

    // ---------------- input
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    // ---------------- perintah dari UI
    this.listen('attack', () => this.attack());
    this.listen('action', () => this.doAction());
    this.listen('skill', (i) => this.castSlot(i));
    this.listen('switchHero', (id) => this.switchHero(id));
    this.listen('cycleHero', () => this.cycleHero());
    this.listen('quickPotion', () => this.quickPotion());
    this.listen('toggleFly', () => this.toggleFly());
    this.listen('npcAction', (a) => this.npcAction(a));
    this.listen('fastTravel', (id) => this.fastTravel(id));
    this.listen('refreshPlayer', () => this.refreshPlayerTexture());
    this.listen('refreshWorld', () => this.refreshWorld());
    this.listen('setCompanion', () => this.refreshAllies());
    this.listen('useItem', (id) => this.useItem(id));
    this.listen('decree', () => this.decree());
    this.events.once('shutdown', () => this.cleanup());

    this.time.addEvent({ delay: 5000, loop: true, callback: () => this.tryGossip() });
    this.time.addEvent({ delay: 30000, loop: true, callback: () => saveGame() });

    // ---------------- posisi awal
    this.placeAt(state.pos, this.facing);
    this.scene.launch('UI');
    this.scene.bringToTop('UI');
    this.updateMusic();
    this.time.delayedCall(300, () => this.afterLoad());
  }

  listen(ev, fn) {
    this.bus.on(ev, fn, this);
    this.listeners.push([ev, fn]);
  }

  cleanup() {
    this.listeners.forEach(([ev, fn]) => this.bus.off(ev, fn, this));
    this.listeners = [];
    this.scale.off('resize', this.onResize, this);
  }

  calcZoom() {
    const { width, height } = this.scale;
    return Phaser.Math.Clamp(Math.round((Math.min(height / 190, width / 330)) * 2) / 2, 1.5, 4);
  }

  onResize() {
    const cam = this.cameras.main;
    cam.setZoom(this.calcZoom());
    this.nightOverlay.setSize(this.scale.width / cam.zoom + 40, this.scale.height / cam.zoom + 40);
    this.applyRoomView();
  }

  // ------------------------------------------------------------------ dunia: objek
  addInteract(o) {
    this.interactables.push(o);
    return o;
  }

  removeInteract(o) {
    this.interactables = this.interactables.filter((i) => i !== o);
  }

  image(key, x, y, frame) {
    return this.add.image(x, y, key, frame).setOrigin(0.5, 1).setDepth(y);
  }

  solidAt(x, y, w, h) {
    const b = this.statics.create(x, y, '__DEFAULT').setVisible(false);
    b.setDisplaySize(w, h);
    b.refreshBody();
    return b;
  }

  buildObjects() {
    // papan nama bangunan
    SIGNS.forEach((s) => {
      const t = this.add
        .text(s.x * T + 8, s.y * T, s.text, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '7px', color: '#fff8e0', backgroundColor: '#3a2410ee', padding: { x: 3, y: 1 }, resolution: 4 })
        .setOrigin(0.5, 1)
        .setDepth(9990);
      t.setStroke('#1b1624', 1);
    });
    OBJS.forEach((o) => {
      const x = o.x * T + 8;
      const y = o.y * T + 15;
      switch (o.kind) {
        case 'waystone': {
          const img = this.image(state.waystones[o.id] ? 'waystone_on' : 'waystone_off', x, y);
          this.solidAt(x, y - 4, 16, 8);
          this.addInteract({ kind: 'waystone', id: o.id, k: o.k, x, y, r: 22, img, label: 'Batu Teleportasi' });
          break;
        }
        case 'lamp':
          this.image('lamp', x, y);
          this.solidAt(x, y - 2, 6, 4);
          break;
        case 'stall': {
          this.image(o.img, x, y + 4);
          this.solidAt(x, y - 4, 38, 12);
          const kinds = { stall0: 'food', stall1: 'jewel' };
          this.addInteract({ kind: 'stall', shop: kinds[o.id.split('_')[0]] || 'food', k: o.k, x, y: y + 6, r: 24, label: o.id.startsWith('stall0') ? 'Lapak Makanan' : 'Lapak Perhiasan' });
          break;
        }
        case 'board': {
          this.image('board', x, y);
          this.solidAt(x, y - 4, 28, 8);
          this.addInteract({ kind: 'board', k: o.k, x, y: y + 4, r: 24, label: 'Papan Buruan Guild' });
          break;
        }
        case 'campfire': {
          const c = this.add.sprite(x, y, 'campfire').setOrigin(0.5, 1).setDepth(y).play('campfire_anim');
          this.solidAt(x, y - 4, 12, 8);
          this.addInteract({ kind: 'campfire', x, y: y + 4, r: 26, img: c, label: 'Istirahat di api unggun' });
          break;
        }
        case 'tent':
          this.image('tent', x, y);
          this.solidAt(x, y - 8, 28, 14);
          break;
        case 'cart':
          this.image('cart', x, y);
          this.solidAt(x, y - 8, 42, 14);
          this.addInteract({ kind: 'stall', shop: 'weapons', k: 'W', x, y: y + 4, r: 28, label: 'Gerobak Tina' });
          break;
        case 'crown_altar': {
          const img = this.image('crown_altar', x, y);
          this.solidAt(x, y - 6, 36, 12);
          this.addInteract({ kind: 'altar', x, y: y + 4, r: 26, img, label: 'Altar Tujuh Mahkota' });
          break;
        }
        case 'sword_stone': {
          const img = this.image('sword_stone', x, y);
          this.solidAt(x, y - 4, 20, 8);
          this.swordStone = this.addInteract({ kind: 'sword', x, y: y + 4, r: 24, img, label: 'Pedang dalam Batu' });
          break;
        }
        case 'fort_flag': {
          const img = this.image(state.forts[o.id] ? 'flag_ally' : 'flag_enemy', x, y);
          this.solidAt(x, y - 4, 8, 6);
          const f = FORTS.find((ff) => ff.id === o.id);
          this.addInteract({ kind: 'fort', id: o.id, x, y: y + 4, r: 26, img, label: f.name, fort: f });
          break;
        }
        case 'clock_tower':
          this.image('clock_tower', x, y + 8);
          this.solidAt(x, y - 6, 34, 16);
          this.addInteract({ kind: 'clock', x, y: y + 12, r: 26, label: 'Menara Jam Akademi' });
          break;
        case 'lighthouse':
          this.image('lighthouse', x, y);
          this.solidAt(x, y - 6, 18, 12);
          break;
        case 'shrine': {
          const img = this.image('shrine', x, y).setTint(EL_COLOR[o.el] || 0xffffff);
          const glow = this.add.image(x, y - 26, 'fx_soft').setTint(EL_COLOR[o.el] || 0xffffff).setBlendMode('ADD').setScale(2.2).setDepth(y + 1);
          this.tweens.add({ targets: glow, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });
          this.solidAt(x, y - 4, 18, 8);
          this.addInteract({ kind: 'shrine', el: o.el, x, y: y + 4, r: 22, img, label: `Kuil Elemen ${ELEM_NAME[o.el]}` });
          break;
        }
        case 'mana_circle': {
          const img = this.add.image(x, y - 4, 'magic_circle').setDepth(2).setTint(0x9ae8ff).setAlpha(0.8);
          this.tweens.add({ targets: img, angle: 360, duration: 9000, repeat: -1 });
          this.addInteract({ kind: 'mana', x, y: y - 4, r: 26, img, label: 'Lingkaran Latihan Mana' });
          break;
        }
        case 'port': {
          const g = this.add.graphics().setDepth(y);
          g.fillStyle(0x6b4428, 1).fillRect(x - 1, y - 18, 3, 18);
          g.fillStyle(0x2a5bb8, 1).fillRect(x - 9, y - 22, 18, 9);
          this.add.text(x, y - 18, '⚓', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', resolution: 4 }).setOrigin(0.5).setDepth(y + 1);
          const pp = PORTS.find((q) => q.id === o.id);
          this.addInteract({ kind: 'port', id: o.id, port: pp, x, y: y + 4, r: 24, label: `${pp.name}: Naik Kapal` });
          break;
        }
        case 'tower_seal': {
          const img = this.add.image(x, y - 6, 'magic_circle').setDepth(2).setScale(0.6).setTint(0xb060e0);
          this.tweens.add({ targets: img, angle: 360, duration: 6000, repeat: -1 });
          this.addInteract({ kind: 'tower', id: o.id, x, y, r: 26, img, label: 'Segel Menara Penyihir' });
          break;
        }
        default:
      }
    });
    // peti harta
    CHESTS.forEach((c) => {
      const x = c.x * T + 8;
      const y = c.y * T + 15;
      const img = this.add.sprite(x, y, 'chest', state.chests[c.id] ? 1 : 0).setOrigin(0.5, 1).setDepth(y);
      this.solidAt(x, y - 4, 14, 8);
      this.addInteract({ kind: 'chest', id: c.id, chest: c, x, y: y + 4, r: 20, img, label: 'Peti Harta' });
    });
    // easter egg
    EGGS.forEach((eg) => {
      let tx;
      let ty;
      if (eg.where.room) {
        const r = ROOMS[eg.where.room];
        tx = r.x + eg.where.dx;
        ty = r.y + eg.where.dy;
      } else {
        tx = eg.where.x;
        ty = eg.where.y;
      }
      const x = tx * T + 8;
      const y = ty * T + 15;
      let img = null;
      if (eg.kind === 'statue') this.layer.putTileAt(TILE_INDEX[']'], tx, ty).setCollision(true);
      else if (eg.img && eg.kind !== 'rickroll') {
        img = this.image(eg.img, x, y);
        if (eg.kind === 'meme') img.setScale(0.5);
        if (eg.kind === 'truck') this.solidAt(x, y - 8, 56, 14);
        else this.solidAt(x, y - 3, 12, 6);
      } else if (eg.kind === 'rickroll') {
        img = this.add.rectangle(x, y - 6, 12, 10, 0x8a5a2a).setStrokeStyle(1, 0xffd23f).setDepth(y);
        this.solidAt(x, y - 4, 12, 8);
      }
      this.addInteract({ kind: 'egg', id: eg.id, egg: eg, x, y: y + 4, r: eg.kind === 'truck' ? 34 : 22, img, label: eg.title });
    });
    // penghalang cerita
    this.barriers = BARRIERS.map((b) => {
      const x = b.x * T;
      const y = b.y * T;
      const w = b.w * T;
      const h = b.h * T;
      const g = this.add.graphics().setDepth(y + h / 2);
      if (b.kind === 'draknor') {
        g.fillStyle(0x2a2228, 1).fillRect(x - w / 2, y - h / 2, w, h);
        g.fillStyle(0x5a4a54, 1);
        for (let i = 0; i < (b.o === 'v' ? h : w); i += 6) {
          if (b.o === 'v') g.fillRect(x - w / 2, y - h / 2 + i, w, 2);
          else g.fillRect(x - w / 2 + i, y - h / 2, 2, h);
        }
        g.fillStyle(0xff2a2a, 1).fillCircle(x, y, 3);
      } else {
        g.fillStyle(0x6a2a8a, 0.75).fillRect(x - w / 2, y - h / 2, w, h);
        this.tweens.add({ targets: g, alpha: 0.45, duration: 1200, yoyo: true, repeat: -1 });
      }
      const body = this.solidAt(x, y, w, h);
      const it = this.addInteract({ kind: 'barrier', b, x, y: y + h / 2, r: Math.max(w, h) / 2 + 18, label: b.kind === 'draknor' ? 'Gerbang Draknor' : 'Kabut Sihir Morgana' });
      return { b, g, body, it };
    });
  }

  // ------------------------------------------------------------------ NPC
  buildNPCs() {
    Object.values(NPCS).forEach((n) => {
      const key = `${n.k}:${n.home}`;
      let pos = HOMES[key];
      if (!pos) pos = HOMES[`${n.k}:plaza`] || HOMES['S:plaza'];
      const tex = npcTexture(n.id);
      const spr = this.physics.add.sprite(pos[0] * T + 8, pos[1] * T + 15, tex, 0).setOrigin(0.5, 0.94);
      spr.body.setSize(12, 8).setOffset(10, 22);
      spr.setImmovable(true);
      spr.npcId = n.id;
      spr.home = { x: pos[0] * T + 8, y: pos[1] * T + 15 };
      spr.tex = tex;
      spr.pauseUntil = 0;
      spr.walk = null;
      spr.indoor = pos[0] >= OUT_W;
      this.physics.add.collider(spr, this.layer);
      this.physics.add.collider(this.player, spr);
      spr.marker = this.add.text(spr.x, spr.y - 34, '', { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '10px', color: '#ffd23f', stroke: '#1b1624', strokeThickness: 3, resolution: 3 }).setOrigin(0.5).setDepth(9995);
      this.npcs.push(spr);
      spr.it = this.addInteract({ kind: 'npc', id: n.id, spr, x: spr.x, y: spr.y, r: 22, label: n.name });
    });
  }

  npcSprite(id) {
    return this.npcs.find((s) => s.npcId === id);
  }

  // NPC yang muncul/tersembunyi tergantung cerita
  npcVisible(id) {
    const f = state.flags;
    if (id === 'malgrave') return f.main <= 9;
    if (id === 'vex') return f.main <= 9;
    if (id === 'morgath') return !f.morgathBeaten;
    if (id === 'rhea_npc') return f.main >= 2 && f.main <= 10;
    return true;
  }

  npcHomeFor(id) {
    const f = state.flags;
    if (id === 'aria' && f.main <= 1) return [SPOTS.arrival[0] + 3, SPOTS.arrival[1] - 2];
    if (id === 'rhea_npc') return HOMES['C:classC'];
    return null;
  }

  updateNPCs(time) {
    const cam = this.cameras.main;
    const cxp = cam.midPoint.x;
    const cyp = cam.midPoint.y;
    this.npcs.forEach((s) => {
      if (!s.visible) return;
      const near = Math.abs(s.x - cxp) < 420 && Math.abs(s.y - cyp) < 300;
      s.marker.setPosition(s.x, s.y - 34);
      s.it.x = s.x;
      s.it.y = s.y;
      s.setDepth(s.y);
      if (!near || this.busy) {
        s.body.setVelocity(0, 0);
        s.anims.stop();
        return;
      }
      if (time < s.pauseUntil) {
        s.body.setVelocity(0, 0);
        s.anims.stop();
        return;
      }
      if (!s.walk || time > s.walk.until) {
        const back = Phaser.Math.Distance.Between(s.x, s.y, s.home.x, s.home.y) > (s.indoor ? 20 : 40);
        const go = back || Math.random() < 0.4;
        const a = back ? Phaser.Math.Angle.Between(s.x, s.y, s.home.x, s.home.y) : Phaser.Math.Between(0, 3) * (Math.PI / 2);
        s.walk = { until: time + 900 + Math.random() * 1800, vx: go ? Math.round(Math.cos(a) * 26) : 0, vy: go ? Math.round(Math.sin(a) * 26) : 0 };
      }
      s.body.setVelocity(s.walk.vx, s.walk.vy);
      if (s.walk.vx || s.walk.vy) {
        const dir = Math.abs(s.walk.vx) > Math.abs(s.walk.vy) ? (s.walk.vx < 0 ? 'left' : 'right') : s.walk.vy < 0 ? 'up' : 'down';
        s.anims.play(`${s.tex}_walk_${dir}`, true);
      } else {
        s.anims.stop();
        s.setFrame(DIR_FRAME.down);
      }
    });
  }

  faceNpc(spr) {
    const dx = this.player.x - spr.x;
    const dy = this.player.y - spr.y;
    spr.anims.stop();
    spr.setFrame(DIR_FRAME[Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down']);
    spr.pauseUntil = this.time.now + 6000;
    spr.body.setVelocity(0, 0);
  }

  // sinkronkan tampilan dunia dengan state (setelah cerita berubah, muat game, dll.)
  refreshWorld() {
    this.npcs.forEach((s) => {
      const v = this.npcVisible(s.npcId);
      s.setVisible(v);
      s.body.enable = v;
      s.marker.setVisible(v);
      s.it.disabled = !v;
      const h = this.npcHomeFor(s.npcId);
      if (h) {
        s.home = { x: h[0] * T + 8, y: h[1] * T + 15 };
        s.indoor = h[0] >= OUT_W;
        if (Phaser.Math.Distance.Between(s.x, s.y, s.home.x, s.home.y) > 64) s.body.reset(s.home.x, s.home.y);
      } else {
        const n = NPCS[s.npcId];
        const pos = HOMES[`${n.k}:${n.home}`];
        if (pos) {
          const hx = pos[0] * T + 8;
          const hy = pos[1] * T + 15;
          if (s.home.x !== hx || s.home.y !== hy) {
            s.home = { x: hx, y: hy };
            s.indoor = pos[0] >= OUT_W;
            s.body.reset(hx, hy);
          }
        }
      }
    });
    this.barriers.forEach((bb) => {
      const open = bb.b.kind === 'draknor' ? state.flags.draknorOpen : state.flags.morganaOpen;
      bb.g.setVisible(!open);
      bb.body.body.enable = !open;
      bb.it.disabled = !!open;
    });
    this.interactables.forEach((it) => {
      if (it.kind === 'waystone') it.img.setTexture(state.waystones[it.id] ? 'waystone_on' : 'waystone_off');
      if (it.kind === 'fort') it.img.setTexture(state.forts[it.id] ? 'flag_ally' : 'flag_enemy');
      if (it.kind === 'tower') it.img.setTint(state.towers[it.id] ? 0x6ad8f0 : 0xb060e0).setAlpha(state.towers[it.id] ? 0.4 : 1);
      if (it.kind === 'chest') it.img.setFrame(state.chests[it.id] ? 1 : 0);
    });
    this.refreshSecret?.();
    this.refreshMarkers();
    this.refreshAllies();
    this.refreshPlayerTexture();
  }

  refreshPlayerTexture() {
    const h = state.heroes[state.active];
    const tex = textureFor(state.active, h.outfit, state.active === 'hana' && state.transformedUntil > Date.now());
    if (this.player.texture.key !== tex) this.player.setTexture(tex, DIR_FRAME[this.facing]);
    this.playerTex = tex;
  }

  // ------------------------------------------------------------------ posisi & ruangan
  placeAt(pos, facing = 'down') {
    const x = pos.x * T + 8;
    const y = pos.y * T + 14;
    this.player.body.reset(x, y);
    this.facing = facing;
    this.player.setFrame(DIR_FRAME[facing]);
    this.room = roomAt(pos.x, pos.y);
    this.applyRoomView();
  }

  applyRoomView() {
    const cam = this.cameras.main;
    if (!this.roomMask) return;
    this.roomMask.clear();
    if (!this.room) {
      cam.setBounds(0, 0, OUT_W * T, OUT_H * T);
      return;
    }
    const r = ROOMS[this.room];
    const x0 = r.x * T;
    const y0 = r.y * T;
    const x1 = (r.x + r.w) * T;
    const y1 = (r.y + r.h) * T;
    const B = 4000;
    this.roomMask.fillStyle(0x0c0a12, 1);
    this.roomMask.fillRect(x0 - B, y0 - B, x1 - x0 + B * 2, B);
    this.roomMask.fillRect(x0 - B, y1, x1 - x0 + B * 2, B);
    this.roomMask.fillRect(x0 - B, y0, B, y1 - y0);
    this.roomMask.fillRect(x1, y0, B, y1 - y0);
    const vw = cam.width / cam.zoom;
    const vh = cam.height / cam.zoom;
    const rw = r.w * T;
    const rh = r.h * T;
    const bw = Math.max(rw, vw);
    const bh = Math.max(rh, vh);
    cam.setBounds(x0 + rw / 2 - bw / 2, y0 + rh / 2 - bh / 2, bw, bh);
  }

  tileAt(px, py) {
    const tx = Math.floor(px / T);
    const ty = Math.floor(py / T);
    return MAP[ty]?.[tx] || '0';
  }

  canStand(x, y) {
    const c = this.tileAt(x, y - 2);
    return !SOLID_CHARS.includes(c) || (state.flying && FLY_OVER.includes(c));
  }

  checkWarp(time) {
    if (this.warping || this.busy || time < (this.warpLock || 0)) return;
    const tx = Math.floor(this.player.x / T);
    const ty = Math.floor((this.player.y - 3) / T);
    const c = MAP[ty]?.[tx];
    if (c === 'e') {
      const d = DOORS.find((dd) => dd.x === tx && dd.y === ty);
      if (d) this.enterRoom(d);
    } else if (c === '5' && this.room) {
      this.exitRoom();
    } else if (c === '!' && this.room) {
      const st = STAIRS.find((q) => q.x === tx && q.y === ty);
      if (st) this.useStairs(st);
    }
  }

  async enterRoom(d) {
    const r = ROOMS[d.room];
    if (!r) return;
    if (await this.beforeEnter?.(d.room)) return; // cerita bisa menahan pintu
    this.warping = true;
    audio.sfx('door');
    this.cameras.main.fadeOut(120);
    await this.wait(130);
    this.placeAt({ x: r.exit.x, y: r.exit.y - 1 }, 'up');
    this.warpLock = this.time.now + 500;
    this.cameras.main.fadeIn(160);
    this.warping = false;
    if (!state.roomsVisited.includes(d.room)) state.roomsVisited.push(d.room);
    this.bus.emit('banner', { title: r.title, sub: '' });
    this.onRoomChanged();
    this.afterEnter?.(d.room);
  }

  async exitRoom() {
    const d = DOORS.find((dd) => dd.room === this.room);
    if (!d) return;
    const left = this.room;
    this.warping = true;
    audio.sfx('door');
    this.cameras.main.fadeOut(120);
    await this.wait(130);
    this.placeAt({ x: d.x, y: d.y + 1 }, 'down');
    this.warpLock = this.time.now + 500;
    this.cameras.main.fadeIn(160);
    this.warping = false;
    this.onRoomChanged(left);
  }

  async useStairs(st) {
    this.warping = true;
    audio.sfx('door', 0.6);
    this.cameras.main.fadeOut(100);
    await this.wait(110);
    this.placeAt({ x: st.tx, y: st.ty }, 'down');
    this.warpLock = this.time.now + 600;
    this.cameras.main.fadeIn(140);
    this.warping = false;
    this.bus.emit('banner', { title: ROOMS[st.room].title, sub: '' });
    if (!state.roomsVisited.includes(st.room)) state.roomsVisited.push(st.room);
    this.onRoomChanged();
    this.afterEnter?.(st.room);
  }

  // ------------------------------------------------------------------ kapal Bintang Fajar
  boardShip(port) {
    if (!state.flags.ship) return this.say(state.active, 'Belum ada kapal. Temui Kapten Jago di Pelabuhan Azura.');
    if (this.waveBattle) return this.bus.emit('toast', 'Tidak bisa berlayar saat bertempur!');
    state.flying = false;
    state.sailing = true;
    audio.sfx('splash');
    this.player.body.reset(port.sea.x * T + 8, port.sea.y * T + 8);
    this.refreshAllies();
    this.updateMusic();
    this.bus.emit('banner', { title: 'KAPAL BINTANG FAJAR', sub: 'Berlayarlah! Dekati dermaga lalu tekan AKSI untuk berlabuh.' });
  }

  disembark(port) {
    state.sailing = false;
    audio.sfx('door', 0.5);
    this.placeAt({ x: port.x, y: port.y }, 'up');
    this.refreshAllies();
    this.updateMusic();
    this.bus.emit('toast', `Berlabuh di ${port.name}.`);
  }

  sailStep(vx, vy, delta) {
    const sp = 150 * (delta / 1000);
    const p = this.player;
    const ok = (x, y) => WATER.includes(this.tileAt(x, y));
    let nx = p.x + vx * sp;
    let ny = p.y + vy * sp;
    if (!ok(nx, p.y)) nx = p.x;
    if (!ok(nx, ny)) ny = p.y;
    p.body.reset(nx, ny);
    if (!this.shipSpr) this.shipSpr = this.add.image(0, 0, 'ship').setOrigin(0.5, 0.7);
    this.shipSpr.setVisible(true).setPosition(nx, ny + Math.sin(this.time.now / 300) * 1.5).setDepth(ny + 20);
    if (vx) this.shipSpr.setFlipX(vx < 0);
    if ((vx || vy) && this.time.now > (this.nextWake || 0)) {
      this.nextWake = this.time.now + 120;
      this.fx.burst('water', nx - (this.shipSpr.flipX ? -20 : 20), ny + 6, 2);
    }
    this.player.setVisible(false);
    // dermaga terdekat
    this.dockNear = PORTS.find((q) => Math.abs(q.sea.x * T + 8 - nx) < 3 * T && Math.abs(q.sea.y * T + 8 - ny) < 3 * T) || null;
  }

  onRoomChanged() {
    this.spawnTick(true);
    this.updateMusic();
    this.refreshAllies();
  }

  wait(ms) {
    return new Promise((res) => this.time.delayedCall(ms, res));
  }

  // ------------------------------------------------------------------ musik
  musicKey() {
    if (this.waveBattle) return 'battle3';
    if (this.room) {
      const r = ROOMS[this.room];
      if (r.kind === 'inn') return 'tavern';
      if (r.kind === 'academy') return 'academy';
      if (r.kind === 'dungeon') return 'mystery';
      if (r.kind === 'rhea') return 'date';
      if (r.kind === 'castle' && r.k === 'D') return 'draknor';
      if (r.kind === 'castle' && r.k === 'M') return 'morgana';
      return KMUSIC[r.k] || 'solaria';
    }
    const k = regionAt(Math.floor(this.player.x / T), Math.floor(this.player.y / T));
    if (isNight() && k !== 'D' && k !== 'M') return 'night';
    return KMUSIC[k] || 'solaria';
  }

  updateMusic() {
    if (this.busy || this.scene.isActive('Rickroll')) return;
    audio.playMusic(this.musicKey());
  }

  // ------------------------------------------------------------------ minigame & cutscene
  playGame(cfg) {
    return new Promise((res) => {
      this.busy = true;
      this.player.setVelocity(0, 0);
      this.bus.emit('uiModal', 'minigame');
      this.scene.pause();
      this.scene.launch('MiniGame', {
        ...cfg,
        onDone: (r) => {
          this.scene.resume();
          this.bus.emit('uiModal', null);
          this.busy = false;
          res(r);
        },
      });
      this.scene.bringToTop('MiniGame');
    });
  }

  playCutscene(key, data = {}) {
    return new Promise((res) => {
      this.busy = true;
      this.player.setVelocity(0, 0);
      this.scene.pause();
      this.scene.sleep('UI');
      this.scene.launch(key, {
        ...data,
        onDone: (r) => {
          this.scene.wake('UI');
          this.scene.resume();
          this.busy = false;
          this.updateMusic();
          res(r);
        },
      });
      this.scene.bringToTop(key);
    });
  }

  // dialog lewat UI. lines: [{who, text}] atau string. Mengembalikan promise.
  talk(lines) {
    return new Promise((res) => this.bus.emit('dialog', { lines: Array.isArray(lines) ? lines : [lines], onDone: res }));
  }

  ask(who, question, options) {
    return new Promise((res) => this.bus.emit('choice', { who, question, options, onDone: res }));
  }

  say(who, text) {
    return this.talk([{ who, text }]);
  }

  // ------------------------------------------------------------------ waktu
  tickClock(delta) {
    if (this.busy) return;
    this.clockAcc += delta;
    while (this.clockAcc >= TICK_MS) {
      this.clockAcc -= TICK_MS;
      state.minutes += 1;
      if (state.minutes >= 24 * 60) {
        state.minutes -= 24 * 60;
        this.newDay();
      }
      if (state.minutes % 30 === 0) this.updateMusic();
    }
    // overlay malam
    const m = state.minutes;
    let a = 0;
    if (m >= 18 * 60 && m < 21 * 60) a = ((m - 18 * 60) / 180) * 0.42;
    else if (m >= 21 * 60 || m < 4 * 60) a = 0.42;
    else if (m >= 4 * 60 && m < 6 * 60) a = 0.42 * (1 - (m - 4 * 60) / 120);
    if (this.room) a *= 0.25;
    this.nightOverlay.setFillStyle(0x0a0a30, a);
  }

  // ------------------------------------------------------------------ pembaruan
  update(time, delta) {
    this.tickClock(delta);
    let vx = 0;
    let vy = 0;
    const free = !controls.blocked && !this.busy && !this.warping;
    if (free) {
      const k = this.keys;
      if (k.LEFT.isDown || k.A.isDown) vx -= 1;
      if (k.RIGHT.isDown || k.D.isDown) vx += 1;
      if (k.UP.isDown || k.W.isDown) vy -= 1;
      if (k.DOWN.isDown || k.S.isDown) vy += 1;
      if (vx === 0 && vy === 0) {
        vx = controls.x;
        vy = controls.y;
      }
    }
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    if (state.sailing) {
      this.sailStep(len > 0 ? vx : 0, len > 0 ? vy : 0, delta);
      this.player.setVelocity(0, 0);
      this.checkStoryTriggers?.(time);
      this.trackExploration(time);
      this.findNearInteract();
      this.combat.update(time, delta);
      return;
    }
    if (this.shipSpr?.visible) {
      this.shipSpr.setVisible(false);
      this.player.setVisible(true);
    }
    const hero = state.heroes[state.active];
    const slow = hero.alive ? 1 : 0;
    const sp = (state.flying ? SPEED * 1.6 : SPEED) * slow;
    this.player.setVelocity(vx * sp, vy * sp);
    this.player.setDepth(this.player.y);
    const tex = this.playerTex || textureFor(state.active, hero.outfit);
    if (len > 0.15) {
      this.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : vy < 0 ? 'up' : 'down';
      this.player.anims.play(`${tex}_walk_${this.facing}`, true);
    } else {
      this.player.anims.stop();
      this.player.setFrame(DIR_FRAME[this.facing]);
    }
    this.updateFlight(time);
    // transformasi Hana: kembali normal saat habis
    if (state.active === 'hana' && this.playerTex === 'hana_fajar' && state.transformedUntil < Date.now()) this.refreshPlayerTexture();
    if (state.transformedUntil > Date.now() && time > (this.nextRegen || 0)) {
      this.nextRegen = time + 1000;
      const st = heroStats('hana');
      if (state.heroes.hana.alive) state.heroes.hana.hp = Math.min(st.maxHp, state.heroes.hana.hp + Math.round(st.maxHp * 0.02));
      this.fx.burst('holy', this.player.x, this.player.y - 14, 2);
    }
    // jejak pita Rhea
    if (state.active === 'rhea' && len > 0.15 && time > (this.nextRibbon || 0)) {
      this.nextRibbon = time + 140;
      this.fx.burst('ribbon', this.player.x + Phaser.Math.Between(-6, 6), this.player.y - Phaser.Math.Between(4, 20), 1);
    }
    this.checkWarp(time);
    this.combat.update(time, delta);
    this.updateNPCs(time);
    this.spawnTick(false, time);
    this.updateWave?.(time);
    this.trackExploration(time);
    this.findNearInteract();
    this.checkStoryTriggers?.(time);
  }

  updateFlight(time) {
    const on = state.flying;
    if (!this.petRide) this.petRide = this.add.sprite(0, 0, 'pet_dragon').setVisible(false).play('pet_dragon_anim');
    this.petRide.setVisible(on);
    this.shadow.setVisible(on);
    if (on) {
      this.petRide.setPosition(this.player.x, this.player.y + 2).setScale(1.8).setDepth(this.player.y - 1);
      this.shadow.setPosition(this.player.x, this.player.y + 12).setScale(1.5).setDepth(1);
      this.player.setOrigin(0.5, 1.25);
    } else this.player.setOrigin(0.5, 0.94);
  }

  findNearInteract() {
    if (state.sailing) {
      this.nearInteract = this.dockNear ? { kind: 'dock', port: this.dockNear, label: `Berlabuh: ${this.dockNear.name}`, x: 0, y: 0 } : null;
      return;
    }
    const p = this.player;
    let best = null;
    let bd = 1e9;
    for (const it of this.interactables) {
      if (it.disabled) continue;
      if (it.spr && !it.spr.visible) continue;
      const d = Phaser.Math.Distance.Between(p.x, p.y, it.x, it.y);
      if (d < it.r && d < bd) {
        bd = d;
        best = it;
      }
    }
    this.nearInteract = best;
  }

  // ------------------------------------------------------------------ eksplorasi (persentase seperti Genshin)
  trackExploration(time) {
    if (this.room || time < (this.nextExplore || 0)) return;
    this.nextExplore = time + 400;
    const tx = Math.floor(this.player.x / T);
    const ty = Math.floor(this.player.y / T);
    const cx = Math.floor(tx / CELL);
    const cy = Math.floor(ty / CELL);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const c = cx + dx + (cy + dy) * CELLS_X;
        const reg = CELL_REGION[c];
        if (reg && cx + dx >= 0 && cx + dx < CELLS_X) markCell(reg, c);
      }
    }
    const k = regionAt(tx, ty);
    if (!this.ready) return;
    if (k && k !== this.lastRegion) {
      const prev = this.lastRegion;
      this.lastRegion = k;
      this.updateMusic();
      if (prev) this.bus.emit('banner', { title: REGIONS[k].name, sub: '' });
      this.discoverRegion?.(k);
    }
  }

  // ------------------------------------------------------------------ aksi pemain
  attack() {
    if (this.busy || controls.blocked || this.warping) return;
    const h = state.heroes[state.active];
    if (!h.alive) return this.onHeroDown(state.active);
    this.combat.basicAttack();
  }

  castSlot(i) {
    if (this.busy || controls.blocked || this.warping) return;
    const h = state.heroes[state.active];
    const sk = h.equip[i];
    if (!sk) return this.bus.emit('toast', 'Slot skill kosong. Pelajari skill di Akademi, lalu atur di MENU > SKILL.');
    const why = this.combat.cast(sk);
    if (why) this.bus.emit('toast', why);
  }

  switchHero(id) {
    if (!state.team.includes(id) || id === state.active) return;
    if (!state.heroes[id].alive) return this.bus.emit('toast', `${HEROES[id].name} sedang gugur. Pakai skill Kebangkitan atau Ramuan Pembangkit.`);
    state.active = id;
    if (state.flying && !state.secret.pet) state.flying = false;
    this.refreshPlayerTexture();
    this.fx.burst('spark', this.player.x, this.player.y - 14, 12);
    audio.sfx('blip');
  }

  cycleHero() {
    const alive = aliveTeam();
    if (!alive.length) return;
    const i = alive.indexOf(state.active);
    this.switchHero(alive[(i + 1) % alive.length]);
  }

  quickPotion() {
    const order = ['ramuanHP', 'ramuanHP2', 'roti', 'daging', 'ikan', 'onigiri', 'sup', 'kue'];
    const id = order.find((k) => (state.inv[k] || 0) > 0);
    if (!id) return this.bus.emit('toast', 'Tidak ada ramuan/makanan di tas!');
    this.useItem(id);
  }

  onHeroDown(id) {
    const alive = aliveTeam();
    this.fx.burst('hit', this.player.x, this.player.y - 10, 20);
    if (!alive.length) return this.teamWiped();
    this.bus.emit('toast', `${HEROES[id].name} gugur! Hidupkan dengan skill Kebangkitan (Erine) atau Ramuan Pembangkit.`);
    state.active = alive[0];
    this.refreshPlayerTexture();
    this.combat.hurtUntil = this.time.now + 1200;
  }

  async teamWiped() {
    if (this.wiping) return;
    this.wiping = true;
    this.busy = true;
    this.player.setVelocity(0, 0);
    audio.sfx('fail');
    this.cameras.main.fadeOut(600);
    await this.wait(650);
    this.endWave?.(false);
    const lost = Math.floor(state.gold * 0.1);
    state.gold -= lost;
    state.team.forEach((id) => {
      const h = state.heroes[id];
      h.alive = true;
      h.hp = Math.round(heroStats(id).maxHp * 0.3);
    });
    if (!state.heroes[state.active] || !state.team.includes(state.active)) state.active = state.team[0];
    const k = regionAt(Math.floor(this.player.x / T), Math.floor(this.player.y / T)) || 'S';
    const way = state.waystones[`way_${k}`] ? SPOTS[`way_${k}`] : SPOTS.way_S;
    this.placeAt({ x: way[0], y: way[1] + 1 }, 'down');
    this.refreshPlayerTexture();
    this.cameras.main.fadeIn(600);
    this.busy = false;
    this.wiping = false;
    await this.talk([{ who: 'aria', text: `Tim kalian pingsan dan diselamatkan patroli. Semua sudah kami rawat. (Biaya pengobatan: ${lost} koin)` }]);
    saveGame();
  }

  useItem(id) {
    const it = this.itemDef?.(id);
    if (!it) return;
    this.applyItem(id);
  }

  toggleFly() {
    if (!state.secret.pet) return this.bus.emit('toast', 'Kau belum punya tunggangan terbang...');
    if (this.room) return this.bus.emit('toast', 'Tidak bisa terbang di dalam ruangan.');
    if (state.sailing) return this.bus.emit('toast', 'Sedang berlayar! Berlabuh dulu di dermaga.');
    if (state.flying) {
      if (!this.canStand(this.player.x, this.player.y) || SOLID_CHARS.includes(this.tileAt(this.player.x, this.player.y - 2))) return this.bus.emit('toast', 'Tidak bisa mendarat di sini!');
      state.flying = false;
      audio.sfx('wind', 0.5);
    } else {
      state.flying = true;
      audio.sfx('dragon', 0.4);
      this.fx.burst('fire', this.player.x, this.player.y, 14);
    }
  }

  fastTravel(id) {
    const s = SPOTS[id];
    if (!s || !state.waystones[id]) return;
    if (this.waveBattle) return this.bus.emit('toast', 'Tidak bisa teleportasi saat bertempur!');
    state.sailing = false;
    state.flying = false;
    audio.sfx('teleport');
    this.cameras.main.flash(300, 180, 220, 255);
    this.placeAt({ x: s[0], y: s[1] + 1 }, 'down');
    this.onRoomChanged();
  }

  // ------------------------------------------------------------------ teman ikut bertarung
  refreshAllies() {
    if (!this.combat) return;
    this.combat.clearAllies();
    if (this.room && ROOMS[this.room].kind !== 'dungeon') return;
    const comp = state.guild.companion;
    if (comp && NPCS[comp] && state.guild.members.includes(comp)) {
      const spr = this.add.sprite(this.player.x - 20, this.player.y, npcTexture(comp), 0).setOrigin(0.5, 0.94);
      this.combat.addAlly(spr, 'npc', allyPower());
    }
    if (state.secret.pet && !state.flying) {
      const pet = this.add.sprite(this.player.x - 20, this.player.y - 20, 'pet_dragon').play('pet_dragon_anim');
      this.combat.addAlly(pet, 'pet', allyPower() * 1.4);
    }
  }

  // ------------------------------------------------------------------ penanda di atas NPC (! misi, ♥ kencan)
  refreshMarkers() {
    this.npcs.forEach((s) => s.marker.setText(this.markerFor?.(s.npcId) || ''));
  }
}

Object.assign(WorldScene.prototype, StoryMixin, SpawnMixin);
export { healTeam, teamLevel, saveGame };
