export const STAFF = [
  { role: 'junior', icon: '👨‍💻', name: 'Junior-разработчик', basePrice: 10_000, income: 100, unlockRep: 0, stages: ['studio', 'startup'], text: '+100 ₽/сек' },
  { role: 'middle', icon: '🧑‍💻', name: 'Middle-разработчик', basePrice: 35_000, income: 300, unlockRep: 25, stages: ['studio', 'startup'], text: '+300 ₽/сек' },
  { role: 'pm', icon: '📋', name: 'Project Manager', basePrice: 90_000, income: 100, rewardBonus: .05, unlockRep: 50, stages: ['studio', 'startup'], text: '+100 ₽/сек и +5% награды' },
  { role: 'senior', icon: '🧠', name: 'Senior-разработчик', basePrice: 80_000, income: 600, speedBonus: .05, unlockRep: 0, stages: ['startup'], text: '+600 ₽/сек и +5% скорости' },
  { role: 'marketer', icon: '📣', name: 'Маркетолог', basePrice: 70_000, income: 400, unlockRep: 0, stages: ['startup'], text: '+400 ₽/сек' },
];

const PRODUCT_LEVELS = {
  2: { price: 80_000, users: 250, income: 200, name: 'Командные проекты' },
  3: { price: 160_000, users: 500, income: 400, name: 'Интеграции' },
  4: { price: 280_000, users: 750, income: 600, name: 'Бизнес-тариф' },
  5: { price: 450_000, users: 1100, income: 900, name: 'Enterprise-версия', requiredReputation: 50 },
};

const SERVER_LEVELS = {
  2: { price: 120_000, capacity: 2000 },
  3: { price: 220_000, capacity: 2000 },
  4: { price: 350_000, capacity: 2000 },
};

const MARKETING_LEVELS = {
  1: { price: 60_000, users: 400, income: 150, name: 'Таргетированная реклама' },
  2: { price: 120_000, users: 800, income: 300, name: 'Партнёрские интеграции' },
  3: { price: 210_000, users: 1200, income: 450, name: 'Большая рекламная кампания' },
  4: { price: 340_000, users: 1600, income: 650, name: 'Международное продвижение', requiredReputation: 65 },
};

export const STUDIO_PRICE = 15_000;
export const STARTUP_PRICE = 300_000;

export function staffOffer(state, role, firing = false) {
  const member = STAFF.find(item => item.role === role && item.stages.includes(state.stage));
  if (!member) return null;
  const count = state.staff[role];
  const price = firing
    ? Math.max(1, Math.round(Math.round(member.basePrice * 1.35 ** (count - 1)) * .25))
    : Math.round(member.basePrice * 1.35 ** count);
  return {
    member, count, price,
    requiredReputation: !firing && state.stage === 'studio' && state.reputation < member.unlockRep ? member.unlockRep : 0,
    full: !firing && state.employeeCount >= state.employeeLimit,
  };
}

const STARTUP_GROWTH = {
  product: { level: 'productLevel', max: 'maxProductLevel', levels: PRODUCT_LEVELS },
  servers: { level: 'serverLevel', max: 'maxServerLevel', levels: SERVER_LEVELS },
  marketing: { level: 'marketingLevel', max: 'maxMarketingLevel', levels: MARKETING_LEVELS },
};

export function startupOffer(state, kind) {
  const track = STARTUP_GROWTH[kind];
  if (!track || state.stage !== 'startup') return null;
  const level = state[track.level] + 1;
  const upgrade = track.levels[level];
  if (level > state[track.max] || !upgrade) return null;
  return { level, ...upgrade, ...(upgrade.users != null ? { users: startupGrowthUsers(state, upgrade.users), nominalUsers: upgrade.users } : {}) };
}

export function missingServerCapacity(state, users) {
  return Math.max(0, state.productUsers + users - state.serverCapacity);
}

