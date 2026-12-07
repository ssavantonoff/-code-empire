import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { getCorporationDealTier, dealGenerationContext, createCorporationDealOffer } from '../src/game/corporationDealRules.js';

const SAVE_KEY = 'code-empire-save-v2';
const LEGACY_KEY = 'code-empire-corporation-v1';
class MemoryStorage {
  constructor() { this.values = new Map(); this.fail = false; this.writes = 0; }
  getItem(key) { return this.values.get(key) || null; }
  removeItem(key) { this.values.delete(key); }
  setItem(key, value) { if (this.fail) throw new Error('Quota exceeded'); this.values.set(key, String(value)); this.writes++; }
}
function stateForQuarter(positions = { enterprise: 0, consumer: 0, ecosystem: 0 }) {
  globalThis.localStorage = new MemoryStorage();
  const state = new GameState();
  state.stage = 'corporation'; state.companyCorporationCreated = true; state.corporationOnboardingShown = true;
  state.money = 100_000_000; state.reputation = 40; state.corporationEuropeCampaignsWon = 2;
  state.corporationNorthAmerica.positions = { ...positions };
  state.emitChange();
  return state;
}
function startFixture(state, templateId = 'corporate_tender', strategy = 'enterprise') {
  assert.equal(state.startCorporationNorthAmericaQuarter(strategy, () => .5).ok, true);
  const quarter = state.corporationNorthAmerica.activeQuarter;
  quarter.rounds = Array.from({ length: 5 }, () => ({ cards: [{ templateId }, { templateId: 'developer_network' }, { templateId: 'counteroffer' }], targetIndex: 0 }));
  state.saveProgress();
  return quarter.id;
}
function resolve(state, choice = 0) {
  const quarter = state.corporationNorthAmerica.activeQuarter;
  return state.confirmCorporationNorthAmericaRound(quarter.id, quarter.roundIndex, choice);
}
function finish(state, choices = [0, 0, 0, 0, 0]) {
  for (const choice of choices) assert.equal(resolve(state, choice).ok, true);
  return state.corporationNorthAmerica.lastResult;
}

test('Unlock persists immediately, remains irreversible and enables only existing Deal Tier II', () => {
  const state = stateForQuarter();
  assert.equal(state.corporationNorthAmericaUnlocked, true);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).corporationNorthAmerica.unlocked, true);
  assert.equal(getCorporationDealTier(dealGenerationContext(state)), 2);
  state.setReputation(0);
  state.corporationEuropeCampaignsWon = 0;
  state.emitChange();
  const restored = new GameState();
  assert.equal(restored.corporationNorthAmericaUnlocked, true);
  assert.equal(getCorporationDealTier(dealGenerationContext(restored)), 2);
  startFixture(restored);
  assert.equal(restored.corporationNorthAmericaView.quarter.cards[0].cost, 1_800_000);
  restored.activateCorporationDeals(() => 0);
  assert.equal(createCorporationDealOffer(restored, () => 0).tier, 2);
});

test('Legacy saves migrate safely and persist eligible unlock without resetting other Corporation progress', () => {
  const previous = stateForQuarter();
  previous.corporationProducts.codeCloud = { incomePerSecond: 14000, developmentStage: 2, specialization: 'scale' };
  previous.corporationAssets = [{ companyId: 'dataflow', acquired: true, upgradeLevel: 2 }];
  previous.corporationHomeDevelopment = { development: 2, brand: 1, scale: 3 };
  previous.corporationEuropeDevelopment = { product: 1, promotion: 2, presence: 3 };
  const legacy = previous.corporationSaveSnapshot();
  delete legacy.corporationNorthAmerica;
  localStorage.removeItem(SAVE_KEY);
  localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
  const state = new GameState();
  assert.equal(state.corporationNorthAmerica.unlocked, true);
  assert.deepEqual(state.corporationNorthAmerica.positions, { enterprise: 0, consumer: 0, ecosystem: 0 });
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  assert.equal(state.corporationNorthAmerica.majorPlayerReached, false);
  for (const key of ['money', 'reputation', 'corporationEuropeCampaignsWon', 'corporationHomeDevelopment', 'corporationEuropeDevelopment', 'corporationDeals']) assert.deepEqual(state[key], legacy[key]);
  assert.equal(state.corporationProducts.codeCloud.specialization, 'scale');
  assert.equal(state.corporationAssets[0].upgradeLevel, 2);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).corporationNorthAmerica.unlocked, true);
  legacy.reputation = 39;
  localStorage.removeItem(SAVE_KEY);
  localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
  assert.equal(new GameState().corporationNorthAmericaUnlocked, false);
});

