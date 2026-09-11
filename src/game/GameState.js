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

const CORPORATION_SAVE_KEY = 'code-empire-corporation-v1';

export class GameState extends EventTarget {
  constructor() {
    super();
    this.money = 0;
    this.reputation = 12;
    this.completedProjects = 0;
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
    this.companyBusinesses = this.createEmptyCompanyBusinesses();

    this.companyCorporationCreated = false;
    this.corporationBaseIncomePerSecond = 0;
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
    this.restoreCorporationProgress();
  }

  createEmptyCompanyBusinesses() {
    const empty = () => ({ level: 0, efficiencies: [0, 0, 0], incomes: [0, 0, 0] });
    return { cloud: empty(), analytics: empty(), security: empty(), hosting: empty() };
  }

  addMoney(value) { this.money = Math.max(0, Math.round(this.money + value)); this.emitChange(); }
  spendMoney(value) { if (this.money < value) return false; this.money -= value; this.emitChange(); return true; }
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
  completeProject(reward, reputation, rewardMultiplier = 1) { this.money += Math.round(reward * this.rewardMultiplier * rewardMultiplier); this.changeReputation(reputation, false); this.completedProjects += 1; this.emitChange(); }
  buy(id, price, effect) { if (this.purchases.has(id) || !this.spendMoney(price)) return false; this.purchases.add(id); effect(this); this.emitChange(); return true; }
  get canOpenStudio() { return this.stage === 'freelancer' && this.completedProjects >= 10 && this.automation && this.reputation >= 60; }
  openStudio(price = 0, force = false) {
    if (this.stage !== 'freelancer' || !force && !this.canOpenStudio) return false;
    if (price > 0 && !this.spendMoney(price)) return false;
    this.setReputation(this.nextStageReputation('freelancer'), false);
    this.stage = 'studio'; this.emitChange(); return true;
  }

  get employeeCount() { return Object.values(this.staff).reduce((sum, count) => sum + count, 0); }
  get canManageStaff() { return this.stage === 'studio' || this.stage === 'startup'; }

  hireEmployee({ role, price, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff || !(role in this.staff) || this.employeeCount >= this.employeeLimit || !this.spendMoney(price)) return false;
    this.staff[role] += 1; this.juniors = this.staff.junior; this.teamIncomePerSecond += income;
    if (speedBonus > 0) this.speedMultiplier *= 1 + speedBonus;
    if (rewardBonus > 0) this.rewardMultiplier *= 1 + rewardBonus;
    this.emitChange(); return true;
  }

  fireEmployee({ role, severance, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff || !(role in this.staff) || this.staff[role] <= 0 || !this.spendMoney(severance)) return false;
    this.staff[role] -= 1; this.juniors = this.staff.junior; this.teamIncomePerSecond = Math.max(0, this.teamIncomePerSecond - income);
    if (speedBonus > 0) this.speedMultiplier /= 1 + speedBonus;
    if (rewardBonus > 0) this.rewardMultiplier /= 1 + rewardBonus;
    this.emitChange(); return true;
  }

  hireJunior(price) { return this.hireEmployee({ role: 'junior', price, income: 100 }); }

  get canFundStartup() { return this.stage === 'studio' && this.juniors >= 3 && this.reputation >= 65 && this.money >= 500_000 && this.purchases.has('studio-sales'); }
  fundStartup(price, force = false) {
    if (this.stage !== 'studio' || this.startupFunded || !force && !this.canFundStartup || !this.spendMoney(price)) return false;
    this.setReputation(this.nextStageReputation('studio'), false);
    this.startupFunded = true; this.stage = 'startup'; this.employeeLimit = 12; this.productLevel = 1; this.productUsers = 100;
    this.productIncomePerSecond = 250; this.serverCapacity = 1000; this.serverLevel = 1; this.marketingLevel = 0; this.emitChange(); return true;
  }

