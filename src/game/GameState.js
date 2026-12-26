import { EUROPE_ENTRY_PRICE, CAMPAIGN_DURATION, createEuropeCampaign, restoreEuropeCampaign, nextEuropeCampaignEvent, campaignEvent, applyEuropeCampaignChoice, settleEuropeCampaign } from './europeCampaign.js';
import { missingServerCapacity, staffOffer, startupOffer, startupGrowthUsers, startupGoalsMet } from './earlyActions.js';
import {
  CURRENT_NORTH_AMERICA_INTRO_VERSION, NORTH_AMERICA_STRATEGIES, canUnlockNorthAmerica, createNorthAmericaState,
  normalizeNorthAmericaState, northAmericaAssetSnapshot, northAmericaIncome,
  northAmericaOverview, northAmericaPressure, createNorthAmericaQuarter,
  previewNorthAmericaCard, resolveNorthAmericaRound
} from './northAmericaRules.js';
import {
  CORPORATE_PROJECT_CONFIG,
  assignEmployeeToTask,
  cancellationPenalty,
  chooseProjectStrategy,
  confirmPhaseAssignment,
  createCodeCloudProject,
  releaseCodeCloud,
  releaseEmployeeFromTask,
  requestFinalRedistribution,
  resolveMajorEvent,
  restoreCorporateProject,
  serializeCorporateProject,
  setEmployeeRole,
  tickCorporateProject
} from './corporateProjectRules.js';
import {
  getEuropeCampaignIncomePerSecond,
  getEuropeCampaignReputationReward
} from './corporationCampaignRules.js';
import {
  ACQUISITION_COOLDOWN,
  DEAL_EFFECT_TYPES,
  DEAL_FIRST_INTERVAL,
  DEAL_MILESTONE_GRACE,
  DEAL_REGULAR_INTERVAL,
  DEAL_TEMPLATES,
  MAX_DEAL_HISTORY,
  MAX_PENDING_DEALS,
  canSpawnDealTemplate,
  createCorporationDealOffer,
  createDefaultCorporationDealsState,
  dealFlatIncome,
  dealGenerationContext,
  dealSourceModifier,
  hasMeaningfulCorporationProgress,
  isDealEffectActive,
  normalizeCorporationDealsState,
  randomDealInterval
} from './corporationDealRules.js';
import {
  CODE_CLOUD_ASSET_ID,
  canStartCodeCloudUpgrade,
  canStartSaasUpgrade,
  getCodeCloudAssetValue,
  getCodeCloudEnterpriseDealMultiplier,
  getCodeCloudPermanentIncome,
  getCodeCloudUpgrade,
  getSaasAssetIncome,
  getSaasAssetRule,
  getSaasAssetValue,
  getSaasNextUpgrade,
  normalizeCodeCloudAssetState,
  normalizeSaasAssetState
} from './corporationAssetRules.js';

import {
  GAME_SAVE_KEY, GAME_SAVE_VERSION, LEGACY_CORPORATION_SAVE_KEY,
  earlySaveFields, parseGameSave, restoreEarlyFields, restoreRegionLevels, numberInRange
} from './gameSaveFormat.js';

export class GameState extends EventTarget {
  #baseline;
  #legacyBaseline;
  #writeBlock;
  #saveIssue = null;
  #dirty = false;
  #committing = false;

  constructor({ writeBlock = () => null } = {}) {
    super();
    this.#writeBlock = writeBlock;
    this.#initializeState();
    this.#restoreProgress();
  }

  #initializeState() {
    this.money = 0;
    this.reputation = 12;
    this.completedProjects = 0;
    this.activeContract = false;
    this.speedMultiplier = 1;
    this.rewardMultiplier = 1;
    this.clickPowerMs = 300;
    this.automation = false;
    this.purchases = new Set();
    this.stage = 'freelancer';

    this.employeeLimit = 6;
    this.staff = { junior: 0, middle: 0, senior: 0, pm: 0, marketer: 0 };
    this.juniors = 0;
    this.teamIncomePerSecond = 0;
    this.studioIncomePerSecond = 0;

    this.startupFunded = false;
    this.productLevel = 0;
    this.productUsers = 0;
    this.productIncomePerSecond = 0;
    this.serverCapacity = 1000;
    this.serverLevel = 1;
    this.marketingLevel = 0;
    this.maxProductLevel = 5;
    this.maxServerLevel = 4;
    this.maxMarketingLevel = 4;

    this.companyOpened = false;
    this.departments = { engineering: 1, sales: 1, operations: 1 };
    this.maxDepartmentLevel = 5;
    this.companyTaskExpenseReduction = 0;
    this.companyTaskExpenseReductionUntil = 0;
    this.companyBusinessCenterUnlocked = false;
    this.companyCompletedTasks = 0;
    this.companyBusinessTutorialSeen = false;
    this.companyBusinesses = this.createEmptyCompanyBusinesses();

