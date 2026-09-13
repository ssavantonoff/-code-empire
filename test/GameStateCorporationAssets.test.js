import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { DEAL_EFFECT_TYPES, DEAL_TEMPLATES, SAAS_COMPANIES, createCorporationDealOffer, snapshotDealOptions } from '../src/game/corporationDealRules.js';

const CORPORATION_SAVE_KEY = 'code-empire-corporation-v1';
const fixed = value => () => value;

class MemoryStorage {
  constructor() { this.values = new Map(); }
  clear() { this.values.clear(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  removeItem(key) { this.values.delete(key); }
  setItem(key, value) { this.values.set(key, String(value)); }
}

globalThis.localStorage = new MemoryStorage();

function stateWithCodeCloud(money = 100_000_000) {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'corporation';
  state.companyCorporationCreated = true;
  state.corporationOnboardingShown = true;
  state.money = money;
  state.corporationProducts.codeCloud = {
    id: 'code-cloud', name: 'Code Cloud', status: 'active', strategy: 'quality',
    category: 'normal', categoryName: 'Нормальный запуск', productValue: 2_700_000,
    incomePerSecond: 14_000, developmentStage: 0, specialization: null, runningUpgrade: null
  };
  return state;
}

function addSaas(state, companyId) {
  const company = SAAS_COMPANIES.find(item => item.id === companyId);
  const asset = {
    assetId: `saas-${company.id}`, companyId: company.id, displayName: company.name,
    description: company.description, category: 'SaaS-сервис', assetValue: company.assetValue,
    passiveIncome: company.passiveIncome, acquired: true, upgradeLevel: 0, runningUpgrade: null
  };
  state.corporationAssets.push(asset);
  return asset;
}

const effect = (type, target, modifier = 0, flatIncome = 0, remainingDuration = 100) => ({
  id: `${type}-${modifier}`, type, target, modifier, flatIncome,
  duration: remainingDuration, remainingDuration
});

test('Code Cloud upgrade start is atomic and completion applies stage-derived values once', () => {
  const state = stateWithCodeCloud(30_000_000);
  assert.deepEqual(state.startCorporationAssetUpgrade('code-cloud', 'enterprise-2'), { ok: false, error: 'prerequisite' });
  const started = state.startCorporationAssetUpgrade('code-cloud', 'infrastructure', fixed(0));
  assert.equal(started.ok, true);
  assert.equal(state.money, 20_000_000);
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'infrastructure').ok, false);
  assert.equal(state.money, 20_000_000);
  state.tickCorporationAssets(44);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 14_000);
  assert.equal(state.corporationCodeCloudAssetValue, 2_700_000);
  const events = state.tickCorporationAssets(1);
  assert.equal(events.length, 1);
  assert.equal(state.corporationProducts.codeCloud.developmentStage, 1);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 18_200);
  assert.equal(state.corporationCodeCloudAssetValue, 11_700_000);
  assert.equal(state.corporationProducts.codeCloud.runningUpgrade, null);
  assert.deepEqual(state.tickCorporationAssets(100), []);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 18_200);
});

test('Enterprise specialization is fixed on Start and survives reload without branch switching', () => {
  const state = stateWithCodeCloud();
  state.corporationProducts.codeCloud.developmentStage = 1;
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'enterprise-2').ok, true);
  assert.equal(state.corporationProducts.codeCloud.specialization, 'enterprise');
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'scale-2').ok, false);
  state.tickCorporationAssets(17.5);
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationProducts.codeCloud.specialization, 'enterprise');
  assert.equal(restored.corporationProducts.codeCloud.runningUpgrade.remainingTime, 42.5);
  assert.equal(restored.startCorporationAssetUpgrade('code-cloud', 'scale-2').ok, false);
  restored.tickCorporationAssets(42.5);
  assert.equal(restored.corporationProducts.codeCloud.developmentStage, 2);
  assert.equal(restored.startCorporationAssetUpgrade('code-cloud', 'scale-3').ok, false);
  assert.equal(restored.startCorporationAssetUpgrade('code-cloud', 'enterprise-3').ok, true);
});

