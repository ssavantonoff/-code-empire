import * as Phaser from 'phaser';
import './styles.css';
import { OfficeScene } from './game/OfficeScene.js';
import { GameState } from './game/GameState.js';
import { bindUI } from './ui/bindUI.js';
import { bindCompanyUI } from './ui/companyUI.js';
import { bindCompanyDev } from './ui/companyDev.js';
import { bindEventNotifications } from './ui/eventNotifications.js';

const gameState = new GameState();
bindUI(gameState);
bindCompanyUI(gameState);
bindCompanyDev(gameState);
bindEventNotifications(gameState);

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101a2b',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: '100%',
    height: '100%'
  },
  scene: [OfficeScene]
};

const game = new Phaser.Game(config);
game.registry.set('state', gameState);

window.addEventListener('resize', () => game.scale.refresh());
