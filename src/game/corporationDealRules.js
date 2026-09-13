import {
  SAAS_ASSET_DEVELOPMENT,
  getCodeCloudEnterpriseDealMultiplier,
  isEnterpriseDealPayoutEligible
} from './corporationAssetRules.js';

export const DEAL_CATEGORIES = {
  contracts: { label: 'Контракты', icon: '📄' },
  technology: { label: 'Технологии', icon: '☁️' },
  investments: { label: 'Инвестиции', icon: '💼' },
  regional: { label: 'Региональные', icon: '🌍' }
};

export const DEAL_COUNTERPARTIES = {
  corporate: ['Vertex Systems', 'Helix Group', 'Meridian Works', 'Apex Digital'],
  technology: ['CloudBox', 'CoreStack', 'SyncLayer', 'Nebula Systems'],
  startup: ['OrbitOps', 'PulseAI', 'DevPilot', 'LaunchGrid'],
  europe: ['Nordbyte', 'RheinWorks', 'Baltic Logic', 'Alpine Systems']
};

export const SAAS_COMPANIES = Object.values(SAAS_ASSET_DEVELOPMENT).map(company => ({
  id: company.id,
  name: company.name,
  description: company.description,
  price: company.acquisitionPrice,
  assetValue: company.levels[0].assetValue,
  passiveIncome: company.levels[0].passiveIncome
}));

export const DEAL_EFFECT_TYPES = {
  clientRevenue: 'client_revenue',
  exclusiveLicense: 'exclusive_license',
  integration: 'code_cloud_integration',
  europeAlliance: 'europe_alliance',
  whiteLabel: 'white_label'
};

export const DEAL_TEMPLATES = {
  corporate_client: {
    id: 'corporate_client', title: 'Крупный корпоративный клиент', shortTitle: 'Корпоративный контракт', category: 'contracts', icon: '🏢', weight: 20,
    counterpartPool: 'corporate', offerDuration: 105, executionDuration: 45,
    description: 'Компания ищет Code Empire как технологического партнёра для крупного корпоративного проекта.',
    options: [
      { id: 'fixed', label: 'Фиксированный контракт', cost: 1_500_000, payout: 2_400_000, tierCost: true, tierPayout: true },
      { id: 'revenue_share', label: 'Доля от использования', cost: 1_000_000, flatIncome: 10_000, effectDuration: 180, effectType: DEAL_EFFECT_TYPES.clientRevenue, tierCost: true, tierFlatIncome: true }
    ]
  },
  strategic_partnership: {
    id: 'strategic_partnership', title: 'Стратегическое партнёрство', shortTitle: 'Стратегическое партнёрство', category: 'contracts', icon: '🤝', weight: 18,
    counterpartPool: 'corporate', offerDuration: 105, executionDuration: 45,
    description: 'Компания предлагает объединить ресурсы для совместного корпоративного проекта.',
    options: [
      { id: 'commercial', label: 'Коммерческое партнёрство', cost: 1_500_000, payout: 2_400_000, tierCost: true, tierPayout: true },
      { id: 'public', label: 'Публичное партнёрство', cost: 1_500_000, payout: 1_500_000, reputation: 1, tierCost: true, tierPayout: true }
    ]
  },
  startup_investment: {
    id: 'startup_investment', title: 'Инвестиция в стартап', shortTitle: 'Инвестиция в стартап', category: 'investments', icon: '🚀', weight: 16,
    counterpartPool: 'startup', offerDuration: 120, executionDuration: 60,
    description: 'Молодая технологическая компания предлагает Code Empire стать стратегическим инвестором.',
    options: [
      { id: 'verified', label: 'Проверенная инвестиция', cost: 2_500_000, payout: 4_200_000, successChance: .75, risk: 'Средний', potential: 'Средний', tierCost: true, tierPayout: true },
      { id: 'aggressive', label: 'Агрессивная инвестиция', cost: 1_500_000, payout: 4_000_000, successChance: .55, risk: 'Высокий', potential: 'Высокий', tierCost: true, tierPayout: true }
    ]
  },
  code_cloud_license: {
    id: 'code_cloud_license', title: 'Лицензирование Code Cloud', shortTitle: 'Лицензирование', category: 'technology', icon: '📜', weight: 14,
    counterpartPool: 'technology', offerDuration: 90, executionDuration: 0, instant: true, prerequisite: 'code_cloud',
    description: 'Технологическая компания хочет использовать технологии Code Cloud в своих продуктах.',
    options: [
      { id: 'nonexclusive', label: 'Неэксклюзивная лицензия', payout: 1_200_000, tierPayout: true },
      { id: 'exclusive', label: 'Эксклюзивная лицензия', payout: 2_200_000, modifier: -.35, effectDuration: 240, effectType: DEAL_EFFECT_TYPES.exclusiveLicense, target: 'codeCloud', tierPayout: true }
    ]
  },
  code_cloud_integration: {
    id: 'code_cloud_integration', title: 'Интеграция Code Cloud', shortTitle: 'Интеграция Code Cloud', category: 'technology', icon: '🔌', weight: 12,
    counterpartPool: 'technology', offerDuration: 90, executionDuration: 50, prerequisite: 'code_cloud',
    description: 'Крупная платформа предлагает встроить Code Cloud в свою экосистему.',
    options: [
      { id: 'integration', label: 'Провести интеграцию', cost: 1_500_000, modifier: .5, effectDuration: 300, effectType: DEAL_EFFECT_TYPES.integration, target: 'codeCloud' }
    ]
  },
  europe_alliance: {
    id: 'europe_alliance', title: 'Европейский бизнес-альянс', shortTitle: 'Европейский бизнес-альянс', category: 'regional', icon: '🇪🇺', weight: 10,
    counterpartPool: 'europe', offerDuration: 105, executionDuration: 45, prerequisite: 'europe',
    description: 'Европейский партнёр предлагает совместное продвижение и инфраструктурное сотрудничество.',
    options: [
      { id: 'alliance', label: 'Заключить альянс', cost: 1_000_000, modifier: .3, effectDuration: 300, effectType: DEAL_EFFECT_TYPES.europeAlliance, target: 'europe' }
    ]
  },
  white_label: {
    id: 'white_label', title: 'White-label Code Cloud', shortTitle: 'White-label Code Cloud', category: 'technology', icon: '🏷️', weight: 8,
    counterpartPool: 'technology', offerDuration: 90, executionDuration: 30, prerequisite: 'code_cloud',
    description: 'Компания хочет продавать сервис на базе Code Cloud своим клиентам под собственным либо совместным брендом.',
    options: [
      { id: 'full', label: 'Полный white-label', cost: 500_000, flatIncome: 6_000, effectDuration: 240, effectType: DEAL_EFFECT_TYPES.whiteLabel, tierCost: true, tierFlatIncome: true },
      { id: 'co_brand', label: 'Совместный бренд', cost: 500_000, flatIncome: 4_000, effectDuration: 240, effectType: DEAL_EFFECT_TYPES.whiteLabel, reputation: 1, tierCost: true, tierFlatIncome: true }
    ]
  },
  saas_acquisition: {
    id: 'saas_acquisition', title: 'Покупка SaaS-сервиса', shortTitle: 'Покупка SaaS-сервиса', category: 'investments', icon: '🏦', weight: 4,
    counterpartPool: 'saas', offerDuration: 150, executionDuration: 60, prerequisite: 'acquisition',
    description: 'Небольшая SaaS-компания готова войти в состав Code Empire.'
  }
};

