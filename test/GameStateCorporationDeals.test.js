import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import {
  ACQUISITION_COOLDOWN,
  DEAL_EFFECT_TYPES,
  DEAL_TEMPLATES,
  SAAS_COMPANIES,
  snapshotDealOptions
} from '../src/game/corporationDealRules.js';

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

function corporationState(money = 20_000_000) {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'corporation';
  state.companyCorporationCreated = true;
  state.money = money;
  return state;
}

function addOffer(state, templateId, { tier = 1, asset = null, lifetime = null } = {}) {
  const template = DEAL_TEMPLATES[templateId];
  const company = asset || null;
  const offer = {
    id: `test-${templateId}-${state.corporationDeals.nextDealId++}`,
    templateId,
    title: template.title,
    shortTitle: template.shortTitle,
    category: template.category,
    icon: template.icon,
    counterpart: company?.name || 'Vertex Systems',
    description: template.description,
    tier,
    instant: Boolean(template.instant),
    offerDuration: template.offerDuration,
    remainingLifetime: lifetime ?? template.offerDuration,
    executionDuration: template.executionDuration,
    options: snapshotDealOptions(template, tier, company),
    saasCompany: company,
    status: 'pending'
  };
  state.corporationDeals.pendingOffers.push(offer);
  state.corporationDeals.activated = true;
  state.corporationDeals.firstOfferSpawned = true;
  state.corporationDeals.nextOfferTimer ??= 60;
  return offer;
}

function effect(type, target, modifier = 0, flatIncome = 0, remainingDuration = 100) {
  return { id: type, sourceDealId: type, type, target, modifier, flatIncome, duration: remainingDuration, remainingDuration };
}

test('opening Corporation alone does not activate Deals', () => {
  const state = corporationState();
  state.tickCorporationDeals(120, fixed(0));
  assert.equal(state.corporationDeals.activated, false);
  assert.equal(state.corporationDeals.pendingOffers.length, 0);
});

test('a meaningful Corporation action activates Deals and schedules the first offer', () => {
  const state = corporationState();
  assert.equal(state.markCorporationMeaningfulAction(fixed(0)), true);
  assert.equal(state.corporationDeals.activated, true);
  assert.equal(state.corporationDeals.nextOfferTimer, 30);
  assert.equal(state.markCorporationMeaningfulAction(fixed(1)), false);
  assert.equal(state.corporationDeals.nextOfferTimer, 30);
});

test('old progressed Corporation save activates Deals without offline progress', () => {
  localStorage.clear();
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify({
    version: 1,
    stage: 'corporation',
    money: 5_000_000,
    reputation: 35,
    corporationProducts: { codeCloud: { incomePerSecond: 14_000 } }
  }));
  const state = new GameState();
  assert.equal(state.corporationDeals.activated, true);
  assert.ok(state.corporationDeals.nextOfferTimer >= 30 && state.corporationDeals.nextOfferTimer <= 45);
  assert.equal(state.corporationDeals.pendingOffers.length, 0);
});

test('old save with a real Corporation upgrade also activates Deals', () => {
  localStorage.clear();
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify({
    version: 1,
    stage: 'corporation',
    companyCorporationCreated: true,
    money: 5_000_000,
    corporationHomeDevelopment: { development: 1, brand: 0, scale: 0 },
    corporationProducts: {}
  }));
  const state = new GameState();
  assert.equal(state.corporationDeals.activated, true);
  assert.ok(state.corporationDeals.nextOfferTimer >= 30 && state.corporationDeals.nextOfferTimer <= 45);
});

test('scheduler spawns exactly one offer even after a large delta', () => {
  const state = corporationState();
  state.markCorporationMeaningfulAction(fixed(0));
  const events = state.tickCorporationDeals(300, fixed(0));
  assert.equal(events.filter(event => event.type === 'offer-spawned').length, 1);
  assert.equal(state.corporationDeals.pendingOffers.length, 1);
  assert.ok(state.corporationDeals.nextOfferTimer >= 55 && state.corporationDeals.nextOfferTimer <= 75);
});

