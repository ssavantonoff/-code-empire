import { EUROPE_CAMPAIGN_STRATEGIES, EUROPE_CAMPAIGN_OBJECTIVES, getEuropeCampaignForecast, getEuropeCampaignIncomePerSecond, resolveEuropeCampaign } from './corporationCampaignRules.js';

export const EUROPE_ENTRY_PRICE=5_000_000;
export const CAMPAIGN_DURATION=90_000;
const CHECKPOINT_WINDOWS=[[12_000,20_000],[28_000,40_000],[48_000,62_000],[70_000,83_000]];

const CAMPAIGN_EVENTS=[
  [
    {id:'press',icon:'📰',title:'Местная пресса заметила Code Empire',text:'Несколько крупных изданий готовы рассказать о выходе компании в Европу.',choices:[{label:'📣 Запустить PR · 700 000 ₽',cost:700_000,bonus:1.5,note:'PR усилил интерес к Code Empire.'},{label:'Пропустить',bonus:0,note:'Компания решила не тратиться на PR.'}]},
    {id:'reviews',icon:'⭐',title:'Первые покупатели оставляют хорошие отзывы',text:'Можно быстро использовать удачный момент и усилить эффект.',choices:[{label:'📣 Продвинуть отзывы · 500 000 ₽',cost:500_000,bonus:1.2,note:'Отзывы получили дополнительный охват.'},{label:'Пусть растёт само',bonus:.4,note:'Хорошие отзывы помогли без дополнительных затрат.'}]},
    {id:'local_ads',icon:'📺',title:'Освободилась крупная рекламная площадка',text:'Местная площадка предлагает короткое окно для большой кампании.',choices:[{label:'Купить размещение · 900 000 ₽',cost:900_000,bonus:1.8,note:'Реклама заметно усилила выход на рынок.'},{label:'Отказаться',bonus:0,note:'Code Empire сохранила деньги.'}]},
    {id:'demand',icon:'📈',title:'В регионе вырос спрос',text:'Покупатели активнее ищут новые предложения. Можно вложиться и забрать часть спроса.',choices:[{label:'⚡ Усилить запуск · 600 000 ₽',cost:600_000,bonus:1.4,note:'Компания воспользовалась ростом спроса.'},{label:'Работать по плану',bonus:.3,note:'Часть дополнительного спроса пришла сама.'}]}
  ],
  [
    {id:'nexora_price',icon:'⚔️',title:'Nexora снижает цены',text:'Главный конкурент пытается остановить рост Code Empire.',choices:[{label:'📣 Усилить рекламу · 1 500 000 ₽',cost:1_500_000,bonus:2.5,note:'Реклама помогла выдержать ценовую атаку.'},{label:'💰 Тоже снизить цены',bonus:1.5,income:.9,note:'Доля выросла быстрее, но доходность снизилась.'},{label:'Не реагировать',bonus:-1.5,note:'Nexora удержала часть покупателей.'}]},
    {id:'nexora_ads',icon:'📣',title:'Nexora запускает большую рекламу',text:'Конкурент резко увеличил своё присутствие в регионе.',choices:[{label:'Ответить кампанией · 1 200 000 ₽',cost:1_200_000,bonus:2,note:'Code Empire не уступила информационное поле.'},{label:'Сделать ставку на товар',bonus:.7,note:'Компания не вступила в рекламную гонку.'},{label:'Игнорировать',bonus:-1,note:'Реклама Nexora немного замедлила рост.'}]},
    {id:'nexora_offer',icon:'🎁',title:'Nexora запускает акцию для покупателей',text:'Скидки конкурента начали перетягивать внимание рынка.',choices:[{label:'Запустить свою акцию',bonus:1.6,income:.92,note:'Акция принесла долю ценой части доходности.'},{label:'Усилить качество · 800 000 ₽',cost:800_000,bonus:1.5,note:'Code Empire ответила качеством товара.'},{label:'Не менять план',bonus:-.7,note:'Часть покупателей выбрала предложение Nexora.'}]},
    {id:'nexora_client',icon:'🤝',title:'Nexora борется за крупного клиента',text:'Обе компании претендуют на заметного регионального покупателя.',choices:[{label:'Сделать сильное предложение · 1 000 000 ₽',cost:1_000_000,bonus:2.1,note:'Крупный клиент выбрал Code Empire.'},{label:'Не переплачивать',bonus:-.4,note:'Клиент достался конкуренту, но деньги сохранены.'}]}
  ],
  [
    {id:'partner',icon:'🤝',title:'Появился крупный местный партнёр',text:'Партнёр готов помочь Code Empire быстрее расширить присутствие.',choices:[{label:'Заключить соглашение · 1 300 000 ₽',cost:1_300_000,bonus:2.2,note:'Партнёрство заметно усилило финал кампании.'},{label:'Отказаться',bonus:0,note:'Компания продолжила выход самостоятельно.'}]},
    {id:'retailer',icon:'🏪',title:'Крупная сеть заинтересовалась Code Empire',text:'Сеть готова разместить предложение компании сразу в нескольких странах.',choices:[{label:'Подписать контракт · 1 600 000 ₽',cost:1_600_000,bonus:2.6,note:'Сеть дала Code Empire сильный рывок.'},{label:'Пока отказаться',bonus:0,note:'Компания решила не брать на себя дополнительные расходы.'}]},
    {id:'influencer',icon:'📱',title:'О компании начали говорить в соцсетях',text:'Внимание можно превратить в дополнительный рост прямо сейчас.',choices:[{label:'Поддержать волну · 650 000 ₽',cost:650_000,bonus:1.5,note:'Соцсети усилили узнаваемость Code Empire.'},{label:'Не вмешиваться',bonus:.4,note:'Органический интерес дал небольшой бонус.'}]},
    {id:'distribution',icon:'🚚',title:'Предложили выгодное расширение поставок',text:'Новый партнёр обещает быстрее охватить покупателей, но требует вложений.',choices:[{label:'Расширить охват · 1 100 000 ₽',cost:1_100_000,bonus:2,income:1.03,note:'Охват и будущая доходность немного выросли.'},{label:'Оставить всё как есть',bonus:0,note:'Кампания завершится по исходному плану.'}]}
  ],
  [
    {id:'final_push',icon:'🏁',title:'Финальный рывок кампании',text:'Команда предлагает вложить остаток ресурсов в последний рывок.',choices:[{label:'Усилить финал · 900 000 ₽',cost:900_000,bonus:1.8,note:'Финальный рывок заметно укрепил результат.'},{label:'Закрепить позиции',bonus:.5,note:'Команда осторожно закрепила полученные позиции.'},{label:'Рискнуть без вложений',bonus:-.8,note:'Рискованный финал ослабил итог кампании.'}]},
    {id:'final_capacity',icon:'🏭',title:'Мощностей не хватает перед запуском',text:'Спрос оказался выше прогноза, и нужно решить, как завершать кампанию.',choices:[{label:'Арендовать мощности · 1 100 000 ₽',cost:1_100_000,bonus:2,note:'Дополнительные мощности помогли выполнить обещания.'},{label:'Ограничить продажи',bonus:.2,income:1.04,note:'Продажи ограничены, зато доходность сохранена.'},{label:'Продолжить без изменений',bonus:-1.2,note:'Нехватка мощностей испортила часть результата.'}]},
    {id:'final_message',icon:'🎯',title:'Рынок ждёт финальное сообщение',text:'Последнее публичное решение определит, как покупатели запомнят кампанию.',choices:[{label:'Говорить о качестве',bonus:1.2,note:'Финальное сообщение усилило доверие к продукту.'},{label:'Объявить скидку',bonus:1.6,income:.94,note:'Скидка дала рост, но снизила доходность.'},{label:'Сохранить текущий курс',bonus:.3,note:'Компания завершила кампанию без резких шагов.'}]}
  ]
];

