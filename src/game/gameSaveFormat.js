export const GAME_SAVE_KEY = 'code-empire-save-v2';
export const LEGACY_CORPORATION_SAVE_KEY = 'code-empire-corporation-v1';
export const GAME_SAVE_VERSION = 2;
const STAGES = ['freelancer', 'studio', 'startup', 'company', 'corporation'];
export const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function numberInRange(value, fallback = 0, max = Number.MAX_SAFE_INTEGER, min = 0) {
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '' || !Number.isFinite(Number(value))) return fallback;
  return Math.max(min, Math.min(max, Number(value)));
}
function validateNumbers(record, keys) {
  for (const key of keys) {
    const value = record[key];
    if (value != null && ((typeof value !== 'number' && typeof value !== 'string') || value === '' || !Number.isFinite(Number(value)))) {
      throw new Error('invalid');
    }
  }
}

const int = (value, fallback, max, min) => Math.floor(numberInRange(value, fallback, max, min));
const levels = (raw, defaults, max, min = 0) => Object.fromEntries(Object.entries(defaults)
  .map(([key, fallback]) => [key, int(raw?.[key], fallback, max, min)]));
const counters = ['completedProjects', 'teamIncomePerSecond', 'studioIncomePerSecond', 'productUsers',
  'productIncomePerSecond', 'serverCapacity', 'companyCompletedTasks'];
const flags = ['automation', 'startupFunded', 'companyOpened', 'companyBusinessCenterUnlocked', 'companyBusinessTutorialSeen'];
const earlyFields = [...counters, ...flags, 'speedMultiplier', 'rewardMultiplier', 'clickPowerMs', 'employeeLimit',
  'staff', 'productLevel', 'serverLevel', 'marketingLevel', 'departments', 'companyBusinesses', 'companyTaskExpenseReduction'];

export function earlySaveFields(state, now) {
  return { ...Object.fromEntries(earlyFields.map(key => [key, state[key]])), purchases: [...state.purchases],
    companyTaskExpenseRemainingMs: Math.max(0, state.companyTaskExpenseReductionUntil - now) };
}

export function parseGameSave(text, legacy = false) {
  const raw = JSON.parse(text);
  if (!isRecord(raw)) throw new Error('invalid');
  if (raw.version !== (legacy ? 1 : GAME_SAVE_VERSION)) throw new Error('version');
  if (legacy ? raw.stage != null && raw.stage !== 'corporation' : !STAGES.includes(raw.stage)) throw new Error('invalid');
  if (legacy && !raw.companyCorporationCreated && !raw.corporateProject && !raw.corporationProducts?.codeCloud
    && !raw.corporationDeals && !raw.corporationAssets?.length && !Number(raw.corporationEuropeCampaignsWon || 0)) throw new Error('invalid');
  if (legacy) validateNumbers(raw, ['money', 'reputation']);
  else if (!Number.isFinite(raw.money) || !Number.isFinite(raw.reputation)) throw new Error('invalid');
  if (!legacy && raw.stage !== 'corporation' && raw.companyCorporationCreated) throw new Error('invalid');
  for (const key of ['staff', 'departments', 'companyBusinesses', 'corporationProducts', 'corporationDeals', 'corporationNorthAmerica', 'corporateProject', 'corporationHomeDevelopment', 'corporationEuropeDevelopment']) {
    if (raw[key] != null && !isRecord(raw[key])) throw new Error('invalid');
  }
  for (const key of ['corporationAssets', 'purchases']) {
    if (raw[key] != null && !Array.isArray(raw[key])) throw new Error('invalid');
  }
  if (raw.corporationAssets?.some(asset => !isRecord(asset))
    || Object.values(raw.corporationProducts || {}).some(product => !isRecord(product))) throw new Error('invalid');
  const deals = raw.corporationDeals;
  for (const key of ['pendingOffers', 'runningDeals', 'temporaryEffects', 'history']) {
    if (deals?.[key] != null && (!Array.isArray(deals[key]) || deals[key].some(item => !isRecord(item)))) throw new Error('invalid');
  }
  for (const effect of deals?.temporaryEffects || []) validateNumbers(effect, ['duration', 'remainingDuration', 'modifier', 'flatIncome']);
  for (const deal of [...(deals?.pendingOffers || []), ...(deals?.runningDeals || [])]) {
    if (!Array.isArray(deal.options) || deal.options.some(option => !isRecord(option))) throw new Error('invalid');
    validateNumbers(deal, ['cost', 'remainingLifetime', 'remainingExecution', 'executionDuration']);
    for (const option of deal.options) {
      validateNumbers(option, ['cost', 'payout', 'reputation', 'flatIncome', 'modifier', 'effectDuration', 'successChance']);
      if (Number(option.cost) < 0) throw new Error('invalid');
    }
  }
  for (const asset of [...(raw.corporationAssets || []), ...Object.values(raw.corporationProducts || {})]) {
    if (asset.runningUpgrade != null) {
      if (!isRecord(asset.runningUpgrade)) throw new Error('invalid');
      validateNumbers(asset.runningUpgrade, ['duration', 'remainingTime', 'targetLevel']);
    }
  }
  const project = raw.corporateProject;
  if (project) {
    if (project.phase != null && ![1, 2, 3, 4].includes(project.phase)) throw new Error('invalid');
    for (const key of ['problems', 'opportunities', 'news']) {
      if (project[key] != null && (!Array.isArray(project[key]) || project[key].some(item => !isRecord(item)))) throw new Error('invalid');
    }
    validateNumbers(project, ['readiness', 'coverage', 'confidenceBonus', 'technicalReadiness', 'audience',
      'nextOpportunityIn', 'phaseActiveSeconds', 'ordinaryEventCooldown', 'activeSeconds', 'totalSeconds']);
  }
  const result = raw.corporationNorthAmerica?.lastResult;
  if (result != null) {
    if (!isRecord(result) || !isRecord(result.gains)) throw new Error('invalid');
    validateNumbers(result, ['totalGain', 'moneySpent', 'momentum', 'totalBefore', 'totalAfter', 'incomeBefore', 'incomeAfter', 'reputationDelta']);
    validateNumbers(result.gains, ['enterprise', 'consumer', 'ecosystem']);
  }
  return raw;
}