export const FREELANCER_PROJECTS=[
{id:'bug',name:'Исправить баг',duration:5000,reward:300,rep:2,unlock:0,icon:'🐛'},
{id:'landing',name:'Лендинг для пиццерии',duration:10000,reward:500,rep:3,unlock:1,icon:'🍕'},
{id:'card',name:'Сайт-визитка',duration:15000,reward:800,rep:4,unlock:2,icon:'🌐'},
{id:'corporate',name:'Корпоративный сайт',duration:25000,reward:1500,rep:6,unlock:5,icon:'🏢'},
{id:'shop',name:'Интернет-магазин',duration:40000,reward:3000,rep:8,unlock:8,icon:'🛒'}];
export const STUDIO_PROJECTS=[
{id:'small-business',name:'Сайт для малого бизнеса',duration:20000,reward:8000,rep:2,icon:'🏪'},
{id:'studio-shop',name:'Интернет-магазин',duration:30000,reward:15000,rep:3,minReputation:25,icon:'🛒'},
{id:'company-service',name:'Сервис для компании',duration:45000,reward:25000,rep:4,minReputation:35,icon:'⚙️'},
{id:'enterprise-system',name:'Корпоративная система',duration:60000,reward:40000,rep:6,minReputation:50,icon:'🏢'}];
export const STARTUP_PROJECTS=[
{id:'startup-audit',name:'Аудит продукта для стартапа',duration:35000,reward:70000,rep:2,icon:'🔎',minProductLevel:1},
{id:'api-integration',name:'API-интеграция для сервиса',duration:50000,reward:120000,rep:3,icon:'🔌',minProductLevel:2},
{id:'corporate-migration',name:'Миграция корпоративной системы',duration:65000,reward:200000,rep:4,icon:'☁️',minProductLevel:2},
{id:'cloud-platform',name:'Облачная платформа для бизнеса',duration:85000,reward:320000,rep:6,icon:'🛰️',minProductLevel:3},
{id:'enterprise-rollout',name:'Enterprise-внедрение',duration:110000,reward:500000,rep:8,icon:'🏙️',minProductLevel:4}];
export const FREELANCER_UPGRADES=[
{id:'laptop2',icon:'💻',name:'Подержанный ноутбук',price:1500,text:'+25% скорости',effect:s=>s.speedMultiplier*=1.25},
{id:'dev1',icon:'⚡',name:'Навык разработки',price:1000,text:'+10% скорости',effect:s=>s.speedMultiplier*=1.10},
{id:'experience1',icon:'🧠',name:'Опыт',price:1500,text:'+10% награды',effect:s=>s.rewardMultiplier*=1.10},
{id:'monitor',icon:'🖥️',name:'Второй монитор',price:2500,text:'+15% скорости',effect:s=>s.speedMultiplier*=1.15},
{id:'automation',icon:'🤖',name:'Автоматизация',price:7500,text:'+50 ₽/сек постоянно, в том числе во время заказа',effect:s=>s.automation=true}];
export const STUDIO_UPGRADES=[
{id:'studio-crm',icon:'📊',name:'CRM для клиентов',price:20000,text:'+10% к награде за контракты',effect:s=>s.rewardMultiplier*=1.10},
{id:'studio-ads',icon:'📣',name:'Реклама студии',price:30000,text:'+200 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=200},
{id:'studio-processes',icon:'⚙️',name:'Процессы разработки',price:45000,text:'+15% к скорости контрактов',effect:s=>s.speedMultiplier*=1.15},
{id:'studio-cloud',icon:'☁️',name:'Облачные серверы',price:60000,text:'+300 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=300},
{id:'studio-sales',icon:'🤖',name:'Автоматизация отдела продаж',price:100000,text:'+500 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=500}];

export const STARTUP_GOALS = Object.freeze({ productLevel: 5, productUsers: 6000, serverCapacity: 7000, productIncomePerSecond: 3900, reputation: 70 });
export function startupGoalsMet(state) {
  return Object.entries(STARTUP_GOALS).every(([key, target]) => state[key] >= target);
}

export function projectWord(count) {
  const n = Math.abs(count) % 100, last = n % 10;
  return n >= 11 && n <= 14 ? "проектов" : last === 1 ? "проект" : last >= 2 && last <= 4 ? "проекта" : "проектов";
}

export function projectRequirements(state, project) {
  return [
    state.completedProjects < (project.unlock ?? 0) && `Нужно выполнить ${project.unlock} ${projectWord(project.unlock)}.`,
    state.reputation < (project.minReputation ?? 0) && `Требуется ${project.minReputation}% репутации.`,
    state.productLevel < (project.minProductLevel ?? 0) && `Требуется CodeFlow v${project.minProductLevel}.`,
  ].filter(Boolean);
}

// Once infrastructure is maxed out, further improvements can still develop
// product and income. User growth saturates at capacity instead of softlocking.
export function startupGrowthUsers(state, users) {
  return state.serverLevel >= state.maxServerLevel ? Math.min(users, Math.max(0,state.serverCapacity-state.productUsers)) : users;
}

export function earlyPassiveIncomeRate(state) {
  return ['freelancer','studio','startup'].includes(state.stage) ? state.totalIncomePerSecond : 0;
}