const VELTRIX_EVENTS=[
  {id:'veltrix_prices',icon:'🟣',title:'Veltrix обрушивает цены',text:'Новый конкурент пытается забрать массового покупателя короткой ценовой атакой.',choices:[{label:'Удержать цену качеством · 900 000 ₽',cost:900_000,bonus:1.7,note:'Code Empire удержала покупателей сильным товаром.'},{label:'Ответить скидкой',bonus:1.3,income:.93,note:'Скидка остановила Veltrix, но снизила доходность.'},{label:'Не реагировать',bonus:-1.2,note:'Veltrix забрала часть массового спроса.'}]},
  {id:'veltrix_influencers',icon:'🟣',title:'Veltrix захватывает соцсети',text:'Сеть местных авторов быстро наращивает узнаваемость конкурента.',choices:[{label:'Запустить точечную рекламу · 1 100 000 ₽',cost:1_100_000,bonus:2,note:'Точная реклама перехватила внимание аудитории.'},{label:'Уйти в бизнес-сегмент',bonus:.7,note:'Code Empire нашла менее шумную аудиторию.'},{label:'Сохранить план',bonus:-.8,note:'Veltrix получила дополнительный охват.'}]},
  {id:'veltrix_retail',icon:'🟣',title:'Veltrix договаривается с сетями',text:'Конкурент предлагает магазинам эксклюзивные условия.',choices:[{label:'Расширить дистрибуцию · 1 300 000 ₽',cost:1_300_000,bonus:2.2,note:'Code Empire сохранила доступ к крупным сетям.'},{label:'Сделать ставку на онлайн',bonus:1,note:'Онлайн-канал компенсировал давление сетей.'},{label:'Не вмешиваться',bonus:-1,note:'Veltrix усилила физическое присутствие.'}]},
  {id:'veltrix_copy',icon:'🟣',title:'Veltrix копирует популярную функцию',text:'Рынок сравнивает почти одинаковые предложения двух компаний.',choices:[{label:'Ускорить новую версию · 800 000 ₽',cost:800_000,bonus:1.8,note:'Новая версия снова выделила Code Empire.'},{label:'Подчеркнуть надёжность',bonus:.8,note:'Репутация товара помогла сохранить темп.'},{label:'Игнорировать',bonus:-.6,note:'Сходство предложений замедлило рост.'}]}
];