export const FIRST_DEAL_TEMPLATE_IDS = ['corporate_client', 'startup_investment', 'strategic_partnership'];
export const DEAL_FIRST_INTERVAL = [30, 45];
export const DEAL_REGULAR_INTERVAL = [90, 120];
export const DEAL_MILESTONE_GRACE = 45;
export const ACQUISITION_COOLDOWN = 480;
export const MAX_PENDING_DEALS = 3;
export const MAX_DEAL_HISTORY = 20;

const tierMultipliers = { 1: 1, 2: 1.25, 3: 1.5 };
const clone = value => JSON.parse(JSON.stringify(value));
const randomIndex = (length, rng) => Math.min(length - 1, Math.floor(Math.max(0, Math.min(.999999, Number(rng()) || 0)) * length));

export function randomDealInterval([min, max], rng = Math.random) {
  return min + (max - min) * Math.max(0, Math.min(1, Number(rng()) || 0));
}

export function getCorporationDealTier(context) {
  return context?.northAmericaUnlocked ? 2 : 1;
}

export function scaleDealCash(value, tier) {
  return Math.round((Number(value) || 0) * (tierMultipliers[tier] || 1) / 100_000) * 100_000;
}

export function scaleDealIncome(value, tier) {
  return Math.round((Number(value) || 0) * (tierMultipliers[tier] || 1) / 1_000) * 1_000;
}

export function createDefaultCorporationDealsState() {
  return {
    activated: false,
    onboardingShown: false,
    firstOfferSpawned: false,
    nextOfferTimer: null,
    pendingOffers: [],
    runningDeals: [],
    temporaryEffects: [],
    recentTemplateIds: [],
    history: [],
    nextDealId: 1,
    acquisitionCooldown: 0,
    eligibilityGrace: { codeCloud: 0, europeAlliance: 0 }
  };
}