test('scheduler stops at three pending offers and creates no hidden queue', () => {
  const state = corporationState();
  addOffer(state, 'corporate_client', { lifetime: 10_000 });
  addOffer(state, 'startup_investment', { lifetime: 10_000 });
  addOffer(state, 'strategic_partnership', { lifetime: 10_000 });
  state.corporationDeals.nextOfferTimer = 0;
  state.tickCorporationDeals(1_000, fixed(0));
  assert.equal(state.corporationDeals.pendingOffers.length, 3);
  assert.equal(state.corporationDeals.nextOfferTimer, null);

  assert.equal(state.rejectCorporationDeal(state.corporationDeals.pendingOffers[2].id, fixed(0)), true);
  assert.equal(state.corporationDeals.nextOfferTimer, 55);
  state.tickCorporationDeals(54, fixed(0));
  assert.equal(state.corporationDeals.pendingOffers.length, 2);
  state.tickCorporationDeals(1, fixed(0));
  assert.equal(state.corporationDeals.pendingOffers.length, 3);
});

test('Timed Deal charges on Accept, pays only at completion and cannot reward twice', () => {
  const state = corporationState(5_000_000);
  const offer = addOffer(state, 'corporate_client');
  const accepted = state.acceptCorporationDeal(offer.id, 'fixed', fixed(0));
  assert.equal(accepted.ok, true);
  assert.equal(accepted.instant, false);
  assert.equal(state.money, 3_500_000);
  assert.equal(state.corporationDeals.runningDeals.length, 1);
  assert.equal(typeof state.cancelCorporationDeal, 'undefined');
  state.tickCorporationDeals(44, fixed(0));
  assert.equal(state.money, 3_500_000);
  state.tickCorporationDeals(1, fixed(0));
  assert.equal(state.money, 5_900_000);
  assert.equal(state.corporationDeals.runningDeals.length, 0);
  assert.equal(state.corporationDeals.history.at(-1).status, 'Completed');
  state.tickCorporationDeals(500, fixed(0));
  assert.equal(state.money, 5_900_000);
});

test('Instant License applies cash and Exclusive modifier atomically', () => {
  const state = corporationState(1_000_000);
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  const offer = addOffer(state, 'code_cloud_license');
  const result = state.acceptCorporationDeal(offer.id, 'exclusive', fixed(0));
  assert.equal(result.ok, true);
  assert.equal(result.instant, true);
  assert.equal(state.money, 3_200_000);
  assert.equal(state.corporationProductIncomePerSecond, 9_100);
  assert.equal(state.corporationDeals.runningDeals.length, 0);
  assert.equal(state.corporationDeals.history.length, 1);
});

test('Timed percentage and flat effects start only after completion', () => {
  const integrationState = corporationState();
  integrationState.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  const integration = addOffer(integrationState, 'code_cloud_integration');
  integrationState.acceptCorporationDeal(integration.id, 'integration', fixed(0));
  assert.equal(integrationState.corporationProductIncomePerSecond, 14_000);
  assert.equal(integrationState.reputation, 12);
  integrationState.tickCorporationDeals(49, fixed(0));
  assert.equal(integrationState.corporationProductIncomePerSecond, 14_000);
  integrationState.tickCorporationDeals(1, fixed(0));
  assert.equal(integrationState.corporationProductIncomePerSecond, 21_000);
  assert.equal(integrationState.reputation, 13);

  const clientState = corporationState();
  const client = addOffer(clientState, 'corporate_client');
  clientState.acceptCorporationDeal(client.id, 'revenue_share', fixed(0));
  assert.equal(clientState.corporationDealFlatIncomePerSecond, 0);
  clientState.tickCorporationDeals(45, fixed(0));
  assert.equal(clientState.corporationDealFlatIncomePerSecond, 10_000);
});