    this.companyCorporationCreated = false;
    this.corporationOnboardingShown = false;
    this.corporationBaseIncomePerSecond = 0;
    this.corporationEuropeCampaign = null;
    this.corporationEuropeShare = 0;
    this.corporationEuropeIncomePerSecond = 0;
    this.corporationEuropeProspects = 80;
    this.corporationEuropeCompetition = 70;
    this.corporationEuropeSetback = 0;
    this.corporationEuropeLastOutcome = 'none';
    this.corporationEuropeCampaignsWon = 0;
    this.corporationEuropeLastCampaignStrategy = 'none';
    this.corporationEuropeNexoraShare = 45;
    this.corporationEuropeVeltrixShare = 30;
    this.corporationEuropeOtherShare = 25;
    this.corporationEuropeLastShareLosses = { nexora: 0, veltrix: 0, other: 0 };
    this.corporationHomeDevelopment = { development: 0, brand: 0, scale: 0 };
    this.corporationEuropeDevelopment = { product: 0, promotion: 0, presence: 0 };
    this.corporateProject = null;
    this.corporationProducts = {};
    this.corporationDeals = createDefaultCorporationDealsState();
    this.corporationAssets = [];
    this.corporationAssetNextUpgradeId = 1;
    this.corporationNorthAmerica = createNorthAmericaState();
  }

  createEmptyCompanyBusinesses() {
    const empty = () => ({ level: 0, efficiencies: [0, 0, 0], incomes: [0, 0, 0] });
    return { cloud: empty(), analytics: empty(), security: empty(), hosting: empty() };
  }

  addMoney(value) { this.money = Math.max(0, Math.round(this.money + value)); this.emitChange(); }
  accruePassiveIncome(value) {
    if (!Number.isFinite(value) || value <= 0) return;
    this.money = Math.round(this.money + value);
    this.emitChange({ deferSave: true });
  }
  spendMoney(value) { return this.commitAction(value, () => {}); }

  // All paid actions finish their mutation before storage or change listeners see it.
  commitAction(cost, apply) {
    if (this.#committing || !Number.isFinite(cost) || cost < 0 || this.money < cost) return false;
    const before = structuredClone(Object.fromEntries(Object.entries(this)));
    const restore = () => {
      for (const key of Object.keys(this)) if (!Object.hasOwn(before, key)) delete this[key];
      Object.assign(this, before);
    };
    this.#committing = true;
    let result;
    try {
      this.money -= cost;
      result = apply(this);
      if (result === false || !this.#writeProgress()) {
        restore();
        return false;
      }
    } catch (error) {
      restore();
      throw error;
    } finally {
      this.#committing = false;
    }
    this.#notifyChange();
    return result ?? true;
  }
  setReputation(value, emit = true) {
    const normalized = Number.isFinite(Number(value)) ? Number(value) : 0;
    this.reputation = Math.max(0, Math.min(100, Math.round(normalized)));
    if (emit) this.emitChange();
    return this.reputation;
  }
  changeReputation(delta, emit = true) {
    const current = Number.isFinite(Number(this.reputation)) ? Number(this.reputation) : 0;
    const change = Number.isFinite(Number(delta)) ? Number(delta) : 0;
    return this.setReputation(current + change, emit);
  }
  nextStageReputation(stage = this.stage, reputation = this.reputation) {
    const value = Math.max(0, Math.min(100, Math.round(Number(reputation) || 0)));
    if (stage === 'freelancer') {
      if (value >= 100) return 20;
      if (value >= 90) return 18;
      if (value >= 80) return 17;
      if (value >= 70) return 16;
      return 15;
    }
    if (stage === 'studio') {
      if (value >= 100) return 25;
      if (value >= 90) return 23;
      if (value >= 80) return 22;
      if (value >= 70) return 21;
      return 20;
    }
    if (stage === 'startup') {
      if (value >= 100) return 30;
      if (value >= 90) return 28;
      if (value >= 80) return 27;
      if (value >= 75) return 26;
      return 25;
    }
    if (stage === 'company') {
      if (value >= 100) return 35;
      if (value >= 95) return 34;
      if (value >= 90) return 33;
      if (value >= 85) return 32;
      if (value >= 80) return 31;
      return 30;
    }
    return value;
  }
  startTimedContract() {
    if (this.activeContract || !['freelancer','studio','startup','company'].includes(this.stage)) return false;
    this.activeContract = true;
    this.#notifyChange();
    return true;
  }
  completeProject(reward, reputation, rewardMultiplier = 1) {
    return this.commitAction(0, () => {
      this.money += Math.round(reward * this.rewardMultiplier * rewardMultiplier);
      this.changeReputation(reputation, false);
      this.completedProjects += 1;
      this.activeContract = false;
    });
  }
  buy(id, price, effect) {
    if (this.purchases.has(id)) return false;
    return this.commitAction(price, () => { this.purchases.add(id); effect(this); });
  }
  get canOpenStudio() { return this.stage === 'freelancer' && !this.activeContract && this.completedProjects >= 10 && this.automation && this.reputation >= 60; }
  openStudio(price = 0, force = false) {
    if (this.stage !== 'freelancer' || !force && !this.canOpenStudio) return false;
    return this.commitAction(price, () => {
      this.setReputation(this.nextStageReputation('freelancer'), false);
      this.activeContract = false; this.stage = 'studio';
    });
  }

  get employeeCount() { return Object.values(this.staff).reduce((sum, count) => sum + count, 0); }
  get canManageStaff() { return this.stage === 'studio' || this.stage === 'startup'; }

  hireEmployee({ role, price, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff || !Object.hasOwn(this.staff, role) || this.employeeCount >= this.employeeLimit) return false;
    return this.commitAction(price, () => {
      this.staff[role] += 1; this.juniors = this.staff.junior; this.teamIncomePerSecond += income;
      if (speedBonus > 0) this.speedMultiplier *= 1 + speedBonus;
      if (rewardBonus > 0) this.rewardMultiplier *= 1 + rewardBonus;
    });
  }

  fireEmployee({ role, severance, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff || !Object.hasOwn(this.staff, role) || this.staff[role] <= 0) return false;
    return this.commitAction(severance, () => {
      this.staff[role] -= 1; this.juniors = this.staff.junior; this.teamIncomePerSecond = Math.max(0, this.teamIncomePerSecond - income);
      if (speedBonus > 0) this.speedMultiplier /= 1 + speedBonus;
      if (rewardBonus > 0) this.rewardMultiplier /= 1 + rewardBonus;
    });
  }

  changeEarlyTeam(role, expectedCount, firing = false) {
    const offer = staffOffer(this, role, firing);
    if (!offer || offer.count !== expectedCount || offer.full || offer.requiredReputation || firing && !offer.count) return false;
    return firing
      ? this.fireEmployee({ ...offer.member, severance: offer.price })
      : this.hireEmployee({ ...offer.member, price: offer.price });
  }

  buyStartupGrowth(kind, expectedLevel) {
    const offer = startupOffer(this, kind);
    if (!offer || offer.level !== expectedLevel || this.reputation < (offer.requiredReputation || 0)) return false;
    if (kind === 'product') return this.upgradeProduct(offer);
    if (kind === 'servers') return this.upgradeServers(offer.price, offer.capacity);
    return this.runMarketing(offer.price, offer.users, offer.income);
  }

  hireJunior(price) { return this.hireEmployee({ role: 'junior', price, income: 100 }); }

  get canFundStartup() { return this.stage === 'studio' && !this.activeContract && this.juniors >= 3 && this.reputation >= 65 && this.money >= 500_000 && this.purchases.has('studio-sales'); }
  fundStartup(price, force = false) {
    if (this.stage !== 'studio' || this.startupFunded || !force && !this.canFundStartup) return false;
    return this.commitAction(price, () => {
      this.setReputation(this.nextStageReputation('studio'), false);
      this.startupFunded = true; this.activeContract = false; this.stage = 'startup'; this.employeeLimit = 12; this.productLevel = 1; this.productUsers = 100;
      this.productIncomePerSecond = 250; this.serverCapacity = 1000; this.serverLevel = 1; this.marketingLevel = 0;
    });
  }

  upgradeProduct({ price, users, income }) {
    users = startupGrowthUsers(this, users);
    if (this.stage !== 'startup' || this.productLevel >= this.maxProductLevel || missingServerCapacity(this, users) > 0) return false;
    return this.commitAction(price, () => {
      this.productLevel += 1; this.productUsers += users; this.productIncomePerSecond += income;
    });
  }
  upgradeServers(price, capacity) {
    if (this.stage !== 'startup' || this.serverLevel >= this.maxServerLevel) return false;
    return this.commitAction(price, () => {
      this.serverLevel += 1; this.serverCapacity += capacity;
    });
  }
  runMarketing(price, users, income) {
    users = startupGrowthUsers(this, users);
    if (this.stage !== 'startup' || this.marketingLevel >= this.maxMarketingLevel || missingServerCapacity(this, users) > 0) return false;
    return this.commitAction(price, () => {
      this.marketingLevel += 1; this.productUsers += users; this.productIncomePerSecond += income;
    });
  }

  get canOpenCompany() { return this.stage === 'startup' && !this.activeContract && startupGoalsMet(this); }
  openCompany(price, force = false) {
    if (this.stage !== 'startup' || this.companyOpened || !force && !this.canOpenCompany) return false;
    return this.commitAction(price, () => {
      this.setReputation(this.nextStageReputation('startup'), false);
      this.companyOpened = true; this.activeContract = false; this.stage = 'company'; this.employeeLimit = 0;
      if (this.purchases.has('startup-click-tools')) this.purchases.add('company-click-3');
      if (this.purchases.has('startup-click-tools') || this.purchases.has('studio-hotkeys')) this.purchases.add('company-click-2');
    });
  }

  get canCreateCorporation() {
    const businesses = Object.values(this.companyBusinesses || {});
    const developmentStages = businesses.reduce((sum, business) => sum + Number(business.level || 0), 0);
    const departmentsReady = ['engineering', 'sales', 'operations'].every(role => this.departments[role] >= 5);
    const specialReady = ['company-rnd-lab', 'company-promotion-department', 'company-capacity-reserve'].every(id => this.purchases.has(id));
    return this.stage === 'company' && !this.activeContract && this.companyBusinessCenterUnlocked && developmentStages >= 12
      && this.companyNetIncomePerSecond >= 20_000 && departmentsReady && specialReady
      && Number(this.companyCompletedTasks || 0) >= 30 && this.reputation >= 75;
  }
  createCorporation(price, startingCapital = 0, force = false) {
    if (this.stage !== 'company' || this.companyCorporationCreated || !force && !this.canCreateCorporation) return false;
    const foundationIncome = this.companyNetIncomePerSecond;
    return this.commitAction(price, () => {
      this.setReputation(this.nextStageReputation('company'), false);
      this.companyCorporationCreated = true;
      this.corporationOnboardingShown = false;
      this.corporationBaseIncomePerSecond = foundationIncome;
      this.money += Math.max(0, Math.round(startingCapital));
      this.activeContract = false; this.stage = 'corporation';
    });
  }

  markCorporationOnboardingShown() {
    if (this.corporationOnboardingShown) return false;
    return this.commitAction(0, () => { this.corporationOnboardingShown = true; });
  }

  get departmentLevelTotal() { return Object.values(this.departments).reduce((sum, level) => sum + level, 0); }
  get departmentIncomePerSecond() {
    const base = this.departments.engineering * 500 + this.departments.sales * 900 + this.departments.operations * 350;
    return Math.round(base * (this.purchases.has('company-analytics') ? 1.10 : 1));
  }
  get companyContractSpeedMultiplier() { return 1 + (this.departments.engineering - 1) * 0.08; }
  get companyContractRewardMultiplier() {
    const departmentBonus = 1 + (this.departments.sales - 1) * 0.10;
    return departmentBonus * (this.purchases.has('company-key-accounts') ? 1.10 : 1);
  }
  get companyExpenseReductionMultiplier() {
    const departmentReduction = Math.max(0.68, 1 - (this.departments.operations - 1) * 0.08);
    return departmentReduction * (this.purchases.has('company-service-desk') ? 0.88 : 1);
  }
  get companyTaskExpenseMultiplier() {
    if (Date.now() >= this.companyTaskExpenseReductionUntil) return 1;
    return 1 - this.companyTaskExpenseReduction;
  }
  get companyExpensesPerSecond() {
    if (this.stage !== 'company') return 0;
    const base = 900 + this.departments.engineering * 220 + this.departments.sales * 300 + this.departments.operations * 180;
    return Math.round(base * this.companyExpenseReductionMultiplier * this.companyTaskExpenseMultiplier);
  }
  get companyBusinessIncomePerSecond() {
    if (!this.companyBusinessCenterUnlocked) return 0;
    return Object.values(this.companyBusinesses).reduce((sum, business) => sum + business.incomes.reduce((part, value) => part + value, 0), 0);
  }
  get companyGrossIncomePerSecond() { return this.totalStudioIncomePerSecond + this.productIncomePerSecond + this.departmentIncomePerSecond + this.companyBusinessIncomePerSecond; }
  get companyNetIncomePerSecond() { return Math.max(0, this.companyGrossIncomePerSecond - this.companyExpensesPerSecond); }
  get corporationHomeIncomePerSecond() {
    const levels = this.corporationHomeDevelopment || { development: 0, brand: 0, scale: 0 };
    const multiplier = 1 + levels.development * 0.08 + levels.brand * 0.06 + levels.scale * 0.12;
    return Math.round(this.corporationBaseIncomePerSecond * multiplier);
  }
  get corporationForeignIncomeMultiplier() {
    const levels = this.corporationHomeDevelopment || { scale: 0 };
    return 1 + levels.scale * 0.05;
  }
  get corporationEuropePresenceMultiplier() {
    const levels = this.corporationEuropeDevelopment || { presence: 0 };
    return 1 + levels.presence * 0.12;
  }
  get corporationEuropeBaseCurrentIncomePerSecond() {
    return Math.round(this.corporationEuropeIncomePerSecond * this.corporationEuropePresenceMultiplier * this.corporationForeignIncomeMultiplier);
  }
  get corporationEuropeCurrentIncomePerSecond() {
    const base = this.corporationEuropeBaseCurrentIncomePerSecond;
    return Math.max(0, Math.round(base + base * dealSourceModifier(this.corporationDeals, 'europe')));
  }
  get corporationCodeCloudLaunchIncomePerSecond() {
    return Number(this.corporationProducts?.codeCloud?.incomePerSecond || 0);
  }
  get corporationCodeCloudPermanentIncomePerSecond() {
    return getCodeCloudPermanentIncome(this.corporationProducts?.codeCloud);
  }
  get corporationCodeCloudBaseIncomePerSecond() {
    return this.corporationCodeCloudPermanentIncomePerSecond;
  }
  get corporationCodeCloudCurrentIncomePerSecond() {
    const permanent = this.corporationCodeCloudPermanentIncomePerSecond;
    return Math.max(0, Math.round(permanent + permanent * dealSourceModifier(this.corporationDeals, 'codeCloud')));
  }
  get corporationCodeCloudAssetValue() {
    return getCodeCloudAssetValue(this.corporationProducts?.codeCloud);
  }
  get corporationCodeCloudEnterpriseDealMultiplier() {
    return getCodeCloudEnterpriseDealMultiplier(this.corporationProducts?.codeCloud);
  }
  get corporationProductIncomePerSecond() {
    const otherProducts = Object.entries(this.corporationProducts || {}).reduce((sum, [id, product]) => id === 'codeCloud' ? sum : sum + Number(product?.incomePerSecond || 0), 0);
    return this.corporationCodeCloudCurrentIncomePerSecond + otherProducts;
  }
  get corporationAssetIncomePerSecond() {
    return (this.corporationAssets || []).reduce((sum, asset) => sum + getSaasAssetIncome(asset), 0);
  }
  get corporationPermanentAssetIncomePerSecond() {
    return this.corporationCodeCloudPermanentIncomePerSecond + this.corporationAssetIncomePerSecond;
  }
  get corporationTotalAssetValue() {
    return this.corporationCodeCloudAssetValue + (this.corporationAssets || []).reduce((sum, asset) => sum + getSaasAssetValue(asset), 0);
  }
  get corporationRunningAssetDevelopmentCount() {
    return Number(Boolean(this.corporationProducts?.codeCloud?.runningUpgrade))
      + (this.corporationAssets || []).filter(asset => asset.runningUpgrade).length;
  }
  get corporationDealFlatIncomePerSecond() { return dealFlatIncome(this.corporationDeals); }
  get corporationIncomeBreakdown() {
    const homeBase = Number(this.corporationBaseIncomePerSecond || 0);
    const homeTotal = this.corporationHomeIncomePerSecond;
    const europeBase = Number(this.corporationEuropeIncomePerSecond || 0);
    const europeAfterPermanentUpgrades = this.corporationEuropeBaseCurrentIncomePerSecond;
    const europeTotal = this.corporationEuropeCurrentIncomePerSecond;
    const codeCloudBase = this.corporationCodeCloudPermanentIncomePerSecond;
    const codeCloudTotal = this.corporationCodeCloudCurrentIncomePerSecond;
    const otherProducts = Object.entries(this.corporationProducts || {}).reduce((sum, [id, product]) => id === 'codeCloud' ? sum : sum + Number(product?.incomePerSecond || 0), 0);
    const saasAssets = this.corporationAssetIncomePerSecond;
    const flatDeals = this.corporationDealFlatIncomePerSecond;
    const northAmericaTotal = this.corporationNorthAmericaIncomePerSecond;
    return {
      homeBase,
      homePermanentUpgrades: homeTotal - homeBase,
      homeTotal,
      europeBase,
      europePermanentUpgrades: europeAfterPermanentUpgrades - europeBase,
      europePercentageDeals: europeTotal - europeAfterPermanentUpgrades,
      europeTotal,
      codeCloudBase,
      codeCloudPercentageDeals: codeCloudTotal - codeCloudBase,
      codeCloudTotal,
      otherProducts,
      saasAssets,
      flatDeals,
      northAmericaTotal,
      total: homeTotal + europeTotal + codeCloudTotal + otherProducts + saasAssets + flatDeals + northAmericaTotal
    };
  }
  get corporationIncomePerSecond() {
    return this.corporationIncomeBreakdown.total;
  }
  get corporationAssetRepresentations() {
    const product = this.corporationProducts?.codeCloud;
    const codeCloud = product ? [{
      id: product.id || 'code-cloud',
      kind: 'product',
      displayName: product.name || 'Code Cloud',
      category: 'Корпоративный продукт',
      description: 'Собственный продукт Code Empire.',
      assetValue: this.corporationCodeCloudAssetValue,
      launchIncome: this.corporationCodeCloudLaunchIncomePerSecond,
      passiveIncome: this.corporationCodeCloudPermanentIncomePerSecond,
      currentIncome: this.corporationCodeCloudCurrentIncomePerSecond,
      launchCategory: product.categoryName || product.category || '—',
      strategy: product.strategy || null,
      status: product.status || 'active',
      developmentStage: Number(product.developmentStage || 0),
      specialization: product.specialization || null,
      runningUpgrade: product.runningUpgrade || null
    }] : [];
    const saas = (this.corporationAssets || []).map(asset => ({
      ...asset,
      id: asset.assetId,
      kind: 'saas',
      segment: getSaasAssetRule(asset.companyId)?.segment || 'SaaS',
      assetValue: getSaasAssetValue(asset),
      passiveIncome: getSaasAssetIncome(asset),
      upgradeLevel: Number(asset.upgradeLevel || 0),
      runningUpgrade: asset.runningUpgrade || null
    }));
    return [...codeCloud, ...saas];
  }
  get corporationEuropeProspectsLabel() {
    if (this.corporationEuropeProspects >= 75) return 'Высокие';
    if (this.corporationEuropeProspects >= 50) return 'Средние';
    return 'Низкие';
  }
  get corporationEuropeCompetitionLabel() {
    if (this.corporationEuropeCompetition >= 85) return 'Очень высокая';
    if (this.corporationEuropeCompetition >= 65) return 'Высокая';
    if (this.corporationEuropeCompetition >= 45) return 'Средняя';
    return 'Низкая';
  }
  get corporationEuropeStatus() {
    const share = Number(this.corporationEuropeShare || 0);
    if (share <= 0) return 'Высокий потенциал';
    if (share >= 60) return 'Доминирующая компания';
    if (share >= 50) return 'Лидер рынка';
    if (share >= 30) return 'Крупный конкурент';
    if (share >= 15) return 'Заметный игрок';
    return 'Присутствие';
  }
  get corporationEuropeDevelopmentTotal() {
    return Object.values(this.corporationEuropeDevelopment || {}).reduce((sum, level) => sum + Number(level || 0), 0);
  }
  get corporationNorthAmericaReputationReady() { return Number(this.reputation || 0) >= 40; }
  get corporationNorthAmericaEuropeReady() { return Number(this.corporationEuropeCampaignsWon || 0) >= 2; }
  refreshCorporationNorthAmericaUnlock() {
    if (this.stage !== 'corporation' || this.corporationNorthAmerica.unlocked
      || !canUnlockNorthAmerica(this.reputation, this.corporationEuropeCampaignsWon)) return false;
    this.corporationNorthAmerica.unlocked = true;
    return true;
  }
  get corporationNorthAmericaUnlocked() {
    if (this.refreshCorporationNorthAmericaUnlock()) this.saveProgress();
    return this.corporationNorthAmerica.unlocked;
  }
  get corporationNorthAmericaIncomePerSecond() {
    return northAmericaIncome(this.corporationNorthAmerica.positions);
  }
  get corporationNorthAmericaView() {
    const region = this.corporationNorthAmerica;
    const overview = northAmericaOverview(region, northAmericaAssetSnapshot(this));
    const quarter = region.activeQuarter;
    return { ...overview, introSeen: region.introSeen, introSeenVersion: region.introSeenVersion, strategies: NORTH_AMERICA_STRATEGIES,
      result: region.lastResult ? JSON.parse(JSON.stringify(region.lastResult)) : null,
      quarter: quarter ? { id: quarter.id, strategy: quarter.strategy, roundIndex: quarter.roundIndex,
        roundNumber: quarter.roundIndex + 1, momentum: quarter.momentum, pressure: northAmericaPressure(quarter.momentum),
        gains: { ...quarter.gains }, moneySpent: quarter.moneySpent,
        lastDecision: quarter.history.at(-1) || null,
        targetIgnoredMomentum: previewNorthAmericaCard(region, quarter.rounds[quarter.roundIndex].targetIndex, this.money).ignoredMomentum,
        cards: quarter.rounds[quarter.roundIndex].cards.map((_, index) => previewNorthAmericaCard(region, index, this.money)) } : null };
  }
  resetCorporationNorthAmericaState() {
    this.corporationNorthAmerica = createNorthAmericaState();
  }
  #commitCorporationNorthAmerica(region, cost = 0, reputationDelta = 0) {
    return this.commitAction(cost, () => {
      this.corporationNorthAmerica = region;
      this.changeReputation(reputationDelta, false);
    }) ? { ok: true } : { ok: false, error: 'storage' };
  }
  markCorporationNorthAmericaIntroSeen() {
    if (this.stage !== 'corporation' || !this.corporationNorthAmericaUnlocked
      || this.corporationNorthAmerica.introSeenVersion >= CURRENT_NORTH_AMERICA_INTRO_VERSION) return { ok: false, error: 'intro' };
    return this.#commitCorporationNorthAmerica({ ...this.corporationNorthAmerica, introSeen: true,
      introSeenVersion: CURRENT_NORTH_AMERICA_INTRO_VERSION });
  }
  startCorporationNorthAmericaQuarter(strategy, rng = Math.random) {
    if (this.stage !== 'corporation' || !this.corporationNorthAmericaUnlocked) return { ok: false, error: 'locked' };
    const region = this.corporationNorthAmerica;
    const quarter = createNorthAmericaQuarter(region, northAmericaAssetSnapshot(this, strategy), strategy, rng);
    if (!quarter) return { ok: false, error: 'quarter' };
    return this.#commitCorporationNorthAmerica({ ...region, activeQuarter: quarter, nextQuarterId: region.nextQuarterId + 1 });
  }
  confirmCorporationNorthAmericaRound(quarterId, roundIndex, cardIndex) {
    const quarter = this.corporationNorthAmerica.activeQuarter;
    if (this.stage !== 'corporation' || !quarter || quarter.id !== quarterId || quarter.roundIndex !== roundIndex) return { ok: false, error: 'stale' };
    const outcome = resolveNorthAmericaRound(this.corporationNorthAmerica, cardIndex, this.money);
    if (!outcome.ok) return outcome;
    if (outcome.completed) {
      const reputationAfter = Math.max(0, Math.min(100, this.reputation + outcome.reputationDelta));
      outcome.region.lastResult.reputationDelta = reputationAfter - this.reputation;
    }
    const committed = this.#commitCorporationNorthAmerica(outcome.region, outcome.cost, outcome.reputationDelta);
    return committed.ok ? { ok: true, decision: outcome.decision, completed: outcome.completed } : committed;
  }
  acknowledgeCorporationNorthAmericaResult(quarterId) {
    if (this.stage !== 'corporation' || this.corporationNorthAmerica.lastResult?.quarterId !== quarterId) return { ok: false, error: 'stale' };
    return this.#commitCorporationNorthAmerica({ ...this.corporationNorthAmerica, lastResult: null });
  }

  startEuropeCampaign(plan, rng = Math.random) {
    if (this.stage !== 'corporation' || this.corporationEuropeCampaign || this.corporationEuropeShare >= 60) return false;
    const campaign = createEuropeCampaign(this, plan, rng);
    if (!campaign) return false;
    return this.commitAction(EUROPE_ENTRY_PRICE, () => {
      this.corporationEuropeCampaign = campaign;
      this.activateCorporationDeals(rng, false);
    });
  }

  advanceEuropeCampaign(deltaMs, { forceCheckpoint = false, rng = Math.random } = {}) {
    const campaign = this.corporationEuropeCampaign;
    if (this.stage !== 'corporation' || !campaign || !Number.isFinite(deltaMs) || deltaMs < 0) return false;
    const elapsed = Math.min(CAMPAIGN_DURATION, campaign.elapsedMs + deltaMs);
    if (!campaign.activeEventId && campaign.nextCheckpoint < campaign.checkpoints.length &&
        (forceCheckpoint || elapsed >= campaign.checkpoints[campaign.nextCheckpoint])) {
      return this.commitAction(0, () => {
        campaign.elapsedMs = elapsed;
        return nextEuropeCampaignEvent(campaign, this.corporationEuropeCampaignsWon > 0, rng);
      });
    }
    if (elapsed !== campaign.elapsedMs) {
      campaign.elapsedMs = elapsed;
      this.#dirty = true;
    }
    return true;
  }

  chooseEuropeCampaignEvent(eventId, index) {
    const campaign = this.corporationEuropeCampaign;
    if (this.stage !== 'corporation' || !campaign || campaign.activeEventId !== eventId || campaign.elapsedMs >= CAMPAIGN_DURATION) return false;
    const choice = campaignEvent(eventId)?.choices[index];
    if (!choice) return false;
    return this.commitAction(choice.cost || 0, () => applyEuropeCampaignChoice(campaign, eventId, index));
  }

  spawnEuropeMapActivity(id, spot, gameBag) {
    const campaign = this.corporationEuropeCampaign;
    if (this.stage !== 'corporation' || !campaign || campaign.mapActivity || campaign.elapsedMs < campaign.mapNextAtMs || campaign.elapsedMs >= CAMPAIGN_DURATION
      || !Number.isInteger(id) || id<0 || id>18 || !Number.isInteger(spot) || spot<0 || spot>6) return false;
    return this.commitAction(0, () => {
      campaign.mapSequence++;
      campaign.mapLastId = id;
      campaign.mapGameBag = [...gameBag];
      campaign.mapActivity = { id, spot, sequence: campaign.mapSequence };
    });
  }

  completeEuropeMapActivity(sequence, reward, delayMs) {
    const campaign = this.corporationEuropeCampaign;
    if (this.stage !== 'corporation' || !campaign?.mapActivity || campaign.mapActivity.sequence !== sequence || campaign.elapsedMs >= CAMPAIGN_DURATION
      || !Number.isFinite(reward) || reward < 0 || reward > 400000 || !Number.isFinite(delayMs) || delayMs < 8000 || delayMs > 14000) return false;
    return this.commitAction(0, () => {
      this.money += Math.round(reward);
      campaign.mapActivity = null;
      campaign.mapNextAtMs = campaign.elapsedMs + delayMs;
    });
  }

  finishEuropeCampaign(forcedType = null, roll = Math.random()*100) {
    const campaign = this.corporationEuropeCampaign;
    if (this.stage !== 'corporation' || !campaign || (!forcedType && campaign.elapsedMs < CAMPAIGN_DURATION)) return false;
    return this.commitAction(0, () => {
      const result = settleEuropeCampaign(this, campaign, forcedType, roll);
      this.corporationEuropeCampaign = null;
      this.applyCorporationEuropeOutcome(result.outcome.type);
      return result;
    });
  }

  abortEuropeCampaign() {
    if (this.stage !== 'corporation' || !this.corporationEuropeCampaign) return false;
    return this.commitAction(0, () => {
      this.corporationEuropeCampaign = null;
      return this.applyCorporationEuropeOutcome('abort');
    });
  }

  applyCorporationEuropeOutcome(outcome) {
    if (!['major', 'success', 'partial', 'failure', 'abort'].includes(outcome)) return false;
    const clamp = value => Math.max(0, Math.min(100, Math.round(value)));
    if (outcome === 'major') {
      this.changeReputation(getEuropeCampaignReputationReward(outcome), false);
      this.corporationEuropeProspects = clamp(this.corporationEuropeProspects + 8);
      this.corporationEuropeCompetition = clamp(this.corporationEuropeCompetition - 6);
      this.corporationEuropeSetback = Math.max(0, this.corporationEuropeSetback - 1);
    } else if (outcome === 'success') {
      this.changeReputation(getEuropeCampaignReputationReward(outcome), false);
      this.corporationEuropeProspects = clamp(this.corporationEuropeProspects + 6);
      this.corporationEuropeCompetition = clamp(this.corporationEuropeCompetition - 5);
      this.corporationEuropeSetback = Math.max(0, this.corporationEuropeSetback - 1);
    } else if (outcome === 'partial') {
      this.changeReputation(getEuropeCampaignReputationReward(outcome), false);
      this.corporationEuropeProspects = clamp(this.corporationEuropeProspects + 1);
      this.corporationEuropeCompetition = clamp(this.corporationEuropeCompetition + 2);
    } else if (outcome === 'failure') {
      this.changeReputation(-6, false);
      this.corporationEuropeProspects = clamp(this.corporationEuropeProspects - 10);
      this.corporationEuropeCompetition = clamp(this.corporationEuropeCompetition + 8);
      this.corporationEuropeSetback = Math.min(3, this.corporationEuropeSetback + 1);
    } else {
      this.changeReputation(-6, false);
      this.corporationEuropeProspects = clamp(this.corporationEuropeProspects - 12);
      this.corporationEuropeCompetition = clamp(this.corporationEuropeCompetition + 10);
      this.corporationEuropeSetback = Math.min(3, this.corporationEuropeSetback + 1);
    }
    if (['major', 'success', 'partial'].includes(outcome) && Number(this.corporationEuropeCampaignsWon || 0) === 1) {
      this.startCorporationDealEligibilityGrace('europeAlliance');
    }
    this.corporationEuropeLastOutcome = outcome;
    this.emitChange();
    return true;
  }

  upgradeCorporationHome(branch, price) {
    if (this.stage !== 'corporation' || !this.corporationHomeDevelopment || !Object.hasOwn(this.corporationHomeDevelopment, branch) || this.corporationHomeDevelopment[branch] >= 3) return false;
    return this.commitAction(price, () => {
      this.corporationHomeDevelopment[branch] += 1;
      this.activateCorporationDeals(Math.random, false);
    });
  }

  upgradeCorporationEurope(branch, price) {
    if (this.stage !== 'corporation' || this.corporationEuropeShare <= 0 || !this.corporationEuropeDevelopment || !Object.hasOwn(this.corporationEuropeDevelopment, branch) || this.corporationEuropeDevelopment[branch] >= 3) return false;
    return this.commitAction(price, () => {
      this.corporationEuropeDevelopment[branch] += 1;
      this.activateCorporationDeals(Math.random, false);
    });
  }

  startCorporateProject(strategy, rng = Math.random) {
    if (this.stage !== 'corporation' || !strategy || this.corporationProducts?.codeCloud || this.corporateProject && this.corporateProject.status !== 'cancelled' || this.money < CORPORATE_PROJECT_CONFIG.investment) return false;
    const project = createCodeCloudProject(rng);
    if (!chooseProjectStrategy(project, strategy)) return false;
    return this.commitAction(CORPORATE_PROJECT_CONFIG.investment, () => {
      this.corporateProject = project;
      this.activateCorporationDeals(rng, false);
    });
  }

  chooseCorporateProjectStrategy(strategy) {
    return this.commitAction(0, () => chooseProjectStrategy(this.corporateProject, strategy));
  }

  assignCorporateEmployeeRole(employeeId, role) {
    return this.commitAction(0, () => setEmployeeRole(this.corporateProject, employeeId, role));
  }

  confirmCorporateProjectDistribution(rng = Math.random) {
    return this.commitAction(0, () => confirmPhaseAssignment(this.corporateProject, rng));
  }

  redistributeCorporateProjectTeam() {
    return this.commitAction(0, () => requestFinalRedistribution(this.corporateProject));
  }

  assignCorporateEmployeeToTask(employeeId, kind, id) {
    return this.commitAction(0, () => assignEmployeeToTask(this.corporateProject, employeeId, kind, id));
  }

  releaseCorporateEmployee(employeeId) {
    return this.commitAction(0, () => releaseEmployeeFromTask(this.corporateProject, employeeId));
  }

  resolveCorporateMajorEvent(choiceId, rng = Math.random) {
    return this.commitAction(0, () => resolveMajorEvent(this.corporateProject, choiceId, rng));
  }

  tickCorporateProject(seconds, rng = Math.random) {
    const events = tickCorporateProject(this.corporateProject, seconds, rng);
    if (events.length) this.emitChange();
    else if (seconds > 0 && this.corporateProject?.status === 'active') this.#dirty = true;
    return events;
  }

  releaseCorporateProject(rng = Math.random) {
    if (this.corporationProducts?.codeCloud) return null;
    return this.commitAction(0, () => {
      const product = releaseCodeCloud(this.corporateProject, rng);
      if (!product) return false;
      this.corporationProducts.codeCloud = normalizeCodeCloudAssetState(product);
      this.startCorporationDealEligibilityGrace('codeCloud');
      this.changeReputation(product.reputationChange, false);
      return product;
    }) || null;
  }

  cancelCorporateProject() {
    const project = this.corporateProject;
    if (!project || project.releaseApplied || project.status === 'released') return false;
    return this.commitAction(0, () => {
      this.changeReputation(cancellationPenalty(project.phase), false);
      this.corporateProject = null;
    });
  }

  startCorporationAssetUpgrade(assetId, upgradeId, rng = Math.random) {
    if (this.stage !== 'corporation') return { ok: false, error: 'stage' };
    let target = null;
    let rule = null;
    let kind = null;
    if (assetId === CODE_CLOUD_ASSET_ID) {
      target = this.corporationProducts?.codeCloud;
      if (!target) return { ok: false, error: 'asset' };
      rule = getCodeCloudUpgrade(upgradeId);
      kind = 'code-cloud';
      if (!rule || !canStartCodeCloudUpgrade(target, upgradeId)) return { ok: false, error: target.runningUpgrade ? 'running' : 'prerequisite' };
    } else {
      target = (this.corporationAssets || []).find(asset => asset.assetId === assetId);
      if (!target) return { ok: false, error: 'asset' };
      rule = getSaasNextUpgrade(target);
      kind = 'saas';
      if (!rule || !canStartSaasUpgrade(target, upgradeId)) return { ok: false, error: target.runningUpgrade ? 'running' : 'prerequisite' };
    }
    if (this.money < rule.price) return { ok: false, error: 'money' };
    return this.commitAction(rule.price, () => {
      const runningUpgrade = {
        id: `asset-upgrade-${this.corporationAssetNextUpgradeId++}`,
        assetId,
        kind,
        upgradeId: rule.id,
        name: rule.name,
        targetLevel: kind === 'code-cloud' ? rule.stage : rule.level,
        specialization: rule.specialization || null,
        duration: rule.duration,
        remainingTime: rule.duration
      };
      if (kind === 'code-cloud' && rule.stage === 2) target.specialization = rule.specialization;
      target.runningUpgrade = runningUpgrade;
      this.activateCorporationDeals(rng, false);
      return { ok: true, runningUpgrade: { ...runningUpgrade } };
    }) || { ok: false, error: 'storage' };
  }

  tickCorporationAssets(seconds) {
    if (this.stage !== 'corporation') return [];
    const delta = Number.isFinite(Number(seconds)) ? Math.max(0, Number(seconds)) : 0;
    const events = [];
    const product = this.corporationProducts?.codeCloud;
    if (delta > 0 && this.corporationRunningAssetDevelopmentCount) this.#dirty = true;
    if (product?.runningUpgrade) {
      const running = product.runningUpgrade;
      running.remainingTime = Math.max(0, Number(running.remainingTime || 0) - delta);
      if (running.remainingTime <= 0) {
        const rule = getCodeCloudUpgrade(running.upgradeId);
        const currentStage = Number(product.developmentStage || 0);
        if (rule && rule.stage === currentStage + 1 && (!rule.specialization || rule.specialization === product.specialization)) {
          const previousIncome = getCodeCloudPermanentIncome(product);
          const previousValue = getCodeCloudAssetValue(product);
          product.developmentStage = rule.stage;
          product.runningUpgrade = null;
          events.push({
            type: 'asset-upgrade-completed', assetId: CODE_CLOUD_ASSET_ID, kind: 'code-cloud',
            name: product.name || 'Code Cloud', upgradeName: rule.name,
            previousIncome, income: getCodeCloudPermanentIncome(product),
            previousValue, assetValue: getCodeCloudAssetValue(product)
          });
        } else product.runningUpgrade = null;
      }
    }
    for (const asset of this.corporationAssets || []) {
      if (!asset.runningUpgrade) continue;
      const running = asset.runningUpgrade;
      running.remainingTime = Math.max(0, Number(running.remainingTime || 0) - delta);
      if (running.remainingTime > 0) continue;
      const rule = getSaasNextUpgrade(asset);
      if (rule && rule.id === running.upgradeId && rule.level === Number(asset.upgradeLevel || 0) + 1) {
        const previousIncome = getSaasAssetIncome(asset);
        const previousValue = getSaasAssetValue(asset);
        asset.upgradeLevel = rule.level;
        asset.runningUpgrade = null;
        events.push({
          type: 'asset-upgrade-completed', assetId: asset.assetId, kind: 'saas',
          name: asset.displayName || getSaasAssetRule(asset.companyId)?.name || 'SaaS', upgradeName: rule.name,
          previousIncome, income: getSaasAssetIncome(asset),
          previousValue, assetValue: getSaasAssetValue(asset)
        });
      } else asset.runningUpgrade = null;
    }
    if (events.length) this.emitChange();
    return events;
  }

  tickCorporation(seconds, rng = Math.random) {
    return [...this.tickCorporationAssets(seconds), ...this.tickCorporationDeals(seconds, rng)];
  }

  hasMeaningfulCorporationProgress() {
    return hasMeaningfulCorporationProgress(this);
  }

  resetCorporationDealsState() {
    this.corporationDeals = createDefaultCorporationDealsState();
    this.corporationAssets = [];
    this.corporationAssetNextUpgradeId = 1;
  }

  startCorporationDealEligibilityGrace(milestone) {
    if (!['codeCloud', 'europeAlliance'].includes(milestone)) return false;
    const grace = this.corporationDeals.eligibilityGrace || (this.corporationDeals.eligibilityGrace = { codeCloud: 0, europeAlliance: 0 });
    grace[milestone] = DEAL_MILESTONE_GRACE;
    return true;
  }

  activateCorporationDeals(rng = Math.random, emit = true) {
    if (this.stage !== 'corporation' || this.corporationDeals.activated) return false;
    this.corporationDeals.activated = true;
    this.corporationDeals.nextOfferTimer = randomDealInterval(DEAL_FIRST_INTERVAL, rng);
    if (emit) this.emitChange();
    return true;
  }

  markCorporationMeaningfulAction(rng = Math.random) {
    return this.activateCorporationDeals(rng);
  }

  markCorporationDealsOnboardingShown() {
    if (this.corporationDeals.onboardingShown) return false;
    this.corporationDeals.onboardingShown = true;
    this.emitChange();
    return true;
  }

  scheduleNextCorporationDeal(rng = Math.random) {
    if (!this.corporationDeals.activated || this.corporationDeals.pendingOffers.length >= MAX_PENDING_DEALS) {
      this.corporationDeals.nextOfferTimer = null;
      return null;
    }
    this.corporationDeals.nextOfferTimer = randomDealInterval(
      this.corporationDeals.firstOfferSpawned ? DEAL_REGULAR_INTERVAL : DEAL_FIRST_INTERVAL,
      rng
    );
    return this.corporationDeals.nextOfferTimer;
  }

  spawnCorporationDeal(rng = Math.random) {
    if (!this.corporationDeals.activated || this.corporationDeals.pendingOffers.length >= MAX_PENDING_DEALS) return null;
    const offer = createCorporationDealOffer(this, rng);
    if (!offer) {
      this.scheduleNextCorporationDeal(rng);
      return null;
    }
    this.corporationDeals.pendingOffers.push(offer);
    this.corporationDeals.firstOfferSpawned = true;
    this.corporationDeals.recentTemplateIds = [...this.corporationDeals.recentTemplateIds, offer.templateId].slice(-2);
    if (this.corporationDeals.pendingOffers.length >= MAX_PENDING_DEALS) this.corporationDeals.nextOfferTimer = null;
    else this.corporationDeals.nextOfferTimer = randomDealInterval(DEAL_REGULAR_INTERVAL, rng);
    return offer;
  }

  _scheduleAfterCorporationDealRemoval(wasFull, rng = Math.random) {
    if (wasFull && this.corporationDeals.pendingOffers.length < MAX_PENDING_DEALS) {
      this.corporationDeals.nextOfferTimer = randomDealInterval(DEAL_REGULAR_INTERVAL, rng);
    }
  }

  _addCorporationDealHistory(deal, status, reward = {}) {
    if (this.corporationDeals.history.some(record => record.dealId === deal.id && record.status === status)) return false;
    const option = deal.options?.find(item => item.id === deal.selectedOptionId);
    this.corporationDeals.history.push({
      dealId: deal.id,
      templateId: deal.templateId,
      company: deal.counterpart,
      title: deal.title,
      category: deal.category,
      selectedOption: option?.label || null,
      cost: Number(deal.cost || option?.cost || 0),
      actualResult: deal.outcome || status.toLowerCase(),
      reward,
      status
    });
    this.corporationDeals.history = this.corporationDeals.history.slice(-MAX_DEAL_HISTORY);
    return true;
  }

  _startCorporationDealEffect(deal, option) {
    if (!option.effectType || isDealEffectActive(this.corporationDeals, option.effectType)) return false;
    this.corporationDeals.temporaryEffects.push({
      id: `${deal.id}-effect`,
      sourceDealId: deal.id,
      type: option.effectType,
      target: option.target || 'deals',
      modifier: Number(option.modifier || 0),
      flatIncome: Number(option.flatIncome || 0),
      duration: Number(option.effectDuration || 0),
      remainingDuration: Number(option.effectDuration || 0)
    });
    return true;
  }

  _completeCorporationDeal(deal) {
    if (!deal || deal.rewardApplied) return null;
    deal.rewardApplied = true;
    deal.status = 'completed';
    const option = deal.options?.find(item => item.id === deal.selectedOptionId);
    if (!option) return null;
    const failed = deal.templateId === 'startup_investment' && deal.outcome === 'failure';
    const cash = failed ? 0 : Number(option.payout || 0);
    const reputation = failed ? 0 : Number(option.reputation || 0);
    if (cash > 0) this.money += cash;
    if (reputation > 0) this.changeReputation(reputation, false);
    if (!failed) this._startCorporationDealEffect(deal, option);
    let asset = null;
    if (!failed && deal.templateId === 'saas_acquisition' && option.asset) {
      const company = option.asset;
      asset = this.corporationAssets.find(item => item.companyId === company.id) || {
        assetId: `saas-${company.id}`,
        companyId: company.id,
        displayName: company.name,
        type: 'SaaS',
        description: company.description,
        category: 'SaaS-сервис',
        assetValue: company.assetValue,
        passiveIncome: company.passiveIncome,
        upgradeLevel: 0,
        runningUpgrade: null,
        acquired: true,
        acquisitionDealId: deal.id
      };
      if (!this.corporationAssets.some(item => item.companyId === company.id)) this.corporationAssets.push(asset);
      this.corporationDeals.acquisitionCooldown = ACQUISITION_COOLDOWN;
    }
    const status = failed ? 'Failed' : 'Completed';
    const reward = { cash, reputation, flatIncome: failed ? 0 : Number(option.flatIncome || 0), modifier: failed ? 0 : Number(option.modifier || 0), assetId: asset?.assetId || null };
    this._addCorporationDealHistory(deal, status, reward);
    return { type: 'deal-completed', deal, status, reward, asset };
  }

  acceptCorporationDeal(offerId, optionId, rng = Math.random) {
    const index = this.corporationDeals.pendingOffers.findIndex(offer => offer.id === offerId);
    const offer = this.corporationDeals.pendingOffers[index];
    if (!offer || offer.status !== 'pending' || Number(offer.remainingLifetime || 0) <= 0) return { ok: false, error: 'expired' };
    const option = offer.options?.find(item => item.id === optionId);
    if (!option) return { ok: false, error: 'invalid-option' };
    const context = dealGenerationContext(this);
    const prerequisiteContext = offer.templateId === 'saas_acquisition' ? { ...context, money: Number.POSITIVE_INFINITY } : context;
    if (!canSpawnDealTemplate(DEAL_TEMPLATES[offer.templateId], prerequisiteContext)) return { ok: false, error: 'prerequisite' };
    if (option.effectType && isDealEffectActive(this.corporationDeals, option.effectType)) return { ok: false, error: 'effect-active' };
    if (offer.templateId === 'saas_acquisition' && this.corporationAssets.some(asset => asset.companyId === option.asset?.id)) return { ok: false, error: 'prerequisite' };
    const cost = Number(option.cost || 0);
    if (this.money < cost) return { ok: false, error: 'money' };
    return this.commitAction(cost, () => {
      const wasFull = this.corporationDeals.pendingOffers.length >= MAX_PENDING_DEALS;
      this.corporationDeals.pendingOffers.splice(index, 1);
      offer.selectedOptionId = option.id;
      offer.cost = cost;
      offer.status = offer.instant ? 'completed' : 'running';
      if (offer.templateId === 'startup_investment') offer.outcome = Number(rng()) < Number(option.successChance || 0) ? 'success' : 'failure';
      else offer.outcome = 'success';
      this._scheduleAfterCorporationDealRemoval(wasFull, rng);
      let completion = null;
      if (offer.instant) completion = this._completeCorporationDeal(offer);
      else {
        offer.remainingExecution = Number(offer.executionDuration || 0);
        offer.rewardApplied = false;
        this.corporationDeals.runningDeals.push(offer);
      }
      return { ok: true, instant: Boolean(offer.instant), deal: offer, completion };
    }) || { ok: false, error: 'storage' };
  }

  rejectCorporationDeal(offerId, rng = Math.random) {
    const index = this.corporationDeals.pendingOffers.findIndex(offer => offer.id === offerId);
    if (index < 0) return false;
    const wasFull = this.corporationDeals.pendingOffers.length >= MAX_PENDING_DEALS;
    const [offer] = this.corporationDeals.pendingOffers.splice(index, 1);
    offer.status = 'rejected';
    if (offer.templateId === 'saas_acquisition') this.corporationDeals.acquisitionCooldown = ACQUISITION_COOLDOWN;
    this._addCorporationDealHistory(offer, 'Rejected');
    this._scheduleAfterCorporationDealRemoval(wasFull, rng);
    this.emitChange();
    return true;
  }

  tickCorporationDeals(seconds, rng = Math.random) {
    if (this.stage !== 'corporation') return [];
    const delta = Number.isFinite(Number(seconds)) ? Math.max(0, Number(seconds)) : 0;
    const events = [];
    let materialChange = false;
    const deals = this.corporationDeals;
    if (delta > 0 && deals.activated) this.#dirty = true;
    const startedFull = deals.pendingOffers.length >= MAX_PENDING_DEALS;

    deals.acquisitionCooldown = Math.max(0, Number(deals.acquisitionCooldown || 0) - delta);
    const grace = deals.eligibilityGrace || (deals.eligibilityGrace = { codeCloud: 0, europeAlliance: 0 });
    grace.codeCloud = Math.max(0, Number(grace.codeCloud || 0) - delta);
    grace.europeAlliance = Math.max(0, Number(grace.europeAlliance || 0) - delta);
    for (const effect of deals.temporaryEffects) effect.remainingDuration = Math.max(0, Number(effect.remainingDuration || 0) - delta);
    const expiredEffects = deals.temporaryEffects.filter(effect => effect.remainingDuration <= 0);
    if (expiredEffects.length) {
      deals.temporaryEffects = deals.temporaryEffects.filter(effect => effect.remainingDuration > 0);
      expiredEffects.forEach(effect => events.push({ type: 'effect-expired', effect }));
      materialChange = true;
    }

    for (const offer of deals.pendingOffers) offer.remainingLifetime = Math.max(0, Number(offer.remainingLifetime || 0) - delta);
    const expiredOffers = deals.pendingOffers.filter(offer => offer.remainingLifetime <= 0);
    if (expiredOffers.length) {
      deals.pendingOffers = deals.pendingOffers.filter(offer => offer.remainingLifetime > 0);
      for (const offer of expiredOffers) {
        offer.status = 'expired';
        if (offer.templateId === 'saas_acquisition') deals.acquisitionCooldown = ACQUISITION_COOLDOWN;
        this._addCorporationDealHistory(offer, 'Expired');
        events.push({ type: 'offer-expired', offer });
      }
      materialChange = true;
    }

    for (const deal of deals.runningDeals) deal.remainingExecution = Math.max(0, Number(deal.remainingExecution || 0) - delta);
    const finished = deals.runningDeals.filter(deal => deal.remainingExecution <= 0);
    if (finished.length) {
      for (const deal of finished) {
        const event = this._completeCorporationDeal(deal);
        if (event) events.push(event);
      }
      deals.runningDeals = deals.runningDeals.filter(deal => deal.remainingExecution > 0 && !deal.rewardApplied);
      materialChange = true;
    }

    if (!deals.activated && this.hasMeaningfulCorporationProgress()) {
      this.activateCorporationDeals(rng, false);
      events.push({ type: 'deals-activated' });
      materialChange = true;
    }
    if (deals.activated) {
      if (deals.pendingOffers.length >= MAX_PENDING_DEALS) deals.nextOfferTimer = null;
      else if (startedFull) deals.nextOfferTimer = randomDealInterval(DEAL_REGULAR_INTERVAL, rng);
      else {
        if (deals.nextOfferTimer == null) this.scheduleNextCorporationDeal(rng);
        deals.nextOfferTimer = Math.max(0, Number(deals.nextOfferTimer || 0) - delta);
        if (deals.nextOfferTimer <= 0) {
          const offer = this.spawnCorporationDeal(rng);
          if (offer) {
            events.push({ type: 'offer-spawned', offer });
            materialChange = true;
          }
        }
      }
    }
    if (materialChange) this.emitChange();
    return events;
  }

  corporationSaveSnapshot() {
    return {
      version: 1,
      stage: 'corporation',
      money: this.money,
      reputation: this.reputation,
      companyCorporationCreated: this.companyCorporationCreated,
      corporationOnboardingShown: this.corporationOnboardingShown,
      corporationBaseIncomePerSecond: this.corporationBaseIncomePerSecond,
      corporationEuropeCampaign: this.corporationEuropeCampaign,
      corporationEuropeShare: this.corporationEuropeShare,
      corporationEuropeIncomePerSecond: this.corporationEuropeIncomePerSecond,
      corporationEuropeIncomeCurveVersion: 1,
      corporationEuropeProspects: this.corporationEuropeProspects,
      corporationEuropeCompetition: this.corporationEuropeCompetition,
      corporationEuropeSetback: this.corporationEuropeSetback,
      corporationEuropeLastOutcome: this.corporationEuropeLastOutcome,
      corporationEuropeCampaignsWon: this.corporationEuropeCampaignsWon,
      corporationEuropeLastCampaignStrategy: this.corporationEuropeLastCampaignStrategy,
      corporationEuropeNexoraShare: this.corporationEuropeNexoraShare,
      corporationEuropeVeltrixShare: this.corporationEuropeVeltrixShare,
      corporationEuropeOtherShare: this.corporationEuropeOtherShare,
      corporationEuropeLastShareLosses: this.corporationEuropeLastShareLosses,
      corporationHomeDevelopment: this.corporationHomeDevelopment,
      corporationEuropeDevelopment: this.corporationEuropeDevelopment,
      corporateProject: serializeCorporateProject(this.corporateProject),
      corporationProducts: this.corporationProducts,
      corporationDeals: this.corporationDeals,
      corporationAssets: this.corporationAssets,
      corporationAssetNextUpgradeId: this.corporationAssetNextUpgradeId,
      corporationNorthAmerica: this.corporationNorthAmerica,
      savedAt: Date.now()
    };
  }

  saveSnapshot() {
    const snapshot = this.corporationSaveSnapshot();
    return { ...snapshot, ...earlySaveFields(this, snapshot.savedAt), version: GAME_SAVE_VERSION, stage: this.stage };
  }

  get saveIssue() { return this.#saveIssue; }

  #setSaveIssue(issue) {
    if (issue === this.#saveIssue) return;
    this.#saveIssue = issue;
    this.dispatchEvent(new Event('save-status'));
  }

  checkSaveAccess() {
    if (['invalid', 'version', 'conflict'].includes(this.#saveIssue)) return false;
    const blocked = this.#writeBlock();
    if (blocked) { this.#setSaveIssue(blocked); return false; }
    try {
      const storage = globalThis.localStorage;
      const current = storage.getItem(GAME_SAVE_KEY);
      const legacy = current === null ? storage.getItem(LEGACY_CORPORATION_SAVE_KEY) : null;
      if (this.#baseline === undefined && current === null && legacy === null) {
        this.#baseline = null;
        this.#legacyBaseline = null;
      }
      if (current !== this.#baseline || current === null && legacy !== this.#legacyBaseline) {
        this.#setSaveIssue('conflict');
        return false;
      }
      return true;
    } catch {
      this.#setSaveIssue('storage');
      return false;
    }
  }

  #writeProgress() {
    if (!this.checkSaveAccess()) return false;
    try {
      this.refreshCorporationNorthAmericaUnlock();
      const serialized = JSON.stringify(this.saveSnapshot());
      globalThis.localStorage.setItem(GAME_SAVE_KEY, serialized);
      this.#baseline = serialized;
      this.#dirty = false;
      this.#setSaveIssue(null);
      return true;
    } catch {
      this.#setSaveIssue('storage');
      return false;
    }
  }

  saveProgress({ pendingOnly = false } = {}) {
    if (this.#committing) return false;
    if (pendingOnly && !this.#dirty) return true;
    this.#dirty = true;
    return this.#writeProgress();
  }

  #restoreProgress() {
    let text, legacy;
    try {
      const storage = globalThis.localStorage;
      this.#baseline = storage.getItem(GAME_SAVE_KEY);
      legacy = this.#baseline === null;
      this.#legacyBaseline = legacy ? storage.getItem(LEGACY_CORPORATION_SAVE_KEY) : null;
      text = legacy ? this.#legacyBaseline : this.#baseline;
    } catch {
      this.#baseline = undefined;
      this.#setSaveIssue('storage');
      return;
    }
    if (text !== null) {
      try {
        const raw = parseGameSave(text, legacy);
        if (legacy) this.stage = 'corporation';
        else restoreEarlyFields(this, raw);
        this.money = Math.round(numberInRange(raw.money));
        this.setReputation(numberInRange(raw.reputation, this.reputation, 100), false);
        if (this.stage === 'corporation') this.#restoreCorporationFields(raw);
        if (legacy) this.saveProgress();
      } catch (error) {
        this.#initializeState();
        this.#setSaveIssue(error.message === 'version' ? 'version' : 'invalid');
      }
    }
    this.checkSaveAccess();
  }

  #restoreCorporationFields(raw) {
    const bounds = { corporationEuropeShare: 60, corporationEuropeProspects: 100, corporationEuropeCompetition: 100,
      corporationEuropeSetback: 3, corporationEuropeNexoraShare: 100, corporationEuropeVeltrixShare: 100, corporationEuropeOtherShare: 100 };
    for (const key of ['corporationBaseIncomePerSecond', 'corporationEuropeIncomePerSecond', 'corporationEuropeCampaignsWon', ...Object.keys(bounds)]) {
      this[key] = numberInRange(raw[key], this[key], bounds[key]);
    }
    this.corporationEuropeSetback = Math.floor(this.corporationEuropeSetback);
    this.corporationEuropeCampaignsWon = Math.floor(numberInRange(raw.corporationEuropeCampaignsWon, this.corporationEuropeShare > 0 ? 1 : 0));
    if (raw.corporationEuropeIncomeCurveVersion !== 1) {
      this.corporationEuropeIncomePerSecond = getEuropeCampaignIncomePerSecond(this.corporationEuropeCampaignsWon);
    }
    this.companyCorporationCreated = true;
    this.corporationOnboardingShown = raw.corporationOnboardingShown !== false;
    if (['major', 'success', 'partial', 'failure', 'abort'].includes(raw.corporationEuropeLastOutcome)) this.corporationEuropeLastOutcome = raw.corporationEuropeLastOutcome;
    if (['quality', 'ads', 'price'].includes(raw.corporationEuropeLastCampaignStrategy)) this.corporationEuropeLastCampaignStrategy = raw.corporationEuropeLastCampaignStrategy;
    for (const rival of Object.keys(this.corporationEuropeLastShareLosses)) {
      this.corporationEuropeLastShareLosses[rival] = numberInRange(raw.corporationEuropeLastShareLosses?.[rival], 0, 100, -100);
    }
    restoreRegionLevels(this, raw);
    this.corporationEuropeCampaign = restoreEuropeCampaign(raw.corporationEuropeCampaign);
    this.corporateProject = restoreCorporateProject(raw.corporateProject);
    if (raw.corporateProject && !this.corporateProject) throw new Error('invalid');
    this.corporationProducts = raw.corporationProducts || {};
    for (const product of Object.values(this.corporationProducts)) {
      product.incomePerSecond = numberInRange(product.incomePerSecond);
      if (product.productValue != null) product.productValue = numberInRange(product.productValue);
    }
    if (this.corporationProducts.codeCloud) normalizeCodeCloudAssetState(this.corporationProducts.codeCloud);
    this.corporationAssets = (raw.corporationAssets || []).map(asset => {
      if (asset.passiveIncome != null) asset.passiveIncome = numberInRange(asset.passiveIncome);
      if (asset.assetValue != null) asset.assetValue = numberInRange(asset.assetValue);
      return normalizeSaasAssetState(asset);
    });
    const runningIds = [this.corporationProducts.codeCloud?.runningUpgrade, ...this.corporationAssets.map(asset => asset.runningUpgrade)]
      .filter(Boolean).map(upgrade => Number(String(upgrade.id || '').match(/(\d+)$/)?.[1] || 0));
    this.corporationAssetNextUpgradeId = Math.max(1, Math.floor(numberInRange(raw.corporationAssetNextUpgradeId, 1)), ...runningIds.map(id => id + 1));
    this.corporationDeals = normalizeCorporationDealsState(raw.corporationDeals);
    this.corporationNorthAmerica = normalizeNorthAmericaState(raw.corporationNorthAmerica);
    if (raw.corporationNorthAmerica?.activeQuarter && !this.corporationNorthAmerica.activeQuarter) throw new Error('invalid');
    if (this.refreshCorporationNorthAmericaUnlock()) this.#dirty = true;
    if (!raw.corporationDeals && this.hasMeaningfulCorporationProgress()) {
      this.corporationDeals.activated = true;
      this.corporationDeals.nextOfferTimer = randomDealInterval(DEAL_FIRST_INTERVAL);
    }
  }

  activateCompanyTaskExpenseReduction(reduction, durationMs) {
    if (this.stage !== 'company') return;
    if (Date.now() >= this.companyTaskExpenseReductionUntil) this.companyTaskExpenseReduction = 0;
    this.companyTaskExpenseReduction = Math.max(this.companyTaskExpenseReduction, reduction);
    this.companyTaskExpenseReductionUntil = Date.now() + durationMs;
    this.emitChange();
  }

  completeCompanyTask(role, correct) {
    if (this.stage !== 'company' || !Object.hasOwn(this.departments, role)) return false;
    return this.commitAction(0, () => {
      this.companyCompletedTasks += 1;
      if (role === 'operations') this.activateCompanyTaskExpenseReduction(correct ? 0.08 : 0.03, 90_000);
    });
  }

  markCompanyBusinessTutorialSeen() {
    return this.commitAction(0, () => { this.companyBusinessTutorialSeen = true; });
  }

  upgradeDepartment(role, price) {
    if (this.stage !== 'company' || !Object.hasOwn(this.departments, role) || this.departments[role] >= this.maxDepartmentLevel) return false;
    return this.commitAction(price, () => {
      this.departments[role] += 1;
    });
  }

  unlockCompanyBusinessCenter() {
    if (this.stage !== 'company' || this.companyBusinessCenterUnlocked) return false;
    return this.commitAction(0, () => { this.companyBusinessCenterUnlocked = true; });
  }

  completeCompanyBusiness(id, stageIndex, efficiency, income, advance, cost) {
    if (this.stage !== 'company' || !this.companyBusinessCenterUnlocked || !Object.hasOwn(this.companyBusinesses, id)
      || !Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex > 2 || !Number.isFinite(efficiency)
      || efficiency < 0 || efficiency > 100 || !Number.isFinite(income) || income < 0) return { ok: false };
    const business = this.companyBusinesses[id];
    if (advance ? stageIndex !== business.level : stageIndex >= business.level) return { ok: false };
    const improved = efficiency > business.efficiencies[stageIndex];
    if (!improved && advance) return { ok: false };
    // A completed optimization attempt still costs money if it doesn't beat the record.
    return this.commitAction(cost, () => {
      if (improved) {
        business.efficiencies[stageIndex] = efficiency;
        business.incomes[stageIndex] = income;
        if (advance) business.level += 1;
      }
      return { ok: true, improved };
    }) || { ok: false };
  }

  resetProgress() { return this.commitAction(0, () => this.#initializeState()); }

  get totalStudioIncomePerSecond() { return this.teamIncomePerSecond + this.studioIncomePerSecond; }
  get totalIncomePerSecond() {
    if (this.stage === 'corporation') return this.corporationIncomePerSecond;
    if (this.stage === 'company') return this.companyNetIncomePerSecond;
    if (this.stage === 'startup') return this.totalStudioIncomePerSecond + this.productIncomePerSecond;
    if (this.stage === 'studio') return this.totalStudioIncomePerSecond;
    return this.automation ? 50 : 0;
  }
  #notifyChange() {
    this.dispatchEvent(new CustomEvent('change', { detail: this }));
  }

  emitChange({ deferSave = false } = {}) {
    if (this.#committing) return;
    this.#dirty = true;
    if (!deferSave) this.#writeProgress();
    this.#notifyChange();
  }
}
