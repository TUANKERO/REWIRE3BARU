import Phaser from 'phaser';
import { MONSTER_ZONES, ROOMS, SPOTS, FORTS, OUT_W, regionAt } from '../data/map.js';
import { MONSTERS, ITEMS, CROWN_OF } from '../data/items.js';
import { NPCS, HEROES } from '../data/characters.js';
import { GOSSIP, HINT_TEXT, HINT_CROWN } from '../data/quests.js';
import { state, saveGame, gainExp, addItem, teamLevel } from '../state.js';
import { audio } from '../audio.js';

const T = 16;

// Monster, gelombang pertempuran (benteng, menara, goblin awal), dan gosip warga.
export const SpawnMixin = {
  initSpawns() {
    this.zones = MONSTER_ZONES.map((z, i) => ({ ...z, i, alive: [], respawnAt: 0 }));
  },

  // muncul/hilangkan monster sesuai jarak pemain (hemat performa)
  spawnTick(force = false, time = this.time.now) {
    if (!force && time < (this.nextSpawnTick || 0)) return;
    this.nextSpawnTick = time + 700;
    const px = this.player.x / T;
    const py = this.player.y / T;
    this.zones.forEach((z) => {
      z.alive = z.alive.filter((e) => e.active && e.hp > 0);
      const sameRoom = (z.room || null) === (this.room || null);
      const d = Math.hypot(z.x - px, z.y - py);
      const near = sameRoom && (z.room ? true : d < 26);
      if (!near || (!z.room && d > 40)) {
        if (z.alive.length && (!sameRoom || d > 40)) {
          z.alive.forEach((e) => this.despawn(e));
          z.alive = [];
        }
        return;
      }
      if (!z.room && d < 7) return; // jangan muncul tepat di depan mata
      if (z.alive.length >= z.n || time < z.respawnAt) return;
      if (this.waveBattle && !z.room) return;
      const need = z.n - z.alive.length;
      for (let k = 0; k < need; k++) {
        const type = z.types[(k + z.i) % z.types.length];
        const x = (z.x + Phaser.Math.Between(-z.r, z.r)) * T + 8;
        const y = (z.y + Phaser.Math.Between(-z.r, z.r)) * T + 14;
        if (!this.canStand(x, y) && !MONSTERS[type].fly && MONSTERS[type].ai !== 'fly') continue;
        if (!z.room && regionAt(Math.floor(x / T), Math.floor(y / T)) !== z.k) continue;
        const e = this.combat.spawn(type, x, y, z.lvl + (state.flags.main >= 14 ? 6 : 0), { zone: z.i });
        z.alive.push(e);
      }
      if (z.alive.length >= z.n) z.respawnAt = 0;
    });
  },

  despawn(e) {
    e.hpBar?.destroy();
    e.bindGfx?.destroy();
    e.destroy();
  },

  onEnemyKilled(e) {
    const m = e.def;
    const z = e.zone != null ? this.zones[e.zone] : null;
    if (z) {
      z.alive = z.alive.filter((a) => a !== e);
      if (!z.alive.length) z.respawnAt = this.time.now + 45000;
    }
    state.stats.kills += 1;
    state.kills[e.type] = (state.kills[e.type] || 0) + 1;
    // EXP & koin
    const exp = Math.round(m.exp * (1 + (e.lvl - 1) * 0.25) * (e.isBoss ? 4 : 1));
    const ups = gainExp(exp);
    const gold = Math.round(m.gold * (1 + (e.lvl - 1) * 0.15) * (e.isBoss ? 5 : 1));
    state.gold += gold;
    this.combat.popNumber(e.x, e.y - 34, `+${gold}G`, '#ffd23f');
    m.drops.forEach(([it, ch]) => {
      if (Math.random() < ch * (e.isBoss ? 3 : 1)) {
        addItem(it, 1);
        this.bus.emit('toast', `Dapat ${ITEMS[it].name}!`);
      }
    });
    if (ups.length) {
      audio.sfx('levelup');
      this.fx.burst('holy', this.player.x, this.player.y - 12, 30);
      this.bus.emit('toast', `NAIK LEVEL! ${ups.map((id) => `${HEROES[id].name} Lv${state.heroes[id].lvl}`).join(', ')}`);
    }
    this.onKillQuest?.(e);
    if (e.tag) this.onTaggedKill?.(e);
    if (this.waveBattle) this.checkWave();
  },

  // ------------------------------------------------------------------ gelombang pertempuran
  // cfg: { id, title, cx, cy (px), waves: [[type, n, lvl, extra]...], onWin, leaveDist }
  startWave(cfg) {
    if (this.waveBattle) return;
    this.waveBattle = { ...cfg, wave: 0, enemies: [] };
    this.bus.emit('banner', { title: cfg.title, sub: 'Kalahkan semua musuh!', color: '#ff7a7a' });
    audio.sfx('gong');
    this.updateMusic();
    this.spawnWave();
  },

  spawnWave() {
    const w = this.waveBattle;
    const list = w.waves[w.wave];
    w.enemies = [];
    list.forEach(([type, n, lvl, extra]) => {
      for (let i = 0; i < n; i++) {
        let x;
        let y;
        let tries = 0;
        do {
          const a = Math.random() * Math.PI * 2;
          const r = Phaser.Math.Between(40, 90);
          x = w.cx + Math.cos(a) * r;
          y = w.cy + Math.sin(a) * r;
          tries++;
        } while (!this.canStand(x, y) && tries < 20);
        const e = this.combat.spawn(type, x, y, lvl, { ...(extra || {}), aggro: 400 });
        e.waveEnemy = true;
        this.fx.burst('dark', x, y - 10, 12);
        w.enemies.push(e);
      }
    });
    if (w.wave > 0) this.bus.emit('toast', `Gelombang ${w.wave + 1}!`);
  },

  checkWave() {
    const w = this.waveBattle;
    if (!w) return;
    w.enemies = w.enemies.filter((e) => e.active && e.hp > 0);
    if (w.enemies.length) return;
    w.wave += 1;
    if (w.wave < w.waves.length) return this.time.delayedCall(900, () => this.waveBattle === w && this.spawnWave());
    this.endWave(true);
  },

  updateWave() {
    const w = this.waveBattle;
    if (!w) return;
    const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, w.cx, w.cy);
    if (d > (w.leaveDist || 260) || this.room !== (w.room || null)) {
      this.bus.emit('toast', 'Kau meninggalkan pertempuran. Musuh kembali berjaga.');
      this.endWave(false);
    }
  },

  endWave(win) {
    const w = this.waveBattle;
    if (!w) return;
    this.waveBattle = null;
    w.enemies.forEach((e) => e.active && this.despawn(e));
    this.combat.eshots.clear(true, true);
    this.updateMusic();
    if (win) {
      audio.sfx('success');
      this.bus.emit('banner', { title: 'MENANG!', sub: w.title, color: '#3fd47a' });
      w.onWin?.();
    }
  },

  // ------------------------------------------------------------------ gosip warga (petunjuk misi rahasia)
  tryGossip() {
    if (this.busy || this.gossiping || this.waveBattle) return;
    const byId = {};
    this.npcs.forEach((n) => (byId[n.npcId] = n));
    const near = (a, b, d) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) < d;
    const ok = GOSSIP.filter((g) => {
      const A = byId[g.a];
      const B = byId[g.b];
      if (!A || !B || !A.visible || !B.visible) return false;
      if ((this.room || null) !== (A.indoor ? this.room : null)) return false;
      return near(A, B, 12 * T) && (near(this.player, A, 7 * T) || near(this.player, B, 7 * T));
    });
    if (!ok.length) return;
    const fresh = ok.filter((g) => g.hint && !state.secret.hints.includes(g.hint));
    const g = fresh.length ? fresh[0] : Phaser.Utils.Array.GetRandom(ok);
    if (!fresh.length && Math.random() < 0.5) return;
    this.runGossip(g, byId);
  },

  runGossip(g, byId) {
    this.gossiping = true;
    const A = byId[g.a];
    const B = byId[g.b];
    [A, B].forEach((n) => (n.pauseUntil = this.time.now + g.lines.length * 2900 + 800));
    let i = 0;
    const next = () => {
      if (!this.sys.isActive() && !this.sys.isPaused()) return;
      if (i >= g.lines.length || !A.active) {
        this.gossiping = false;
        if (g.hint && !state.secret.hints.includes(g.hint)) this.gainHint(g.hint);
        return;
      }
      const [who, text] = g.lines[i];
      const spr = byId[who];
      const other = spr === A ? B : A;
      spr.anims.stop();
      spr.setFrame(other.x < spr.x ? 4 : 8);
      this.bubble(spr, text, 2700);
      i += 1;
      this.time.delayedCall(2900, next);
    };
    next();
  },

  gainHint(h) {
    if (state.secret.hints.includes(h)) return;
    state.secret.hints.push(h);
    saveGame();
    audio.sfx('heart', 0.5);
    this.bus.emit('toast', `Kau menguping rahasia! (MENU > MISI > RAHASIA) ${HINT_TEXT[h] ? '' : ''}`);
    this.refreshSecret();
  },

  bubble(spr, text, life) {
    const t = this.add
      .text(spr.x, spr.y - 36, text, { fontFamily: 'monospace', fontSize: '7px', color: '#1b1624', backgroundColor: '#ffffffee', padding: { x: 3, y: 2 }, wordWrap: { width: 130 }, resolution: 4, align: 'center' })
      .setOrigin(0.5, 1)
      .setDepth(9996);
    const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => t.setPosition(spr.x, spr.y - 36) });
    this.time.delayedCall(life, () => {
      ev.remove();
      t.destroy();
    });
  },

  // ------------------------------------------------------------------ objek rahasia: mahkota, telur naga
  refreshSecret() {
    (this.secretObjs || []).forEach((o) => {
      o.img?.destroy();
      o.glow?.destroy();
      this.removeInteract(o);
    });
    this.secretObjs = [];
    const sec = state.secret;
    Object.entries(HINT_CROWN).forEach(([h, k]) => {
      const item = CROWN_OF[k];
      if (!sec.hints.includes(h) || state.inv[item] || sec.crowns.includes(item)) return;
      const s = SPOTS[`crown_${k}`];
      const x = s[0] * T + 8;
      const y = s[1] * T + 14;
      const glow = this.add.image(x, y - 6, 'fx_soft').setScale(2.6).setTint(0xffd23f).setBlendMode('ADD').setDepth(y - 1);
      this.tweens.add({ targets: glow, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
      const img = this.add.image(x, y - 4, 'items', ITEMS[item].frame).setDepth(y);
      this.tweens.add({ targets: img, y: y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.secretObjs.push(this.addInteract({ kind: 'crown', item, k, x, y, r: 20, img, glow, label: 'Mahkota Kuno' }));
    });
    if (sec.hints.includes('h_egg') && !sec.egg) {
      const r = ROOMS.dungeon_W;
      const s = r.spots.deep;
      const x = s[0] * T + 8;
      const y = s[1] * T + 14;
      const img = this.add.image(x, y - 4, 'items', ITEMS.telurNaga.frame).setScale(1.4).setDepth(y);
      this.tweens.add({ targets: img, angle: 8, duration: 400, yoyo: true, repeat: -1 });
      this.secretObjs.push(this.addInteract({ kind: 'dragonEgg', x, y, r: 20, img, label: 'Telur Naga' }));
    }
    // kenangan Rhea (setelah Giri diculik)
    if (state.flags.main >= 11 && state.flags.main <= 13) {
      [['kenangan1', 'shopm_M', [6, 6]], ['kenangan2', 'house1_M', [6, 4]]].forEach(([item, room, [dx, dy]]) => {
        if (state.flags[`got_${item}`]) return;
        const r = ROOMS[room];
        const x = (r.x + dx) * T + 8;
        const y = (r.y + dy) * T + 14;
        const glow = this.add.image(x, y - 6, 'fx_soft').setScale(2).setTint(0xff9cc2).setBlendMode('ADD').setDepth(y - 1);
        this.tweens.add({ targets: glow, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
        const img = this.add.image(x, y - 4, 'items', ITEMS[item].frame).setDepth(y);
        this.secretObjs.push(this.addInteract({ kind: 'memory', item, x, y, r: 20, img, glow, label: ITEMS[item].name }));
      });
    }
    // kencan Hana: penanda hati di tempat romantis
    this.refreshDateMarker?.();
  },

  // titik kencan Hana per kerajaan
  hanaDateSpot(k) {
    const m = { S: [149, 121], E: [16, 86], F: [163, 47], A: [56, 199], H: [285, 86], C: [380, 117] };
    return m[k];
  },
};

export { regionAt, NPCS, FORTS, OUT_W, teamLevel };
