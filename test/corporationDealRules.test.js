import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEAL_EFFECT_TYPES,
  DEAL_FIRST_INTERVAL,
  DEAL_REGULAR_INTERVAL,
  DEAL_TEMPLATES,
  SAAS_COMPANIES,
  affordableSaasCompanies,
  availableDealTemplates,
  canSpawnDealTemplate,
  createCorporationDealOffer,
  createDefaultCorporationDealsState,
  dealGenerationContext,
  randomDealInterval,
  scaleDealCash,
  scaleDealIncome,
  snapshotDealOptions
} from '../src/game/corporationDealRules.js';

const fixed = value => () => value;

function context(overrides = {}) {
  return {
    activated: true,
    hasCodeCloud: false,
    europeCampaignsWon: 0,
    codeCloudGrace: 0,
    europeAllianceGrace: 0,
    northAmericaUnlocked: false,
    activeEffectTypes: new Set(),
    acquisitionCooldown: 0,
    acquisitionInFlight: false,
    acquiredSaasIds: new Set(),
    money: 20_000_000,
    ...overrides
  };
}

function generatorState(overrides = {}) {
  return {
    money: 20_000_000,
    reputation: 39,
    corporationEuropeCampaignsWon: 0,
    corporationProducts: {},
    corporationAssets: [],
    corporationDeals: createDefaultCorporationDealsState(),
    get corporationNorthAmericaUnlocked() { return this.reputation >= 40 && this.corporationEuropeCampaignsWon >= 2; },
    ...overrides
  };
}

test('first and regular Deal intervals cover exactly 0:30–0:45 and 1:30–2:00', () => {
  assert.equal(randomDealInterval(DEAL_FIRST_INTERVAL, fixed(0)), 30);
  assert.equal(randomDealInterval(DEAL_FIRST_INTERVAL, fixed(1)), 45);
  assert.equal(randomDealInterval(DEAL_REGULAR_INTERVAL, fixed(0)), 90);
  assert.equal(randomDealInterval(DEAL_REGULAR_INTERVAL, fixed(1)), 120);
});

test('first Deal is selected only from the onboarding pool', () => {
  const state = generatorState();
  state.corporationDeals.activated = true;
  for (const roll of [0, .4, .999]) {
    state.corporationDeals.recentTemplateIds = [];
    state.corporationDeals.pendingOffers = [];
    state.corporationDeals.firstOfferSpawned = false;
    assert.ok(['corporate_client', 'startup_investment', 'strategic_partnership'].includes(createCorporationDealOffer(state, fixed(roll)).templateId));
  }
});

test('repeat protection excludes the last two generated templates', () => {
  const deals = createDefaultCorporationDealsState();
  deals.recentTemplateIds = ['corporate_client', 'startup_investment'];
  const ids = availableDealTemplates(context(), deals).map(item => item.id);
  assert.equal(ids.includes('corporate_client'), false);
  assert.equal(ids.includes('startup_investment'), false);
});

test('a pending template cannot be generated twice', () => {
  const deals = createDefaultCorporationDealsState();
  deals.pendingOffers = [{ templateId: 'strategic_partnership', category: 'contracts' }];
  assert.equal(availableDealTemplates(context(), deals).some(item => item.id === 'strategic_partnership'), false);
});

test('generator prefers a category not represented by pending offers', () => {
  const state = generatorState({ corporationEuropeCampaignsWon: 1 });
  state.corporationDeals.activated = true;
  state.corporationDeals.firstOfferSpawned = true;
  state.corporationDeals.pendingOffers = [
    { templateId: 'corporate_client', category: 'contracts' },
    { templateId: 'startup_investment', category: 'investments' }
  ];
  const offer = createCorporationDealOffer(state, fixed(0));
  assert.equal(offer.category, 'regional');
});

test('category preference falls back without deadlocking generation', () => {
  const state = generatorState();
  state.corporationDeals.activated = true;
  state.corporationDeals.firstOfferSpawned = true;
  state.corporationDeals.pendingOffers = [{ templateId: 'corporate_client', category: 'contracts' }, { templateId: 'startup_investment', category: 'investments' }];
  const offer = createCorporationDealOffer(state, fixed(0));
  assert.equal(offer.templateId, 'strategic_partnership');
});

