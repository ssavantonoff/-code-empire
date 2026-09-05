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
    this.juniors = 0;
    this.teamIncomePerSecond = 0;
    this.studioIncomePerSecond = 0;
    this.startupFunded = false;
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

  openStudio() {
    if (this.stage !== 'freelancer') return false;
    this.stage = 'studio';
    this.emitChange();
    return true;
  }

  hireJunior(price) {
    if (!this.spendMoney(price)) return false;
    this.juniors += 1;
    this.teamIncomePerSecond = this.juniors * 100;
    this.emitChange();
    return true;
  }

  fundStartup(price) {
    if (this.stage !== 'studio' || this.startupFunded || !this.spendMoney(price)) return false;
    this.startupFunded = true;
    this.emitChange();
    return true;
  }

  get totalStudioIncomePerSecond() {
    return this.teamIncomePerSecond + this.studioIncomePerSecond;
  }

  emitChange() {
    this.dispatchEvent(new CustomEvent('change', { detail: this }));
  }
}
