import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';

const fixed = value => () => value;

class MemoryStorage {
  constructor() { this.values = new Map(); }
  clear() { this.values.clear(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  removeItem(key) { this.values.delete(key); }
  setItem(key, value) { this.values.set(key, String(value)); }
}

globalThis.localStorage = new MemoryStorage();

function corporationState(money = 5_000_000, reputation = 50) {
  localStorage.clear();
  const state = new GameState();
  state.stage = 'corporation';
  state.companyCorporationCreated = true;
  state.money = money;
  state.reputation = reputation;
  return state;
}

function releasableState(reputation = 50) {
  const state = corporationState(5_000_000, reputation);
  assert.equal(state.startCorporateProject('quality', fixed(0.5)), true);
  state.corporateProject.readiness = 100;
  state.corporateProject.technicalReadiness = 100;
  state.corporateProject.audience = 100;
  state.corporateProject.coverage = 100;
  state.corporateProject.nexora.started = true;
  state.corporateProject.nexora.launchAt = 140;
  state.corporateProject.nexora.elapsed = 90;
  return state;
}

test('GameState charges one investment and guards duplicate project starts', () => {
  const state = corporationState();
  assert.equal(state.startCorporateProject('quality', fixed(0.5)), true);
  assert.equal(state.money, 2_500_000);
  assert.equal(state.startCorporateProject('quality', fixed(0.5)), false);
  assert.equal(state.money, 2_500_000);
});

test('strategy selection is part of one atomic start transaction', () => {
  const state = corporationState();
  const cash = state.money;
  assert.equal(state.startCorporateProject(null, fixed(0.5)), false);
  assert.equal(state.startCorporateProject('unknown', fixed(0.5)), false);
  assert.equal(state.money, cash);
  assert.equal(state.corporateProject, null);
  assert.equal(state.startCorporateProject('speed', fixed(0.5)), true);
  assert.equal(state.money, cash - 2_500_000);
  assert.equal(state.corporateProject.strategy, 'speed');
  assert.equal(state.corporateProject.status, 'active');
  assert.equal(state.corporateProject.phaseState, 'distribution');
});

test('GameState blocks project start outside Corporation and with insufficient funds', () => {
  const state = corporationState(2_499_999);
  assert.equal(state.startCorporateProject('quality', fixed(0.5)), false);
  state.money = 5_000_000;
  state.stage = 'company';
  assert.equal(state.startCorporateProject('quality', fixed(0.5)), false);
});

test('release adds product value as an asset, not cash, and applies reputation once', () => {
  const state = releasableState(98);
  const cashBefore = state.money;
  const product = state.releaseCorporateProject(fixed(0));
  assert.ok(product);
  assert.equal(state.money, cashBefore);
  assert.equal(state.reputation, 100);
  assert.equal(state.corporationProducts.codeCloud.productValue, product.productValue);
  assert.equal(state.corporationProductIncomePerSecond, product.incomePerSecond);
  assert.equal(state.corporationDeals.eligibilityGrace.codeCloud, 45);
  const reputationAfter = state.reputation;
  assert.equal(state.releaseCorporateProject(fixed(0)), null);
  assert.equal(state.reputation, reputationAfter);
  assert.equal(Object.keys(state.corporationProducts).length, 1);
});

test('product income joins the existing Corporation passive-income getter once', () => {
  const state = releasableState();
  state.corporationBaseIncomePerSecond = 20_000;
  state.corporationEuropeIncomePerSecond = 7_000;
  const before = state.corporationIncomePerSecond;
  const product = state.releaseCorporateProject(fixed(0));
  assert.equal(state.corporationIncomePerSecond, before + product.incomePerSecond);
});

test('active project reload preserves progress without offline advancement', () => {
  const state = corporationState();
  state.startCorporateProject('speed', fixed(0.5));
  state.corporateProject.readiness = 47.25;
  state.corporateProject.updatedAt = 1;
  state.saveCorporationProgress();
  const restored = new GameState();
  assert.equal(restored.stage, 'corporation');
  assert.equal(restored.corporateProject.readiness, 47.25);
  assert.ok(restored.corporateProject.updatedAt > 1);
});

test('released product reload does not duplicate product, income, or reputation', () => {
  const state = releasableState();
  const product = state.releaseCorporateProject(fixed(0));
  const savedReputation = state.reputation;
  const restored = new GameState();
  assert.equal(Object.keys(restored.corporationProducts).length, 1);
  assert.equal(restored.corporationProductIncomePerSecond, product.incomePerSecond);
  assert.equal(restored.reputation, savedReputation);
  assert.equal(restored.releaseCorporateProject(fixed(0)), null);
  assert.equal(restored.reputation, savedReputation);
});

test('cancellation removes the project, keeps the investment spent, and clamps reputation', () => {
  const state = corporationState(5_000_000, 1);
  state.startCorporateProject('quality', fixed(0.5));
  const cashAfterInvestment = state.money;
  state.corporateProject.phase = 4;
  assert.equal(state.cancelCorporateProject(), true);
  assert.equal(state.money, cashAfterInvestment);
  assert.equal(state.reputation, 0);
  assert.equal(state.corporateProject, null);
});
