import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import {
  DEAL_EFFECT_TYPES,
  canSpawnDealTemplate,
  dealGenerationContext
} from '../src/game/corporationDealRules.js';

const CORPORATION_SAVE_KEY = 'code-empire-corporation-v1';

class MemoryStorage {
  constructor() { this.values = new Map(); }
  clear() { this.values.clear(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  removeItem(key) { this.values.delete(key); }
  setItem(key, value) { this.values.set(key, String(value)); }
}

globalThis.localStorage = new MemoryStorage();

function corporationState() {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'corporation';
  state.companyCorporationCreated = true;
  state.corporationOnboardingShown = true;
  state.money = 20_000_000;
  return state;
}

test('Company to Corporation transaction, starting capital and persisted onboarding are applied once', () => {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'company';
  state.money = 20_000_000;

  assert.equal(state.createCorporation(15_000_000, 5_000_000, true), true);
  assert.equal(state.money, 10_000_000);
  assert.equal(state.corporationOnboardingShown, false);
  assert.equal(state.corporationDeals.activated, false);
  assert.equal(state.createCorporation(15_000_000, 5_000_000, true), false);
  assert.equal(state.money, 10_000_000);

  const midTransitionReload = new GameState();
  assert.equal(midTransitionReload.money, 10_000_000);
  assert.equal(midTransitionReload.corporationOnboardingShown, false);
  assert.equal(midTransitionReload.corporationDeals.activated, false);
  assert.equal(midTransitionReload.markCorporationOnboardingShown(), true);

  const completedReload = new GameState();
  assert.equal(completedReload.money, 10_000_000);
  assert.equal(completedReload.corporationOnboardingShown, true);
  assert.equal(completedReload.markCorporationOnboardingShown(), false);
  assert.equal(completedReload.markCorporationMeaningfulAction(() => 0), true);
  assert.equal(completedReload.corporationDeals.activated, true);
});

test('legacy Corporation saves without an onboarding field stay completed', () => {
  localStorage.clear();
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify({
    version: 1,
    stage: 'corporation',
    companyCorporationCreated: true,
    money: 10_000_000,
    corporationBaseIncomePerSecond: 20_000
  }));
  const state = new GameState();
  assert.equal(state.corporationOnboardingShown, true);
});

test('Code Cloud Deal grace lasts 45 open-app seconds and never forces an offer', () => {
  const state = corporationState();
  state.corporationProducts.codeCloud = { id: 'code-cloud', incomePerSecond: 14_000 };
  state.corporationDeals.activated = true;
  state.corporationDeals.firstOfferSpawned = true;
  state.corporationDeals.nextOfferTimer = 1_000;
  state.startCorporationDealEligibilityGrace('codeCloud');

  for (const id of ['code_cloud_license', 'code_cloud_integration', 'white_label']) {
    assert.equal(canSpawnDealTemplate(id, dealGenerationContext(state)), false);
  }
  state.tickCorporationDeals(44, () => 0);
  assert.equal(state.corporationDeals.eligibilityGrace.codeCloud, 1);
  assert.equal(state.corporationDeals.pendingOffers.length, 0);
  assert.equal(canSpawnDealTemplate('code_cloud_license', dealGenerationContext(state)), false);
  state.tickCorporationDeals(1, () => 0);
  assert.equal(state.corporationDeals.eligibilityGrace.codeCloud, 0);
  assert.equal(state.corporationDeals.pendingOffers.length, 0);
  assert.equal(canSpawnDealTemplate('code_cloud_license', dealGenerationContext(state)), true);
});

test('first successful Europe campaign starts Alliance grace for 45 seconds', () => {
  const state = corporationState();
  state.corporationDeals.activated = true;
  state.corporationDeals.nextOfferTimer = 1_000;
  assert.equal(canSpawnDealTemplate('europe_alliance', dealGenerationContext(state)), false);
  state.corporationEuropeCampaignsWon = 1;
  state.applyCorporationEuropeOutcome('success');
  assert.equal(state.corporationDeals.eligibilityGrace.europeAlliance, 45);
  assert.equal(canSpawnDealTemplate('europe_alliance', dealGenerationContext(state)), false);
  state.tickCorporationDeals(44, () => 0);
  assert.equal(canSpawnDealTemplate('europe_alliance', dealGenerationContext(state)), false);
  state.tickCorporationDeals(1, () => 0);
  assert.equal(canSpawnDealTemplate('europe_alliance', dealGenerationContext(state)), true);
});

test('Deal grace remaining time survives reload without offline progression', () => {
  const state = corporationState();
  state.corporationProducts.codeCloud = { id: 'code-cloud', incomePerSecond: 14_000 };
  state.corporationDeals.activated = true;
  state.corporationDeals.nextOfferTimer = 500;
  state.startCorporationDealEligibilityGrace('codeCloud');
  state.tickCorporationDeals(27.5, () => 0);
  state.saveCorporationProgress();
  const raw = JSON.parse(localStorage.getItem(CORPORATION_SAVE_KEY));
  raw.savedAt = Date.now() - 86_400_000;
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify(raw));

  const restored = new GameState();
  assert.equal(restored.corporationDeals.eligibilityGrace.codeCloud, 17.5);
  assert.equal(restored.corporationDeals.pendingOffers.length, 0);
});

