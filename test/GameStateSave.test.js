import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { GAME_SAVE_KEY, LEGACY_CORPORATION_SAVE_KEY as LEGACY_KEY } from '../src/game/gameSaveFormat.js';
import { acquireGameSaveLease } from '../src/game/gameSaveLifecycle.js';

class Storage {
  entries = new Map();
  writes = [];
  fail = false;
  getItem(key) { return this.entries.get(key) ?? null; }
  setItem(key, value) {
    if (this.fail) throw new Error('QuotaExceededError');
    this.entries.set(key, value);
    this.writes.push([key, JSON.parse(value)]);
  }
}
function fresh(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { value: new Storage(), writable: true, configurable: true });
  t.after(() => previous ? Object.defineProperty(globalThis, 'localStorage', previous) : delete globalThis.localStorage);
  return new GameState();
}
function studio(state) {
  state.addMoney(100_000_000);
  assert.equal(state.openStudio(15_000, true), true);
  return state;
}
function startup(state) {
  studio(state);
  assert.equal(state.fundStartup(300_000, true), true);
  return state;
}
function company(state) {
  startup(state);
  assert.equal(state.openCompany(1_500_000, true), true);
  return state;
}
function corporation(state) {
  company(state);
  assert.equal(state.createCorporation(15_000_000, 5_000_000, true), true);
  return state;
}
const disk = () => JSON.parse(localStorage.getItem(GAME_SAVE_KEY));
const sameFields = (after, before, keys) => keys.forEach(key => assert.deepEqual(after[key], before[key], key));

test('Freelancer reload preserves job reward, reputation, automation, click power and purchases', t => {
  const state = fresh(t);
  state.completeProject(8_000, 8);
  assert.equal(state.buy('automation', 7_500, s => { s.automation = true; }), true);
  assert.equal(state.buy('tools', 250, s => { s.speedMultiplier *= 1.25; s.rewardMultiplier *= 1.10; s.clickPowerMs = 400; }), true);
  const fields = ['stage', 'money', 'reputation', 'completedProjects', 'automation', 'speedMultiplier', 'rewardMultiplier', 'clickPowerMs', 'purchases'];
  sameFields(new GameState(), state, fields);
  assert.equal(new GameState().buy('tools', 250, () => {}), false);
  sameFields(new GameState(), state, fields);
});

test('Studio reload restores roles, bonuses, income and eligibility to fund Startup', t => {
  const state = studio(fresh(t));
  for (let i = 0; i < 3; i++) assert.equal(state.hireJunior(10_000), true);
  assert.equal(state.hireEmployee({ role: 'pm', price: 90_000, income: 100, rewardBonus: .05 }), true);
  assert.equal(state.buy('studio-sales', 100_000, s => { s.studioIncomePerSecond += 500; }), true);
  state.accruePassiveIncome(450);
  state.saveProgress({ pendingOnly: true });
  state.setReputation(70);
  const result = new GameState();
  sameFields(result, state, ['stage', 'money', 'reputation', 'staff', 'juniors', 'employeeLimit', 'employeeCount',
    'teamIncomePerSecond', 'totalStudioIncomePerSecond', 'purchases', 'rewardMultiplier']);
  assert.equal(result.canFundStartup, true);
});

test('Startup reload preserves funded state, users, server capacity, upgrades and Company eligibility', t => {
  const state = startup(fresh(t));
  for (const price of [120_000, 220_000, 350_000]) assert.equal(state.upgradeServers(price, 2_000), true);
  for (const [price, users, income] of [[80_000,250,200],[160_000,500,400],[280_000,750,600],[450_000,1100,900]]) assert.equal(state.upgradeProduct({price, users, income}), true);
  for (const [price, users, income] of [[60_000,400,150],[120_000,800,300],[210_000,1200,450],[340_000,1600,650]]) assert.equal(state.runMarketing(price, users, income), true);
  state.setReputation(70);
  const result = new GameState();
  sameFields(result, state, ['stage','money','startupFunded','employeeLimit','productLevel','productUsers','productIncomePerSecond','serverLevel','serverCapacity','marketingLevel','totalIncomePerSecond']);
  assert.equal(result.canOpenCompany, true);
});

