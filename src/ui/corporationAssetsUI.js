import { corpIcon } from './corporationIcons.js';
import { PROJECT_STRATEGIES } from '../game/corporateProjectRules.js';
import {
  CODE_CLOUD_ASSET_ID,
  CODE_CLOUD_DEVELOPMENT,
  getCodeCloudAssetValue,
  getCodeCloudPermanentIncome,
  getSaasAssetRule,
  getSaasNextUpgrade
} from '../game/corporationAssetRules.js';

export function bindCorporationAssetsUI(state) {
  const style = document.createElement('style');
  style.textContent = `
    .corp-assets-dashboard{display:grid;gap:22px}.corp-assets-summary{grid-template-columns:repeat(3,1fr)}.corp-assets-section-head{display:flex;align-items:end;justify-content:space-between;gap:12px;margin-bottom:10px}.corp-assets-section-head h2{margin:0;font-size:18px}.corp-assets-section-head small{color:#7890a5}.corp-assets-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.corp-asset-card{position:relative;padding:17px;border:1px solid rgba(104,199,150,.2);border-radius:17px;background:linear-gradient(135deg,rgba(47,135,90,.1),rgba(255,255,255,.022));box-shadow:0 15px 34px rgba(0,0,0,.18)}.corp-asset-card.corp-product-asset{grid-column:1/-1;border-color:rgba(103,179,239,.23);background:linear-gradient(135deg,rgba(44,112,168,.15),rgba(255,255,255,.025))}.corp-asset-card h3{margin:3px 0 4px;font-size:18px}.corp-asset-card>small{color:#83a0b8}.corp-asset-card>p{color:#91a9bc;font-size:11px;line-height:1.45}.corp-asset-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:12px}.corp-asset-stats div{padding:9px;border-radius:10px;background:rgba(255,255,255,.03)}.corp-asset-stats small{display:block;color:#829aad;font-size:9px}.corp-asset-stats b{display:block;margin-top:3px;font-size:11px}.corp-asset-card-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}.corp-asset-manage{padding:9px 13px;font-weight:900}.corp-asset-running-label{color:#75dca0;font-size:10px;font-weight:900}.corp-asset-mini-progress,.corp-asset-progress{overflow:hidden;border-radius:8px;background:rgba(255,255,255,.07)}.corp-asset-mini-progress{height:6px;margin-top:10px}.corp-asset-progress{height:9px;margin:13px 0 7px}.corp-asset-mini-progress i,.corp-asset-progress i{display:block;height:100%;background:linear-gradient(90deg,#4c91d7,#72d8bc);transition:width .3s linear}.corp-assets-empty{padding:20px;border:1px dashed rgba(132,180,220,.16);border-radius:15px;color:#88a0b5;font-size:12px}.corp-assets-empty b{display:block;margin-bottom:5px;color:#c9d9e7}
    .corp-asset-modal-layer{position:absolute;z-index:42;inset:0;display:grid;place-items:center;padding:18px;background:rgba(2,10,18,.76);backdrop-filter:blur(8px)}.corp-asset-modal{position:relative;width:min(800px,100%);max-height:min(760px,94%);overflow:auto;padding:23px;border:1px solid rgba(111,196,255,.23);border-radius:21px;background:#0a1c2d;box-shadow:0 25px 80px rgba(0,0,0,.6)}.corp-asset-modal-close{position:absolute;right:14px;top:14px;width:34px;height:34px;padding:0}.corp-asset-modal h2{margin:5px 45px 7px 0}.corp-asset-modal>p{color:#9ab0c2;font-size:12px;line-height:1.5}.corp-asset-modal-kicker{color:#7f9bb2;font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase}.corp-asset-management-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:15px 0}.corp-asset-management-stats>div{padding:11px;border-radius:12px;background:rgba(255,255,255,.035)}.corp-asset-management-stats small{display:block;color:#849db2;font-size:9px}.corp-asset-management-stats b{display:block;margin-top:4px;font-size:13px}.corp-asset-current-income{color:#77dba0}.corp-asset-note{padding:10px 12px;border-radius:11px;background:rgba(90,159,211,.08);color:#99b5ca;font-size:10px;line-height:1.5}.corp-asset-upgrade-title{margin:19px 0 10px;font-size:16px}.corp-asset-upgrade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.corp-asset-upgrade-card{padding:15px;border:1px solid rgba(118,190,239,.15);border-radius:15px;background:rgba(255,255,255,.025)}.corp-asset-upgrade-card.disabled{opacity:.48}.corp-asset-upgrade-card h3{margin:0 0 6px;font-size:15px}.corp-asset-upgrade-card p{min-height:34px;margin:0 0 10px;color:#8fa7ba;font-size:10px;line-height:1.45}.corp-asset-upgrade-meta{display:grid;grid-template-columns:1fr 1fr;gap:6px}.corp-asset-upgrade-meta div{padding:8px;border-radius:9px;background:rgba(255,255,255,.03)}.corp-asset-upgrade-meta small{display:block;color:#7892a8;font-size:8px}.corp-asset-upgrade-meta b{display:block;margin-top:3px;font-size:10px}.corp-asset-upgrade-card button{width:100%;margin-top:11px;padding:10px;font-weight:900}.corp-asset-branch-benefit{margin-top:9px;color:#76d7a0;font-size:10px}.corp-asset-running{padding:14px;border:1px solid rgba(92,193,145,.2);border-radius:14px;background:rgba(48,138,91,.08)}.corp-asset-running-head{display:flex;justify-content:space-between;gap:12px}.corp-asset-running-head b:last-child{color:#86d7ff}.corp-asset-complete{padding:22px;text-align:center;border:1px solid rgba(94,201,148,.18);border-radius:16px;background:rgba(49,139,92,.07)}.corp-asset-complete b{display:block;font-size:18px}.corp-asset-confirm{margin-top:16px;padding:18px;border:1px solid rgba(242,190,92,.2);border-radius:16px;background:rgba(151,104,28,.08)}.corp-asset-confirm h3{margin:0 0 7px}.corp-asset-confirm p{color:#aeb8c0;font-size:11px;line-height:1.5}.corp-asset-confirm-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:13px}.corp-asset-error{min-height:16px;margin-top:10px;color:#ff9d91;font-size:11px}
    @media(max-width:760px){.corp-assets-summary,.corp-asset-management-stats,.corp-asset-stats,.corp-asset-upgrade-grid{grid-template-columns:1fr}.corp-asset-card.corp-product-asset{grid-column:auto}.corp-assets-grid{grid-template-columns:1fr}.corp-asset-modal{padding:18px}}
  `;
  document.head.appendChild(style);

  let selectedAssetId = null;
  let confirmation = null;
  let lastSignature = '';

  const screen = () => document.querySelector('#corporation-screen');
  const isOpen = () => Boolean(screen()?.querySelector('[data-corporation-view="assets"]'));
  const fmt = value => Math.round(Number(value) || 0).toLocaleString('ru-RU');
  const formatTime = seconds => { const total = Math.max(0, Math.ceil(Number(seconds) || 0)); return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`; };
  const specializationName = value => value === 'enterprise' ? 'Enterprise' : value === 'scale' ? 'Масштабирование' : 'Не выбрана';
  const progress = running => running?.duration ? Math.max(0, Math.min(100, (1 - running.remainingTime / running.duration) * 100)) : 0;
  const assets = () => state.corporationAssetRepresentations;
  const selectedAsset = () => assets().find(asset => asset.id === selectedAssetId) || null;

  function runningMarkup(running) {
    return `<div class="corp-asset-running"><div class="corp-asset-running-head"><b>${running.name}</b><b data-asset-running-time="${running.id}">${formatTime(running.remainingTime)}</b></div><div class="corp-asset-progress"><i data-asset-running-progress="${running.id}" style="width:${progress(running)}%"></i></div><small>В разработке · текущие доход и стоимость сохраняются до завершения.</small></div>`;
  }

  function codeCloudUpgradeCard(product, rule, disabledReason = '') {
    const currentIncome = getCodeCloudPermanentIncome(product);
    const targetIncome = getCodeCloudPermanentIncome(product, rule.stage, rule.specialization || product.specialization);
    const currentValue = getCodeCloudAssetValue(product);
    const targetValue = getCodeCloudAssetValue(product, rule.stage, rule.specialization || product.specialization);
    const running = product.runningUpgrade?.upgradeId === rule.id ? product.runningUpgrade : null;
    const dealBonus = rule.specialization === 'enterprise' ? `<div class="corp-asset-branch-benefit">Corporate Deal cash bonus: +${rule.stage >= 3 ? 20 : 10}%</div>` : '';
    const blocked = disabledReason || product.runningUpgrade && !running ? 'Другое развитие уже выполняется' : '';
    return `<article class="corp-asset-upgrade-card ${blocked ? 'disabled' : ''}"><h3>${rule.name}</h3><p>${rule.description}</p><div class="corp-asset-upgrade-meta"><div><small>Инвестиции</small><b>${fmt(rule.price)} ₽</b></div><div><small>Время</small><b>${formatTime(rule.duration)}</b></div><div><small>Постоянный доход</small><b>${fmt(currentIncome)} → ${fmt(targetIncome)} ₽/сек</b></div><div><small>Стоимость</small><b>${fmt(currentValue)} → ${fmt(targetValue)} ₽</b></div></div>${dealBonus}${running ? runningMarkup(running) : `<button data-asset-upgrade="${rule.id}" data-asset-price="${rule.price}" data-asset-blocked="${blocked ? '1' : '0'}" ${blocked || state.money < rule.price ? 'disabled' : ''}>${blocked || 'Начать развитие'}</button>`}</article>`;
  }

  function codeCloudDevelopmentMarkup(product) {
    if (product.developmentStage >= 3) return `<div class="corp-asset-complete"><b>Code Cloud полностью развит</b><span>Специализация: ${specializationName(product.specialization)} · Развитие 3 / 3</span></div>`;
    if (product.developmentStage === 0) return `<h3 class="corp-asset-upgrade-title">Следующий этап</h3>${codeCloudUpgradeCard(product, CODE_CLOUD_DEVELOPMENT.infrastructure)}`;
    const enterpriseRule = product.developmentStage === 1 ? CODE_CLOUD_DEVELOPMENT.enterprise2 : CODE_CLOUD_DEVELOPMENT.enterprise3;
    const scaleRule = product.developmentStage === 1 ? CODE_CLOUD_DEVELOPMENT.scale2 : CODE_CLOUD_DEVELOPMENT.scale3;
    const hasSpecialization = Boolean(product.specialization);
    const heading = hasSpecialization ? `Специализация: ${specializationName(product.specialization)}` : 'Выберите направление развития Code Cloud';
    const note = hasSpecialization ? 'Выбранное направление является постоянным.' : 'Специализация является постоянной и не может быть изменена.';
    return `<h3 class="corp-asset-upgrade-title">${heading}</h3><div class="corp-asset-note">${note}</div><div class="corp-asset-upgrade-grid" style="margin-top:10px">${codeCloudUpgradeCard(product, enterpriseRule, hasSpecialization && product.specialization !== 'enterprise' ? 'Недоступно — выбрано Масштабирование' : '')}${codeCloudUpgradeCard(product, scaleRule, hasSpecialization && product.specialization !== 'scale' ? 'Недоступно — выбрана Enterprise' : '')}</div>`;
  }

  function codeCloudManagement(asset) {
    const product = state.corporationProducts.codeCloud;
    const strategy = PROJECT_STRATEGIES[asset.strategy]?.name || '—';
    const differs = asset.currentIncome !== asset.passiveIncome;
    return `<div class="corp-asset-modal-kicker">Корпоративный продукт</div><h2>${corpIcon('studio-cloud')} Code Cloud</h2><p>Временные Deal-бонусы не влияют на постоянное развитие продукта.</p><div class="corp-asset-management-stats"><div><small>Стратегия запуска</small><b>${strategy}</b></div><div><small>Результат запуска</small><b>${asset.launchCategory}</b></div><div><small>Asset Value</small><b>${fmt(asset.assetValue)} ₽</b></div><div><small>Launch Base Income</small><b>${fmt(asset.launchIncome)} ₽/сек</b></div><div><small>Постоянный доход</small><b data-asset-permanent-income>${fmt(asset.passiveIncome)} ₽/сек</b></div>${differs ? `<div><small>Текущий доход</small><b class="corp-asset-current-income" data-asset-current-income>${fmt(asset.currentIncome)} ₽/сек</b></div>` : ''}<div><small>Развитие</small><b>${asset.developmentStage} / 3</b></div><div><small>Специализация</small><b>${specializationName(asset.specialization)}</b></div></div>${codeCloudDevelopmentMarkup(product)}`;
  }

  function saasManagement(asset) {
    const source = state.corporationAssets.find(item => item.assetId === asset.id);
    const next = getSaasNextUpgrade(source);
    let development;
    if (asset.runningUpgrade) development = `<h3 class="corp-asset-upgrade-title">Текущее развитие</h3>${runningMarkup(asset.runningUpgrade)}`;
    else if (!next) development = '<div class="corp-asset-complete"><b>Актив полностью развит</b><span>Развитие 2 / 2</span></div>';
    else development = `<h3 class="corp-asset-upgrade-title">Следующий этап</h3><article class="corp-asset-upgrade-card"><h3>${next.name}</h3><p>${next.description}</p><div class="corp-asset-upgrade-meta"><div><small>Инвестиции</small><b>${fmt(next.price)} ₽</b></div><div><small>Время</small><b>${formatTime(next.duration)}</b></div><div><small>Доход</small><b>${fmt(asset.passiveIncome)} → ${fmt(next.passiveIncome)} ₽/сек</b></div><div><small>Стоимость</small><b>${fmt(asset.assetValue)} → ${fmt(next.assetValue)} ₽</b></div></div><button data-asset-upgrade="${next.id}" data-asset-price="${next.price}" ${state.money < next.price ? 'disabled' : ''}>Начать развитие</button></article>`;
    return `<div class="corp-asset-modal-kicker">SaaS · ${asset.segment}</div><h2>${corpIcon('corporate')} ${asset.displayName}</h2><p>${asset.description}</p><div class="corp-asset-management-stats"><div><small>Asset Value</small><b>${fmt(asset.assetValue)} ₽</b></div><div><small>Постоянный доход</small><b>${fmt(asset.passiveIncome)} ₽/сек</b></div><div><small>Развитие</small><b>${asset.upgradeLevel} / 2</b></div></div>${development}`;
  }

  function confirmationMarkup() {
    if (!confirmation) return '';
    const rule = Object.values(CODE_CLOUD_DEVELOPMENT).find(item => item.id === confirmation.upgradeId);
    if (!rule) return '';
    return `<div class="corp-asset-confirm"><h3>Выбрать ${specializationName(rule.specialization)}?</h3><p>После начала развития изменить специализацию Code Cloud будет невозможно.</p><div class="corp-asset-confirm-actions"><button data-asset-confirm-back>Назад</button><button data-asset-confirm-start="${rule.id}">Подтвердить</button></div></div>`;
  }

  function renderManagement(scrollTop = 0) {
    screen()?.querySelector('.corp-asset-modal-layer')?.remove();
    const asset = selectedAsset();
    if (!asset || !isOpen()) { selectedAssetId = null; confirmation = null; return; }
    const layer = document.createElement('div');
    layer.className = 'corp-asset-modal-layer';
    layer.innerHTML = `<div class="corp-asset-modal"><button class="corp-asset-modal-close" data-asset-close aria-label="Закрыть">${corpIcon('close')}</button>${asset.kind === 'product' ? codeCloudManagement(asset) : saasManagement(asset)}${confirmationMarkup()}<div class="corp-asset-error" data-asset-error></div></div>`;
    screen().appendChild(layer);
    layer.querySelector('.corp-asset-modal').scrollTop = scrollTop;
  }

  function cardMarkup(asset) {
    const running = asset.runningUpgrade;
    const development = asset.kind === 'product' ? `${asset.developmentStage} / 3` : `${asset.upgradeLevel} / 2`;
    const category = asset.kind === 'product' ? 'Корпоративный продукт' : `SaaS · ${asset.segment}`;
    const extra = asset.kind === 'product' ? `<div><small>Запуск</small><b>${asset.launchCategory}</b></div><div><small>Специализация</small><b>${specializationName(asset.specialization)}</b></div>` : '';
    return `<article class="corp-asset-card ${asset.kind === 'product' ? 'corp-product-asset' : ''}" data-asset-card="${asset.id}"><small>${category}</small><h3>${corpIcon(asset.kind === 'product' ? 'studio-cloud' : 'corporate')} ${asset.displayName}</h3><div class="corp-asset-stats"><div><small>Стоимость</small><b data-asset-card-value="${asset.id}">${fmt(asset.assetValue)} ₽</b></div><div><small>Постоянный доход</small><b data-asset-card-income="${asset.id}">+${fmt(asset.passiveIncome)} ₽/сек</b></div><div><small>Развитие</small><b>${development}</b></div>${extra}</div>${running ? `<div class="corp-asset-mini-progress"><i data-asset-running-progress="${running.id}" style="width:${progress(running)}%"></i></div>` : ''}<div class="corp-asset-card-foot"><span class="corp-asset-running-label">${running ? `Развитие · <b data-asset-running-time="${running.id}">${formatTime(running.remainingTime)}</b>` : asset.kind === 'product' && asset.developmentStage >= 3 || asset.kind === 'saas' && asset.upgradeLevel >= 2 ? corpIcon('check') + ' Полностью развит' : corpIcon('status-dot') + ' Активен'}</span><button class="corp-asset-manage" data-asset-manage="${asset.id}">Управлять</button></div></article>`;
  }

  function signature() {
    return JSON.stringify(assets().map(asset => [asset.id, asset.assetValue, asset.passiveIncome, asset.currentIncome, asset.developmentStage, asset.specialization, asset.upgradeLevel, asset.runningUpgrade?.id]));
  }

  function renderAssets() {
    const host = screen(); if (!host) return;
    const sectionScroll = host.querySelector('.corp-section')?.scrollTop || 0;
    const modalScroll = host.querySelector('.corp-asset-modal')?.scrollTop || 0;
    const all = assets();
    const products = all.filter(asset => asset.kind === 'product');
    const saas = all.filter(asset => asset.kind === 'saas');
    host.innerHTML = `<section class="corp-section" data-corporation-view="assets"><div class="corp-section-shell corp-assets-dashboard"><div><div class="corp-section-kicker">Corporation · собственность и инвестиции</div><h1>${corpIcon('corporate')} Активы Code Empire</h1><p class="corp-section-lead">Развивайте собственные продукты и приобретённые компании. Рынки и региональные улучшения остаются в Markets.</p><div class="corp-summary corp-assets-summary"><div class="corp-summary-card"><small>Общая стоимость активов</small><b data-assets-total-value>${fmt(state.corporationTotalAssetValue)} ₽</b></div><div class="corp-summary-card"><small>Постоянный доход активов</small><b data-assets-total-income>+${fmt(state.corporationPermanentAssetIncomePerSecond)} ₽/сек</b></div><div class="corp-summary-card"><small>В развитии</small><b data-assets-running-count>${state.corporationRunningAssetDevelopmentCount}</b></div></div></div><section><div class="corp-assets-section-head"><h2>Продукты компании</h2><small>${products.length}</small></div>${products.length ? `<div class="corp-assets-grid">${products.map(cardMarkup).join('')}</div>` : '<div class="corp-assets-empty"><b>Корпоративных продуктов пока нет</b>Выпущенный Code Cloud появится здесь.</div>'}</section><section><div class="corp-assets-section-head"><h2>Приобретённые компании</h2><small>${saas.length}</small></div>${saas.length ? `<div class="corp-assets-grid">${saas.map(cardMarkup).join('')}</div>` : '<div class="corp-assets-empty"><b>Приобретённых компаний пока нет</b>Новые компании можно приобрести через Deals.</div>'}</section></div></section>`;
    host.querySelector('.corp-section').scrollTop = sectionScroll;
    renderManagement(modalScroll);
    lastSignature = signature();
  }

  function updateDynamic() {
    if (!isOpen()) return;
    const totalValue = screen().querySelector('[data-assets-total-value]');
    const totalIncome = screen().querySelector('[data-assets-total-income]');
    const runningCount = screen().querySelector('[data-assets-running-count]');
    if (totalValue) totalValue.textContent = `${fmt(state.corporationTotalAssetValue)} ₽`;
    if (totalIncome) totalIncome.textContent = `+${fmt(state.corporationPermanentAssetIncomePerSecond)} ₽/сек`;
    if (runningCount) runningCount.textContent = state.corporationRunningAssetDevelopmentCount;
    for (const asset of assets()) {
      const income = screen().querySelector(`[data-asset-card-income="${asset.id}"]`);
      const value = screen().querySelector(`[data-asset-card-value="${asset.id}"]`);
      if (income) income.textContent = `+${fmt(asset.passiveIncome)} ₽/сек`;
      if (value) value.textContent = `${fmt(asset.assetValue)} ₽`;
      const running = asset.runningUpgrade;
      if (!running) continue;
      screen().querySelectorAll(`[data-asset-running-time="${running.id}"]`).forEach(element => { element.textContent = formatTime(running.remainingTime); });
      screen().querySelectorAll(`[data-asset-running-progress="${running.id}"]`).forEach(element => { element.style.width = `${progress(running)}%`; });
    }
    const current = state.corporationCodeCloudCurrentIncomePerSecond;
    const currentElement = screen().querySelector('[data-asset-current-income]');
    if (currentElement) currentElement.textContent = `${fmt(current)} ₽/сек`;
    screen().querySelectorAll('[data-asset-price]').forEach(button => { button.disabled = button.dataset.assetBlocked === '1' || state.money < Number(button.dataset.assetPrice); });
  }

  function startUpgrade(upgradeId) {
    const pendingConfirmation = confirmation;
    const modalScroll = screen()?.querySelector('.corp-asset-modal')?.scrollTop || 0;
    confirmation = null;
    const result = state.startCorporationAssetUpgrade(selectedAssetId, upgradeId);
    if (!result.ok) {
      confirmation = pendingConfirmation;
      renderManagement(modalScroll);
      const error = screen()?.querySelector('[data-asset-error]');
      if (error) error.textContent = result.error === 'storage' ? 'Не удалось сохранить прогресс. Проверьте хранилище браузера.' : result.error === 'money' ? 'Недостаточно средств' : result.error === 'running' ? 'Развитие этого Asset уже выполняется' : 'Условия развития больше не выполнены';
      return;
    }
    updateDynamic();
  }

  window.addEventListener('corporation-assets-open', () => { selectedAssetId = null; confirmation = null; renderAssets(); });
  window.addEventListener('corporation-tick', updateDynamic);

  document.addEventListener('click', event => {
    if (state.stage !== 'corporation' || !isOpen()) return;
    const manage = event.target.closest?.('[data-asset-manage]');
    if (manage) { selectedAssetId = manage.dataset.assetManage; confirmation = null; renderManagement(); return; }
    if (event.target.closest?.('[data-asset-close]')) { selectedAssetId = null; confirmation = null; renderManagement(); return; }
    if (event.target.closest?.('[data-asset-confirm-back]')) { confirmation = null; renderManagement(screen()?.querySelector('.corp-asset-modal')?.scrollTop || 0); return; }
    const confirmed = event.target.closest?.('[data-asset-confirm-start]');
    if (confirmed) { startUpgrade(confirmed.dataset.assetConfirmStart); return; }
    const upgrade = event.target.closest?.('[data-asset-upgrade]');
    if (!upgrade) return;
    const rule = Object.values(CODE_CLOUD_DEVELOPMENT).find(item => item.id === upgrade.dataset.assetUpgrade);
    if (selectedAssetId === CODE_CLOUD_ASSET_ID && rule?.stage === 2 && !state.corporationProducts.codeCloud.specialization) {
      confirmation = { assetId: selectedAssetId, upgradeId: rule.id };
      renderManagement(screen()?.querySelector('.corp-asset-modal')?.scrollTop || 0);
      return;
    }
    startUpgrade(upgrade.dataset.assetUpgrade);
  });

  state.addEventListener('change', () => {
    if (!isOpen()) return;
    const next = signature();
    if (next !== lastSignature) renderAssets();
    else updateDynamic();
  });
}
