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
  5: { price: 450_000, users: 1100, income: 900, name: 'Enterprise-версия' },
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
  4: { price: 340_000, users: 1600, income: 650, name: 'Международное продвижение' },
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
  return level <= state[track.max] && upgrade ? { level, ...upgrade } : null;
}

export function missingServerCapacity(state, users) {
  return Math.max(0, state.productUsers + users - state.serverCapacity);
}