export function europeCampaignFactor(state) {
  return Math.max(.35, Math.min(1.15, 1 + (state.corporationEuropeProspects - 80) * .015 - (state.corporationEuropeCompetition - 70) * .015 - state.corporationEuropeSetback * .15));
}

const allEvents = [...CAMPAIGN_EVENTS.flat(), ...VELTRIX_EVENTS];
export function campaignEvent(id) { return allEvents.find(event => event.id === id) || null; }
function validAllocation(allocation) {
  const values = ['product', 'promotion', 'pricing'].map(key => allocation?.[key]);
  return values.every(value => Number.isInteger(value) && value >= 1 && value <= 8) && values.reduce((a,b) => a+b, 0) === 10;
}

export function createEuropeCampaign(state, plan, rng = Math.random) {
  const strategy = EUROPE_CAMPAIGN_STRATEGIES[plan?.strategyId];
  const objective = EUROPE_CAMPAIGN_OBJECTIVES[plan?.objectiveId];
  if (!Object.hasOwn(EUROPE_CAMPAIGN_STRATEGIES, plan?.strategyId) || !Object.hasOwn(EUROPE_CAMPAIGN_OBJECTIVES, plan?.objectiveId) || !validAllocation(plan.allocation)) return null;
  const allocation = { ...plan.allocation };
  const forecast = getEuropeCampaignForecast({ strategyId: plan.strategyId, objectiveId: plan.objectiveId, allocation, marketFactor: europeCampaignFactor(state), development: state.corporationEuropeDevelopment, veltrixRevealed: state.corporationEuropeCampaignsWon > 0 });
  const checkpoints = CHECKPOINT_WINDOWS.map(([from,to]) => Math.round(from + rng() * (to-from)));
  return { strategy: plan.strategyId, objective: plan.objectiveId, allocation, forecast,
    base: forecast.potentialGain, income: forecast.incomeMultiplier, successChance: forecast.chance,
    promotionMultiplier: 1 + state.corporationEuropeDevelopment.promotion * .06,
    elapsedMs: 0, bonus: 0, nextCheckpoint: 0, activeEventId: null, decisions: [], checkpoints, usedEventIds: [],
    mapActivity: null, mapNextAtMs: 8000 + rng()*6000, mapSequence: 0, mapLastId: -1, mapGameBag: [] };
}