test('Start guards locked/stage/full markets, invalid strategy, restart and generated round duplicates', () => {
  const state = stateForQuarter();
  state.stage = 'company';
  assert.equal(state.startCorporationNorthAmericaQuarter('enterprise').ok, false);
  state.stage = 'corporation';
  assert.equal(state.startCorporationNorthAmericaQuarter('invalid').ok, false);
  assert.equal(state.startCorporationNorthAmericaQuarter('__proto__').ok, false);
  assert.equal(state.startCorporationNorthAmericaQuarter('toString').ok, false);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 100, ecosystem: 100 };
  assert.equal(state.startCorporationNorthAmericaQuarter('enterprise').ok, false);
  state.corporationNorthAmerica.positions.enterprise = 0;
  assert.equal(state.startCorporationNorthAmericaQuarter('enterprise', () => 0).ok, true);
  const before = JSON.stringify(state.corporationNorthAmerica);
  assert.equal(state.startCorporationNorthAmericaQuarter('consumer').ok, false);
  assert.equal(JSON.stringify(state.corporationNorthAmerica), before);
  const locked = stateForQuarter();
  locked.corporationNorthAmerica.unlocked = false; locked.reputation = 39;
  assert.equal(locked.startCorporationNorthAmericaQuarter('enterprise').ok, false);
});

test('Cash is checked at Confirm and charged once for a canonical card, while Skip is free', () => {
  const state = stateForQuarter();
  const id = startFixture(state);
  state.money = 1_799_999;
  const before = JSON.stringify(state.corporationNorthAmerica);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 0, 0).error, 'cash');
  assert.equal(JSON.stringify(state.corporationNorthAmerica), before);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 0, { cost: 0, rewards: 100 }).error, 'card');
  state.money = 1_800_000;
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 0, 0).ok, true);
  assert.equal(state.money, 0);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 0, 0).error, 'stale');
  assert.equal(state.money, 0);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 1, 'skip').ok, true);
  assert.equal(state.money, 0);
  assert.equal(state.corporationNorthAmerica.activeQuarter.moneySpent, 1_800_000);
});

test('Completed asset upgrades affect the next quarter, never the current snapshot or cards', () => {
  const state = stateForQuarter();
  state.corporationProducts.codeCloud = { id: 'code-cloud', incomePerSecond: 14000, developmentStage: 2, specialization: 'enterprise',
    runningUpgrade: { id: 'asset-upgrade-1', upgradeId: 'enterprise-3', duration: 80, remainingTime: 1, targetLevel: 3, specialization: 'enterprise' } };
  startFixture(state);
  const before = state.corporationNorthAmericaView.quarter.cards[0].rewards;
  state.tickCorporationAssets(1);
  assert.equal(state.corporationProducts.codeCloud.developmentStage, 3);
  assert.equal(state.corporationNorthAmerica.activeQuarter.snapshot.codeCloudStage, 2);
  assert.deepEqual(state.corporationNorthAmericaView.quarter.cards[0].rewards, before);
  const result = finish(state);
  state.acknowledgeCorporationNorthAmericaResult(result.quarterId);
  startFixture(state);
  assert.equal(state.corporationNorthAmerica.activeQuarter.snapshot.codeCloudStage, 3);
  assert.deepEqual(state.corporationNorthAmericaView.quarter.cards[0].rewards, { enterprise: 13 });
});