test('Company reload restores departments, business results, completed tasks and transition requirements', t => {
  const state = company(fresh(t));
  for (const role of Object.keys(state.departments)) for (let i = 0; i < 4; i++) assert.equal(state.upgradeDepartment(role, 1_000), true);
  assert.equal(state.unlockCompanyBusinessCenter(), true);
  assert.equal(state.markCompanyBusinessTutorialSeen(), true);
  for (const id of Object.keys(state.companyBusinesses)) for (let stage = 0; stage < 3; stage++) {
    assert.deepEqual(state.completeCompanyBusiness(id, stage, 88, 2_000, true, 1_000), { ok: true, improved: true });
  }
  for (const id of ['company-rnd-lab', 'company-promotion-department', 'company-capacity-reserve']) assert.equal(state.buy(id, 1_500_000, () => {}), true);
  for (let i = 0; i < 30; i++) assert.equal(state.completeCompanyTask('engineering', true), true);
  state.setReputation(75);
  const result = new GameState();
  sameFields(result, state, ['stage','money','departments','companyBusinessCenterUnlocked','companyBusinessTutorialSeen',
    'companyBusinesses','companyCompletedTasks','companyNetIncomePerSecond','purchases']);
  assert.equal(result.canCreateCorporation, true);
});

test('Corporation transition and passive flush save before any Deal, project or campaign; no offline money or repeat capital', t => {
  const state = corporation(fresh(t));
  const initial = state.money;
  const writes = localStorage.writes.length;
  state.accruePassiveIncome(120);
  state.accruePassiveIncome(240);
  assert.equal(localStorage.writes.length, writes);
  assert.equal(state.saveProgress({ pendingOnly: true }), true);
  assert.equal(state.saveProgress({ pendingOnly: true }), true);
  assert.equal(localStorage.writes.length, writes + 1);
  const result = new GameState();
  assert.equal(result.stage, 'corporation');
  assert.equal(result.money, initial + 360);
  assert.equal(result.corporationDeals.activated, false);
  assert.equal(result.corporateProject, null);
  assert.equal(result.corporationEuropeCampaignsWon, 0);
  assert.equal(result.createCorporation(15_000_000, 5_000_000, true), false);
  assert.equal(new GameState().money, initial + 360);
});

test('Legacy Corporation migrates once, retains all subsystems and the old bytes even after explicit reset', t => {
  const state = corporation(fresh(t));
  state.corporationEuropeShare = 19;
  state.corporationEuropeCampaignsWon = 2;
  state.corporationEuropeLastOutcome = 'success';
  state.corporationEuropeIncomePerSecond = 22_000;
  state.corporationEuropeDevelopment.presence = 2;
  state.corporationHomeDevelopment.scale = 1;
  state.setReputation(45);
  assert.equal(state.startCorporateProject('quality', () => .5), true);
  state.corporationProducts.codeCloud = { id: 'code-cloud', incomePerSecond: 14_000, developmentStage: 2, specialization: 'enterprise', runningUpgrade: null };
  state.corporationAssets = [{ companyId: 'dataflow', assetId: 'saas-dataflow', acquired: true, upgradeLevel: 2, runningUpgrade: null }];
  assert.ok(state.spawnCorporationDeal(() => 0));
  assert.equal(state.markCorporationNorthAmericaIntroSeen().ok, true);
  assert.equal(state.startCorporationNorthAmericaQuarter('enterprise', () => .3).ok, true);
  const q = state.corporationNorthAmerica.activeQuarter;
  assert.equal(state.confirmCorporationNorthAmericaRound(q.id, 0, 0).ok, true);
  const before = state.corporationSaveSnapshot();
  const legacy = JSON.stringify(before);
  localStorage.entries.delete(GAME_SAVE_KEY);
  localStorage.setItem(LEGACY_KEY, legacy);
  localStorage.fail = true;
  const recovered = new GameState();
  assert.equal(recovered.saveIssue, 'storage');
  assert.equal(recovered.money, state.money);
  assert.equal(localStorage.getItem(GAME_SAVE_KEY), null);
  assert.equal(localStorage.getItem(LEGACY_KEY), legacy);
  localStorage.fail = false;
  assert.equal(recovered.saveProgress({ pendingOnly: true }), true);
  const restored = new GameState();
  sameFields(restored, state, ['stage','money','reputation','corporationEuropeIncomePerSecond','corporationEuropeCampaignsWon','corporationEuropeLastOutcome',
    'corporationEuropeDevelopment','corporationHomeDevelopment','corporationProducts','corporationAssets','corporationDeals','corporationNorthAmerica']);
  assert.equal(restored.corporateProject.strategy, 'quality');
  assert.equal(disk().version, 2);
  assert.equal(disk().corporationNorthAmerica.activeQuarter.roundIndex, 1);
  assert.equal(restored.resetProgress(), true);
  assert.equal(localStorage.getItem(LEGACY_KEY), legacy);
  assert.equal(new GameState().stage, 'freelancer');
});

