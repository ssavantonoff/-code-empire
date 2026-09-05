export class GameState extends EventTarget {
  constructor() {
    super();
    this.money = 0;
    this.reputation = 0;
    this.completedProjects = 0;
    this.speedMultiplier = 1;
    this.rewardMultiplier = 1;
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
    this.companyStrategy = 'balanced';
  }

  addMoney(value) { this.money = Math.max(0, Math.round(this.money + value)); this.emitChange(); }
  spendMoney(value) { if (this.money < value) return false; this.money -= value; this.emitChange(); return true; }
  completeProject(reward, reputation, rewardMultiplier = 1) { this.money += Math.round(reward * this.rewardMultiplier * rewardMultiplier); this.reputation += reputation; this.completedProjects += 1; this.emitChange(); }
  buy(id, price, effect) { if (this.purchases.has(id) || !this.spendMoney(price)) return false; this.purchases.add(id); effect(this); this.emitChange(); return true; }
  openStudio(price = 0) { if (this.stage !== 'freelancer') return false; if (price > 0 && !this.spendMoney(price)) return false; this.stage = 'studio'; this.emitChange(); return true; }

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

  fundStartup(price) {
    if (this.stage !== 'studio' || this.startupFunded || !this.spendMoney(price)) return false;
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

  openCompany(price) {
    if (this.stage !== 'startup' || this.companyOpened || this.productLevel < 4 || this.productUsers < 3000 || this.productIncomePerSecond < 2000 || this.serverCapacity < 5000 || !this.spendMoney(price)) return false;
    this.companyOpened = true; this.stage = 'company'; this.employeeLimit = 0; this.companyStrategy = 'balanced'; this.emitChange(); return true;
  }

  setCompanyStrategy(strategy, price = 0) {
    if (this.stage !== 'company' || !['balanced', 'technology', 'growth', 'efficiency'].includes(strategy) || strategy === this.companyStrategy) return false;
    if (price > 0 && !this.spendMoney(price)) return false;
    this.companyStrategy = strategy;
    this.emitChange();
    return true;
  }

  get departmentLevelTotal() { return Object.values(this.departments).reduce((sum, level) => sum + level, 0); }
  get departmentIncomePerSecond() {
    const base = this.departments.engineering * 500 + this.departments.sales * 900 + this.departments.operations * 350;
    const analytics = this.purchases.has('company-analytics') ? 1.10 : 1;
    const strategy = this.companyStrategy === 'efficiency' ? 0.92 : 1;
    return Math.round(base * analytics * strategy);
  }
  get companyContractSpeedMultiplier() {
    const department = 1 + (this.departments.engineering - 1) * 0.08;
    return department * (this.companyStrategy === 'technology' ? 1.15 : 1);
  }
  get companyContractRewardMultiplier() {
    const departmentBonus = 1 + (this.departments.sales - 1) * 0.10;
    const keyAccounts = this.purchases.has('company-key-accounts') ? 1.10 : 1;
    const strategy = this.companyStrategy === 'growth' ? 1.15 : this.companyStrategy === 'efficiency' ? 0.92 : 1;
    return departmentBonus * keyAccounts * strategy;
  }
  get companyExpenseReductionMultiplier() {
    const departmentReduction = Math.max(0.68, 1 - (this.departments.operations - 1) * 0.08);
    const serviceDesk = this.purchases.has('company-service-desk') ? 0.88 : 1;
    const strategy = this.companyStrategy === 'technology' ? 1.05 : this.companyStrategy === 'growth' ? 1.10 : this.companyStrategy === 'efficiency' ? 0.82 : 1;
    return departmentReduction * serviceDesk * strategy;
  }
  get companyExpensesPerSecond() {
    if (this.stage !== 'company') return 0;
    const base = 900 + this.departments.engineering * 220 + this.departments.sales * 300 + this.departments.operations * 180;
    return Math.round(base * this.companyExpenseReductionMultiplier);
  }
  get companyGrossIncomePerSecond() { return this.totalStudioIncomePerSecond + this.productIncomePerSecond + this.departmentIncomePerSecond; }
  get companyNetIncomePerSecond() { return Math.max(0, this.companyGrossIncomePerSecond - this.companyExpensesPerSecond); }

  upgradeDepartment(role, price) {
    if (this.stage !== 'company' || !(role in this.departments) || this.departments[role] >= this.maxDepartmentLevel || !this.spendMoney(price)) return false;
    this.departments[role] += 1; this.emitChange(); return true;
  }

  resetCompanyProgress() {
    this.companyOpened = false;
    this.departments = { engineering: 1, sales: 1, operations: 1 };
    this.companyStrategy = 'balanced';
  }

  get totalStudioIncomePerSecond() { return this.teamIncomePerSecond + this.studioIncomePerSecond; }
  get totalIncomePerSecond() {
    if (this.stage === 'company') return this.companyNetIncomePerSecond;
    if (this.stage === 'startup') return this.totalStudioIncomePerSecond + this.productIncomePerSecond;
    if (this.stage === 'studio') return this.totalStudioIncomePerSecond;
    return this.automation ? 50 : 0;
  }
  emitChange() { this.dispatchEvent(new CustomEvent('change', { detail: this })); }
}