  upgradeProduct({ price, users, income }) {
    if (this.stage !== 'startup' || this.productLevel >= this.maxProductLevel || this.productUsers + users > this.serverCapacity || !this.spendMoney(price)) return false;
    this.productLevel += 1; this.productUsers += users; this.productIncomePerSecond += income; this.emitChange(); return true;
  }
  upgradeServers(price, capacity) {
    if (this.stage !== 'startup' || this.serverLevel >= this.maxServerLevel || !this.spendMoney(price)) return false;
    this.serverLevel += 1; this.serverCapacity += capacity; this.emitChange(); return true;
  }
  runMarketing(price, users, income) {
    if (this.stage !== 'startup' || this.marketingLevel >= this.maxMarketingLevel || this.productUsers + users > this.serverCapacity || !this.spendMoney(price)) return false;
    this.marketingLevel += 1; this.productUsers += users; this.productIncomePerSecond += income; this.emitChange(); return true;
  }

  get canOpenCompany() { return this.stage === 'startup' && this.productLevel >= 4 && this.productUsers >= 3000 && this.productIncomePerSecond >= 2000 && this.serverCapacity >= 5000 && this.reputation >= 70; }
  openCompany(price, force = false) {
    if (this.stage !== 'startup' || this.companyOpened || !force && !this.canOpenCompany || !this.spendMoney(price)) return false;
    this.setReputation(this.nextStageReputation('startup'), false);
    this.companyOpened = true; this.stage = 'company'; this.employeeLimit = 0; this.emitChange(); return true;
  }

