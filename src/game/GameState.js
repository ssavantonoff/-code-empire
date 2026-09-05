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
  }

  addMoney(value) {
    this.money = Math.max(0, Math.round(this.money + value));
    this.emitChange();
  }

  spendMoney(value) {
    if (this.money < value) return false;
    this.money -= value;
    this.emitChange();
    return true;
  }

  completeProject(reward, reputation) {
    this.money += Math.round(reward * this.rewardMultiplier);
    this.reputation += reputation;
    this.completedProjects += 1;
    this.emitChange();
  }

  buy(id, price, effect) {
    if (this.purchases.has(id) || !this.spendMoney(price)) return false;
    this.purchases.add(id);
    effect(this);
    this.emitChange();
    return true;
  }

  openStudio(price = 0) {
    if (this.stage !== 'freelancer') return false;
    if (price > 0 && !this.spendMoney(price)) return false;
    this.stage = 'studio';
    this.emitChange();
    return true;
  }

  get employeeCount() {
    return Object.values(this.staff).reduce((sum, count) => sum + count, 0);
  }

  get canManageStaff() {
    return this.stage === 'studio' || this.stage === 'startup';
  }

  hireEmployee({ role, price, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff) return false;
    if (!(role in this.staff) || this.employeeCount >= this.employeeLimit) return false;
    if (!this.spendMoney(price)) return false;

    this.staff[role] += 1;
    this.juniors = this.staff.junior;
    this.teamIncomePerSecond += income;
    if (speedBonus > 0) this.speedMultiplier *= 1 + speedBonus;
    if (rewardBonus > 0) this.rewardMultiplier *= 1 + rewardBonus;
    this.emitChange();
    return true;
  }

  fireEmployee({ role, severance, income = 0, speedBonus = 0, rewardBonus = 0 }) {
    if (!this.canManageStaff) return false;
    if (!(role in this.staff) || this.staff[role] <= 0) return false;
    if (!this.spendMoney(severance)) return false;

    this.staff[role] -= 1;
    this.juniors = this.staff.junior;
    this.teamIncomePerSecond = Math.max(0, this.teamIncomePerSecond - income);
    if (speedBonus > 0) this.speedMultiplier /= 1 + speedBonus;
    if (rewardBonus > 0) this.rewardMultiplier /= 1 + rewardBonus;
    this.emitChange();
    return true;
  }

  hireJunior(price) {
    return this.hireEmployee({ role: 'junior', price, income: 100 });
  }

  fundStartup(price) {
    if (this.stage !== 'studio' || this.startupFunded || !this.spendMoney(price)) return false;
    this.startupFunded = true;
    this.stage = 'startup';
    this.employeeLimit = 12;
    this.productLevel = 1;
    this.productUsers = 100;
    this.productIncomePerSecond = 250;
    this.serverCapacity = 1000;
    this.serverLevel = 1;
    this.marketingLevel = 0;
    this.emitChange();
    return true;
  }

  upgradeProduct({ price, users, income }) {
    if (this.stage !== 'startup' || this.productLevel >= this.maxProductLevel) return false;
    if (this.productUsers + users > this.serverCapacity) return false;
    if (!this.spendMoney(price)) return false;
    this.productLevel += 1;
    this.productUsers += users;
    this.productIncomePerSecond += income;
    this.emitChange();
    return true;
  }

  upgradeServers(price, capacity) {
    if (this.stage !== 'startup' || this.serverLevel >= this.maxServerLevel) return false;
    if (!this.spendMoney(price)) return false;
    this.serverLevel += 1;
    this.serverCapacity += capacity;
    this.emitChange();
    return true;
  }

  runMarketing(price, users, income) {
    if (this.stage !== 'startup' || this.marketingLevel >= this.maxMarketingLevel) return false;
    if (this.productUsers + users > this.serverCapacity) return false;
    if (!this.spendMoney(price)) return false;
    this.marketingLevel += 1;
    this.productUsers += users;
    this.productIncomePerSecond += income;
    this.emitChange();
    return true;
  }

  get staffExpensesPerSecond() {
    return this.staff.junior * 25 + this.staff.middle * 80 + this.staff.pm * 35 + this.staff.senior * 170 + this.staff.marketer * 110;
  }

  get officeExpensesPerSecond() {
    return this.stage === 'studio' || this.stage === 'startup' ? 40 : 0;
  }

  get serverExpensesPerSecond() {
    if (this.stage !== 'startup') return 0;
    return [0, 60, 140, 240, 380][this.serverLevel] ?? 380;
  }

  get totalExpensesPerSecond() {
    if (this.stage === 'freelancer') return 0;
    return this.staffExpensesPerSecond + this.officeExpensesPerSecond + this.serverExpensesPerSecond;
  }

  get studioGrossIncomePerSecond() {
    return this.teamIncomePerSecond + this.studioIncomePerSecond;
  }

  get grossIncomePerSecond() {
    if (this.stage === 'startup') return this.studioGrossIncomePerSecond + this.productIncomePerSecond;
    if (this.stage === 'studio') return this.studioGrossIncomePerSecond;
    return this.automation ? 50 : 0;
  }

  get netIncomePerSecond() {
    return this.grossIncomePerSecond - this.totalExpensesPerSecond;
  }

  get totalStudioIncomePerSecond() {
    if (this.stage === 'studio') return this.netIncomePerSecond;
    return this.studioGrossIncomePerSecond;
  }

  get totalIncomePerSecond() {
    return this.netIncomePerSecond;
  }

  emitChange() {
    this.dispatchEvent(new CustomEvent('change', { detail: this }));
  }
}
