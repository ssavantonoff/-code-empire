// Display names only. Canonical keys, prices and rules stay in northAmericaRules.
export const NORTH_AMERICA_SEGMENT_LABELS = {
  enterprise: 'Компании', consumer: 'Аудитория', ecosystem: 'Партнёрства'
};
export const NORTH_AMERICA_STRATEGY_LABELS = {
  enterprise: 'Фокус на компаниях', consumer: 'Фокус на аудитории', ecosystem: 'Фокус на партнёрствах'
};
const STATUS_LABELS = {
  'Market Entry': 'Старт', Foothold: 'Закрепление', Established: 'Сильные позиции',
  'Major Player': 'Крупный игрок', 'Market Leader': 'Лидер рынка', 'Fully Developed': 'Полное освоение'
};
export const northAmericaStatusLabel = status => STATUS_LABELS[status] || status;
const CARD_LABELS = {
  corporate_tender: 'Крупный контракт', cloud_migration: 'Облачный контракт',
  nationwide_launch: 'Массовый запуск', promotion_campaign: 'Рекламная кампания',
  platform_partnership: 'Партнёрство с платформой', developer_network: 'Сообщество разработчиков',
  corporate_ecosystem: 'Совместный проект', consumer_platform: 'Партнёрская акция', counteroffer: 'Контрпредложение'
};
const MAJOR_LABELS = { enterprise: 'Очень крупный контракт', consumer: 'Большой запуск', ecosystem: 'Крупное партнёрство' };
export const northAmericaCardLabel = card => card.templateId === 'major_opportunity'
  ? MAJOR_LABELS[Object.keys(card.rewards)[0]] : CARD_LABELS[card.templateId];