test('Code Cloud templates require a released product', () => {
  for (const id of ['code_cloud_license', 'code_cloud_integration', 'white_label']) {
    assert.equal(canSpawnDealTemplate(id, context()), false);
    assert.equal(canSpawnDealTemplate(id, context({ hasCodeCloud: true })), true);
  }
});

test('newly unlocked Deal templates stay gated for their 45-second grace', () => {
  for (const id of ['code_cloud_license', 'code_cloud_integration', 'white_label']) {
    assert.equal(canSpawnDealTemplate(id, context({ hasCodeCloud: true, codeCloudGrace: 45 })), false);
    assert.equal(canSpawnDealTemplate(id, context({ hasCodeCloud: true, codeCloudGrace: 1 })), false);
    assert.equal(canSpawnDealTemplate(id, context({ hasCodeCloud: true, codeCloudGrace: 0 })), true);
  }
  assert.equal(canSpawnDealTemplate('europe_alliance', context({ europeCampaignsWon: 1, europeAllianceGrace: 45 })), false);
  assert.equal(canSpawnDealTemplate('europe_alliance', context({ europeCampaignsWon: 1, europeAllianceGrace: 0 })), true);
});

test('active exclusive, Integration, Alliance and White-label effects gate their templates', () => {
  const gated = [
    ['code_cloud_license', DEAL_EFFECT_TYPES.exclusiveLicense, { hasCodeCloud: true }],
    ['code_cloud_integration', DEAL_EFFECT_TYPES.integration, { hasCodeCloud: true }],
    ['europe_alliance', DEAL_EFFECT_TYPES.europeAlliance, { europeCampaignsWon: 1 }],
    ['white_label', DEAL_EFFECT_TYPES.whiteLabel, { hasCodeCloud: true }]
  ];
  for (const [id, effect, extra] of gated) {
    assert.equal(canSpawnDealTemplate(id, context({ ...extra, activeEffectTypes: new Set([effect]) })), false);
  }
});

test('European alliance requires one successful Europe campaign', () => {
  assert.equal(canSpawnDealTemplate('europe_alliance', context({ europeCampaignsWon: 0 })), false);
  assert.equal(canSpawnDealTemplate('europe_alliance', context({ europeCampaignsWon: 1 })), true);
});

test('SaaS Acquisition enforces product, Europe, affordability, ownership, cooldown and in-flight gates', () => {
  const ready = context({ hasCodeCloud: true, europeCampaignsWon: 1, money: 8_000_000 });
  assert.equal(canSpawnDealTemplate('saas_acquisition', ready), true);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, hasCodeCloud: false }), false);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, europeCampaignsWon: 0 }), false);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, money: 7_199_999 }), false);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, acquiredSaasIds: new Set(SAAS_COMPANIES.map(item => item.id)) }), false);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, acquisitionCooldown: 1 }), false);
  assert.equal(canSpawnDealTemplate('saas_acquisition', { ...ready, acquisitionInFlight: true }), false);
  const remaining = affordableSaasCompanies({ ...ready, acquiredSaasIds: new Set(['dataflow']) });
  assert.equal(remaining.some(company => company.id === 'dataflow'), false);
  assert.deepEqual(affordableSaasCompanies({ ...ready, money: 7_500_000 }).map(company => company.id), ['ticketloop']);
});

test('Tier I snapshots contain the specified base economics for all eight templates', () => {
  const expected = {
    corporate_client: [[1_500_000, 2_400_000, 0], [1_000_000, 0, 10_000]],
    code_cloud_license: [[0, 1_200_000, 0], [0, 2_200_000, 0]],
    startup_investment: [[2_500_000, 4_200_000, 0], [1_500_000, 4_000_000, 0]],
    strategic_partnership: [[1_500_000, 2_400_000, 0], [1_500_000, 1_500_000, 0]],
    code_cloud_integration: [[1_500_000, 0, 0]],
    europe_alliance: [[1_000_000, 0, 0]],
    white_label: [[500_000, 0, 6_000], [500_000, 0, 4_000]]
  };
  for (const [id, values] of Object.entries(expected)) {
    assert.deepEqual(snapshotDealOptions(DEAL_TEMPLATES[id], 1).map(option => [option.cost, option.payout, option.flatIncome]), values);
  }
  const acquisition = snapshotDealOptions(DEAL_TEMPLATES.saas_acquisition, 1, SAAS_COMPANIES[0])[0];
  assert.equal(acquisition.cost, 8_000_000);
  assert.equal(acquisition.asset.assetValue, 9_000_000);
  assert.equal(acquisition.asset.passiveIncome, 3_000);
});