test('Scale specialization starts and reaches its own final stage only', () => {
  const state = stateWithCodeCloud();
  state.corporationProducts.codeCloud.developmentStage = 1;
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'scale-2').ok, true);
  assert.equal(state.corporationProducts.codeCloud.specialization, 'scale');
  state.tickCorporationAssets(60);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 23_800);
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'enterprise-3').ok, false);
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'scale-3').ok, true);
  state.tickCorporationAssets(75);
  assert.equal(state.corporationProducts.codeCloud.developmentStage, 3);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 28_700);
});

test('insufficient cash and invalid Asset leave progression and money unchanged', () => {
  const state = stateWithCodeCloud(9_999_999);
  assert.deepEqual(state.startCorporationAssetUpgrade('missing', 'missing'), { ok: false, error: 'asset' });
  assert.deepEqual(state.startCorporationAssetUpgrade('code-cloud', 'infrastructure'), { ok: false, error: 'money' });
  assert.equal(state.money, 9_999_999);
  assert.equal(state.corporationProducts.codeCloud.runningUpgrade, null);
});

test('different Assets develop in parallel while each Asset accepts only one upgrade', () => {
  const state = stateWithCodeCloud();
  addSaas(state, 'dataflow');
  addSaas(state, 'deploymate');
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'infrastructure').ok, true);
  assert.equal(state.startCorporationAssetUpgrade('saas-dataflow', 'dataflow-1').ok, true);
  assert.equal(state.startCorporationAssetUpgrade('saas-deploymate', 'deploymate-1').ok, true);
  assert.equal(state.corporationRunningAssetDevelopmentCount, 3);
  const money = state.money;
  assert.equal(state.startCorporationAssetUpgrade('saas-dataflow', 'dataflow-1').ok, false);
  assert.equal(state.money, money);
  assert.equal(state.corporationAssetIncomePerSecond, 6_300);
  const events = state.tickCorporationAssets(40);
  assert.equal(events.length, 2);
  assert.equal(state.corporationAssets[0].upgradeLevel, 1);
  assert.equal(state.corporationAssets[1].upgradeLevel, 1);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 14_000);
  assert.equal(state.corporationAssetIncomePerSecond, 8_600);
  assert.equal(state.corporationRunningAssetDevelopmentCount, 1);
  assert.equal(state.tickCorporationAssets(5).length, 1);
});

test('central Corporation tick advances Asset and Deal timers together', () => {
  const state = stateWithCodeCloud();
  state.corporationDeals.activated = true;
  state.corporationDeals.nextOfferTimer = 500;
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5, 0, 100)];
  state.startCorporationAssetUpgrade('code-cloud', 'infrastructure');
  state.tickCorporation(1, fixed(0));
  assert.equal(state.corporationProducts.codeCloud.runningUpgrade.remainingTime, 44);
  assert.equal(state.corporationDeals.temporaryEffects[0].remainingDuration, 99);
  assert.equal(state.corporationDeals.nextOfferTimer, 499);
});

test('SaaS upgrades are sequential, stop at level 2 and never increment income twice', () => {
  const state = stateWithCodeCloud();
  addSaas(state, 'ticketloop');
  assert.equal(state.startCorporationAssetUpgrade('saas-ticketloop', 'ticketloop-2').ok, false);
  assert.equal(state.startCorporationAssetUpgrade('saas-ticketloop', 'ticketloop-1').ok, true);
  assert.equal(state.corporationAssetIncomePerSecond, 2_600);
  state.tickCorporationAssets(35);
  assert.equal(state.corporationAssetIncomePerSecond, 3_600);
  assert.equal(state.startCorporationAssetUpgrade('saas-ticketloop', 'ticketloop-2').ok, true);
  state.tickCorporationAssets(50);
  assert.equal(state.corporationAssetIncomePerSecond, 5_100);
  assert.equal(state.corporationAssets[0].upgradeLevel, 2);
  assert.equal(state.startCorporationAssetUpgrade('saas-ticketloop', 'ticketloop-3').ok, false);
  state.tickCorporationAssets(500);
  assert.equal(state.corporationAssetIncomePerSecond, 5_100);
});