  get canCreateCorporation() {
    const businesses = Object.values(this.companyBusinesses || {});
    const developmentStages = businesses.reduce((sum, business) => sum + Number(business.level || 0), 0);
    const departmentsReady = ['engineering', 'sales', 'operations'].every(role => this.departments[role] >= 5);
    const specialReady = ['company-rnd-lab', 'company-promotion-department', 'company-capacity-reserve'].every(id => this.purchases.has(id));
    return this.stage === 'company' && this.companyBusinessCenterUnlocked && developmentStages >= 12
      && this.companyNetIncomePerSecond >= 20_000 && departmentsReady && specialReady
      && Number(this.companyCompletedTasks || 0) >= 30 && this.reputation >= 75;
  }
  createCorporation(price, startingCapital = 0, force = false) {
    if (this.stage !== 'company' || this.companyCorporationCreated || !force && !this.canCreateCorporation) return false;
    const foundationIncome = this.companyNetIncomePerSecond;
    if (price > 0 && !this.spendMoney(price)) return false;
    this.setReputation(this.nextStageReputation('company'), false);
    this.companyCorporationCreated = true;
    this.corporationBaseIncomePerSecond = foundationIncome;
    this.money += Math.max(0, Math.round(startingCapital));
    this.stage = 'corporation';
    this.emitChange();
    return true;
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
  get corporationEuropeCurrentIncomePerSecond() {
    return Math.round(this.corporationEuropeIncomePerSecond * this.corporationEuropePresenceMultiplier * this.corporationForeignIncomeMultiplier);
  }
  get corporationProductIncomePerSecond() {
    return Object.values(this.corporationProducts || {}).reduce((sum, product) => sum + Number(product?.incomePerSecond || 0), 0);
  }
  get corporationIncomePerSecond() { return this.corporationHomeIncomePerSecond + this.corporationEuropeCurrentIncomePerSecond + this.corporationProductIncomePerSecond; }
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
  get corporationNorthAmericaUnlocked() {
    return Number(this.reputation || 0) >= 40
      && Number(this.corporationEuropeCampaignsWon || 0) >= 1;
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
    this.corporationEuropeLastOutcome = outcome;
    this.emitChange();
    return true;
  }

  upgradeCorporationHome(branch, price) {
    if (this.stage !== 'corporation' || !this.corporationHomeDevelopment || !(branch in this.corporationHomeDevelopment) || this.corporationHomeDevelopment[branch] >= 3 || !this.spendMoney(price)) return false;
    this.corporationHomeDevelopment[branch] += 1;
    this.emitChange();
    return true;
  }

  upgradeCorporationEurope(branch, price) {
    if (this.stage !== 'corporation' || this.corporationEuropeShare <= 0 || !this.corporationEuropeDevelopment || !(branch in this.corporationEuropeDevelopment) || this.corporationEuropeDevelopment[branch] >= 3 || this.money < price) return false;
    this.money -= price;
    this.corporationEuropeDevelopment[branch] += 1;
    this.emitChange();
    return true;
  }

  startCorporateProject(strategy, rng = Math.random) {
    if (this.stage !== 'corporation' || !strategy || this.corporationProducts?.codeCloud || this.corporateProject && this.corporateProject.status !== 'cancelled' || this.money < CORPORATE_PROJECT_CONFIG.investment) return false;
    const project = createCodeCloudProject(rng);
    if (!chooseProjectStrategy(project, strategy)) return false;
    this.money -= CORPORATE_PROJECT_CONFIG.investment;
    this.corporateProject = project;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  chooseCorporateProjectStrategy(strategy) {
    if (!chooseProjectStrategy(this.corporateProject, strategy)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  assignCorporateEmployeeRole(employeeId, role) {
    if (!setEmployeeRole(this.corporateProject, employeeId, role)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  confirmCorporateProjectDistribution(rng = Math.random) {
    if (!confirmPhaseAssignment(this.corporateProject, rng)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  redistributeCorporateProjectTeam() {
    if (!requestFinalRedistribution(this.corporateProject)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  assignCorporateEmployeeToTask(employeeId, kind, id) {
    if (!assignEmployeeToTask(this.corporateProject, employeeId, kind, id)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  releaseCorporateEmployee(employeeId) {
    if (!releaseEmployeeFromTask(this.corporateProject, employeeId)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  resolveCorporateMajorEvent(choiceId, rng = Math.random) {
    if (!resolveMajorEvent(this.corporateProject, choiceId, rng)) return false;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  tickCorporateProject(seconds, rng = Math.random) {
    return tickCorporateProject(this.corporateProject, seconds, rng);
  }

  releaseCorporateProject(rng = Math.random) {
    if (this.corporationProducts?.codeCloud) return null;
    const product = releaseCodeCloud(this.corporateProject, rng);
    if (!product) return null;
    this.corporationProducts.codeCloud = product;
    this.changeReputation(product.reputationChange, false);
    this.saveCorporationProgress();
    this.emitChange();
    return product;
  }

  cancelCorporateProject() {
    const project = this.corporateProject;
    if (!project || project.releaseApplied || project.status === 'released') return false;
    this.changeReputation(cancellationPenalty(project.phase), false);
    this.corporateProject = null;
    this.saveCorporationProgress();
    this.emitChange();
    return true;
  }

  corporationSaveSnapshot() {
    return {
      version: 1,
      stage: 'corporation',
      money: this.money,
      reputation: this.reputation,
      companyCorporationCreated: this.companyCorporationCreated,
      corporationBaseIncomePerSecond: this.corporationBaseIncomePerSecond,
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
      savedAt: Date.now()
    };
  }

  saveCorporationProgress() {
    if (typeof localStorage === 'undefined') return false;
    try {
      if (!this.corporateProject && !Object.keys(this.corporationProducts || {}).length) localStorage.removeItem(CORPORATION_SAVE_KEY);
      else localStorage.setItem(CORPORATION_SAVE_KEY, JSON.stringify(this.corporationSaveSnapshot()));
      return true;
    } catch {
      return false;
    }
  }

  restoreCorporationProgress() {
    if (typeof localStorage === 'undefined') return false;
    try {
      const raw = JSON.parse(localStorage.getItem(CORPORATION_SAVE_KEY) || 'null');
      if (!raw || raw.version !== 1 || !raw.corporateProject && !raw.corporationProducts?.codeCloud) return false;
      const numeric = ['money', 'reputation', 'corporationBaseIncomePerSecond', 'corporationEuropeShare', 'corporationEuropeIncomePerSecond', 'corporationEuropeProspects', 'corporationEuropeCompetition', 'corporationEuropeSetback', 'corporationEuropeCampaignsWon', 'corporationEuropeNexoraShare', 'corporationEuropeVeltrixShare', 'corporationEuropeOtherShare'];
      numeric.forEach(key => { if (Number.isFinite(Number(raw[key]))) this[key] = Number(raw[key]); });
      if (!Number.isFinite(Number(raw.corporationEuropeCampaignsWon)) && Number(raw.corporationEuropeShare || 0) > 0) {
        this.corporationEuropeCampaignsWon = 1;
      }
      if (raw.corporationEuropeIncomeCurveVersion !== 1) {
        this.corporationEuropeIncomePerSecond = getEuropeCampaignIncomePerSecond(this.corporationEuropeCampaignsWon);
      }
      this.stage = 'corporation';
      this.companyCorporationCreated = true;
      this.corporationEuropeLastOutcome = raw.corporationEuropeLastOutcome || this.corporationEuropeLastOutcome;
      this.corporationEuropeLastCampaignStrategy = raw.corporationEuropeLastCampaignStrategy || this.corporationEuropeLastCampaignStrategy;
      this.corporationEuropeLastShareLosses = { ...this.corporationEuropeLastShareLosses, ...(raw.corporationEuropeLastShareLosses || {}) };
      this.corporationHomeDevelopment = { ...this.corporationHomeDevelopment, ...(raw.corporationHomeDevelopment || {}) };
      this.corporationEuropeDevelopment = { ...this.corporationEuropeDevelopment, ...(raw.corporationEuropeDevelopment || {}) };
      this.corporateProject = restoreCorporateProject(raw.corporateProject);
      this.corporationProducts = raw.corporationProducts && typeof raw.corporationProducts === 'object' ? raw.corporationProducts : {};
      return true;
    } catch {
      return false;
    }
  }

  clearCorporationProgressSave() {
    if (typeof localStorage === 'undefined') return;
    try { localStorage.removeItem(CORPORATION_SAVE_KEY); } catch { /* storage may be unavailable */ }
  }

  activateCompanyTaskExpenseReduction(reduction, durationMs) {
    if (this.stage !== 'company') return;
    if (Date.now() >= this.companyTaskExpenseReductionUntil) this.companyTaskExpenseReduction = 0;
    this.companyTaskExpenseReduction = Math.max(this.companyTaskExpenseReduction, reduction);
    this.companyTaskExpenseReductionUntil = Date.now() + durationMs;
    this.emitChange();
  }

  upgradeDepartment(role, price) {
    if (this.stage !== 'company' || !(role in this.departments) || this.departments[role] >= this.maxDepartmentLevel || !this.spendMoney(price)) return false;
    this.departments[role] += 1; this.emitChange(); return true;
  }

  unlockCompanyBusinessCenter() {
    if (this.stage !== 'company' || this.companyBusinessCenterUnlocked) return false;
    this.companyBusinessCenterUnlocked = true;
    this.emitChange();
    return true;
  }

  saveCompanyBusinessResult(id, stageIndex, efficiency, income, advance = false) {
    if (this.stage !== 'company' || !this.companyBusinessCenterUnlocked || !(id in this.companyBusinesses) || stageIndex < 0 || stageIndex > 2) return false;
    const business = this.companyBusinesses[id];
    if (advance && stageIndex !== business.level) return false;
    if (!advance && stageIndex >= business.level) return false;
    if (efficiency <= business.efficiencies[stageIndex]) return false;
    business.efficiencies[stageIndex] = efficiency;
    business.incomes[stageIndex] = income;
    if (advance) business.level += 1;
    this.emitChange();
    return true;
  }

  resetCompanyProgress() {
    this.companyOpened = false;
    this.departments = { engineering: 1, sales: 1, operations: 1 };
    this.companyTaskExpenseReduction = 0;
    this.companyTaskExpenseReductionUntil = 0;
    this.companyBusinessCenterUnlocked = false;
    this.companyBusinesses = this.createEmptyCompanyBusinesses();
    this.companyCorporationCreated = false;
    this.corporationBaseIncomePerSecond = 0;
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
    this.clearCorporationProgressSave();
  }

  get totalStudioIncomePerSecond() { return this.teamIncomePerSecond + this.studioIncomePerSecond; }
  get totalIncomePerSecond() {
    if (this.stage === 'corporation') return this.corporationIncomePerSecond;
    if (this.stage === 'company') return this.companyNetIncomePerSecond;
    if (this.stage === 'startup') return this.totalStudioIncomePerSecond + this.productIncomePerSecond;
    if (this.stage === 'studio') return this.totalStudioIncomePerSecond;
    return this.automation ? 50 : 0;
  }
  emitChange() {
    if (this.stage === 'corporation' && (this.corporateProject || this.corporationProducts?.codeCloud)) this.saveCorporationProgress();
    this.dispatchEvent(new CustomEvent('change', { detail: this }));
  }
}