function checkAtomic(state, run, success) {
  assert.equal(state.saveProgress(), true);
  const before = localStorage.getItem(GAME_SAVE_KEY);
  const {savedAt, ...liveBefore} = structuredClone(state.saveSnapshot());
  const initialWrites = localStorage.writes.length;
  let notices = 0;
  state.addEventListener('change', () => { notices++; });
  localStorage.fail = true;
  assert.equal(success(run()), false);
  const {savedAt: ignored, ...liveAfter} = state.saveSnapshot();
  assert.deepEqual(liveAfter, liveBefore);
  assert.equal(new GameState().money, liveBefore.money);
  assert.equal(localStorage.getItem(GAME_SAVE_KEY), before);
  assert.equal(state.saveIssue, 'storage');
  assert.equal(notices, 0);
  localStorage.fail = false;
  assert.equal(success(run()), true);
  assert.equal(localStorage.writes.length, initialWrites + 1);
  assert.equal(state.saveIssue, null);
  assert.equal(notices, 1);
}

test('Home purchase failure rolls back balance and level; the only successful write includes both', t => {
  const state = corporation(fresh(t));
  const cash = state.money;
  checkAtomic(state, () => state.upgradeCorporationHome('development', 2_000_000), Boolean);
  assert.equal(disk().money, cash - 2_000_000);
  assert.equal(disk().corporationHomeDevelopment.development, 1);
  assert.equal(new GameState().corporationHomeDevelopment.development, 1);
});

test('Storage failure cannot partially buy Freelancer upgrades or hire/fire Studio staff', t => {
  const state = fresh(t); state.addMoney(100_000_000);
  checkAtomic(state, () => state.buy('automation', 7_500, s => { s.automation = true; }), Boolean);
  assert.equal(state.openStudio(15_000, true), true);
  checkAtomic(state, () => state.hireJunior(10_000), Boolean);
  checkAtomic(state, () => state.fireEmployee({ role: 'junior', severance: 2_500, income: 100 }), Boolean);
  assert.equal(new GameState().employeeCount, 0);
});

test('Storage failure cannot partially apply Startup upgrades, Company purchases or a chapter transition', t => {
  const state = startup(fresh(t));
  checkAtomic(state, () => state.upgradeServers(120_000, 2_000), Boolean);
  checkAtomic(state, () => state.upgradeProduct({ price: 80_000, users: 250, income: 200 }), Boolean);
  checkAtomic(state, () => state.runMarketing(60_000, 400, 150), Boolean);
  checkAtomic(state, () => state.openCompany(1_500_000, true), Boolean);
  checkAtomic(state, () => state.upgradeDepartment('engineering', 150_000), Boolean);
  state.unlockCompanyBusinessCenter();
  checkAtomic(state, () => state.completeCompanyBusiness('cloud', 0, 90, 800, true, 500_000), result => result.ok);
  const funds = state.money;
  assert.deepEqual(state.completeCompanyBusiness('cloud', 0, 80, 700, false, 100_000), { ok: true, improved: false });
  assert.equal(disk().money, funds - 100_000);
  assert.equal(disk().companyBusinesses.cloud.incomes[0], 800);
  checkAtomic(state, () => state.createCorporation(15_000_000, 5_000_000, true), Boolean);
});

test('Corporation upgrade, Code Cloud, Deal acceptance and Asset purchase commit or roll back as a unit', t => {
  const state = corporation(fresh(t));
  state.corporationEuropeShare = 10; state.emitChange();
  checkAtomic(state, () => state.upgradeCorporationEurope('product', 2_000_000), Boolean);
  checkAtomic(state, () => state.startCorporateProject('quality', () => .5), Boolean);
  const offer = state.spawnCorporationDeal(() => 0);
  checkAtomic(state, () => state.acceptCorporationDeal(offer.id, offer.options[0].id, () => 0), result => result.ok);
  state.corporationProducts.codeCloud = { id: 'code-cloud', incomePerSecond: 14_000 };
  checkAtomic(state, () => state.startCorporationAssetUpgrade('code-cloud', 'infrastructure'), result => result.ok);
});

test('Malformed and future version saves are never overwritten or replaced by old Corporation data', t => {
  fresh(t);
  const legacy = JSON.stringify({ version: 1, companyCorporationCreated: true, money: 1_000 });
  localStorage.setItem(LEGACY_KEY, legacy);
  for (const [raw, issue] of [['{', 'invalid'], ['null', 'invalid'], ['{"version":2,"stage":"unknown","money":0,"reputation":10}', 'invalid'], ['{"version":84}', 'version']]) {
    localStorage.entries.set(GAME_SAVE_KEY, raw);
    const state = new GameState();
    assert.equal(state.saveIssue, issue);
    assert.equal(state.buy('test', 0, () => {}), false);
    assert.equal(state.saveProgress(), false);
    assert.equal(localStorage.getItem(GAME_SAVE_KEY), raw);
    assert.equal(localStorage.getItem(LEGACY_KEY), legacy);
  }
});

