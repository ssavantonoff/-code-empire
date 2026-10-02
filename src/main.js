import * as Phaser from 'phaser';
import './styles.css';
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

const gameState = new GameState();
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

window.addEventListener('stage-change', event => {
  if (event.detail !== 'freelancer') return;
  gameState.companyCompletedTasks = 0;
  gameState.companyBusinessTutorialSeen = false;
  gameState.companyCorporationCreated = false;
  gameState.corporationOnboardingShown = false;
  gameState.corporationBaseIncomePerSecond = 0;
  gameState.corporationEuropeShare = 0;
  gameState.corporationEuropeIncomePerSecond = 0;
  gameState.corporationEuropeProspects = 80;
  gameState.corporationEuropeCompetition = 70;
  gameState.corporationEuropeSetback = 0;
  gameState.corporationEuropeLastOutcome = 'none';
  gameState.corporationEuropeCampaignsWon = 0;
  gameState.corporationEuropeLastCampaignStrategy = 'none';
  gameState.corporationEuropeNexoraShare = 45;
  gameState.corporationEuropeVeltrixShare = 30;
  gameState.corporationEuropeOtherShare = 25;
  gameState.corporationEuropeLastShareLosses = { nexora: 0, veltrix: 0, other: 0 };
  gameState.corporationHomeDevelopment = { development: 0, brand: 0, scale: 0 };
  gameState.corporationEuropeDevelopment = { product: 0, promotion: 0, presence: 0 };
  gameState.corporateProject = null;
  gameState.corporationProducts = {};
  gameState.resetCorporationNorthAmericaState();
  gameState.resetCorporationDealsState();
  gameState.clearCorporationProgressSave();
});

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