test('Round 3 serialize/reload preserves the full generated quarter and never consumes RNG', () => {
  const state = stateForQuarter();
  assert.equal(state.startCorporationNorthAmericaQuarter('consumer', () => .37).ok, true);
  resolve(state, 0); resolve(state, 'skip');
  const before = JSON.parse(JSON.stringify(state.corporationNorthAmerica));
  const cash = state.money;
  const originalRandom = Math.random;
  Math.random = () => { throw new Error('Reload must not reroll'); };
  let restored;
  try { restored = new GameState(); } finally { Math.random = originalRandom; }
  assert.deepEqual(restored.corporationNorthAmerica, before);
  assert.equal(restored.corporationNorthAmerica.activeQuarter.roundIndex, 2);
  assert.equal(restored.money, cash);
  assert.equal(restored.corporationNorthAmericaIncomePerSecond, 0);
  restored.tickCorporation(86400, () => 0);
  assert.deepEqual(restored.corporationNorthAmerica.activeQuarter, before.activeQuarter);
  restored.saveProgress();
  assert.deepEqual(new GameState().corporationNorthAmerica.activeQuarter, before.activeQuarter);
});

test('Final round commits once, keeps passive income unchanged during play and persists result receipt', () => {
  const state = stateForQuarter({ enterprise: 98, consumer: 10, ecosystem: 25 });
  state.corporationHomeDevelopment.scale = 3;
  const income = state.corporationNorthAmericaIncomePerSecond;
  const id = startFixture(state);
  for (let round = 0; round < 4; round++) {
    assert.equal(resolve(state).ok, true);
    assert.equal(state.corporationNorthAmerica.positions.enterprise, 98);
    assert.equal(state.corporationNorthAmericaIncomePerSecond, income);
  }
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 4, 0).ok, true);
  assert.equal(state.corporationNorthAmerica.positions.enterprise, 100);
  assert.equal(state.corporationNorthAmericaIncomePerSecond, income + 340);
  assert.equal(state.corporationIncomeBreakdown.northAmericaTotal, income + 340);
  assert.equal(state.corporationNorthAmerica.lastResult.totalGain, 2);
  assert.equal(state.corporationNorthAmerica.lastResult.moneySpent, 9_000_000);
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 4, 0).error, 'stale');
  const restored = new GameState();
  assert.deepEqual(restored.corporationNorthAmerica, state.corporationNorthAmerica);
  assert.equal(restored.confirmCorporationNorthAmericaRound(id, 4, 0).error, 'stale');
  assert.equal(restored.acknowledgeCorporationNorthAmericaResult(id).ok, true);
  assert.equal(restored.acknowledgeCorporationNorthAmericaResult(id).error, 'stale');
  assert.equal(new GameState().corporationNorthAmerica.lastResult, null);
});

test('Before Major Player all reputation brackets use actual clipped gains', () => {
  for (const [capacity, expectedGain, delta] of [[10, 10, -1], [25, 25, 0], [35, 35, 1], [45, 45, 2], [100, 55, 3]]) {
    const state = stateForQuarter({ enterprise: 100 - capacity, consumer: 0, ecosystem: 0 });
    startFixture(state);
    const result = finish(state);
    assert.equal(result.totalGain, expectedGain);
    assert.equal(result.reputationDelta, delta);
    assert.equal(state.reputation, 40 + delta);
  }
});

test('First Major Player quarter receives reputation, then all subsequent quarters receive zero', () => {
  const state = stateForQuarter({ enterprise: 40, consumer: 50, ecosystem: 50 });
  startFixture(state);
  const first = finish(state);
  assert.equal(first.reputationDelta, 3);
  assert.equal(first.majorPlayerNew, true);
  assert.equal(state.corporationNorthAmerica.majorPlayerReached, true);
  assert.equal(state.reputation, 43);
  state.acknowledgeCorporationNorthAmericaResult(first.quarterId);
  startFixture(state, 'nationwide_launch', 'consumer');
  const second = finish(state);
  assert.equal(second.reputationDelta, 0);
  assert.equal(second.reputationEnabled, false);
  assert.equal(second.majorPlayerNew, false);
  assert.equal(second.marketLeaderNew, true);
  assert.equal(state.corporationNorthAmerica.marketLeaderReached, true);
  assert.equal(state.corporationNorthAmericaView.status, 'Market Leader');
  assert.equal(state.reputation, 43);
  state.acknowledgeCorporationNorthAmericaResult(second.quarterId);
  startFixture(state);
  assert.equal(finish(state, ['skip', 'skip', 'skip', 'skip', 'skip']).reputationDelta, 0);
  assert.equal(new GameState().corporationNorthAmerica.majorPlayerReached, true);
});

