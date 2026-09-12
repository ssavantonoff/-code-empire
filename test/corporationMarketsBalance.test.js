import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { getEuropeCampaignIncomePerSecond } from '../src/game/corporationCampaignRules.js';

const CORPORATION_SAVE_KEY = 'code-empire-corporation-v1';

class MemoryStorage {
  constructor() { this.values = new Map(); }
  clear() { this.values.clear(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  removeItem(key) { this.values.delete(key); }
  setItem(key, value) { this.values.set(key, String(value)); }
}

globalThis.localStorage = new MemoryStorage();

function corporationState(reputation, successfulEuropeCampaigns) {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'corporation';
  state.reputation = reputation;
  state.corporationEuropeCampaignsWon = successfulEuropeCampaigns;
  return state;
}

test('North America stays locked at 39 Reputation after a successful Europe campaign', () => {
  const state = corporationState(39, 1);
  assert.equal(state.corporationNorthAmericaUnlocked, false);
});

test('North America stays locked at 40 Reputation after one successful Europe campaign', () => {
  const state = corporationState(40, 1);
  assert.equal(state.corporationNorthAmericaUnlocked, false);
});

test('North America unlocks at 40 Reputation after two successful Europe campaigns', () => {
  const state = corporationState(40, 2);
  assert.equal(state.corporationNorthAmericaUnlocked, true);
});

test('North America stays locked at 40 Reputation without a successful Europe campaign', () => {
  const state = corporationState(40, 0);
  assert.equal(state.corporationNorthAmericaUnlocked, false);
});

test('Europe success income follows the diminishing-returns curve', () => {
  assert.equal(getEuropeCampaignIncomePerSecond(1), 12_000);
  assert.equal(getEuropeCampaignIncomePerSecond(2), 21_000);
  assert.equal(getEuropeCampaignIncomePerSecond(3), 27_000);
  assert.equal(getEuropeCampaignIncomePerSecond(4), 31_000);
  assert.equal(getEuropeCampaignIncomePerSecond(5), 34_000);
  assert.equal(getEuropeCampaignIncomePerSecond(6), 37_000);
  assert.equal(getEuropeCampaignIncomePerSecond(2) - getEuropeCampaignIncomePerSecond(1), 9_000);
});

test('Europe campaign result quality awards 2, 3, or 4 Reputation', () => {
  for (const [outcome, expected] of [['partial', 2], ['success', 3], ['major', 4]]) {
    const state = corporationState(20, 0);
    assert.equal(state.applyCorporationEuropeOutcome(outcome), true);
    assert.equal(state.reputation, 20 + expected);
  }
});

test('save and repeated reload preserve Europe income without duplication', () => {
  const state = corporationState(40, 6);
  state.corporationEuropeIncomePerSecond = getEuropeCampaignIncomePerSecond(6);
  state.corporationProducts = { codeCloud: { incomePerSecond: 24_000 } };
  assert.equal(state.saveCorporationProgress(), true);

  const firstReload = new GameState();
  assert.equal(firstReload.corporationEuropeIncomePerSecond, 37_000);
  assert.equal(firstReload.corporationProductIncomePerSecond, 24_000);
  assert.equal(firstReload.corporationIncomePerSecond, 61_000);
  assert.equal(firstReload.saveCorporationProgress(), true);

  const secondReload = new GameState();
  assert.equal(secondReload.corporationEuropeIncomePerSecond, 37_000);
  assert.equal(secondReload.corporationProductIncomePerSecond, 24_000);
  assert.equal(secondReload.corporationIncomePerSecond, 61_000);
});

test('legacy Corporation save recalculates the Europe income component from campaign wins', () => {
  localStorage.clear();
  localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify({
    version: 1,
    stage: 'corporation',
    money: 5_000_000,
    reputation: 40,
    corporationEuropeShare: 28,
    corporationEuropeIncomePerSecond: 99_999,
    corporationEuropeCampaignsWon: 4,
    corporationProducts: { codeCloud: { incomePerSecond: 24_000 } }
  }));

  const restored = new GameState();
  assert.equal(restored.corporationEuropeIncomePerSecond, 31_000);
  assert.equal(restored.corporationProductIncomePerSecond, 24_000);
});
