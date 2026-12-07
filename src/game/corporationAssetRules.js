export const CODE_CLOUD_ASSET_ID = 'code-cloud';

export const CODE_CLOUD_DEVELOPMENT = {
  infrastructure: {
    id: 'infrastructure', stage: 1, specialization: null,
    name: 'Масштабирование инфраструктуры', description: 'Расширение вычислительных мощностей продукта.',
    price: 10_000_000, duration: 45, incomeMultiplier: 1.30, valueIncrement: 9_000_000
  },
  enterprise2: {
    id: 'enterprise-2', stage: 2, specialization: 'enterprise',
    name: 'Корпоративный сегмент', description: 'Развитие продукта для крупных корпоративных клиентов.',
    price: 15_000_000, duration: 60, incomeMultiplier: 1.65, valueIncrement: 14_000_000
  },
  enterprise3: {
    id: 'enterprise-3', stage: 3, specialization: 'enterprise',
    name: 'Enterprise-платформа', description: 'Финальная корпоративная платформа Code Cloud.',
    price: 24_000_000, duration: 80, incomeMultiplier: 2.00, valueIncrement: 22_000_000
  },
  scale2: {
    id: 'scale-2', stage: 2, specialization: 'scale',
    name: 'Расширение аудитории', description: 'Масштабирование продукта для широкой аудитории.',
    price: 15_000_000, duration: 60, incomeMultiplier: 1.70, valueIncrement: 12_000_000
  },
  scale3: {
    id: 'scale-3', stage: 3, specialization: 'scale',
    name: 'Массовая экосистема', description: 'Финальная экосистема с максимальным гарантированным cashflow.',
    price: 22_000_000, duration: 75, incomeMultiplier: 2.05, valueIncrement: 18_000_000
  }
};

export const SAAS_ASSET_DEVELOPMENT = {
  dataflow: {
    id: 'dataflow', name: 'DataFlow', segment: 'Analytics', description: 'Корпоративная аналитика данных.', acquisitionPrice: 8_000_000,
    levels: [
      { level: 0, assetValue: 9_000_000, passiveIncome: 3_000 },
      { id: 'dataflow-1', level: 1, name: 'Масштабирование аналитики', description: 'Расширение аналитических мощностей сервиса.', price: 6_000_000, duration: 40, assetValue: 14_000_000, passiveIncome: 4_100 },
      { id: 'dataflow-2', level: 2, name: 'Enterprise Analytics', description: 'Корпоративная аналитическая платформа.', price: 10_000_000, duration: 55, assetValue: 22_000_000, passiveIncome: 5_700 }
    ]
  },
  ticketloop: {
    id: 'ticketloop', name: 'TicketLoop', segment: 'Support', description: 'SaaS для клиентской поддержки.', acquisitionPrice: 7_200_000,
    levels: [
      { level: 0, assetValue: 8_100_000, passiveIncome: 2_600 },
      { id: 'ticketloop-1', level: 1, name: 'Автоматизация поддержки', description: 'Автоматизация процессов клиентской поддержки.', price: 5_500_000, duration: 35, assetValue: 12_500_000, passiveIncome: 3_600 },
      { id: 'ticketloop-2', level: 2, name: 'Корпоративные SLA', description: 'Поддержка корпоративных соглашений об уровне сервиса.', price: 9_000_000, duration: 50, assetValue: 19_500_000, passiveIncome: 5_100 }
    ]
  },
  deploymate: {
    id: 'deploymate', name: 'DeployMate', segment: 'DevOps', description: 'Автоматизация развёртывания программного обеспечения.', acquisitionPrice: 8_800_000,
    levels: [
      { level: 0, assetValue: 10_000_000, passiveIncome: 3_300 },
      { id: 'deploymate-1', level: 1, name: 'Расширение инфраструктуры', description: 'Увеличение инфраструктурных мощностей DevOps-сервиса.', price: 6_500_000, duration: 40, assetValue: 15_500_000, passiveIncome: 4_500 },
      { id: 'deploymate-2', level: 2, name: 'Enterprise DevOps', description: 'Корпоративная платформа автоматизации развёртывания.', price: 11_000_000, duration: 55, assetValue: 24_000_000, passiveIncome: 6_200 }
    ]
  },
  invoicepilot: {
    id: 'invoicepilot', name: 'InvoicePilot', segment: 'Billing', description: 'Подписки и корпоративный биллинг.', acquisitionPrice: 7_800_000,
    levels: [
      { level: 0, assetValue: 8_800_000, passiveIncome: 2_900 },
      { id: 'invoicepilot-1', level: 1, name: 'Расширение биллинга', description: 'Масштабирование платёжной инфраструктуры.', price: 6_000_000, duration: 40, assetValue: 13_500_000, passiveIncome: 4_000 },
      { id: 'invoicepilot-2', level: 2, name: 'Корпоративные платежи', description: 'Платёжная платформа для корпоративных клиентов.', price: 10_000_000, duration: 55, assetValue: 21_500_000, passiveIncome: 5_600 }
    ]
  }
};

const CODE_CLOUD_BY_ID = Object.fromEntries(Object.values(CODE_CLOUD_DEVELOPMENT).map(rule => [rule.id, rule]));
const SPECIALIZATIONS = new Set(['enterprise', 'scale']);

const normalizedLevel = (value, max) => Math.max(0, Math.min(max, Math.floor(Number(value) || 0)));
const clone = value => value == null ? null : JSON.parse(JSON.stringify(value));