test('Partnership, Alliance and White-label apply only their specified rewards', () => {
  const partnership = corporationState();
  partnership.reputation = 100;
  const publicOffer = addOffer(partnership, 'strategic_partnership');
  partnership.acceptCorporationDeal(publicOffer.id, 'public', fixed(0));
  partnership.tickCorporationDeals(45, fixed(0));
  assert.equal(partnership.money, 20_000_000);
  assert.equal(partnership.reputation, 100);

  const alliance = corporationState();
  alliance.corporationEuropeCampaignsWon = 1;
  alliance.corporationEuropeIncomePerSecond = 12_000;
  const allianceOffer = addOffer(alliance, 'europe_alliance');
  alliance.acceptCorporationDeal(allianceOffer.id, 'alliance', fixed(0));
  alliance.tickCorporationDeals(45, fixed(0));
  assert.equal(alliance.corporationEuropeCurrentIncomePerSecond, 15_600);
  assert.equal(alliance.reputation, 13);

  const whiteLabel = corporationState();
  whiteLabel.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  const whiteLabelOffer = addOffer(whiteLabel, 'white_label');
  whiteLabel.acceptCorporationDeal(whiteLabelOffer.id, 'co_brand', fixed(0));
  whiteLabel.tickCorporationDeals(30, fixed(0));
  assert.equal(whiteLabel.corporationProductIncomePerSecond, 14_000);
  assert.equal(whiteLabel.corporationDealFlatIncomePerSecond, 4_000);
  assert.equal(whiteLabel.reputation, 13);
});

test('expiration is penalty-free, blocks Accept and writes History', () => {
  const state = corporationState(5_000_000);
  const offer = addOffer(state, 'corporate_client', { lifetime: .1 });
  const money = state.money, reputation = state.reputation;
  state.tickCorporationDeals(1, fixed(0));
  assert.equal(state.corporationDeals.pendingOffers.length, 0);
  assert.equal(state.money, money);
  assert.equal(state.reputation, reputation);
  assert.equal(state.corporationDeals.history.at(-1).status, 'Expired');
  assert.equal(state.acceptCorporationDeal(offer.id, 'fixed').error, 'expired');
});

test('Reject is free and writes History', () => {
  const state = corporationState(5_000_000);
  const offer = addOffer(state, 'strategic_partnership');
  const money = state.money;
  assert.equal(state.rejectCorporationDeal(offer.id, fixed(0)), true);
  assert.equal(state.money, money);
  assert.equal(state.corporationDeals.history.at(-1).status, 'Rejected');
});

test('insufficient cash leaves the pending offer available', () => {
  const state = corporationState(999_999);
  const offer = addOffer(state, 'corporate_client');
  const result = state.acceptCorporationDeal(offer.id, 'fixed');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'money');
  assert.equal(state.corporationDeals.pendingOffers[0].id, offer.id);
});

test('SaaS Accept reports insufficient cash after the snapshot price becomes unaffordable', () => {
  const state = corporationState(20_000_000);
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  state.corporationEuropeCampaignsWon = 1;
  const offer = addOffer(state, 'saas_acquisition', { asset: SAAS_COMPANIES[0] });
  state.money = 1_000_000;
  const result = state.acceptCorporationDeal(offer.id, 'acquire');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'money');
  assert.equal(state.corporationDeals.pendingOffers[0].id, offer.id);
});