export function restoreEuropeCampaign(raw) {
  if (raw == null) return null;
  const validNumber = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  if (!Object.hasOwn(EUROPE_CAMPAIGN_STRATEGIES, raw.strategy) || !Object.hasOwn(EUROPE_CAMPAIGN_OBJECTIVES, raw.objective)
    || !validAllocation(raw.allocation) || !validNumber(raw.elapsedMs, 0, CAMPAIGN_DURATION)
    || !validNumber(raw.base, .1, 18) || !validNumber(raw.income, .1, 3) || !validNumber(raw.successChance, 25, 88)
    || !validNumber(raw.promotionMultiplier, 1, 1.18 + Number.EPSILON) || !validNumber(raw.bonus, -20, 20)
    || !Array.isArray(raw.checkpoints) || raw.checkpoints.length !== 4
    || !raw.checkpoints.every((value,i) => validNumber(value, ...CHECKPOINT_WINDOWS[i]))
    || !Number.isInteger(raw.nextCheckpoint) || raw.nextCheckpoint < 0 || raw.nextCheckpoint > 4
    || !Array.isArray(raw.usedEventIds) || raw.usedEventIds.length !== raw.nextCheckpoint
    || new Set(raw.usedEventIds).size !== raw.usedEventIds.length || !raw.usedEventIds.every(id => campaignEvent(id))
    || !Array.isArray(raw.decisions) || raw.decisions.length !== raw.nextCheckpoint - (raw.activeEventId ? 1 : 0)
    || !raw.decisions.every((decision,i) => decision.eventId === raw.usedEventIds[i] && Number.isInteger(decision.choiceIndex) && campaignEvent(decision.eventId)?.choices[decision.choiceIndex])
    || (raw.activeEventId != null && raw.activeEventId !== raw.usedEventIds.at(-1))
    || !raw.forecast || !['Низкий','Средний','Высокий'].includes(raw.forecast.risk)) throw new Error('invalid');
  if (!validNumber(raw.mapNextAtMs, 0, CAMPAIGN_DURATION+14000) || !Number.isInteger(raw.mapSequence) || raw.mapSequence<0
    || !Number.isInteger(raw.mapLastId) || raw.mapLastId < -1 || raw.mapLastId > 18
    || !Array.isArray(raw.mapGameBag) || new Set(raw.mapGameBag).size !== raw.mapGameBag.length
    || !raw.mapGameBag.every(game => ['timing','targets','sequence','memory','route'].includes(game))
    || (raw.mapActivity != null && (!Number.isInteger(raw.mapActivity.id) || raw.mapActivity.id<0 || raw.mapActivity.id>18
      || !Number.isInteger(raw.mapActivity.spot) || raw.mapActivity.spot<0 || raw.mapActivity.spot>6 || raw.mapActivity.sequence !== raw.mapSequence))) throw new Error('invalid');
  return structuredClone(raw);
}

export function nextEuropeCampaignEvent(campaign, revealed, rng = Math.random) {
  if (!campaign || campaign.activeEventId || campaign.nextCheckpoint >= campaign.checkpoints.length) return false;
  const index = campaign.nextCheckpoint;
  const pool = revealed && index === 1 ? VELTRIX_EVENTS : CAMPAIGN_EVENTS[index];
  const event = pool[Math.floor(rng() * pool.length)] || pool[0];
  campaign.activeEventId = event.id;
  campaign.usedEventIds.push(event.id);
  campaign.nextCheckpoint++;
  return true;
}

export function applyEuropeCampaignChoice(campaign, eventId, index) {
  if (!campaign || campaign.activeEventId !== eventId) return false;
  const event = campaignEvent(eventId), choice = event?.choices[index];
  if (!choice) return false;
  const bonus = Number(choice.bonus || 0);
  // Promotion boosts positive decision effects here, never the accumulated total.
  campaign.bonus += bonus > 0 ? bonus * campaign.promotionMultiplier : bonus;
  if (choice.income) campaign.income *= choice.income;
  campaign.decisions.push({ eventId, choiceIndex: index });
  campaign.activeEventId = null;
  return true;
}