export function normalizeCorporationDealsState(raw) {
  const defaults = createDefaultCorporationDealsState();
  if (!raw || typeof raw !== 'object') return defaults;
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
  return {
    activated: Boolean(raw.activated),
    onboardingShown: Boolean(raw.onboardingShown),
    firstOfferSpawned: Boolean(raw.firstOfferSpawned),
    nextOfferTimer: raw.nextOfferTimer == null ? null : finite(raw.nextOfferTimer),
    pendingOffers: Array.isArray(raw.pendingOffers) ? clone(raw.pendingOffers).slice(0, MAX_PENDING_DEALS) : [],
    runningDeals: Array.isArray(raw.runningDeals) ? clone(raw.runningDeals) : [],
    temporaryEffects: Array.isArray(raw.temporaryEffects) ? clone(raw.temporaryEffects) : [],
    recentTemplateIds: Array.isArray(raw.recentTemplateIds) ? raw.recentTemplateIds.filter(id => DEAL_TEMPLATES[id]).slice(-2) : [],
    history: Array.isArray(raw.history) ? clone(raw.history).slice(-MAX_DEAL_HISTORY) : [],
    nextDealId: Math.max(1, Math.floor(finite(raw.nextDealId, 1))),
    acquisitionCooldown: finite(raw.acquisitionCooldown),
    eligibilityGrace: {
      codeCloud: finite(raw.eligibilityGrace?.codeCloud),
      europeAlliance: finite(raw.eligibilityGrace?.europeAlliance)
    }
  };
}

export function hasMeaningfulCorporationProgress(state) {
  const homeLevels = Object.values(state?.corporationHomeDevelopment || {}).reduce((sum, value) => sum + Number(value || 0), 0);
  const europeLevels = Object.values(state?.corporationEuropeDevelopment || {}).reduce((sum, value) => sum + Number(value || 0), 0);
  return Boolean(state?.corporateProject)
    || Boolean(state?.corporationProducts?.codeCloud)
    || Number(state?.corporationEuropeCampaignsWon || 0) > 0
    || homeLevels > 0
    || europeLevels > 0
    || (state?.corporationAssets || []).length > 0;
}

export function dealGenerationContext(state) {
  const effects = state?.corporationDeals?.temporaryEffects || [];
  return {
    activated: Boolean(state?.corporationDeals?.activated),
    hasCodeCloud: Boolean(state?.corporationProducts?.codeCloud),
    europeCampaignsWon: Number(state?.corporationEuropeCampaignsWon || 0),
    codeCloudGrace: Number(state?.corporationDeals?.eligibilityGrace?.codeCloud || 0),
    europeAllianceGrace: Number(state?.corporationDeals?.eligibilityGrace?.europeAlliance || 0),
    northAmericaUnlocked: Boolean(state?.corporationNorthAmericaUnlocked),
    activeEffectTypes: new Set(effects.filter(effect => Number(effect.remainingDuration || 0) > 0).map(effect => effect.type)),
    acquisitionCooldown: Number(state?.corporationDeals?.acquisitionCooldown || 0),
    acquisitionInFlight: Boolean(state?.corporationDeals?.runningDeals?.some(deal => deal.templateId === 'saas_acquisition')),
    acquiredSaasIds: new Set((state?.corporationAssets || []).map(asset => asset.companyId)),
    enterpriseDealMultiplier: getCodeCloudEnterpriseDealMultiplier(state?.corporationProducts?.codeCloud),
    money: Number(state?.money || 0)
  };
}

export function affordableSaasCompanies(context) {
  return SAAS_COMPANIES.filter(company => !context.acquiredSaasIds?.has(company.id) && Number(context.money || 0) >= company.price);
}

export function canSpawnDealTemplate(templateOrId, context) {
  const template = typeof templateOrId === 'string' ? DEAL_TEMPLATES[templateOrId] : templateOrId;
  if (!template || !context?.activated) return false;
  if (template.prerequisite === 'code_cloud' && !context.hasCodeCloud) return false;
  if (template.prerequisite === 'europe' && context.europeCampaignsWon < 1) return false;
  if (template.prerequisite === 'code_cloud' && context.codeCloudGrace > 0) return false;
  if (template.id === 'europe_alliance' && context.europeAllianceGrace > 0) return false;
  if (template.id === 'code_cloud_license' && context.activeEffectTypes?.has(DEAL_EFFECT_TYPES.exclusiveLicense)) return false;
  if (template.id === 'code_cloud_integration' && context.activeEffectTypes?.has(DEAL_EFFECT_TYPES.integration)) return false;
  if (template.id === 'europe_alliance' && context.activeEffectTypes?.has(DEAL_EFFECT_TYPES.europeAlliance)) return false;
  if (template.id === 'white_label' && context.activeEffectTypes?.has(DEAL_EFFECT_TYPES.whiteLabel)) return false;
  if (template.prerequisite === 'acquisition') {
    if (!context.hasCodeCloud || context.europeCampaignsWon < 1 || context.acquisitionCooldown > 0 || context.acquisitionInFlight) return false;
    return affordableSaasCompanies(context).length > 0;
  }
  return true;
}