test('Startup outcome uses 75% and 55% thresholds and is fixed on Accept', () => {
  const verifiedSuccess = corporationState();
  const first = addOffer(verifiedSuccess, 'startup_investment');
  verifiedSuccess.acceptCorporationDeal(first.id, 'verified', fixed(.7499));
  assert.equal(verifiedSuccess.corporationDeals.runningDeals[0].outcome, 'success');

  const verifiedFailure = corporationState();
  const second = addOffer(verifiedFailure, 'startup_investment');
  verifiedFailure.acceptCorporationDeal(second.id, 'verified', fixed(.75));
  assert.equal(verifiedFailure.corporationDeals.runningDeals[0].outcome, 'failure');

  const aggressiveFailure = corporationState();
  const third = addOffer(aggressiveFailure, 'startup_investment');
  aggressiveFailure.acceptCorporationDeal(third.id, 'aggressive', fixed(.55));
  assert.equal(aggressiveFailure.corporationDeals.runningDeals[0].outcome, 'failure');
});

test('Startup result survives reload, does not reroll and pays once', () => {
  const state = corporationState(10_000_000);
  const offer = addOffer(state, 'startup_investment');
  state.acceptCorporationDeal(offer.id, 'verified', fixed(.2));
  assert.equal(state.money, 7_500_000);
  state.saveCorporationProgress();

  const restored = new GameState();
  assert.equal(restored.corporationDeals.runningDeals[0].outcome, 'success');
  restored.tickCorporationDeals(60, fixed(.99));
  assert.equal(restored.money, 11_700_000);
  restored.saveCorporationProgress();

  const secondReload = new GameState();
  secondReload.tickCorporationDeals(60, fixed(.99));
  assert.equal(secondReload.money, 11_700_000);
  assert.equal(secondReload.corporationDeals.history.filter(item => item.dealId === offer.id).length, 1);
});

test('failed Startup investment has no payout', () => {
  const state = corporationState(10_000_000);
  const offer = addOffer(state, 'startup_investment');
  state.acceptCorporationDeal(offer.id, 'aggressive', fixed(.9));
  state.tickCorporationDeals(60, fixed(0));
  assert.equal(state.money, 8_500_000);
  assert.equal(state.corporationDeals.history.at(-1).status, 'Failed');
});

test('Code Cloud percentage effects are additive and follow the current base', () => {
  const state = corporationState();
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5)];
  assert.equal(state.corporationProductIncomePerSecond, 21_000);
  state.corporationDeals.temporaryEffects.push(effect(DEAL_EFFECT_TYPES.exclusiveLicense, 'codeCloud', -.35));
  assert.equal(state.corporationProductIncomePerSecond, 16_100);
  state.corporationProducts.codeCloud.incomePerSecond = 20_000;
  assert.equal(state.corporationProductIncomePerSecond, 23_000);
});

test('White-label flat income is separate from Code Cloud percentages', () => {
  const state = corporationState();
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  state.corporationDeals.temporaryEffects = [
    effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5),
    effect(DEAL_EFFECT_TYPES.whiteLabel, 'deals', 0, 6_000)
  ];
  assert.equal(state.corporationProductIncomePerSecond, 21_000);
  assert.equal(state.corporationDealFlatIncomePerSecond, 6_000);
  assert.equal(state.corporationIncomePerSecond, 27_000);
});

test('Europe modifier, SaaS source and negative income clamp work independently', () => {
  const state = corporationState();
  state.corporationEuropeIncomePerSecond = 12_000;
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.europeAlliance, 'europe', .3)];
  state.corporationAssets = [{ assetId: 'saas-dataflow', companyId: 'dataflow', passiveIncome: 3_000 }];
  assert.equal(state.corporationEuropeCurrentIncomePerSecond, 15_600);
  assert.equal(state.corporationAssetIncomePerSecond, 3_000);
  state.corporationDeals.temporaryEffects = [effect('extreme_penalty', 'europe', -2)];
  assert.equal(state.corporationEuropeCurrentIncomePerSecond, 0);
});