test('Assets represent the live Code Cloud product and SaaS without adding product income twice', () => {
  const state = corporationState();
  assert.deepEqual(state.corporationAssetRepresentations, []);
  const product = {
    id: 'code-cloud', name: 'Code Cloud', status: 'active', strategy: 'quality',
    category: 'normal', categoryName: 'Нормальный запуск', productValue: 2_700_000, incomePerSecond: 14_000
  };
  state.corporationProducts.codeCloud = product;
  assert.equal(state.corporationAssetRepresentations.length, 1);
  assert.equal(state.corporationAssetRepresentations[0].assetValue, product.productValue);
  assert.equal(state.corporationAssetRepresentations[0].passiveIncome, product.incomePerSecond);
  assert.equal(state.corporationIncomePerSecond, 14_000);
  void state.corporationAssetRepresentations;
  assert.equal(state.corporationIncomePerSecond, 14_000);

  product.incomePerSecond = 18_000;
  assert.equal(state.corporationAssetRepresentations[0].passiveIncome, 18_000);
  state.corporationAssets.push({ assetId: 'saas-dataflow', companyId: 'dataflow', displayName: 'DataFlow', category: 'SaaS-сервис', assetValue: 9_000_000, passiveIncome: 3_000, acquired: true });
  assert.equal(state.corporationAssetRepresentations.length, 2);
  assert.equal(state.corporationAssetIncomePerSecond, 3_000);
  assert.equal(state.corporationIncomePerSecond, 21_000);

  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationAssetRepresentations.filter(asset => asset.kind === 'product').length, 1);
  assert.equal(restored.corporationAssetRepresentations.filter(asset => asset.kind === 'saas').length, 1);
  assert.equal(restored.corporationIncomePerSecond, 21_000);
});

test('Corporation income breakdown keeps permanent and temporary sources separate', () => {
  const state = corporationState();
  state.corporationBaseIncomePerSecond = 34_142;
  state.corporationHomeDevelopment = { development: 1, brand: 1, scale: 1 };
  state.corporationEuropeIncomePerSecond = 12_000;
  state.corporationEuropeDevelopment = { product: 0, promotion: 0, presence: 1 };
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  state.corporationAssets = [{ assetId: 'saas-dataflow', passiveIncome: 3_000 }];
  state.corporationDeals.temporaryEffects = [
    { type: DEAL_EFFECT_TYPES.integration, target: 'codeCloud', modifier: .5, remainingDuration: 100 },
    { type: DEAL_EFFECT_TYPES.whiteLabel, target: 'deals', flatIncome: 4_000, remainingDuration: 100 }
  ];

  assert.deepEqual(state.corporationIncomeBreakdown, {
    homeBase: 34_142,
    homePermanentUpgrades: 8_877,
    homeTotal: 43_019,
    europeBase: 12_000,
    europePermanentUpgrades: 2_112,
    europePercentageDeals: 0,
    europeTotal: 14_112,
    codeCloudBase: 14_000,
    codeCloudPercentageDeals: 7_000,
    codeCloudTotal: 21_000,
    otherProducts: 0,
    saasAssets: 3_000,
    flatDeals: 4_000,
    northAmericaTotal: 0,
    total: 85_131
  });
  assert.equal(state.corporationIncomePerSecond, 85_131);
});
