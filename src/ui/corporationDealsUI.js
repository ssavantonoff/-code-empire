import { DEAL_CATEGORIES, DEAL_EFFECT_TYPES } from '../game/corporationDealRules.js';
import { PROJECT_STRATEGIES } from '../game/corporateProjectRules.js';

export function bindCorporationDealsUI(state) {
  const shell = document.querySelector('.game-shell');
  const notice = document.createElement('div');
  notice.className = 'corp-deal-notice hidden';
  shell?.appendChild(notice);

  const style = document.createElement('style');
  style.textContent = `
    .corp-deals-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.corp-deals-count{padding:7px 10px;border:1px solid rgba(110,182,234,.2);border-radius:10px;background:rgba(48,117,169,.1);color:#a8cce7;font-size:11px;font-weight:900;white-space:nowrap}
    .corp-deals-empty{padding:30px 18px;text-align:center;border:1px dashed rgba(132,180,220,.16);border-radius:17px;color:#88a0b5}.corp-deals-empty b{display:block;margin-bottom:7px;color:#c9d9e7}.corp-deals-section{margin-top:20px}.corp-deals-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}.corp-deals-section-head h2{margin:0;font-size:17px}.corp-deals-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
    .corp-deal-card{padding:15px;border:1px solid rgba(132,180,220,.16);border-radius:16px;background:rgba(255,255,255,.028);box-shadow:0 14px 32px rgba(0,0,0,.16)}.corp-deal-card-head{display:flex;justify-content:space-between;gap:10px}.corp-deal-card h3{margin:4px 0 0;font-size:16px}.corp-deal-company{color:#8da6bc;font-size:10px}.corp-deal-category{display:inline-flex;align-items:center;gap:4px;height:max-content;padding:5px 8px;border-radius:9px;font-size:9px;font-weight:900;text-transform:uppercase}.corp-deal-category.contracts{color:#90caff;background:rgba(61,137,205,.14)}.corp-deal-category.technology{color:#c6a3ff;background:rgba(131,78,190,.14)}.corp-deal-category.investments{color:#ffd384;background:rgba(194,135,38,.14)}.corp-deal-category.regional{color:#8fe0aa;background:rgba(55,155,93,.14)}
    .corp-deal-card-meta{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0}.corp-deal-card-meta div{padding:8px 9px;border-radius:10px;background:rgba(255,255,255,.03)}.corp-deal-card-meta small{display:block;color:#8199ae;font-size:9px}.corp-deal-card-meta b{display:block;margin-top:3px;font-size:11px}.corp-deal-timer{color:#8dd1ff}.corp-deal-timer.urgent{color:#ff9a82;animation:corp-deal-pulse .75s ease-in-out infinite alternate}.corp-deal-details{width:100%;padding:9px 11px;font-weight:900}.corp-deal-running{grid-column:1/-1}.corp-deal-progress{height:7px;overflow:hidden;border-radius:8px;background:rgba(255,255,255,.07);margin:11px 0 6px}.corp-deal-progress i{display:block;height:100%;background:linear-gradient(90deg,#438bd1,#67c5ef);transition:width .2s linear}.corp-deal-running-foot{display:flex;justify-content:space-between;color:#8fa8bc;font-size:10px}
    .corp-deal-effects{display:flex;flex-wrap:wrap;gap:7px;margin-top:14px}.corp-deal-effect{padding:7px 9px;border-radius:9px;background:rgba(91,170,225,.08);color:#a9c8dd;font-size:10px}.corp-history-toggle{padding:8px 11px}.corp-deal-history{display:grid;gap:7px}.corp-history-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.027)}.corp-history-row small{display:block;margin-top:3px;color:#849caf;font-size:9px}.corp-history-status{font-size:10px;font-weight:900}.corp-history-status.Completed{color:#72dc9a}.corp-history-status.Failed{color:#ff8e8e}.corp-history-status.Rejected,.corp-history-status.Expired{color:#a2b1bf}
    .corp-deal-modal-layer{position:absolute;z-index:38;inset:0;display:grid;place-items:center;padding:18px;background:rgba(2,10,18,.73);backdrop-filter:blur(7px)}.corp-deal-modal{position:relative;width:min(650px,100%);max-height:min(720px,94%);overflow:auto;padding:22px;border:1px solid rgba(118,190,239,.23);border-radius:20px;background:#0a1c2d;box-shadow:0 24px 75px rgba(0,0,0,.58)}.corp-deal-modal-close{position:absolute;right:14px;top:14px;width:34px;height:34px;padding:0}.corp-deal-modal h2{margin:5px 42px 7px 0}.corp-deal-modal>p{color:#9cb1c3;line-height:1.5}.corp-deal-modal-status{display:flex;justify-content:space-between;gap:10px;margin:13px 0;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,.035);font-size:11px}.corp-deal-options{display:grid;gap:9px;margin-top:14px}.corp-deal-option{padding:13px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.025)}.corp-deal-option h3{margin:0 0 7px;font-size:14px}.corp-deal-option p{margin:4px 0;color:#9bb0c2;font-size:11px}.corp-deal-option button{width:100%;margin-top:10px;padding:10px;font-weight:900}.corp-deal-reject{width:100%;margin-top:12px;padding:9px;background:rgba(255,111,111,.07);border-color:rgba(255,111,111,.2);color:#ffaaaa}.corp-deal-error{margin-top:10px;color:#ff9a8d;font-size:11px}.corp-deal-expired{padding:14px;border-radius:12px;background:rgba(255,119,92,.08);color:#ffb09f;text-align:center}
    .corp-deal-notice{position:absolute;z-index:65;left:50%;top:18px;transform:translateX(-50%);width:min(510px,calc(100% - 28px));padding:12px 14px;border:1px solid rgba(111,196,255,.28);border-radius:14px;background:rgba(7,24,39,.97);color:#e9f6ff;box-shadow:0 17px 45px rgba(0,0,0,.48);pointer-events:none}.corp-deal-notice.hidden{display:none}.corp-deal-notice b,.corp-deal-notice span{display:block}.corp-deal-notice span{margin-top:3px;color:#9fb6c8;font-size:11px}.corp-deal-notice button{pointer-events:auto;margin-top:8px;padding:7px 10px;font-size:10px}.corp-assets-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.corp-asset-card{padding:17px;border:1px solid rgba(104,199,150,.2);border-radius:17px;background:linear-gradient(135deg,rgba(47,135,90,.1),rgba(255,255,255,.022))}.corp-asset-card h3{margin:0 0 5px}.corp-asset-card p{color:#91a9bc;font-size:11px;line-height:1.45}.corp-asset-stats{display:grid;grid-template-columns:1fr 1fr;gap:7px}.corp-asset-stats div{padding:9px;border-radius:10px;background:rgba(255,255,255,.03)}.corp-asset-stats small{display:block;color:#829aad;font-size:9px}.corp-asset-stats b{display:block;margin-top:3px;font-size:11px}.corp-asset-active{margin-top:10px;color:#70db95;font-size:10px;font-weight:900}
    @keyframes corp-deal-pulse{to{opacity:.55}}@media(max-width:760px){.corp-deals-grid,.corp-assets-grid{grid-template-columns:1fr}.corp-deals-head{display:block}.corp-deals-count{display:inline-block;margin-top:8px}.corp-deal-modal{padding:18px}}
  `;
  document.head.appendChild(style);

  let selectedOfferId = null;
  let selectedOfferSnapshot = null;
  let historyOpen = false;
  let noticeTimer = null;
  let lastTick = performance.now();
  let lastSave = 0;
  let lastSignature = '';

  const screen = () => document.querySelector('#corporation-screen');
  const isDealsOpen = () => Boolean(screen()?.querySelector('[data-corporation-view="deals"]'));
  const isAssetsOpen = () => Boolean(screen()?.querySelector('[data-corporation-view="assets"]'));
  const fmt = value => Math.round(Number(value) || 0).toLocaleString('ru-RU');
  const formatTime = seconds => { const total = Math.max(0, Math.ceil(Number(seconds) || 0)); return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`; };
  const category = id => DEAL_CATEGORIES[id] || { label: id, icon: '•' };
  const statusLabels = { Completed: 'Завершено', Failed: 'Неудача', Rejected: 'Отказано', Expired: 'Истекло' };
  const effectLabels = {
    [DEAL_EFFECT_TYPES.clientRevenue]: 'Доход от корпоративного клиента',
    [DEAL_EFFECT_TYPES.exclusiveLicense]: 'Эксклюзивная лицензия Code Cloud',
    [DEAL_EFFECT_TYPES.integration]: 'Интеграция Code Cloud',
    [DEAL_EFFECT_TYPES.europeAlliance]: 'Европейский бизнес-альянс',
    [DEAL_EFFECT_TYPES.whiteLabel]: 'White-label Code Cloud'
  };

  function updateBadge() {
    const button = document.querySelector('.bottom-nav [data-tab="growth"]');
    const span = button?.querySelector('span');
    if (!button || !span || state.stage !== 'corporation') return;
    const count = state.corporationDeals.pendingOffers.length;
    const label = `Сделки${count ? ` · ${count}` : ''}`;
    span.textContent = label;
    button.dataset.dealsLabel = label;
  }

  function openDealsFromNotice() {
    if (shell?.classList.contains('cp-overlay-open')) return;
    document.querySelector('.bottom-nav [data-tab="growth"]')?.click();
  }

  function showNotice(title, text, allowOpen = false) {
    if (!notice) return;
    clearTimeout(noticeTimer);
    const canOpen = allowOpen && !shell?.classList.contains('cp-overlay-open');
    notice.innerHTML = `<b>${title}</b><span>${text}</span>${canOpen ? '<button data-deal-notice-open>Открыть сделки</button>' : ''}`;
    notice.classList.remove('hidden');
    notice.querySelector('[data-deal-notice-open]')?.addEventListener('click', openDealsFromNotice);
    noticeTimer = setTimeout(() => notice.classList.add('hidden'), 5500);
  }

  function optionBenefit(option) {
    const parts = [];
    if (option.payout) parts.push(`+${fmt(option.payout)} ₽`);
    if (option.flatIncome) parts.push(`+${fmt(option.flatIncome)} ₽/сек на ${formatTime(option.effectDuration)}`);
    if (option.modifier) parts.push(`${option.modifier > 0 ? '+' : '−'}${Math.abs(option.modifier * 100)}% к ${option.target === 'europe' ? 'доходу Европы' : 'доходу Code Cloud'} на ${formatTime(option.effectDuration)}`);
    if (option.reputation) parts.push(`+${option.reputation} Reputation`);
    if (option.asset) parts.push(`Asset ${option.asset.name} · +${fmt(option.asset.passiveIncome)} ₽/сек`);
    return parts.join(' · ') || 'Без денежной выплаты';
  }

  function offerSummary(offer) {
    const costs = offer.options.map(option => Number(option.cost || 0));
    const minCost = Math.min(...costs);
    const maxPayout = Math.max(...offer.options.map(option => Number(option.payout || 0)));
    const benefit = offer.saasCompany ? `SaaS · +${fmt(offer.saasCompany.passiveIncome)} ₽/сек` : maxPayout ? `Выплата до ${fmt(maxPayout)} ₽` : offer.options.some(option => option.modifier) ? 'Временный модификатор дохода' : 'Временный доход и Reputation';
    return { cost: minCost ? `от ${fmt(minCost)} ₽` : 'Без вложений', benefit };
  }

  function pendingCard(offer) {
    const info = offerSummary(offer), item = category(offer.category);
    return `<article class="corp-deal-card" data-deal-card="${offer.id}"><div class="corp-deal-card-head"><div><small class="corp-deal-company">${offer.counterpart}</small><h3>${offer.icon} ${offer.title}</h3></div><span class="corp-deal-category ${offer.category}">${item.icon} ${item.label}</span></div><div class="corp-deal-card-meta"><div><small>Стоимость</small><b>${info.cost}</b></div><div><small>Выгода</small><b>${info.benefit}</b></div><div><small>Условия</small><b>Tier ${offer.tier}</b></div><div><small>Предложение</small><b class="corp-deal-timer" data-deal-timer="${offer.id}">${formatTime(offer.remainingLifetime)}</b></div></div><button class="corp-deal-details" data-deal-details="${offer.id}">Подробнее</button></article>`;
  }

  function runningCard(deal) {
    const progress = deal.executionDuration ? Math.max(0, Math.min(100, (1 - deal.remainingExecution / deal.executionDuration) * 100)) : 100;
    const option = deal.options.find(item => item.id === deal.selectedOptionId);
    return `<article class="corp-deal-card corp-deal-running" data-running-deal="${deal.id}"><div class="corp-deal-card-head"><div><small class="corp-deal-company">${deal.counterpart}</small><h3>${deal.icon} ${deal.shortTitle}</h3></div><span class="corp-deal-category ${deal.category}">${category(deal.category).icon} ${category(deal.category).label}</span></div><p>${option?.label || 'Выполнение соглашения'}</p><div class="corp-deal-progress"><i data-running-progress="${deal.id}" style="width:${progress}%"></i></div><div class="corp-deal-running-foot"><span>Выполнение соглашения</span><b data-running-timer="${deal.id}">${formatTime(deal.remainingExecution)}</b></div></article>`;
  }

  function historyMarkup() {
    if (!historyOpen) return '';
    const records = [...state.corporationDeals.history].reverse();
    if (!records.length) return '<div class="corp-deals-empty"><b>История пока пуста</b>Завершённые, отклонённые и истёкшие предложения появятся здесь.</div>';
    return `<div class="corp-deal-history">${records.map(record => `<div class="corp-history-row"><div><b>${record.company} — ${record.title}</b><small>${record.selectedOption || 'Без выбранного варианта'}${record.cost ? ` · −${fmt(record.cost)} ₽` : ''}${record.reward?.cash ? ` → +${fmt(record.reward.cash)} ₽` : ''}</small></div><span class="corp-history-status ${record.status}">${statusLabels[record.status] || record.status}</span></div>`).join('')}</div>`;
  }

  function activeEffectsMarkup() {
    if (!state.corporationDeals.temporaryEffects.length) return '';
    return `<div class="corp-deal-effects">${state.corporationDeals.temporaryEffects.map(effect => `<span class="corp-deal-effect">${effectLabels[effect.type] || effect.type} · <b data-effect-timer="${effect.id}">${formatTime(effect.remainingDuration)}</b></span>`).join('')}</div>`;
  }

  function renderModal() {
    screen()?.querySelector('.corp-deal-modal-layer')?.remove();
    if (!selectedOfferId || !isDealsOpen()) return;
    const active = state.corporationDeals.pendingOffers.find(offer => offer.id === selectedOfferId);
    const offer = active || selectedOfferSnapshot;
    if (!offer) { selectedOfferId = null; selectedOfferSnapshot = null; return; }
    const expired = !active || active.remainingLifetime <= 0;
    const layer = document.createElement('div');
    layer.className = 'corp-deal-modal-layer';
    layer.innerHTML = `<div class="corp-deal-modal"><button class="corp-deal-modal-close" data-deal-modal-close>✕</button><small class="corp-deal-company">${offer.counterpart} · Tier ${offer.tier}</small><h2>${offer.icon} ${offer.title}</h2><p>${offer.description}</p><div class="corp-deal-modal-status"><span>${category(offer.category).icon} ${category(offer.category).label}</span><b class="corp-deal-timer ${offer.remainingLifetime <= 5 ? 'urgent' : ''}" data-deal-modal-timer>${expired ? 'Предложение истекло' : formatTime(offer.remainingLifetime)}</b></div>${expired ? '<div class="corp-deal-expired">Предложение истекло. Принять его больше нельзя.</div>' : `<div class="corp-deal-options">${offer.options.map(option => `<article class="corp-deal-option"><h3>${option.label}</h3><p>Стоимость: <b>${option.cost ? `${fmt(option.cost)} ₽` : 'без вложений'}</b></p><p>${optionBenefit(option)}</p>${option.risk ? `<p>Риск: <b>${option.risk}</b> · Потенциал: <b>${option.potential}</b></p>` : ''}<button data-deal-accept="${option.id}">Принять</button></article>`).join('')}</div><button class="corp-deal-reject" data-deal-reject>Отказаться</button><div class="corp-deal-error" data-deal-error></div>`}</div>`;
    screen().appendChild(layer);
  }

  function renderDeals() {
    const host = screen(); if (!host) return;
    const section = host.querySelector('.corp-section');
    const scrollTop = section?.scrollTop || 0;
    const deals = state.corporationDeals;
    host.innerHTML = `<section class="corp-section" data-corporation-view="deals"><div class="corp-section-shell"><div class="corp-deals-head"><div><div class="corp-section-kicker">Corporation · активная работа</div><h1>🏆 Сделки</h1><p class="corp-section-lead">Краткосрочные предложения, партнёрства и инвестиционные возможности.</p></div><span class="corp-deals-count">Предложения: ${deals.pendingOffers.length} / 3</span></div>${activeEffectsMarkup()}<div class="corp-deals-section"><div class="corp-deals-section-head"><h2>Предложения</h2></div>${deals.pendingOffers.length ? `<div class="corp-deals-grid">${deals.pendingOffers.map(pendingCard).join('')}</div>` : `<div class="corp-deals-empty"><b>${deals.activated ? 'Новых предложений пока нет' : 'Сделки ещё не активированы'}</b>${deals.activated ? 'Следующая возможность появится автоматически.' : 'Совершите первое значимое действие Corporation: запустите проект или кампанию либо купите улучшение.'}</div>`}</div>${deals.runningDeals.length ? `<div class="corp-deals-section"><div class="corp-deals-section-head"><h2>В процессе</h2></div><div class="corp-deals-grid">${deals.runningDeals.map(runningCard).join('')}</div></div>` : ''}<div class="corp-deals-section"><div class="corp-deals-section-head"><h2>История</h2><button class="corp-history-toggle" data-deal-history-toggle>${historyOpen ? 'Скрыть' : `Показать · ${deals.history.length}`}</button></div>${historyMarkup()}</div></div></section>`;
    host.querySelector('.corp-section').scrollTop = scrollTop;
    updateBadge();
    renderModal();
    lastSignature = signature();
  }

  function renderAssets() {
    const host = screen(); if (!host) return;
    const assets = state.corporationAssetRepresentations;
    const products = assets.filter(asset => asset.kind === 'product');
    const saas = assets.filter(asset => asset.kind === 'saas');
    const cards = assets.map(asset => {
      const strategy = asset.kind === 'product' ? PROJECT_STRATEGIES[asset.strategy]?.name : null;
      const details = asset.kind === 'product'
        ? `<div class="corp-asset-stats"><div><small>Стоимость</small><b>${fmt(asset.assetValue)} ₽</b></div><div><small>Базовый доход</small><b>+${fmt(asset.passiveIncome)} ₽/сек</b></div><div><small>Запуск</small><b>${asset.launchCategory}</b></div><div><small>Стратегия</small><b>${strategy || '—'}</b></div></div>`
        : `<div class="corp-asset-stats"><div><small>Стоимость</small><b>${fmt(asset.assetValue)} ₽</b></div><div><small>Доход</small><b>+${fmt(asset.passiveIncome)} ₽/сек</b></div></div>`;
      return `<article class="corp-asset-card ${asset.kind === 'product' ? 'corp-product-asset' : ''}"><h3>${asset.kind === 'product' ? '☁️' : '🏢'} ${asset.displayName}</h3><small>${asset.category}</small><p>${asset.description}</p>${details}<div class="corp-asset-active">● ${asset.status === 'active' || asset.acquired ? 'Активен' : asset.status}</div></article>`;
    }).join('');
    host.innerHTML = `<section class="corp-section" data-corporation-view="assets"><div class="corp-section-shell"><div class="corp-section-kicker">Corporation · собственность</div><h1>🏢 Активы</h1><p class="corp-section-lead">Собственные корпоративные продукты и приобретённые SaaS-компании.</p><div class="corp-summary"><div class="corp-summary-card"><small>Корпоративных продуктов</small><b>${products.length}</b></div><div class="corp-summary-card"><small>SaaS-компаний</small><b>${saas.length}</b></div><div class="corp-summary-card"><small>Стоимость портфеля</small><b>${fmt(assets.reduce((sum, asset) => sum + asset.assetValue, 0))} ₽</b></div><div class="corp-summary-card"><small>Доход SaaS-активов</small><b>+${fmt(state.corporationAssetIncomePerSecond)} ₽/сек</b></div></div>${cards ? `<div class="corp-assets-grid">${cards}</div>` : '<div class="corp-deals-empty"><b>Активов пока нет</b>После выпуска Code Cloud или приобретения SaaS-компании актив появится здесь.</div>'}</div></section>`;
    updateBadge();
    lastSignature = signature();
  }

  function signature() {
    const deals = state.corporationDeals;
    const codeCloud = state.corporationProducts?.codeCloud;
    return JSON.stringify({ pending: deals.pendingOffers.map(item => item.id), running: deals.runningDeals.map(item => item.id), effects: deals.temporaryEffects.map(item => item.id), history: deals.history.map(item => `${item.dealId}:${item.status}`), assets: state.corporationAssets.map(item => item.assetId), codeCloud: codeCloud ? [codeCloud.id, codeCloud.productValue, codeCloud.incomePerSecond, codeCloud.categoryName, codeCloud.strategy, codeCloud.status] : null, activated: deals.activated });
  }

  function updateDynamic() {
    updateBadge();
    for (const offer of state.corporationDeals.pendingOffers) {
      const timer = screen()?.querySelector(`[data-deal-timer="${offer.id}"]`);
      if (timer) { timer.textContent = formatTime(offer.remainingLifetime); timer.classList.toggle('urgent', offer.remainingLifetime <= 5); }
      if (offer.id === selectedOfferId) {
        offer.remainingLifetime <= 0 ? renderModal() : null;
        const modalTimer = screen()?.querySelector('[data-deal-modal-timer]');
        if (modalTimer) { modalTimer.textContent = formatTime(offer.remainingLifetime); modalTimer.classList.toggle('urgent', offer.remainingLifetime <= 5); }
      }
    }
    for (const deal of state.corporationDeals.runningDeals) {
      const timer = screen()?.querySelector(`[data-running-timer="${deal.id}"]`);
      const bar = screen()?.querySelector(`[data-running-progress="${deal.id}"]`);
      if (timer) timer.textContent = formatTime(deal.remainingExecution);
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, (1 - deal.remainingExecution / deal.executionDuration) * 100))}%`;
    }
    for (const effect of state.corporationDeals.temporaryEffects) {
      const timer = screen()?.querySelector(`[data-effect-timer="${effect.id}"]`);
      if (timer) timer.textContent = formatTime(effect.remainingDuration);
    }
  }

  function completionNotice(event) {
    const { deal, status, reward, asset } = event;
    if (asset) return showNotice(`${asset.displayName} приобретена`, `Новый SaaS-актив добавлен. +${fmt(asset.passiveIncome)} ₽/сек постоянного дохода.`);
    if (deal.templateId === 'startup_investment' && status === 'Failed') return showNotice('Инвестиция не оправдалась', `${deal.counterpart} не смогла выйти на следующий этап. Инвестиция потеряна.`);
    if (deal.templateId === 'startup_investment') return showNotice('Инвестиция оказалась успешной', `${deal.counterpart} выполнила план роста. Получено ${fmt(reward.cash)} ₽.`);
    showNotice('Сделка завершена', `${deal.counterpart}: ${reward.cash ? `получено ${fmt(reward.cash)} ₽.` : 'условия соглашения начали действовать.'}`);
  }

  function handleEvents(events) {
    for (const event of events) {
      if (event.type === 'offer-spawned') {
        if (!state.corporationDeals.onboardingShown) {
          state.markCorporationDealsOnboardingShown();
          showNotice('Сделки', 'Компании периодически предлагают ограниченные по времени возможности. Их можно принять, отклонить или позволить им истечь.', true);
        } else if (!isDealsOpen()) showNotice('Новое предложение о сделке', `${event.offer.counterpart} предлагает: ${event.offer.shortTitle}.`, true);
      } else if (event.type === 'offer-expired') showNotice('Предложение истекло', `${event.offer.counterpart} выбрала другого партнёра.`);
      else if (event.type === 'deal-completed') completionNotice(event);
    }
  }

  window.addEventListener('corporation-deals-open', renderDeals);
  window.addEventListener('corporation-assets-open', renderAssets);

  document.addEventListener('click', event => {
    if (state.stage !== 'corporation') return;
    const details = event.target.closest?.('[data-deal-details]');
    if (details) {
      selectedOfferId = details.dataset.dealDetails;
      const offer = state.corporationDeals.pendingOffers.find(item => item.id === selectedOfferId);
      if (!offer) { selectedOfferId = null; return; }
      selectedOfferSnapshot = JSON.parse(JSON.stringify(offer));
      renderModal();
      return;
    }
    if (event.target.closest?.('[data-deal-modal-close]')) { selectedOfferId = null; selectedOfferSnapshot = null; renderModal(); return; }
    if (event.target.closest?.('[data-deal-reject]')) {
      if (state.rejectCorporationDeal(selectedOfferId)) { selectedOfferId = null; selectedOfferSnapshot = null; renderDeals(); }
      return;
    }
    const accept = event.target.closest?.('[data-deal-accept]');
    if (accept) {
      const result = state.acceptCorporationDeal(selectedOfferId, accept.dataset.dealAccept);
      if (!result.ok) {
        const error = screen()?.querySelector('[data-deal-error]');
        if (error) error.textContent = result.error === 'money' ? 'Недостаточно средств' : result.error === 'expired' ? 'Предложение истекло' : result.error === 'effect-active' ? 'Такой эффект уже действует' : 'Условия сделки больше не выполнены';
      } else {
        if (result.completion) completionNotice(result.completion);
        selectedOfferId = null; selectedOfferSnapshot = null; renderDeals();
      }
      return;
    }
    if (event.target.closest?.('[data-deal-history-toggle]')) { historyOpen = !historyOpen; renderDeals(); }
  });

  state.addEventListener('change', () => {
    updateBadge();
    const next = signature();
    if (next === lastSignature) return;
    if (isDealsOpen()) renderDeals();
    else if (isAssetsOpen()) renderAssets();
    lastSignature = next;
  });

  setInterval(() => {
    const now = performance.now();
    const delta = (now - lastTick) / 1000;
    lastTick = now;
    const events = state.tickCorporationDeals(delta);
    handleEvents(events);
    updateDynamic();
    if (state.corporationDeals.activated && now - lastSave >= 1000) { lastSave = now; state.saveCorporationProgress(); }
  }, 250);

  window.addEventListener('stage-change', event => { lastTick = performance.now(); if (event.detail !== 'corporation') notice.classList.add('hidden'); else updateBadge(); });
  updateBadge();
}
