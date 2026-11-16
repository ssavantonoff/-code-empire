import * as Phaser from 'phaser';
import './styles.css';
import { acquireGameSaveLease, bindGameSaveLifecycle } from './game/gameSaveLifecycle.js';
import { OfficeScene } from './game/OfficeScene.js';
import { GameState } from './game/GameState.js';
import { bindUI } from './ui/bindUI.js';
import { bindCompanyV3 } from './ui/companyV3.js';
import { bindCompanyUI } from './ui/companyUI.js';
import { bindCompanyDev } from './ui/companyDev.js';
import { bindEventWindow } from './ui/eventWindow.js';
import { bindCompanyEvents } from './ui/companyEvents.js';
import { bindClickProgression } from './ui/clickProgression.js';
import { bindCompanyTasks } from './ui/companyTasks.js';
import { bindCompanyTaskProgress } from './ui/companyTaskProgress.js';
import { bindCompanyBusinessCenter } from './ui/companyBusinessCenterV2.js';
import { bindCompanyBusinessMilestone } from './ui/companyBusinessMilestone.js';
import { bindCompanyBusinessAvailability } from './ui/companyBusinessAvailability.js';
import { bindCorporationNavigationGuard } from './ui/corporationNavigationGuard.js';
import { bindCorporationTabs } from './ui/corporationTabs.js';
import { bindCorporationUI } from './ui/corporationUI.js';
import { bindCorporationTransitionUI } from './ui/corporationTransitionUI.js';
import { bindCorporationHomeDevelopment } from './ui/corporationHomeDevelopment.js';
import { bindCorporationEuropeDevelopment } from './ui/corporationEuropeDevelopment.js';
import { bindCorporationEuropeMarket } from './ui/corporationEuropeMarket.js';
import { bindCorporationMapActivities } from './ui/corporationMapActivities.js';
import { bindCorporationMapZoom } from './ui/corporationMapZoom.js';
import { bindCorporationActivityPolish } from './ui/corporationActivityPolish.js';
import { bindCorporateProjectsUI } from './ui/corporateProjectsUI.js';
import { bindCorporationDealsUI } from './ui/corporationDealsUI.js';
import { bindCorporationAssetsUI } from './ui/corporationAssetsUI.js';

async function boot() {
  const lease = await acquireGameSaveLease();
  const gameState = new GameState({ writeBlock: () => lease.issue || (lease.release ? null : 'other-tab') });
  bindGameSaveLifecycle(gameState, lease);
  bindUI(gameState);
  bindCompanyV3(gameState);
  bindCompanyUI(gameState);
  bindCompanyDev(gameState);
  bindEventWindow(gameState);
  bindCompanyEvents(gameState);
  bindClickProgression(gameState);
  bindCompanyTasks(gameState);
  bindCompanyTaskProgress(gameState);
  bindCompanyBusinessCenter(gameState);
  bindCompanyBusinessMilestone(gameState);
  bindCompanyBusinessAvailability(gameState);
  bindCorporationNavigationGuard(gameState);
  bindCorporationTabs(gameState);
  bindCorporationEuropeMarket(gameState);
  bindCorporationUI(gameState);
  bindCorporationTransitionUI(gameState);
  bindCorporationHomeDevelopment(gameState);
  bindCorporationEuropeDevelopment(gameState);
  bindCorporationMapActivities(gameState);
  bindCorporationMapZoom(gameState);
  bindCorporationActivityPolish(gameState);
  bindCorporateProjectsUI(gameState);
  bindCorporationDealsUI(gameState);
  bindCorporationAssetsUI(gameState);

  const config = {
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#101a2b',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    scene: [OfficeScene]
  };

  const game = new Phaser.Game(config);
  game.registry.set('state', gameState);
  window.addEventListener('resize', () => game.scale.refresh());
}

boot();