test('all eight templates keep the specified weights and offer/execution durations', () => {
  const expected = {
    corporate_client: [20, 105, 45],
    strategic_partnership: [18, 105, 45],
    startup_investment: [16, 120, 60],
    code_cloud_license: [14, 90, 0],
    code_cloud_integration: [12, 90, 50],
    europe_alliance: [10, 105, 45],
    white_label: [8, 90, 30],
    saas_acquisition: [4, 150, 60]
  };
  assert.equal(Object.keys(DEAL_TEMPLATES).length, 8);
  for (const [id, values] of Object.entries(expected)) {
    const template = DEAL_TEMPLATES[id];
    assert.deepEqual([template.weight, template.offerDuration, template.executionDuration], values);
  }
  assert.equal(DEAL_TEMPLATES.startup_investment.options[0].successChance, .75);
  assert.equal(DEAL_TEMPLATES.startup_investment.options[1].successChance, .55);
  assert.equal(DEAL_TEMPLATES.code_cloud_integration.options[0].reputation, undefined);
  assert.equal(DEAL_TEMPLATES.europe_alliance.options[0].reputation, undefined);
  assert.equal(DEAL_TEMPLATES.strategic_partnership.options[1].reputation, 1);
  assert.equal(DEAL_TEMPLATES.white_label.options[1].reputation, 1);
});

test('Tier II scales cash and flat income but not fixed exceptions or non-economic fields', () => {
  const client = snapshotDealOptions(DEAL_TEMPLATES.corporate_client, 2);
  assert.equal(client[0].cost, 1_900_000);
  assert.equal(client[0].payout, 3_000_000);
  assert.equal(client[1].flatIncome, 13_000);
  const startup = snapshotDealOptions(DEAL_TEMPLATES.startup_investment, 2);
  assert.equal(startup[0].successChance, .75);
  const partnership = snapshotDealOptions(DEAL_TEMPLATES.strategic_partnership, 2);
  assert.equal(partnership[1].reputation, 1);
  const integration = snapshotDealOptions(DEAL_TEMPLATES.code_cloud_integration, 2)[0];
  assert.equal(integration.cost, 1_500_000);
  assert.equal(integration.modifier, .5);
  assert.equal(integration.effectDuration, 300);
  const alliance = snapshotDealOptions(DEAL_TEMPLATES.europe_alliance, 2)[0];
  assert.equal(alliance.cost, 1_000_000);
  const acquisition = snapshotDealOptions(DEAL_TEMPLATES.saas_acquisition, 2, SAAS_COMPANIES[1])[0];
  assert.equal(acquisition.cost, 7_200_000);
  assert.equal(acquisition.asset.passiveIncome, 2_600);
});

test('economic rounding uses 0.1m for cash and 1k/sec for flat income', () => {
  assert.equal(scaleDealCash(1_500_000, 2), 1_900_000);
  assert.equal(scaleDealCash(2_200_000, 2), 2_800_000);
  assert.equal(scaleDealIncome(10_000, 2), 13_000);
  assert.equal(scaleDealIncome(6_000, 2), 8_000);
});

test('pending Tier I offer remains a Tier I snapshot after North America unlocks', () => {
  const state = generatorState();
  state.corporationDeals.activated = true;
  const offer = createCorporationDealOffer(state, fixed(0));
  assert.equal(offer.tier, 1);
  assert.equal(offer.options[0].cost, 1_500_000);
  state.reputation = 40;
  state.corporationEuropeCampaignsWon = 2;
  assert.equal(state.corporationNorthAmericaUnlocked, true);
  assert.equal(offer.tier, 1);
  assert.equal(offer.options[0].cost, 1_500_000);
  assert.equal(dealGenerationContext(state).northAmericaUnlocked, true);
});