test('save/load preserves remaining time, levels and temporary effects without offline progress', () => {
  const state = stateWithCodeCloud();
  addSaas(state, 'invoicepilot');
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5, 0, 217.5)];
  state.startCorporationAssetUpgrade('saas-invoicepilot', 'invoicepilot-1');
  state.tickCorporationAssets(12.5);
  state.saveCorporationProgress();
  const raw = JSON.parse(localStorage.getItem(CORPORATION_SAVE_KEY));
  raw.savedAt = Date.now() - 86_400_000;
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify(raw));
  const restored = new GameState();
  assert.equal(restored.corporationAssets[0].runningUpgrade.remainingTime, 27.5);
  assert.equal(restored.corporationAssetIncomePerSecond, 2_900);
  assert.equal(restored.corporationDeals.temporaryEffects[0].remainingDuration, 217.5);
  restored.tickCorporationAssets(27.5);
  restored.saveCorporationProgress();
  const completed = new GameState();
  assert.equal(completed.corporationAssets[0].upgradeLevel, 1);
  assert.equal(completed.corporationAssets[0].runningUpgrade, null);
  assert.equal(completed.corporationAssetIncomePerSecond, 4_000);
  assert.deepEqual(completed.tickCorporationAssets(100), []);
});

test('Deal percentages recalculate from permanent Code Cloud income while White-label stays flat', () => {
  const state = stateWithCodeCloud();
  const product = state.corporationProducts.codeCloud;
  product.developmentStage = 3;
  product.specialization = 'scale';
  state.corporationDeals.temporaryEffects = [
    effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5),
    effect(DEAL_EFFECT_TYPES.exclusiveLicense, 'codeCloud', -.35),
    effect(DEAL_EFFECT_TYPES.whiteLabel, 'deals', 0, 6_000)
  ];
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 28_700);
  assert.equal(state.corporationCodeCloudCurrentIncomePerSecond, 33_005);
  assert.equal(state.corporationProductIncomePerSecond, 33_005);
  assert.equal(state.corporationDealFlatIncomePerSecond, 6_000);
  assert.equal(state.corporationIncomePerSecond, 39_005);
});

test('active Integration automatically uses a newly completed permanent income without restarting', () => {
  const state = stateWithCodeCloud();
  state.corporationProducts.codeCloud.developmentStage = 1;
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5, 0, 217.5)];
  assert.equal(state.startCorporationAssetUpgrade('code-cloud', 'scale-2').ok, true);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 18_200);
  assert.equal(state.corporationCodeCloudCurrentIncomePerSecond, 27_300);
  state.tickCorporationAssets(60);
  assert.equal(state.corporationCodeCloudPermanentIncomePerSecond, 23_800);
  assert.equal(state.corporationCodeCloudCurrentIncomePerSecond, 35_700);
  assert.equal(state.corporationDeals.temporaryEffects[0].remainingDuration, 217.5);
});

test('Assets totals exclude temporary Deals and future running-upgrade values', () => {
  const state = stateWithCodeCloud();
  state.corporationProducts.codeCloud.developmentStage = 3;
  state.corporationProducts.codeCloud.specialization = 'scale';
  const dataflow = addSaas(state, 'dataflow');
  dataflow.upgradeLevel = 1;
  state.corporationDeals.temporaryEffects = [
    effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5),
    effect(DEAL_EFFECT_TYPES.whiteLabel, 'deals', 0, 6_000)
  ];
  assert.equal(state.corporationTotalAssetValue, 55_700_000);
  assert.equal(state.corporationPermanentAssetIncomePerSecond, 32_800);
  state.startCorporationAssetUpgrade('saas-dataflow', 'dataflow-2');
  assert.equal(state.corporationTotalAssetValue, 55_700_000);
  assert.equal(state.corporationPermanentAssetIncomePerSecond, 32_800);
});