export function restoreEarlyFields(state, raw) {
  state.stage = raw.stage;
  for (const key of counters) state[key] = int(raw[key], state[key]);
  for (const key of flags) if (typeof raw[key] === 'boolean') state[key] = raw[key];
  state.startupFunded ||= STAGES.indexOf(raw.stage) >= 2;
  state.companyOpened ||= STAGES.indexOf(raw.stage) >= 3;
  state.purchases = new Set((raw.purchases || []).filter(id => typeof id === 'string' && id.length > 0));
  state.speedMultiplier = numberInRange(raw.speedMultiplier, 1) || 1;
  state.rewardMultiplier = numberInRange(raw.rewardMultiplier, 1) || 1;
  state.clickPowerMs = int(raw.clickPowerMs, 300, Number.MAX_SAFE_INTEGER, 1);
  const defaultLimit = { freelancer: 6, studio: 6, startup: 12, company: 0, corporation: 0 }[raw.stage];
  state.employeeLimit = int(raw.employeeLimit, defaultLimit, 12);
  let capacity = raw.stage === 'studio' || raw.stage === 'startup' ? state.employeeLimit : 12;
  for (const role of Object.keys(state.staff)) {
    state.staff[role] = int(raw.staff?.[role], 0, capacity);
    capacity -= state.staff[role];
  }
  state.juniors = state.staff.junior;
  state.productLevel = int(raw.productLevel, state.startupFunded ? 1 : 0, state.maxProductLevel, state.startupFunded ? 1 : 0);
  state.serverLevel = int(raw.serverLevel, 1, state.maxServerLevel, 1);
  state.serverCapacity = Math.max(1000, state.serverCapacity);
  state.productUsers = Math.min(state.productUsers, state.serverCapacity);
  state.marketingLevel = int(raw.marketingLevel, 0, state.maxMarketingLevel);
  state.departments = levels(raw.departments, state.departments, state.maxDepartmentLevel, 1);
  for (const [id, business] of Object.entries(state.companyBusinesses)) {
    const stored = raw.companyBusinesses?.[id];
    business.level = int(stored?.level, 0, 3);
    for (let i = 0; i < business.level; i++) {
      business.efficiencies[i] = int(stored?.efficiencies?.[i], 0, 100);
      business.incomes[i] = int(stored?.incomes?.[i], 0);
    }
  }
  const remaining = numberInRange(raw.companyTaskExpenseRemainingMs, 0, 90_000);
  state.companyTaskExpenseReduction = remaining ? numberInRange(raw.companyTaskExpenseReduction, 0, .08) : 0;
  state.companyTaskExpenseReductionUntil = remaining ? Date.now() + remaining : 0;
}

export function restoreRegionLevels(state, raw) {
  for (const key of ['corporationHomeDevelopment', 'corporationEuropeDevelopment']) state[key] = levels(raw[key], state[key], 3);
}