export function normalizeRunningAssetUpgrade(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id || !raw.upgradeId) return null;
  const duration = Math.max(0, Number(raw.duration || 0));
  const remainingTime = Math.max(0, Math.min(duration, Number(raw.remainingTime ?? duration) || 0));
  return { ...clone(raw), duration, remainingTime, targetLevel: Math.max(1, Math.floor(Number(raw.targetLevel) || 1)) };
}

export function normalizeCodeCloudAssetState(product) {
  if (!product || typeof product !== 'object') return product;
  product.developmentStage = normalizedLevel(product.developmentStage, 3);
  product.specialization = SPECIALIZATIONS.has(product.specialization) ? product.specialization : null;
  if (product.developmentStage === 0) product.specialization = null;
  product.runningUpgrade = normalizeRunningAssetUpgrade(product.runningUpgrade);
  return product;
}

export function normalizeSaasAssetState(asset) {
  if (!asset || typeof asset !== 'object') return asset;
  asset.upgradeLevel = normalizedLevel(asset.upgradeLevel, 2);
  asset.runningUpgrade = normalizeRunningAssetUpgrade(asset.runningUpgrade);
  return asset;
}

export function getCodeCloudUpgrade(upgradeId) {
  return CODE_CLOUD_BY_ID[upgradeId] || null;
}

export function getCodeCloudIncomeMultiplier(stage, specialization) {
  const currentStage = normalizedLevel(stage, 3);
  if (currentStage <= 0) return 1;
  if (currentStage === 1) return CODE_CLOUD_DEVELOPMENT.infrastructure.incomeMultiplier;
  const branch = specialization === 'enterprise' ? 'enterprise' : specialization === 'scale' ? 'scale' : null;
  if (!branch) return CODE_CLOUD_DEVELOPMENT.infrastructure.incomeMultiplier;
  return CODE_CLOUD_DEVELOPMENT[`${branch}${currentStage}`].incomeMultiplier;
}

export function getCodeCloudPermanentIncome(product, stage = product?.developmentStage, specialization = product?.specialization) {
  return Math.round(Number(product?.incomePerSecond || 0) * getCodeCloudIncomeMultiplier(stage, specialization));
}

export function getCodeCloudAssetValue(product, stage = product?.developmentStage, specialization = product?.specialization) {
  const currentStage = normalizedLevel(stage, 3);
  let value = Number(product?.productValue || 0);
  if (currentStage >= 1) value += CODE_CLOUD_DEVELOPMENT.infrastructure.valueIncrement;
  if (currentStage >= 2 && SPECIALIZATIONS.has(specialization)) value += CODE_CLOUD_DEVELOPMENT[`${specialization}2`].valueIncrement;
  if (currentStage >= 3 && SPECIALIZATIONS.has(specialization)) value += CODE_CLOUD_DEVELOPMENT[`${specialization}3`].valueIncrement;
  return value;
}

export function getCodeCloudAvailableUpgrades(product) {
  if (!product) return [];
  const stage = normalizedLevel(product.developmentStage, 3);
  if (stage === 0) return [CODE_CLOUD_DEVELOPMENT.infrastructure];
  if (stage === 1 && !product.specialization) return [CODE_CLOUD_DEVELOPMENT.enterprise2, CODE_CLOUD_DEVELOPMENT.scale2];
  if (stage === 1 && product.specialization) return [CODE_CLOUD_DEVELOPMENT[`${product.specialization}2`]];
  if (stage === 2 && SPECIALIZATIONS.has(product.specialization)) return [CODE_CLOUD_DEVELOPMENT[`${product.specialization}3`]];
  return [];
}

export function canStartCodeCloudUpgrade(product, upgradeId) {
  if (!product || product.runningUpgrade) return false;
  return getCodeCloudAvailableUpgrades(product).some(rule => rule.id === upgradeId);
}

export function getCodeCloudEnterpriseDealMultiplier(product) {
  if (product?.specialization !== 'enterprise') return 1;
  const stage = normalizedLevel(product.developmentStage, 3);
  return stage >= 3 ? 1.20 : stage >= 2 ? 1.10 : 1;
}

export function isEnterpriseDealPayoutEligible(templateId, optionId) {
  return templateId === 'corporate_client' && optionId === 'fixed'
    || templateId === 'strategic_partnership' && ['commercial', 'public'].includes(optionId)
    || templateId === 'code_cloud_license' && ['nonexclusive', 'exclusive'].includes(optionId);
}

export function getSaasAssetRule(companyId) {
  return SAAS_ASSET_DEVELOPMENT[companyId] || null;
}

export function getSaasAssetLevel(asset, level = asset?.upgradeLevel) {
  const rule = getSaasAssetRule(asset?.companyId);
  return rule?.levels[normalizedLevel(level, 2)] || null;
}

export function getSaasAssetValue(asset, level = asset?.upgradeLevel) {
  return Number(getSaasAssetLevel(asset, level)?.assetValue ?? asset?.assetValue ?? 0);
}

export function getSaasAssetIncome(asset, level = asset?.upgradeLevel) {
  return Number(getSaasAssetLevel(asset, level)?.passiveIncome ?? asset?.passiveIncome ?? 0);
}

export function getSaasNextUpgrade(asset) {
  const rule = getSaasAssetRule(asset?.companyId);
  if (!rule) return null;
  return rule.levels[normalizedLevel(asset?.upgradeLevel, 2) + 1] || null;
}

export function canStartSaasUpgrade(asset, upgradeId) {
  return Boolean(asset && !asset.runningUpgrade && getSaasNextUpgrade(asset)?.id === upgradeId);
}