test('SaaS completion creates exactly one persistent Asset and permanent income source', () => {
  const state = corporationState(20_000_000);
  state.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  state.corporationEuropeCampaignsWon = 1;
  const offer = addOffer(state, 'saas_acquisition', { asset: SAAS_COMPANIES[0] });
  assert.equal(state.acceptCorporationDeal(offer.id, 'acquire', fixed(0)).ok, true);
  assert.equal(state.money, 12_000_000);
  assert.equal(state.corporationAssets.length, 0);
  state.tickCorporationDeals(60, fixed(0));
  assert.equal(state.corporationAssets.length, 1);
  assert.equal(state.corporationAssetIncomePerSecond, 3_000);
  assert.equal(state.corporationDeals.acquisitionCooldown, ACQUISITION_COOLDOWN);
  state.tickCorporationDeals(1, fixed(0));
  assert.equal(state.corporationAssets.length, 1);
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationAssets.length, 1);
  assert.equal(restored.corporationAssetIncomePerSecond, 3_000);
});

test('Acquisition cooldown starts after Reject and Expire and does not tick offline', () => {
  const rejected = corporationState();
  rejected.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  rejected.corporationEuropeCampaignsWon = 1;
  const offer = addOffer(rejected, 'saas_acquisition', { asset: SAAS_COMPANIES[1] });
  rejected.rejectCorporationDeal(offer.id, fixed(0));
  assert.equal(rejected.corporationDeals.acquisitionCooldown, ACQUISITION_COOLDOWN);

  const expired = corporationState();
  expired.corporationProducts.codeCloud = { incomePerSecond: 14_000 };
  expired.corporationEuropeCampaignsWon = 1;
  addOffer(expired, 'saas_acquisition', { asset: SAAS_COMPANIES[2], lifetime: .1 });
  expired.tickCorporationDeals(1, fixed(0));
  assert.equal(expired.corporationDeals.acquisitionCooldown, ACQUISITION_COOLDOWN);
  expired.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationDeals.acquisitionCooldown, ACQUISITION_COOLDOWN);
});

test('active temporary effects preserve remaining duration across reload', () => {
  const state = corporationState();
  state.corporationDeals.activated = true;
  state.corporationDeals.temporaryEffects = [effect(DEAL_EFFECT_TYPES.integration, 'codeCloud', .5, 0, 217.5)];
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationDeals.temporaryEffects[0].remainingDuration, 217.5);
});

test('pending, running, scheduler and cooldown timers do not advance during reload', () => {
  const state = corporationState();
  const pending = addOffer(state, 'corporate_client', { lifetime: 83.25 });
  const runningOffer = addOffer(state, 'startup_investment');
  state.acceptCorporationDeal(runningOffer.id, 'verified', fixed(.2));
  state.corporationDeals.runningDeals[0].remainingExecution = 41.75;
  state.corporationDeals.nextOfferTimer = 62.5;
  state.corporationDeals.acquisitionCooldown = 333.5;
  state.saveCorporationProgress();

  const restored = new GameState();
  assert.equal(restored.corporationDeals.pendingOffers.find(item => item.id === pending.id).remainingLifetime, 83.25);
  assert.equal(restored.corporationDeals.runningDeals[0].remainingExecution, 41.75);
  assert.equal(restored.corporationDeals.nextOfferTimer, 62.5);
  assert.equal(restored.corporationDeals.acquisitionCooldown, 333.5);
});

test('first-Deal onboarding flag persists and is not shown twice', () => {
  const state = corporationState();
  state.corporationDeals.activated = true;
  assert.equal(state.markCorporationDealsOnboardingShown(), true);
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.corporationDeals.onboardingShown, true);
  assert.equal(restored.markCorporationDealsOnboardingShown(), false);
});

test('Deal History keeps only the newest 20 terminal records', () => {
  const state = corporationState();
  for (let index = 0; index < 25; index += 1) {
    const offer = addOffer(state, 'corporate_client');
    state.rejectCorporationDeal(offer.id, fixed(0));
  }
  assert.equal(state.corporationDeals.history.length, 20);
  assert.equal(state.corporationDeals.history[0].dealId.includes('-6'), true);
});
