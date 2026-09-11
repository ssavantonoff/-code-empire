export const EUROPE_CAMPAIGN_STRATEGIES = {
  quality: {
    icon: '📦',
    name: 'Сильный товар',
    description: 'Качество давит на Nexora и сохраняет доходность.',
    focus: 'product',
    baseGain: 9,
    incomeMultiplier: 1,
    matchupBonus: 6,
    pressure: { nexora: .60, veltrix: .15, other: .25 }
  },
  ads: {
    icon: '📣',
    name: 'Агрессивная реклама',
    description: 'Равномерно отбирает аудиторию у всего рынка.',
    focus: 'promotion',
    baseGain: 8.5,
    incomeMultiplier: 1.05,
    matchupBonus: 2,
    pressure: { nexora: .35, veltrix: .35, other: .30 }
  },
  price: {
    icon: '💰',
    name: 'Низкие цены',
    description: 'Сильнее всего действует на массовый сегмент Veltrix.',
    focus: 'pricing',
    baseGain: 10,
    incomeMultiplier: .8,
    matchupBonus: 5,
    pressure: { nexora: .15, veltrix: .60, other: .25 }
  }
};

export const EUROPE_CAMPAIGN_OBJECTIVES = {
  expansion: {
    icon: '📈',
    name: 'Захват доли',
    description: 'Максимальный рост рынка, но повышенный риск.',
    shareMultiplier: 1.15,
    incomeMultiplier: .95,
    chanceModifier: -8
  },
  profit: {
    icon: '💵',
    name: 'Рост прибыли',
    description: 'Меньше новой доли, зато выше доход региона.',
    shareMultiplier: .72,
    incomeMultiplier: 1.2,
    chanceModifier: 2
  },
  reputation: {
    icon: '⭐',
    name: 'Укрепление бренда',
    description: 'Умеренный рост и более надёжный результат.',
    shareMultiplier: .82,
    incomeMultiplier: 1,
    chanceModifier: 6
  }
};

export const DEFAULT_EUROPE_ALLOCATION = { product: 4, promotion: 3, pricing: 3 };

const EUROPE_CAMPAIGN_INCOME_TOTALS = [0, 12_000, 21_000, 27_000, 31_000];

export function getEuropeCampaignIncomePerSecond(successfulCampaigns) {
  const value = Number(successfulCampaigns);
  const count = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return count <= 4 ? EUROPE_CAMPAIGN_INCOME_TOTALS[count] : 31_000 + (count - 4) * 3_000;
}

export function getEuropeCampaignReputationReward(outcome) {
  return { partial: 3, success: 4, major: 5 }[outcome] ?? 0;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function getEuropeCampaignForecast({
  strategyId,
  objectiveId,
  allocation,
  marketFactor = 1,
  development = {},
  veltrixRevealed = false
}) {
  const strategy = EUROPE_CAMPAIGN_STRATEGIES[strategyId] || EUROPE_CAMPAIGN_STRATEGIES.quality;
  const objective = EUROPE_CAMPAIGN_OBJECTIVES[objectiveId] || EUROPE_CAMPAIGN_OBJECTIVES.expansion;
  const points = { ...DEFAULT_EUROPE_ALLOCATION, ...(allocation || {}) };
  const focusPoints = Number(points[strategy.focus] || 0);
  const lowestArea = Math.min(Number(points.product || 0), Number(points.promotion || 0), Number(points.pricing || 0));
  const developmentStrength = Number(development.product || 0) * 2 + Number(development.promotion || 0) * 1.5 + Number(development.presence || 0);
  const unknownPricePenalty = strategyId === 'price' && !veltrixRevealed ? -7 : 0;
  const chance = clamp(Math.round(
    55
    + (focusPoints - 4) * 7
    + (lowestArea - 1) * 2
    + strategy.matchupBonus
    + objective.chanceModifier
    + (Number(marketFactor || 1) - .75) * 28
    + developmentStrength
    + unknownPricePenalty
  ), 25, 88);
  const productMultiplier = 1 + Number(development.product || 0) * .08;
  const potentialGain = strategy.baseGain * productMultiplier * objective.shareMultiplier;
  const risk = chance >= 72 ? 'Низкий' : chance >= 55 ? 'Средний' : 'Высокий';
  return {
    chance,
    chanceMin: clamp(chance - 7, 5, 95),
    chanceMax: clamp(chance + 7, 5, 95),
    risk,
    potentialGain,
    incomeMultiplier: strategy.incomeMultiplier * objective.incomeMultiplier
  };
}

export function resolveEuropeCampaign({ chance, decisionBonus = 0, roll = Math.random() * 100, forcedType = null }) {
  const forced={
    major:{ type:'major',title:'Крупный успех',icon:'🚀',gainMultiplier:1.25 },
    success:{ type:'success',title:'Успех',icon:'✅',gainMultiplier:1 },
    partial:{ type:'partial',title:'Частичный результат',icon:'⚖️',gainMultiplier:.35 },
    failure:{ type:'failure',title:'Кампания провалена',icon:'⚠️',gainMultiplier:0 }
  }[forcedType];
  if(forced)return forced;
  const effectiveChance = clamp(Number(chance || 0) + Number(decisionBonus || 0) * 3, 10, 95);
  const margin = effectiveChance - Number(roll || 0);
  if (margin >= 25) return { type: 'major', title: 'Крупный успех', icon: '🚀', gainMultiplier: 1.25 };
  if (margin >= 0) return { type: 'success', title: 'Успех', icon: '✅', gainMultiplier: 1 };
  if (margin >= -18) return { type: 'partial', title: 'Частичный результат', icon: '⚖️', gainMultiplier: .35 };
  return { type: 'failure', title: 'Кампания провалена', icon: '⚠️', gainMultiplier: 0 };
}
