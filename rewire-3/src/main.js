import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import WorldScene from './scenes/WorldScene.js';
import UIScene from './scenes/UIScene.js';
import IntroScene from './scenes/IntroScene.js';
import DiscoverScene from './scenes/DiscoverScene.js';
import MeetScene from './scenes/MeetScene.js';
import StoryScene from './scenes/StoryScene.js';
import EndingScene from './scenes/EndingScene.js';
import DateScene from './scenes/DateScene.js';
import BossScene from './scenes/BossScene.js';
import MiniGameScene from './scenes/MiniGameScene.js';
import ChaseScene from './scenes/ChaseScene.js';
import RickrollScene from './scenes/RickrollScene.js';
import { state } from './state.js';
import { audio } from './audio.js';
import * as MAPDATA from './data/map.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0c0a12',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  input: { activePointers: 4 }, // joystick + tombol serang + skill bisa bersamaan
  scene: [BootScene, TitleScene, IntroScene, WorldScene, UIScene, DiscoverScene, MeetScene, StoryScene, EndingScene, DateScene, BossScene, MiniGameScene, RickrollScene, ChaseScene],
};

window.game = new Phaser.Game(config);

// Mode debug: buka http://localhost:5173/?debug lalu ketik __state di Console browser
if (location.search.includes('debug')) {
  Object.defineProperty(window, '__state', { get: () => state, configurable: true });
  window.__audio = audio;
  window.__map = MAPDATA;
}