test('Enterprise bonus applies at Deal snapshot time with tier-before-rounding economics', () => {
  const stage2 = snapshotDealOptions(DEAL_TEMPLATES.corporate_client, 2, null, 1.10);
  assert.equal(stage2[0].payout, 3_300_000);
  assert.equal(stage2[0].enterpriseBonus, 10);
  assert.equal(stage2[0].cost, 1_900_000);
  assert.equal(stage2[1].flatIncome, 13_000);
  assert.equal(stage2[1].enterpriseBonus, 0);
  const stage3 = snapshotDealOptions(DEAL_TEMPLATES.corporate_client, 2, null, 1.20);
  assert.equal(stage3[0].payout, 3_600_000);
  const partnership = snapshotDealOptions(DEAL_TEMPLATES.strategic_partnership, 2, null, 1.20);
  assert.equal(partnership[0].payout, 3_600_000);
  assert.equal(partnership[1].payout, 2_300_000);
  assert.equal(partnership[1].reputation, 1);
  assert.equal(partnership[1].cost, 1_900_000);
  const license = snapshotDealOptions(DEAL_TEMPLATES.code_cloud_license, 2, null, 1.20);
  assert.deepEqual(license.map(option => option.enterpriseBonus), [20, 20]);
  assert.equal(license[1].payout, 3_300_000);
  for (const id of ['startup_investment', 'white_label', 'code_cloud_integration', 'europe_alliance']) {
    assert.equal(snapshotDealOptions(DEAL_TEMPLATES[id], 2, null, 1.20).every(option => option.enterpriseBonus === 0), true);
  }
  const acquisition = snapshotDealOptions(DEAL_TEMPLATES.saas_acquisition, 2, SAAS_COMPANIES[0], 1.20)[0];
  assert.equal(acquisition.cost, SAAS_COMPANIES[0].price);
  assert.equal(acquisition.enterpriseBonus, undefined);
});

test('existing and reloaded pending Deals do not change after Enterprise completion', () => {
  const state = stateWithCodeCloud();
  state.corporationDeals.activated = true;
  const before = createCorporationDealOffer(state, fixed(0));
  assert.equal(before.templateId, 'corporate_client');
  assert.equal(before.options[0].payout, 2_400_000);
  state.corporationProducts.codeCloud.developmentStage = 3;
  state.corporationProducts.codeCloud.specialization = 'enterprise';
  assert.equal(before.options[0].payout, 2_400_000);
  state.corporationDeals.pendingOffers = [before];
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationDeals.pendingOffers[0].options[0].payout, 2_400_000);
  restored.corporationDeals.pendingOffers = [];
  restored.corporationDeals.recentTemplateIds = [];
  const after = createCorporationDealOffer(restored, fixed(0));
  assert.equal(after.options[0].payout, 2_900_000);
  assert.equal(after.options[0].enterpriseBonus, 20);
});

test('legacy Assets migrate to level zero without changing their launch baselines', () => {
  localStorage.clear();
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify({
    version: 1,
    stage: 'corporation',
    companyCorporationCreated: true,
    money: 20_000_000,
    corporationProducts: { codeCloud: { id: 'code-cloud', productValue: 16_700_000, incomePerSecond: 18_000 } },
    corporationAssets: [{ assetId: 'saas-dataflow', companyId: 'dataflow', displayName: 'DataFlow', assetValue: 9_000_000, passiveIncome: 3_000 }]
  }));
  const restored = new GameState();
  assert.equal(restored.corporationProducts.codeCloud.developmentStage, 0);
  assert.equal(restored.corporationProducts.codeCloud.specialization, null);
  assert.equal(restored.corporationProducts.codeCloud.runningUpgrade, null);
  assert.equal(restored.corporationCodeCloudPermanentIncomePerSecond, 18_000);
  assert.equal(restored.corporationCodeCloudAssetValue, 16_700_000);
  assert.equal(restored.corporationAssets[0].upgradeLevel, 0);
  assert.equal(restored.corporationAssets[0].runningUpgrade, null);
  assert.equal(restored.corporationAssetIncomePerSecond, 3_000);
  assert.equal(restored.corporationIncomePerSecond, 21_000);
});