test('Restore clamps invalid progression values and tolerates missing optional fields', t => {
  fresh(t);
  localStorage.setItem(GAME_SAVE_KEY, JSON.stringify({ version: 2, stage: 'startup', money: -2, reputation: 105,
    purchases: ['x', 'x', null], speedMultiplier: 'NaN', productLevel: 100, serverLevel: -1, marketingLevel: 100,
    serverCapacity: 3_000, productUsers: 5_000, staff: { junior: 2, pm: -1 }, departments: { sales: 89 } }));
  const state = new GameState();
  assert.equal(state.saveIssue, null);
  assert.equal(state.money, 0); assert.equal(state.reputation, 100); assert.equal(state.speedMultiplier, 1);
  assert.equal(state.employeeLimit, 12); assert.equal(state.juniors, 2); assert.equal(state.staff.pm, 0);
  assert.equal(state.productLevel, 5); assert.equal(state.serverLevel, 1); assert.equal(state.marketingLevel, 4);
  assert.equal(state.productUsers, 3_000); assert.equal(state.departments.sales, 5);
  assert.deepEqual([...state.purchases], ['x']);
});

test('Storage getter denial reports an issue and no purchase succeeds without persistence', t => {
  fresh(t);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  const state = new GameState();
  assert.equal(state.saveIssue, 'storage');
  assert.equal(state.buy('test', 0, () => {}), false);
  assert.equal(state.purchases.size, 0);
});

test('Stale clients cannot overwrite an existing or newly created save or reset it', t => {
  const first = fresh(t), stale = new GameState();
  first.addMoney(10_000);
  assert.equal(stale.saveProgress(), false);
  assert.equal(stale.saveIssue, 'conflict');
  const second = new GameState();
  first.addMoney(500);
  assert.equal(second.buy('cheap', 5, () => {}), false);
  assert.equal(second.resetProgress(), false);
  assert.equal(second.money, 10_000);
  assert.equal(disk().money, 10_500);
});

test('Browser lease only allows one writer; a read-only client cannot migrate or commit', async t => {
  fresh(t);
  let locked = false;
  const locks = { async request(name, options, callback) {
    assert.equal(name, GAME_SAVE_KEY); assert.equal(options.ifAvailable, true);
    if (locked) return callback(null);
    locked = true;
    try { await callback({}); } finally { locked = false; }
  } };
  const lease = await acquireGameSaveLease(locks);
  try {
    const denied = await acquireGameSaveLease(locks);
    assert.equal(denied.issue, 'other-tab');
    localStorage.setItem(LEGACY_KEY, JSON.stringify({ version: 1, money: 10_000, companyCorporationCreated: true }));
    const reader = new GameState({ writeBlock: () => denied.issue });
    assert.equal(reader.money, 10_000);
    assert.equal(reader.spendMoney(1), false);
    assert.equal(localStorage.getItem(GAME_SAVE_KEY), null);
  } finally { lease.release(); }
  await Promise.resolve();
  const replacement = await acquireGameSaveLease(locks);
  assert.equal(typeof replacement.release, 'function');
  replacement.release();
});

test('Malformed Corporation records preserve raw storage instead of yielding invalid payouts or income', t => {
  fresh(t);
  const base = { version: 2, stage: 'corporation', money: 1234, reputation: 40 };
  for (const invalid of [
    { corporationDeals: { temporaryEffects: [{ remainingDuration: 5, flatIncome: 'broken' }] } },
    { corporationDeals: { pendingOffers: [{ options: [{ cost: -1 }] }] } },
    { corporationNorthAmerica: { activeQuarter: { rounds: [] } } },
    { corporateProject: { id: 'code-cloud', phase: 8 } },
    { corporationAssets: [{ runningUpgrade: { duration: 'broken' } }] }
  ]) {
    const raw = JSON.stringify({ ...base, ...invalid });
    localStorage.entries.set(GAME_SAVE_KEY, raw);
    const state = new GameState();
    assert.equal(state.saveIssue, 'invalid');
    assert.equal(state.saveProgress(), false);
    assert.equal(localStorage.getItem(GAME_SAVE_KEY), raw);
  }
});