export function europeCampaignLog(campaign) {
  return campaign.decisions.map(({eventId,choiceIndex}) => {
    const event=campaignEvent(eventId);
    return `${event.icon} ${event.choices[choiceIndex].note}`;
  });
}

const round1 = n => Math.round(n * 10) / 10;
export function settleEuropeCampaign(state, campaign, forcedType = null, roll = Math.random()*100) {
  const log = europeCampaignLog(campaign);
  let bonus = campaign.bonus;
  if (campaign.activeEventId) {
    bonus -= 2;
    log.push(`${campaignEvent(campaign.activeEventId).icon} Решение не принято вовремя — рынок воспользовался паузой.`);
  }
  const outcome = resolveEuropeCampaign({ chance: campaign.successChance, decisionBonus: bonus, forcedType, roll });
  const beforeShare = state.corporationEuropeShare;
  state.corporationEuropeLastCampaignStrategy = campaign.strategy;
  const pressure = EUROPE_CAMPAIGN_STRATEGIES[campaign.strategy].pressure;
  let market = null;
  if (outcome.type === 'failure') {
    const loss = Math.min(beforeShare, Math.max(.5, round1(campaign.base*.18)));
    const incomePerShare = beforeShare > 0 ? state.corporationEuropeIncomePerSecond/beforeShare : 0;
    state.corporationEuropeShare = Math.max(0, round1(beforeShare-loss));
    state.corporationEuropeIncomePerSecond = Math.round(state.corporationEuropeShare*incomePerShare);
    state.corporationEuropeNexoraShare = round1(state.corporationEuropeNexoraShare + loss*pressure.nexora);
    state.corporationEuropeVeltrixShare = round1(state.corporationEuropeVeltrixShare + loss*pressure.veltrix);
    state.corporationEuropeOtherShare = round1(100-state.corporationEuropeShare-state.corporationEuropeNexoraShare-state.corporationEuropeVeltrixShare);
  } else {
    const rawGain = Math.min(60-beforeShare, round1(Math.max(.5, Math.min(18, (campaign.base + bonus)*outcome.gainMultiplier))));
    const factor = europeCampaignFactor(state);
    state.corporationEuropeShare = Math.min(60, round1(beforeShare + Math.max(1.5, round1(rawGain*factor))));
    const actualGain = round1(state.corporationEuropeShare-beforeShare);
    const before = { nexora:state.corporationEuropeNexoraShare, veltrix:state.corporationEuropeVeltrixShare, other:state.corporationEuropeOtherShare };
    const next = Object.fromEntries(Object.keys(before).map(key => [key, round1(Math.max(0,before[key]-actualGain*pressure[key]))]));
    next.other=round1(Math.max(0,next.other+round1(100-state.corporationEuropeShare)-round1(next.nexora+next.veltrix+next.other)));
    // At very uneven shares, take any remaining deficit from rivals with capacity.
    let excess=round1(next.nexora+next.veltrix+next.other+state.corporationEuropeShare-100);
    for(const key of ['nexora','veltrix','other']) {
      if(excess<=0) break;
      const reduction=Math.min(excess,next[key]); next[key]=round1(next[key]-reduction); excess=round1(excess-reduction);
    }
    state.corporationEuropeNexoraShare=next.nexora;state.corporationEuropeVeltrixShare=next.veltrix;state.corporationEuropeOtherShare=next.other;
    const losses=Object.fromEntries(Object.keys(before).map(key=>[key,round1(before[key]-next[key])]));
    state.corporationEuropeLastShareLosses=losses;
    const firstWin=state.corporationEuropeCampaignsWon===0;
    state.corporationEuropeCampaignsWon++;
    state.corporationEuropeIncomePerSecond=getEuropeCampaignIncomePerSecond(state.corporationEuropeCampaignsWon);
    market={rawGain,adjustedGain:actualGain,factor,losses,firstWin};
  }
  return { outcome, beforeShare, log, market };
}
