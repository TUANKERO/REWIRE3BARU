import Phaser from 'phaser';
import { state, heroStats, aliveTeam, teamLevel } from './state.js';
import { SKILLS } from './data/skills.js';
import { MONSTERS, WEAPONS } from './data/items.js';
import { HEROES } from './data/characters.js';
import { EL_FX, EL_COLOR, STATUS_TINT } from './fx.js';
import { audio } from './audio.js';

// Mesin pertarungan bersama untuk WorldScene (dunia terbuka) dan BossScene (arena boss).
// scene wajib punya: player (sprite physics), fx (FX), facing ('up'|'down'|'left'|'right'),
// dan boleh punya: layer (tilemap layer, utk tabrakan peluru), onEnemyKilled(e), onHeroDown(id), onTeamWiped()
export class Combat {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.opts = opts;
    this.enemies = scene.physics.add.group();
    this.shots = scene.physics.add.group(); // peluru pemain
    this.eshots = scene.physics.add.group(); // peluru musuh
    this.summons = [];
    this.allies = [];
    this.cd = {};
    this.basicReady = 0;
    this.hurtUntil = 0;
    this.buff = { atk: 0, atkPow: 0, def: 0, defPow: 0, shield: 0, shieldPow: 0 };
    scene.physics.add.overlap(this.shots, this.enemies, (s, e) => this.shotHit(s, e));
    scene.physics.add.overlap(this.eshots, scene.player, (pl, s) => this.enemyShotHit(s));
    if (scene.layer) {
      scene.physics.add.collider(this.shots, scene.layer, (s) => this.killShot(s));
      scene.physics.add.collider(this.eshots, scene.layer, (s) => this.killShot(s));
      this.layerCollider = scene.physics.add.collider(this.enemies, scene.layer, null, (e) => !e.fly);
    }
  }

  now() {
    return this.scene.time.now;
  }

  // ------------------------------------------------------------------ musuh
  spawn(type, x, y, lvl = 1, extra = {}) {
    const m = MONSTERS[type];
    const e = this.scene.physics.add.sprite(x, y, m.tex, 0).setOrigin(0.5, 0.85);
    e.play(`${m.tex}_move`);
    const sc = (m.scale || 1) * (extra.scale || 1);
    e.setScale(sc);
    e.body.setSize(18, 14).setOffset(7, 15);
    const mult = 1 + (lvl - 1) * 0.18;
    e.type = type;
    e.def = m;
    e.lvl = lvl;
    e.maxHp = Math.round(m.hp * mult * (extra.hpMul || 1));
    e.hp = e.maxHp;
    e.atk = Math.round(m.atk * (1 + (lvl - 1) * 0.12) * (extra.atkMul || 1));
    e.defense = Math.round(m.def * (1 + (lvl - 1) * 0.1));
    e.speed = m.speed * (extra.speedMul || 1);
    e.ai = extra.ai || m.ai;
    e.fly = !!(m.ai === 'fly' || m.fly);
    e.home = { x, y };
    e.aggro = extra.aggro || 150;
    e.status = {};
    e.nextAct = 0;
    e.nextHit = 0;
    e.wander = null;
    e.zone = extra.zone;
    e.tag = extra.tag;
    e.isBoss = !!extra.boss;
    e.title = extra.title || m.name;
    e.hpBar = this.scene.add.graphics().setDepth(9000);
    e.setDepth(y);
    this.enemies.add(e);
    e.body.setCollideWorldBounds(true);
    return e;
  }

  enemyList() {
    return this.enemies.getChildren().filter((e) => e.active && e.hp > 0);
  }

  nearest(x, y, range = 220) {
    let best = null;
    let bd = range;
    this.enemyList().forEach((e) => {
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
      if (d < bd) {
        bd = d;
        best = e;
      }
    });
    return best;
  }

  // ------------------------------------------------------------------ status pemain
  hero() {
    return state.heroes[state.active];
  }

  stats() {
    return heroStats(state.active);
  }

  dmgMul() {
    let m = 1;
    if (this.buff.atk > this.now()) m *= 1 + this.buff.atkPow;
    if (state.active === 'hana' && state.transformedUntil > Date.now()) m *= 1.5;
    if (state.flags.role === 'pahlawan') m *= 1; // bonus khusus Draknor dihitung di damageEnemy
    return m;
  }

  dirVec() {
    const f = this.scene.facing;
    return { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[f] || [0, 1];
  }

  aimAngle(range = 260) {
    const p = this.scene.player;
    const t = this.nearest(p.x, p.y, range);
    if (t) return Phaser.Math.Angle.Between(p.x, p.y - 8, t.x, t.y - 8);
    const [dx, dy] = this.dirVec();
    return Math.atan2(dy, dx);
  }

  // ------------------------------------------------------------------ serangan dasar
  basicAttack() {
    const t = this.now();
    if (t < this.basicReady) return false;
    const h = this.hero();
    if (!h || !h.alive) return false;
    const st = this.stats();
    const wp = WEAPONS[h.weapon] || WEAPONS.pedangBesi;
    const p = this.scene.player;
    const power = wp.stat === 'mag' ? st.mag : st.atk;
    if (wp.kind === 'melee') {
      this.basicReady = t + 380;
      const [dx, dy] = this.dirVec();
      const ang = Math.atan2(dy, dx);
      const cx = p.x + dx * 16;
      const cy = p.y - 10 + dy * 14;
      this.scene.fx.slash(cx, cy, ang, 22, EL_COLOR[wp.el || 'phys'] || 0xffffff, h.weapon.startsWith('palu'));
      audio.sfx('slash', 0.5);
      this.enemyList().forEach((e) => {
        const d = Phaser.Math.Distance.Between(cx, cy, e.x, e.y - 8);
        if (d < 30 + (e.isBoss ? 30 : 0)) this.damageEnemy(e, power, wp.el || 'phys', wp.status, { crit: wp.crit, knock: [dx, dy] });
      });
    } else {
      this.basicReady = t + 430;
      const ang = this.aimAngle();
      const angles = wp.triple ? [ang - 0.18, ang, ang + 0.18] : [ang];
      angles.forEach((a) => this.shoot(p.x, p.y - 12, a, wp.proj || 'p_holy', power * (wp.triple ? 0.7 : 1), wp.el || 'phys', wp.status, { pierce: wp.pierce, speed: 300 }));
      audio.sfx(wp.proj === 'p_arrow' ? 'arrow' : 'magic', 0.4);
    }
    return true;
  }

  // peluru pemain
  shoot(x, y, ang, tex, power, el, status, o = {}) {
    const s = this.scene.physics.add.image(x, y, tex).setDepth(9500).setBlendMode(tex === 'p_arrow' ? 'NORMAL' : 'ADD');
    if (o.big) s.setScale(2.2);
    s.setRotation(ang);
    this.shots.add(s);
    const sp = o.speed || 280;
    s.body.setVelocity(Math.cos(ang) * sp, Math.sin(ang) * sp);
    s.body.setSize(10, 10);
    s.power = power;
    s.el = el;
    s.status = status;
    s.pierce = !!o.pierce;
    s.hitList = [];
    s.drain = o.drain;
    this.scene.time.delayedCall(o.life || 900, () => this.killShot(s));
    return s;
  }

  killShot(s) {
    if (!s || !s.active) return;
    s.destroy();
  }

  shotHit(s, e) {
    if (!s.active || e.hp <= 0 || s.hitList.includes(e)) return;
    s.hitList.push(e);
    this.damageEnemy(e, s.power, s.el, s.status);
    if (s.drain) {
      const h = this.hero();
      h.mp = Math.min(this.stats().maxMp, h.mp + s.drain);
    }
    if (!s.pierce) this.killShot(s);
  }

  // ------------------------------------------------------------------ kerusakan ke musuh
  damageEnemy(e, power, el = 'phys', status = null, o = {}) {
    if (!e.active || e.hp <= 0) return 0;
    let dmg = power * (0.92 + Math.random() * 0.16) * this.dmgMul() - e.defense * 0.6;
    if (e.def.undead && el === 'holy') dmg *= 1.6;
    if (e.def.draknor && state.flags.role === 'pahlawan') dmg *= 1.2;
    let crit = Math.random() < 0.08 + (o.crit || 0);
    if (crit) dmg *= 1.6;
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg;
    if (e.status.sleep) delete e.status.sleep;
    this.popNumber(e.x, e.y - 24 * e.scaleY, crit ? `${dmg}!` : `${dmg}`, crit ? '#ffd23f' : '#ffffff');
    this.scene.fx.burst(EL_FX[el] || 'hit', e.x, e.y - 10, 8);
    e.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => e.active && this.applyTint(e));
    if (status) this.applyStatus(e, status, el);
    if (o.knock && !e.isBoss) {
      const [kx, ky] = o.knock;
      e.body.setVelocity(kx * 160, ky * 160);
      e.knockUntil = this.now() + 140;
    }
    audio.sfx('hit', 0.35);
    if (e.hp <= 0) this.killEnemy(e);
    return dmg;
  }

  applyStatus(e, status, el) {
    const t = this.now();
    if (e.isBoss && ['freeze', 'stun', 'sleep', 'bind'].includes(status)) {
      e.status.slow = t + 1500; // boss hanya melambat
      return this.applyTint(e);
    }
    const dur = { burn: 3000, poison: 5000, freeze: 1500, slow: 3000, stun: 1400, sleep: 4000, bind: 5000, push: 0 }[status] || 0;
    if (status === 'push') {
      const p = this.scene.player;
      const a = Phaser.Math.Angle.Between(p.x, p.y, e.x, e.y);
      e.body.setVelocity(Math.cos(a) * 260, Math.sin(a) * 260);
      e.knockUntil = t + 240;
      return;
    }
    e.status[status] = t + dur;
    if (status === 'burn' || status === 'poison') e.status[`${status}Tick`] = t + 600;
    this.applyTint(e);
  }

  applyTint(e) {
    const t = this.now();
    const st = Object.keys(STATUS_TINT).find((k) => e.status[k] > t);
    if (st) e.setTint(STATUS_TINT[st]);
    else e.clearTint();
  }

  killEnemy(e) {
    e.hp = 0;
    e.body.enable = false;
    e.hpBar?.destroy();
    e.bindGfx?.destroy();
    this.scene.fx.burst('hit', e.x, e.y - 10, 16);
    audio.sfx('alien_die', 0.5);
    this.scene.tweens.add({ targets: e, alpha: 0, scaleY: 0.2, duration: 260, onComplete: () => e.destroy() });
    this.opts.onKill?.(e);
  }

  popNumber(x, y, txt, color = '#ffffff') {
    const t = this.scene.add.text(x, y, txt, { fontFamily: 'monospace', fontStyle: 'bold', fontSize: '11px', color, stroke: '#1b1624', strokeThickness: 3, resolution: 3 }).setOrigin(0.5).setDepth(9800);
    this.scene.tweens.add({ targets: t, y: y - 18, alpha: 0, duration: 650, onComplete: () => t.destroy() });
  }

  // ------------------------------------------------------------------ kerusakan ke pemain
  enemyShotHit(s) {
    if (!s.active) return;
    const pow = s.power;
    this.killShot(s);
    this.hurtHero(pow);
  }

  hurtHero(atk) {
    const t = this.now();
    if (t < this.hurtUntil || this.opts.invulnerable?.()) return;
    const h = this.hero();
    if (!h || !h.alive) return;
    const st = this.stats();
    let defMul = 1;
    if (this.buff.def > t) defMul += this.buff.defPow;
    let dmg = Math.max(1, Math.round(atk * (0.9 + Math.random() * 0.2) - st.def * 0.5 * defMul));
    if (this.buff.shield > t) dmg = Math.max(1, Math.round(dmg * (1 - this.buff.shieldPow)));
    h.hp -= dmg;
    this.hurtUntil = t + 750;
    const p = this.scene.player;
    this.popNumber(p.x, p.y - 30, `-${dmg}`, '#ff6a6a');
    p.setTintFill(0xff4a4a);
    this.scene.time.delayedCall(90, () => p.active && p.clearTint());
    this.scene.cameras.main.shake(90, 0.004);
    audio.sfx('hurt', 0.5);
    if (h.hp <= 0) {
      h.hp = 0;
      h.alive = false;
      this.opts.onHeroDown?.(state.active);
    }
  }

  // ------------------------------------------------------------------ skill
  cooldownLeft(heroId, skill) {
    return Math.max(0, (this.cd[`${heroId}:${skill}`] || 0) - this.now());
  }

  canCast(skill) {
    const sk = SKILLS[skill];
    const h = this.hero();
    if (!sk || !h || !h.alive) return 'Tidak bisa';
    if (this.cooldownLeft(state.active, skill) > 0) return 'Belum siap';
    if (h.mp < sk.mp) return 'MP kurang';
    if (sk.kind === 'revive' && !state.team.some((id) => !state.heroes[id].alive)) return 'Tidak ada yang gugur';
    return null;
  }

  cast(skill) {
    const why = this.canCast(skill);
    if (why) return why;
    const sk = SKILLS[skill];
    const h = this.hero();
    const st = this.stats();
    h.mp -= sk.mp;
    this.cd[`${state.active}:${skill}`] = this.now() + sk.cd;
    const p = this.scene.player;
    const power = (sk.stat === 'mag' ? st.mag : st.atk) * (sk.pow || 1);
    const el = sk.el;
    const color = EL_COLOR[el] || 0xffffff;
    const fx = this.scene.fx;
    const [dx, dy] = this.dirVec();
    audio.sfx(sk.kind === 'heal' || sk.kind === 'revive' ? 'heal' : el === 'ribbon' ? 'bind' : sk.stat === 'atk' ? 'slash' : 'magic', 0.7);
    this.castFlash(p, color);
    switch (sk.kind) {
      case 'bolt': {
        const ang = this.aimAngle(300);
        const n = sk.count || 1;
        for (let i = 0; i < n; i++) {
          const a = ang + (n > 1 ? (i - (n - 1) / 2) * (sk.spread || 0.2) : 0);
          this.shoot(p.x, p.y - 12, a, sk.proj || 'p_holy', power, el, sk.status, { pierce: sk.pierce, speed: 320, big: sk.big, life: 1100 });
        }
        break;
      }
      case 'drain': {
        this.shoot(p.x, p.y - 12, this.aimAngle(300), sk.proj || 'p_bolt', power, el, null, { drain: 15 });
        break;
      }
      case 'nova': {
        fx.ring(p.x, p.y - 8, sk.r, color, 380, 5);
        fx.burst(EL_FX[el] || 'hit', p.x, p.y - 8, 30);
        if (el === 'holy') this.scene.cameras.main.flash(200, 255, 240, 180);
        this.enemyList().forEach((e) => {
          if (Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) < sk.r + (e.isBoss ? 30 : 0)) this.damageEnemy(e, power, el, sk.status);
        });
        break;
      }
      case 'spin':
      case 'cone': {
        const r = sk.r || 50;
        const ang = Math.atan2(dy, dx);
        if (sk.kind === 'spin') {
          fx.ring(p.x, p.y - 8, r, color, 260, 6);
          fx.slash(p.x, p.y - 8, ang, r * 0.7, color, true);
          fx.slash(p.x, p.y - 8, ang + Math.PI, r * 0.7, color, true);
        } else {
          fx.slash(p.x + dx * 10, p.y - 8 + dy * 10, ang, r * 0.8, color, true);
          if (el === 'earth') fx.quake(p.x + dx * 30, p.y + dy * 30, r * 0.7);
        }
        if (el === 'ribbon') fx.burst('ribbon', p.x, p.y - 8, 24);
        const hits = sk.hits || 1;
        for (let k = 0; k < hits; k++) {
          this.scene.time.delayedCall(k * 140, () => {
            this.enemyList().forEach((e) => {
              const d = Phaser.Math.Distance.Between(p.x, p.y - 8, e.x, e.y - 8);
              if (d > r + (e.isBoss ? 34 : 0)) return;
              if (sk.kind === 'cone') {
                const a2 = Phaser.Math.Angle.Between(p.x, p.y - 8, e.x, e.y - 8);
                if (Math.abs(Phaser.Math.Angle.Wrap(a2 - ang)) > 1.0 && d > 18) return;
              }
              this.damageEnemy(e, power, el, sk.status, { knock: [dx, dy] });
            });
          });
        }
        break;
      }
      case 'dash': {
        const dist = sk.dist || 80;
        const sx = p.x;
        const sy = p.y;
        const tx = p.x + dx * dist;
        const ty = p.y + dy * dist;
        const ok = this.opts.canStand ? this.opts.canStand(tx, ty) : true;
        const fx2 = ok ? tx : p.x + dx * dist * 0.4;
        const fy2 = ok ? ty : p.y + dy * dist * 0.4;
        const ghost = this.scene.add.image(sx, sy, p.texture.key, p.frame.name).setOrigin(p.originX, p.originY).setAlpha(0.5).setTint(color).setDepth(p.depth);
        this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 300, onComplete: () => ghost.destroy() });
        p.body.reset(fx2, fy2);
        fx.burst(EL_FX[el] || 'wind', fx2, fy2 - 8, 14);
        if (power > 0) {
          this.enemyList().forEach((e) => {
            const d = Phaser.Geom.Line.GetNearestPoint(new Phaser.Geom.Line(sx, sy, fx2, fy2), new Phaser.Geom.Point(e.x, e.y));
            if (Phaser.Math.Distance.Between(d.x, d.y, e.x, e.y) < 26 + (e.isBoss ? 30 : 0)) this.damageEnemy(e, power, el, sk.status);
          });
        }
        this.hurtUntil = Math.max(this.hurtUntil, this.now() + 400);
        break;
      }
      case 'zone': {
        const tgt = this.nearest(p.x, p.y, 260);
        const zx = tgt ? tgt.x : p.x + dx * 70;
        const zy = tgt ? tgt.y : p.y + dy * 70;
        const circ = this.scene.add.image(zx, zy - 4, 'magic_circle').setDepth(3).setTint(color).setAlpha(0.8).setScale((sk.r * 2) / 64);
        this.scene.tweens.add({ targets: circ, angle: 180, alpha: 0, duration: 1200, onComplete: () => circ.destroy() });
        const ticks = el === 'fire' && sk.r >= 80 ? 4 : 2;
        for (let k = 0; k < ticks; k++) {
          this.scene.time.delayedCall(250 + k * 320, () => {
            if (!this.scene.sys.isActive()) return;
            if (el === 'fire' && sk.r >= 80) {
              const mx = zx + Phaser.Math.Between(-30, 30);
              const my = zy + Phaser.Math.Between(-20, 20);
              const met = this.scene.add.image(mx - 40, my - 120, 'p_fire').setScale(2.4).setDepth(9600).setBlendMode('ADD');
              this.scene.tweens.add({ targets: met, x: mx, y: my, duration: 220, onComplete: () => { met.destroy(); fx.burst('fire', mx, my, 20); this.scene.cameras.main.shake(80, 0.004); } });
            } else fx.burst(EL_FX[el] || 'hit', zx, zy - 6, 18);
            this.enemyList().forEach((e) => {
              if (Phaser.Math.Distance.Between(zx, zy, e.x, e.y) < sk.r + (e.isBoss ? 30 : 0)) this.damageEnemy(e, power / ticks * 1.4, el, sk.status);
            });
          });
        }
        break;
      }
      case 'chain': {
        let from = { x: p.x, y: p.y - 12 };
        const hit = [];
        for (let i = 0; i < (sk.count || 3); i++) {
          const cand = this.enemyList().filter((e) => !hit.includes(e) && Phaser.Math.Distance.Between(from.x, from.y, e.x, e.y) < 170);
          if (!cand.length) break;
          cand.sort((a, b) => Phaser.Math.Distance.Between(from.x, from.y, a.x, a.y) - Phaser.Math.Distance.Between(from.x, from.y, b.x, b.y));
          const e = cand[0];
          fx.lightning(from.x, from.y, e.x, e.y - 10);
          this.damageEnemy(e, power * (1 - i * 0.12), el, 'stun');
          hit.push(e);
          from = { x: e.x, y: e.y - 10 };
        }
        if (!hit.length) fx.lightning(p.x, p.y - 12, p.x + dx * 60, p.y - 12 + dy * 60);
        audio.sfx('zap', 0.6);
        break;
      }
      case 'bind': {
        const e = this.nearest(p.x, p.y, 220);
        if (!e) {
          fx.burst(EL_FX[el] || 'hit', p.x + dx * 30, p.y + dy * 30, 12);
          break;
        }
        this.damageEnemy(e, power, el, null);
        if (e.active && e.hp > 0) {
          if (e.isBoss) this.applyStatus(e, 'slow', el);
          else {
            e.status.bind = this.now() + (sk.dur || 4000);
            this.applyTint(e);
            this.drawBind(e, el);
          }
        }
        break;
      }
      case 'heal': {
        const ids = sk.self ? [state.active] : aliveTeam();
        ids.forEach((id) => {
          const hh = state.heroes[id];
          const ms = heroStats(id);
          hh.hp = Math.min(ms.maxHp, hh.hp + Math.round(ms.maxHp * sk.pow));
        });
        fx.burst('heal', p.x, p.y - 10, 26);
        fx.ring(p.x, p.y - 8, 50, 0x3fd47a, 400, 4);
        this.popNumber(p.x, p.y - 34, sk.self ? 'PULIH' : 'TIM PULIH', '#3fd47a');
        break;
      }
      case 'revive': {
        const down = state.team.filter((id) => !state.heroes[id].alive);
        const id = this.opts.pickRevive ? this.opts.pickRevive(down) : down[0];
        const hh = state.heroes[id];
        hh.alive = true;
        hh.hp = Math.round(heroStats(id).maxHp * sk.pow);
        audio.sfx('revive');
        fx.burst('holy', p.x, p.y - 10, 40);
        this.scene.cameras.main.flash(300, 255, 250, 200);
        this.popNumber(p.x, p.y - 34, `${HEROES[id].name} BANGKIT!`, '#fff2a8');
        this.opts.onRevive?.(id);
        break;
      }
      case 'buff': {
        this.buff[sk.buff] = this.now() + sk.dur;
        this.buff[`${sk.buff}Pow`] = sk.pow;
        fx.burst(EL_FX[el] || 'sound', p.x, p.y - 10, 26);
        this.popNumber(p.x, p.y - 34, sk.buff === 'atk' ? 'SERANGAN NAIK!' : 'PERTAHANAN NAIK!', '#ffd23f');
        break;
      }
      case 'shield': {
        this.buff.shield = this.now() + sk.dur;
        this.buff.shieldPow = sk.pow;
        fx.ring(p.x, p.y - 10, 34, color, 500, 4);
        this.popNumber(p.x, p.y - 34, 'PERISAI!', '#9ad8ff');
        audio.sfx('shield', 0.6);
        break;
      }
      case 'summon': {
        const g = this.scene.add.image(p.x + dx * 22 + 14, p.y + dy * 10, 'waystone_on').setScale(0.6).setDepth(p.y).setTint(0x9ae8ff);
        fx.burst('rune', g.x, g.y - 10, 20);
        const golem = { img: g, until: this.now() + sk.dur, next: 0, power: power };
        this.summons.push(golem);
        break;
      }
      case 'transform': {
        state.transformedUntil = Date.now() + sk.dur;
        this.scene.cameras.main.flash(400, 255, 240, 180);
        fx.burst('holy', p.x, p.y - 12, 50);
        audio.sfx('revive');
        this.popNumber(p.x, p.y - 34, 'WUJUD BINTANG FAJAR!', '#fff2a8');
        this.opts.onTransform?.();
        break;
      }
      default:
    }
    return null;
  }

  castFlash(p, color) {
    const c = this.scene.add.circle(p.x, p.y - 12, 6, color, 0.6).setDepth(9500).setBlendMode('ADD');
    this.scene.tweens.add({ targets: c, radius: 22, alpha: 0, duration: 260, onComplete: () => c.destroy() });
  }

  // gambar gulungan bedcover/rantai di musuh yang terikat
  drawBind(e, el) {
    e.bindGfx?.destroy();
    const g = this.scene.add.graphics().setDepth(e.depth + 1);
    const col = el === 'ribbon' ? 0xff9cc2 : 0x3a1a5a;
    const band = el === 'ribbon' ? 0xffe08a : 0x8a3ad0;
    const w = 20 * e.scaleX;
    const h = 22 * e.scaleY;
    g.fillStyle(col, 0.95).fillRoundedRect(-w / 2, -h, w, h, 6);
    g.fillStyle(band, 1).fillRect(-w / 2, -h * 0.7, w, 2).fillRect(-w / 2, -h * 0.35, w, 2);
    e.bindGfx = g;
    if (el === 'ribbon') this.scene.fx.burst('ribbon', e.x, e.y - 10, 14);
  }

  // ------------------------------------------------------------------ pembaruan per frame
  update(time, delta) {
    const p = this.scene.player;
    const d = delta / 1000;
    this.enemyList().forEach((e) => this.updateEnemy(e, p, time, d));
    // golem
    this.summons = this.summons.filter((g) => {
      if (time > g.until || !this.scene.sys.isActive()) {
        this.scene.fx.burst('rune', g.img.x, g.img.y - 10, 12);
        g.img.destroy();
        return false;
      }
      if (time > g.next) {
        const t = this.nearest(g.img.x, g.img.y, 200);
        if (t) {
          g.next = time + 700;
          this.shoot(g.img.x, g.img.y - 18, Phaser.Math.Angle.Between(g.img.x, g.img.y - 18, t.x, t.y - 10), 'p_bolt', g.power, 'rune', null, { speed: 300 });
        }
      }
      return true;
    });
    // teman (rekan guild / naga kecil)
    this.allies.forEach((a) => this.updateAlly(a, p, time, d));
    // peluru musuh lewat batas
    this.eshots.getChildren().forEach((s) => {
      if (s.active && s.born + 3000 < time) this.killShot(s);
    });
  }

  updateEnemy(e, p, time, d) {
    const st = e.status;
    if (this.opts.frozen?.()) {
      e.body.setVelocity(0, 0);
      return;
    }
    // efek status berkala
    ['burn', 'poison'].forEach((k) => {
      if (st[k] > time && st[`${k}Tick`] < time) {
        st[`${k}Tick`] = time + 600;
        const dmg = Math.max(1, Math.round(e.maxHp * (k === 'burn' ? 0.025 : 0.02)));
        e.hp -= dmg;
        this.popNumber(e.x, e.y - 22, `${dmg}`, k === 'burn' ? '#ffa060' : '#9ae060');
        if (e.hp <= 0) this.killEnemy(e);
      }
    });
    if (!e.active || e.hp <= 0) return;
    if (st.bind && st.bind < time) {
      delete st.bind;
      e.bindGfx?.destroy();
      e.bindGfx = null;
      this.applyTint(e);
    }
    if (e.bindGfx) e.bindGfx.setPosition(e.x, e.y + 2).setDepth(e.depth + 1);
    e.setDepth(e.y);
    // bar HP
    e.hpBar.clear();
    if (e.hp < e.maxHp && !e.isBoss) {
      const w = 22;
      e.hpBar.fillStyle(0x1b1624, 0.8).fillRect(e.x - w / 2 - 1, e.y - 30 * e.scaleY - 1, w + 2, 5);
      e.hpBar.fillStyle(0xff5d5d, 1).fillRect(e.x - w / 2, e.y - 30 * e.scaleY, w * (e.hp / e.maxHp), 3);
    }
    if (this.applyTintTick !== Math.floor(time / 300)) this.applyTint(e);
    if (e.knockUntil > time) return;
    const frozen = (st.freeze > time) || (st.stun > time) || (st.sleep > time) || (st.bind > time);
    if (frozen) {
      e.body.setVelocity(0, 0);
      e.anims.pause();
      return;
    }
    if (e.anims.isPaused) e.anims.resume();
    if (this.opts.ai?.(e, p, time, d)) return; // AI khusus (boss)
    const slow = st.slow > time ? 0.5 : 1;
    const dist = Phaser.Math.Distance.Between(e.x, e.y, p.x, p.y);
    const pAlive = !this.opts.playerHidden?.();
    const aggro = pAlive && dist < e.aggro && Phaser.Math.Distance.Between(e.x, e.y, e.home.x, e.home.y) < 360;
    const sp = e.speed * slow;
    if (aggro) {
      e.lastAggro = time;
      if (e.ai === 'shoot') {
        const want = dist > 120 ? 1 : dist < 80 ? -1 : 0;
        const a = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
        e.body.setVelocity(Math.cos(a) * sp * want, Math.sin(a) * sp * want);
        if (time > e.nextAct) {
          e.nextAct = time + 2100 - Math.min(800, e.lvl * 30);
          this.enemyShoot(e, a, e.def.proj || 'p_enemy');
        }
      } else if (e.ai === 'hop') {
        if (time > e.nextAct) {
          e.nextAct = time + 900;
          const a = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
          e.body.setVelocity(Math.cos(a) * sp * 2.2, Math.sin(a) * sp * 2.2);
          this.scene.time.delayedCall(380, () => e.active && e.body && e.body.setVelocity(0, 0));
        }
      } else {
        const a = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
        const wob = e.fly ? Math.sin(time / 200 + e.home.x) * 0.5 : 0;
        e.body.setVelocity(Math.cos(a + wob) * sp, Math.sin(a + wob) * sp);
      }
      e.setFlipX(p.x < e.x);
      // serangan sentuh
      if (dist < 18 + 6 * e.scaleX && time > e.nextHit) {
        e.nextHit = time + 900;
        this.hurtHero(e.atk);
      }
    } else {
      // jalan santai di sekitar rumah
      if (!e.wander || time > e.wander.until) {
        const back = Phaser.Math.Distance.Between(e.x, e.y, e.home.x, e.home.y) > 80;
        const a = back ? Phaser.Math.Angle.Between(e.x, e.y, e.home.x, e.home.y) : Math.random() * Math.PI * 2;
        const go = back || Math.random() < 0.6;
        e.wander = { until: time + 900 + Math.random() * 1400, vx: go ? Math.cos(a) * sp * 0.5 : 0, vy: go ? Math.sin(a) * sp * 0.5 : 0 };
        if (e.lastAggro && time - e.lastAggro < 3000 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.1);
      }
      e.body.setVelocity(e.wander.vx, e.wander.vy);
      if (e.wander.vx) e.setFlipX(e.wander.vx < 0);
    }
  }

  enemyShoot(e, a, tex, power = null, speed = 150) {
    const s = this.scene.physics.add.image(e.x, e.y - 14 * e.scaleY, tex).setDepth(9500).setRotation(a);
    if (tex !== 'p_arrow') s.setBlendMode('ADD');
    this.eshots.add(s);
    s.body.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
    s.body.setSize(8, 8);
    s.power = power ?? e.atk;
    s.born = this.now();
    audio.sfx(tex === 'p_arrow' ? 'arrow' : 'laser', 0.25);
    return s;
  }

  // teman yang ikut bertarung: { spr, kind: 'npc'|'pet', next }
  addAlly(spr, kind, power) {
    const a = { spr, kind, next: 0, power };
    this.allies.push(a);
    return a;
  }

  clearAllies() {
    this.allies.forEach((a) => a.spr.destroy());
    this.allies = [];
  }

  updateAlly(a, p, time) {
    const s = a.spr;
    if (!s.active) return;
    const tx = p.x - 22;
    const ty = p.y + (a.kind === 'pet' ? -26 : 6);
    const dist = Phaser.Math.Distance.Between(s.x, s.y, tx, ty);
    if (dist > 360) s.setPosition(tx, ty);
    else if (dist > 18) {
      const k = Math.min(1, (dist - 14) / 40);
      s.x += (tx - s.x) * 0.08 * (1 + k);
      s.y += (ty - s.y) * 0.08 * (1 + k);
    }
    s.setDepth(a.kind === 'pet' ? 9400 : s.y);
    if (a.kind === 'npc') {
      const moving = dist > 18;
      const key = `${s.texture.key}_walk_${Math.abs(tx - s.x) > Math.abs(ty - s.y) ? (tx < s.x ? 'left' : 'right') : ty < s.y ? 'up' : 'down'}`;
      if (moving && s.anims.currentAnim?.key !== key) s.play(key);
      if (!moving) s.anims.stop();
    }
    if (time > a.next) {
      const e = this.nearest(s.x, s.y, a.kind === 'pet' ? 180 : 120);
      if (e) {
        a.next = time + (a.kind === 'pet' ? 2600 : 1300);
        if (a.kind === 'pet') {
          this.shoot(s.x, s.y, Phaser.Math.Angle.Between(s.x, s.y, e.x, e.y - 10), 'p_fire', a.power, 'fire', 'burn', { speed: 260 });
          audio.sfx('fire', 0.3);
        } else {
          this.scene.fx.slash(e.x, e.y - 10, Phaser.Math.Angle.Between(s.x, s.y, e.x, e.y), 16, 0xffffff);
          this.damageEnemy(e, a.power, 'phys', null);
        }
      }
    }
  }

  destroy() {
    this.enemies.clear(true, true);
    this.shots.clear(true, true);
    this.eshots.clear(true, true);
    this.summons.forEach((g) => g.img.destroy());
    this.summons = [];
    this.clearAllies();
  }
}

export function allyPower() {
  return 8 + teamLevel() * 3;
}