export function availableDealTemplates(context, dealsState, firstOffer = false) {
  const pendingIds = new Set((dealsState?.pendingOffers || []).map(offer => offer.templateId));
  const recentIds = new Set((dealsState?.recentTemplateIds || []).slice(-2));
  const pool = firstOffer ? FIRST_DEAL_TEMPLATE_IDS.map(id => DEAL_TEMPLATES[id]) : Object.values(DEAL_TEMPLATES);
  return pool.filter(template => !pendingIds.has(template.id) && !recentIds.has(template.id) && canSpawnDealTemplate(template, context));
}

export function weightedDealTemplate(candidates, rng = Math.random) {
  if (!candidates.length) return null;
  const total = candidates.reduce((sum, item) => sum + item.weight, 0);
  let value = Math.max(0, Math.min(.999999, Number(rng()) || 0)) * total;
  for (const candidate of candidates) {
    value -= candidate.weight;
    if (value < 0) return candidate;
  }
  return candidates[candidates.length - 1];
}

export function snapshotDealOptions(template, tier, saasCompany = null, enterpriseMultiplier = 1) {
  if (template.id === 'saas_acquisition') {
    return [{ id: 'acquire', label: `Приобрести ${saasCompany.name}`, cost: saasCompany.price, asset: clone(saasCompany) }];
  }
  return template.options.map(option => {
    const appliesEnterpriseBonus = Number(enterpriseMultiplier) > 1 && isEnterpriseDealPayoutEligible(template.id, option.id) && Number(option.payout || 0) > 0;
    const payoutMultiplier = appliesEnterpriseBonus ? Number(enterpriseMultiplier) : 1;
    return {
      ...clone(option),
      cost: option.cost == null ? 0 : option.tierCost ? scaleDealCash(option.cost, tier) : option.cost,
      payout: option.payout == null ? 0 : option.tierPayout ? scaleDealCash(option.payout * payoutMultiplier, tier) : scaleDealCash(option.payout * payoutMultiplier, 1),
      flatIncome: option.flatIncome == null ? 0 : option.tierFlatIncome ? scaleDealIncome(option.flatIncome, tier) : option.flatIncome,
      enterpriseBonus: appliesEnterpriseBonus ? Math.round((payoutMultiplier - 1) * 100) : 0
    };
  });
}

export function createCorporationDealOffer(state, rng = Math.random) {
  const deals = state.corporationDeals;
  const context = dealGenerationContext(state);
  const firstOffer = !deals.firstOfferSpawned;
  let candidates = availableDealTemplates(context, deals, firstOffer);
  if (!candidates.length) return null;
  const pendingCategories = new Set(deals.pendingOffers.map(offer => offer.category));
  const diverse = candidates.filter(template => !pendingCategories.has(template.category));
  if (diverse.length) candidates = diverse;
  const template = weightedDealTemplate(candidates, rng);
  const tier = getCorporationDealTier(context);
  let saasCompany = null;
  if (template.id === 'saas_acquisition') {
    const available = affordableSaasCompanies(context);
    saasCompany = available[randomIndex(available.length, rng)];
  }
  const counterpartPool = template.counterpartPool === 'saas' ? [saasCompany.name] : DEAL_COUNTERPARTIES[template.counterpartPool];
  const counterpart = counterpartPool[randomIndex(counterpartPool.length, rng)];
  const id = `deal-${deals.nextDealId++}`;
  return {
    id,
    templateId: template.id,
    title: template.title,
    shortTitle: template.shortTitle,
    category: template.category,
    icon: template.icon,
    counterpart,
    description: template.id === 'saas_acquisition' ? saasCompany.description : template.description,
    tier,
    instant: Boolean(template.instant),
    offerDuration: template.offerDuration,
    remainingLifetime: template.offerDuration,
    executionDuration: template.executionDuration,
    options: snapshotDealOptions(template, tier, saasCompany, context.enterpriseDealMultiplier),
    saasCompany: saasCompany ? clone(saasCompany) : null,
    status: 'pending'
  };
}

export function isDealEffectActive(dealsState, type) {
  return Boolean(dealsState?.temporaryEffects?.some(effect => effect.type === type && Number(effect.remainingDuration || 0) > 0));
}

export function dealSourceModifier(dealsState, target) {
  return (dealsState?.temporaryEffects || [])
    .filter(effect => effect.target === target && Number(effect.remainingDuration || 0) > 0)
    .reduce((sum, effect) => sum + Number(effect.modifier || 0), 0);
}

export function dealFlatIncome(dealsState) {
  return (dealsState?.temporaryEffects || [])
    .filter(effect => Number(effect.remainingDuration || 0) > 0)
    .reduce((sum, effect) => sum + Number(effect.flatIncome || 0), 0);
}