test('Reputation display reflects the globally clamped delta', () => {
  const state = stateForQuarter();
  state.reputation = 99;
  startFixture(state);
  const result = finish(state);
  assert.equal(result.reputationDelta, 1);
  assert.equal(state.reputation, 100);
});

test('A storage failure rolls back start and Confirm; retry commits one complete save', () => {
  const state = stateForQuarter();
  localStorage.fail = true;
  assert.equal(state.startCorporationNorthAmericaQuarter('enterprise', () => .5).error, 'storage');
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  assert.equal(state.corporationNorthAmerica.nextQuarterId, 1);
  localStorage.fail = false;
  const id = startFixture(state);
  for (let i = 0; i < 4; i++) resolve(state);
  const before = state.corporationSaveSnapshot();
  const saved = localStorage.getItem(SAVE_KEY);
  localStorage.fail = true;
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 4, 0).error, 'storage');
  const after = state.corporationSaveSnapshot();
  delete before.savedAt; delete after.savedAt;
  assert.deepEqual(after, before);
  assert.equal(localStorage.getItem(SAVE_KEY), saved);
  localStorage.fail = false;
  const writes = localStorage.writes;
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 4, 0).ok, true);
  assert.equal(localStorage.writes, writes + 1);
  assert.equal(state.confirmCorporationNorthAmericaRound(id, 4, 0).error, 'stale');
  assert.equal(new GameState().corporationNorthAmerica.lastResult.totalGain, 55);
});

test('Intro is persistent and a full progress reset clears North America', () => {
  const state = stateForQuarter();
  assert.equal(state.markCorporationNorthAmericaIntroSeen().ok, true);
  assert.equal(state.markCorporationNorthAmericaIntroSeen().ok, false);
  assert.equal(new GameState().corporationNorthAmerica.introSeen, true);
  startFixture(state);
  state.resetProgress();
  assert.equal(state.corporationNorthAmerica.unlocked, false);
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  assert.equal(state.corporationNorthAmerica.lastResult, null);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).stage, 'freelancer');
});

test('Intro version migration accepts old saves, preserves future versions and changes only acknowledgement', () => {
  const state = stateForQuarter();
  startFixture(state);
  resolve(state);
  const legacy = state.corporationSaveSnapshot();
  delete legacy.corporationNorthAmerica.introSeenVersion;
  legacy.corporationNorthAmerica.introSeen = true;
  localStorage.removeItem(SAVE_KEY);
  localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
  const restored = new GameState();
  assert.equal(restored.corporationNorthAmerica.introSeenVersion, 1);
  const before = restored.corporationSaveSnapshot();
  assert.equal(restored.markCorporationNorthAmericaIntroSeen().ok, true);
  const after = restored.corporationSaveSnapshot();
  delete before.savedAt; delete after.savedAt;
  before.corporationNorthAmerica.introSeenVersion = 2;
  assert.deepEqual(after, before);
  assert.equal(new GameState().corporationNorthAmerica.introSeenVersion, 2);
  assert.equal(restored.markCorporationNorthAmericaIntroSeen().ok, false);
  const future = restored.corporationSaveSnapshot(); future.corporationNorthAmerica.introSeenVersion = 3;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...future, version: 2 }));
  assert.equal(new GameState().corporationNorthAmerica.introSeenVersion, 3);
});

test('Help v2 storage failure can retry without marking the version as seen', () => {
  const state = stateForQuarter(); const before = JSON.stringify(state.corporationNorthAmerica);
  localStorage.fail = true;
  assert.equal(state.markCorporationNorthAmericaIntroSeen().error, 'storage');
  assert.equal(JSON.stringify(state.corporationNorthAmerica), before);
  localStorage.fail = false;
  assert.equal(state.markCorporationNorthAmericaIntroSeen().ok, true);
  assert.equal(new GameState().corporationNorthAmerica.introSeenVersion, 2);
  state.resetProgress(); assert.equal(state.corporationNorthAmerica.introSeenVersion, 0);
});
