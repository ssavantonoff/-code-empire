import { corpIcon } from './corporationIcons.js';
import { CURRENT_NORTH_AMERICA_INTRO_VERSION } from '../game/northAmericaRules.js';
import {
  NORTH_AMERICA_SEGMENT_LABELS as SEGMENT_LABELS, NORTH_AMERICA_STRATEGY_LABELS as STRATEGY_LABELS,
  northAmericaStatusLabel, northAmericaCardLabel
} from './northAmericaPresentation.js';
const fmt = value => Math.round(Number(value) || 0).toLocaleString('ru-RU');
const multiplier = value => `×${Number(value).toFixed(2)}`;
const gainText = gains => Object.entries(gains).map(([segment, gain]) => `${SEGMENT_LABELS[segment]} +${gain}`).join(' · ');
const positionsWord = count => count % 100 >= 11 && count % 100 <= 14 ? 'позиций'
  : count % 10 === 1 ? 'позиция' : count % 10 >= 2 && count % 10 <= 4 ? 'позиции' : 'позиций';

function nextStatusMarkup(view) {
  if (view.needsTwoSegments) {
    const developed = view.segments.filter(segment => segment.position >= 50).length;
    return `<p class="corp-note">Для статуса «Крупный игрок» ${developed === 1
      ? 'доведите ещё одно направление до 50.' : 'доведите минимум два направления до 50.'}</p>`;
  }
  const remaining = Math.max(0, view.nextTarget - view.total);
  return `<p class="corp-note">${view.nextStatus === 'Fully Developed' ? 'До полного освоения рынка' : `До статуса «${northAmericaStatusLabel(view.nextStatus)}»`}: ещё ${remaining} ${positionsWord(remaining)}${view.nextStatus === 'Major Player' ? '<br>Минимум два направления должны достичь 50.' : ''}</p>`;
}

function overviewMarkup(view) {
  return `<div class="corp-region-hero na-overview-stats"><div><small>Позиция на рынке</small><strong class="na-total">${view.total} / 300</strong></div><div><small>Статус</small><b class="na-status">${northAmericaStatusLabel(view.status)}</b></div></div>
    <div class="na-segments">${view.segments.map(segment => `<article class="corp-info"><div class="na-segment-head"><b>${SEGMENT_LABELS[segment.id]}</b><span>${segment.position} / 100</span></div><div class="corp-bar"><i style="width:${segment.position}%"></i></div><small>Доход: +${fmt(segment.income)} ₽/сек</small>${segment.id === 'ecosystem' ? `<small>Снижает стартовое влияние Nexora</small><details class="na-info"><summary>Как помогают партнёрства?</summary><p>Чем выше Партнёрства, тем слабее Nexora в начале нового квартала. Каждые 25 позиций снижают её стартовое влияние.</p><p>0–24 → 20 · 25–49 → 18<br>50–74 → 16 · 75–99 → 14 · 100 → 12</p></details>` : ''}</article>`).join('')}</div>
    <div class="corp-region-hero na-income"><small>Доход региона</small><strong>+${fmt(view.income)} ₽/сек</strong></div>
    ${view.fullyDeveloped ? '<p class="na-status-reveal">РЫНОК ПОЛНОСТЬЮ ОСВОЕН</p>' : `${nextStatusMarkup(view)}
      <button class="corp-primary" data-na-action="${view.quarter ? 'continue' : 'strategy'}">${view.quarter ? `Продолжить квартал · Round ${view.quarter.roundNumber} / 5` : 'Начать квартал'}</button>`}
    ${Object.values(view.bonuses).some(Boolean) ? `<section class="na-advantages"><b>Бонусы</b>${Object.entries(view.bonuses).filter(([, value]) => value).map(([segment, value]) => `<p><b>${segment === 'ecosystem' ? 'Развитые SaaS' : 'Code Cloud'}</b><br>${SEGMENT_LABELS[segment]} +${value}</p>`).join('')}</section>` : ''}`;
}

function quarterMarkup(view, ui) {
  const quarter = view.quarter;
  if (!quarter) return '';
  if (ui.skipConfirm) return `<div class="na-confirm" role="dialog" aria-label="Пропустить Round"><h3>Пропустить этот Round?</h3><p>Nexora получит +${quarter.targetIgnoredMomentum} влияния.</p><div class="na-actions"><button data-na-action="skip-cancel">Назад</button><button data-na-action="skip">Пропустить</button></div></div>`;
  const last = ui.feedback;
  return `<div class="na-quarter-head"><b>Round ${quarter.roundNumber} / 5</b><small>${STRATEGY_LABELS[quarter.strategy]}</small></div>
    <div class="corp-info-grid"><div class="corp-info"><small>Влияние Nexora</small><b data-na-momentum>${quarter.momentum} / 100</b></div><div class="corp-info"><small>${quarter.pressure < 1 ? 'Рост рынка снижен' : 'Рост рынка'}</small><b>${multiplier(quarter.pressure)}</b></div></div>
    <div class="corp-bar na-momentum"><i data-na-momentum-bar style="width:${quarter.momentum}%"></i></div>
    ${last ? `<div class="na-feedback" role="status">${gainText(last.gains)}${last.cost ? `<br>−${fmt(last.cost)} ₽` : ''}${last.beforePressure !== last.pressure ? `<br><b>Влияние Nexora ${last.pressure < last.beforePressure ? 'выросло' : 'снизилось'}</b><br>Рост возможностей: ${multiplier(last.beforePressure)} → ${multiplier(last.pressure)}` : ''}</div>` : ''}
    <div class="na-opportunities">${quarter.cards.map(card => `<button class="na-opportunity ${ui.selectedCard === card.cardIndex ? 'selected' : ''}" data-na-action="card" data-na-card="${card.cardIndex}" aria-pressed="${ui.selectedCard === card.cardIndex}" ${card.affordable ? '' : 'disabled'}>
      <strong>${northAmericaCardLabel(card)}</strong>${card.counter ? '<small>Перехватить цель Nexora</small>' : ''}<div class="na-reward">${Object.entries(card.rewards).map(([segment, gain]) => `<span>${SEGMENT_LABELS[segment]} +${gain}${card.maxed[segment] ? ' <em>Предел</em>' : ''}</span>`).join('')}</div>
      <b>${fmt(card.cost)} ₽</b>${card.target ? `<span class="na-target">Цель Nexora</span><small>Забрать: влияние Nexora -5<br>Пропустить: влияние Nexora +${card.ignoredMomentum}</small>` : ''}
      ${card.counter ? '<small>Влияние Nexora -20</small>' : card.includesBonuses ? '<small>С учётом бонусов</small>' : ''}
      ${Object.values(card.limited).some(Boolean) ? '<small class="na-capacity">Ограничено ёмкостью рынка</small>' : ''}
      <small class="na-shortage" data-na-shortage="${card.cardIndex}">${card.shortage ? `Не хватает ${fmt(card.shortage)} ₽` : ''}</small></button>`).join('')}</div>
    <div class="na-actions"><button class="corp-primary" data-na-action="confirm" ${ui.selectedCard == null || !quarter.cards[ui.selectedCard]?.affordable ? 'disabled' : ''}>Подтвердить</button><button data-na-action="skip-prompt">Пропустить Round</button></div>
    <p class="corp-note">Рост этого квартала: ${gainText(quarter.gains)}<br>Расходы: ${fmt(quarter.moneySpent)} ₽. Постоянная позиция и доход изменятся после пятого Round.</p>`;
}

function resultMarkup(result) {
  return `<div class="corp-result na-result"><h3>Квартал завершён</h3><div class="na-result-growth">${Object.entries(result.gains).map(([segment, gain]) => `<div><span>${SEGMENT_LABELS[segment]}</span><b>+${gain}</b></div>`).join('')}<div><span>Рост позиции</span><b>+${result.totalGain}</b></div></div>
    <p>Расходы за квартал<br><b>${fmt(result.moneySpent)} ₽</b></p><p>Влияние Nexora<br><b>${result.momentum} / 100</b></p>
    <p>Позиция на рынке<br><b>${result.totalBefore} → ${result.totalAfter}</b></p><p>Доход региона<br><b>${fmt(result.incomeBefore)} ₽/сек → ${fmt(result.incomeAfter)} ₽/сек</b></p>
    <p>Репутация<br><b>${result.reputationDelta > 0 ? '+' : ''}${result.reputationDelta}</b></p>
    ${result.marketLeaderNew ? '<p class="na-status-reveal">Лидер рынка</p>' : ''}<button class="corp-primary" data-na-action="result-continue">Продолжить</button></div>`;
}

function helpMarkup() {
  return `<section class="na-help" aria-label="Как играть в Северной Америке"><p>Здесь Code Empire развивает позиции на новом рынке.</p>
    <dl><dt>Компании</dt><dd>Крупные клиенты и контракты. Увеличивают постоянный доход.</dd><dt>Аудитория</dt><dd>Рост количества пользователей. Увеличивает постоянный доход.</dd><dt>Партнёрства</dt><dd>Партнёры и интеграции. Помогают сдерживать влияние Nexora.</dd></dl>
    <h3>Как проходит квартал</h3><p>Один квартал состоит из 5 Round. В каждом Round появляется несколько возможностей, но выбрать можно только одну.</p>
    <p>Перед началом выберите стратегию: она даёт +20% позиции выбранному направлению только в этом квартале. Другие направления всё равно можно развивать.</p>
    <h3>Как сдерживать Nexora</h3><p>Некоторые возможности интересуют Nexora — они помечены «Цель Nexora».</p><p>Если забрать её цель, влияние Nexora снизится на 5. Если выбрать другую возможность или пропустить Round, конкурент получит цель, и его влияние вырастет.</p>
    <p>Чем выше влияние Nexora, тем меньше позиции на рынке приносят следующие решения. Рост рынка показывает текущий множитель: например, ×0.85 означает сниженный рост.</p>
    <p>Развивайте рынок, увеличивайте доход и не позволяйте Nexora получить слишком большое влияние.</p><button class="corp-primary" data-na-action="intro">Понятно</button></section>`;
}

export function northAmericaPanelMarkup(view, ui = {}) {
  let mode = ui.mode || 'overview', body;
  if (view.unlocked && view.introSeenVersion < CURRENT_NORTH_AMERICA_INTRO_VERSION) mode = 'help';
  else if (view.result && !['milestone', 'help'].includes(mode)) mode = 'result';
  if (!view.unlocked) mode = 'locked';
  const header = `<div class="corp-side-head na-header"><div><div class="corp-kicker">CORPORATION · РЫНОК</div><h2>${corpIcon('globe')} Северная Америка</h2></div><div class="na-header-actions">${mode !== 'help' && mode !== 'locked' ? '<button class="na-help-button" data-na-action="help" aria-label="? Как играть" title="Как играть">?</button>' : ''}<button class="corp-close" data-na-action="close" aria-label="Закрыть">${corpIcon('close')}</button></div></div>`;
  if (mode === 'locked') body = `<div class="corp-locked-panel">${corpIcon('lock')}<p>Нужно: репутация Code Empire 40 и две успешные кампании в Европе.</p></div>`;
  else if (mode === 'help') body = helpMarkup();
  else if (mode === 'strategy') body = `<h3>Стратегия квартала</h3><div class="na-strategies">${Object.entries(view.strategies).map(([id, strategy]) => `<button class="na-strategy ${ui.selectedStrategy === id ? 'selected' : ''}" data-na-action="select-strategy" data-na-strategy="${id}" aria-pressed="${ui.selectedStrategy === id}"><b>${STRATEGY_LABELS[id]}</b><small>Все возможности направления «${SEGMENT_LABELS[strategy.segment]}» дают +20% позиции в этом квартале.</small></button>`).join('')}</div><p class="corp-note">Стратегия действует только в этом квартале.<br>Другие направления всё равно можно развивать.</p><button class="corp-primary" data-na-action="start" ${ui.selectedStrategy ? '' : 'disabled'}>Начать квартал</button>`;
  else if (mode === 'quarter') body = quarterMarkup(view, ui);
  else if (mode === 'result') body = resultMarkup(view.result);
  else if (mode === 'milestone') body = '<div class="na-status-reveal"><h3>Крупный игрок</h3><p>Code Empire закрепилась в Северной Америке и стала крупным участником рынка.</p><button class="corp-primary" data-na-action="milestone-close">Продолжить</button></div>';
  else body = overviewMarkup(view);
  return `<section class="na-panel" data-na-view="${mode}">${header}<div class="na-body">${body}<p class="na-error" role="alert">${ui.error || ''}</p></div></section>`;
}

export function createNorthAmericaPanel(state, { onClose }) {
  let host = null, mode = 'overview', selectedStrategy = null, selectedCard = null, skipConfirm = false, feedback = null, error = '', busy = false;
  let signature = '', helpReturnMode = 'overview';
  let animatedFeedback = null;
  const bound = new WeakSet();
  const style = document.createElement('style');
  style.textContent = `
    /* The existing game-shell is bounded by HUD and bottom navigation. Reserve
       its top navigation band for every North America view, including Help. */
    .corp-world:has(>#corp-side:not(.hidden)>.na-panel){overflow:clip}
    #corp-side:has(>.na-panel){top:78px;bottom:12px;padding:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;scroll-behavior:auto}
    .na-panel{min-height:100%;position:relative}
    .na-header{position:sticky;top:0;z-index:2;margin:0;padding:14px;background:#091a2b;border-bottom:1px solid rgba(132,180,220,.16);align-items:center}
    .na-header h2{font-size:21px;margin:3px 0 0}.na-header .corp-kicker{font-size:9px;letter-spacing:.08em}
    .na-header-actions button{color:#edf5ff}.na-header-actions{display:flex;gap:6px;flex:none}.na-help-button{width:32px;min-width:32px;height:38px;padding:0;border:1px solid rgba(132,180,220,.3);border-radius:11px;background:#132940}
    .na-body{padding:14px}.na-body h3{margin:8px 0 12px}.na-total{display:block;font-size:27px!important;margin:4px 0}
    .na-status{display:block;margin-top:6px;color:#7ddfa7}.na-overview-stats{display:flex;align-items:center;justify-content:space-between;gap:12px}.na-overview-stats small,.na-income small{display:block;color:#91a6ba;font-size:11px}
    .na-income strong{display:block;margin-top:4px}.na-segments,.na-opportunities,.na-strategies{display:grid;gap:8px;margin:12px 0}
    .na-segments .corp-info{padding:10px 12px}.na-segments .corp-bar{margin:7px 0}.na-segment-head{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:13px}.na-segment-head b{margin:0}.na-segment-head span{color:#a9bdd0}
    .na-info{margin-top:5px;color:#91a6ba;font-size:11px}.na-info summary{cursor:pointer}.na-info p{line-height:1.5;margin:8px 0}
    .na-advantages{margin-top:14px;padding:12px;border:1px solid rgba(132,180,220,.16);border-radius:14px}.na-advantages>b{color:#8fa6bd}.na-advantages p{font-size:12px;color:#a1b8cc;line-height:1.5;margin:8px 0}
    .na-quarter-head{display:flex;justify-content:space-between;gap:12px;margin:0 0 12px}.na-quarter-head small{color:#9aafc3;text-align:right}
    .na-strategy,.na-opportunity{width:100%;min-width:0;text-align:left;padding:13px;border:1px solid rgba(132,180,220,.2);border-radius:14px;background:rgba(255,255,255,.035);color:#edf5ff;transition:border-color .18s,background .18s,transform .18s}
    .na-strategy small,.na-opportunity small{display:block;margin-top:6px;color:#a4b9cd;line-height:1.45;font-size:12px}
    .na-strategy.selected,.na-opportunity.selected{border-color:#75bfff;background:rgba(75,160,225,.15);box-shadow:0 0 0 1px rgba(117,191,255,.18);transform:translateY(-1px)}.na-opportunity:disabled{opacity:.6;cursor:not-allowed}
    .na-reward{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;color:#88e3ad;font-size:15px;font-weight:900}.na-reward em{font-size:10px;font-style:normal;color:#f4ca78}
    .na-target{display:inline-block;margin:10px 0 0;padding:4px 7px;border-radius:6px;background:rgba(241,179,83,.13);color:#f1c77f;font-size:11px;font-weight:900}
    .na-opportunity .na-shortage,.na-capacity{color:#edbd7d;font-size:11px}.na-shortage:empty{display:none}
    .na-actions{display:flex;gap:9px;margin-top:14px}.na-actions button{flex:1;min-width:0;margin-top:0;padding:12px;font-size:13px}
    .na-momentum{margin:12px 0;background:rgba(255,255,255,.06)}.na-momentum i{background:#dba86b!important;transition:width .32s ease!important}
    .na-feedback{padding:10px 12px;border:1px solid rgba(109,187,240,.18);border-radius:11px;color:#a6d3ef;font-size:12px;line-height:1.6;animation:naFeedback .3s ease both}
    .na-result-growth{display:grid;gap:7px;margin:14px 0;text-align:left;animation:naReveal .4s ease both}.na-result-growth div{display:flex;justify-content:space-between;gap:10px;padding:9px;border-radius:9px;background:rgba(255,255,255,.04)}.na-result-growth b{color:#88e3ad}
    .na-result{padding:0}.na-result p{font-size:13px}.na-status-reveal{color:#8ee8b5;text-align:center;font-weight:900;animation:naReveal .4s ease both}
    .na-help,.na-confirm{color:#a3b8ca;font-size:13px;line-height:1.6}.na-help h3,.na-help dt{color:#edf5ff;font-weight:800}.na-help dt{margin-top:12px}.na-help dd{margin:3px 0 0}.na-help dl{margin:12px 0}.na-help p{margin:10px 0}.na-error{color:#ffad9f;font-size:11px}.na-error:empty{display:none}
    @keyframes naFeedback{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@keyframes naReveal{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
    @media(max-width:640px){#corp-side:has(>.na-panel){left:8px;right:8px;width:auto;top:74px;bottom:8px}.na-header h2{font-size:19px}.na-body{padding:12px}.na-overview-stats{gap:8px}.na-status{font-size:13px}}
    @media(prefers-reduced-motion:reduce){.na-panel *{animation:none!important;transition:none!important;transform:none!important}}
  `;
  document.head.appendChild(style);

  function visible() { return state.stage === 'corporation' && host?.isConnected && !host.classList.contains('hidden') && host.querySelector('.na-panel'); }
  function key(view) {
    return JSON.stringify({ ...view, quarter: view.quarter ? { ...view.quarter,
      cards: view.quarter.cards.map(({ affordable, shortage, ...card }) => card) } : null });
  }
  function render() {
    if (!host) return;
    const view = state.corporationNorthAmericaView;
    const scroll = host.scrollTop;
    host.innerHTML = northAmericaPanelMarkup(view, { mode, selectedStrategy, selectedCard, skipConfirm, feedback, error });
    host.scrollTop = scroll;
    signature = key(view);
    if (mode === 'quarter' && feedback && animatedFeedback !== feedback && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      animatedFeedback = feedback;
      const bar = host.querySelector('[data-na-momentum-bar]');
      if (bar) { bar.style.width = `${feedback.beforeMomentum}%`; requestAnimationFrame(() => { if (bar.isConnected) bar.style.width = `${feedback.momentum}%`; }); }
    }
  }
  function mutate(action) {
    busy = true;
    let result;
    try { result = action(); } finally { busy = false; }
    error = result.ok ? '' : result.error === 'cash' ? 'Не хватает денег. Выберите другую возможность или пропустите раунд.'
      : result.error === 'storage' ? 'Не удалось сохранить решение. Повторите попытку.' : 'Состояние изменилось. Выберите решение текущего раунда.';
    return result;
  }
  function confirm(cardIndex) {
    const quarter = state.corporationNorthAmericaView.quarter;
    if (!quarter) return;
    const result = mutate(() => state.confirmCorporationNorthAmericaRound(quarter.id, quarter.roundIndex, cardIndex));
    if (result.ok) { selectedCard = null; skipConfirm = false; feedback = result.decision; mode = result.completed ? 'result' : 'quarter'; host.scrollTop = 0; }
  }
  function click(event) {
    if (!visible() || busy) return;
    const button = event.target.closest?.('[data-na-action]');
    if (!button || !host.contains(button) || button.disabled) return;
    const action = button.dataset.naAction;
    const previousMode = mode;
    const view = state.corporationNorthAmericaView;
    const showingHelp = mode === 'help' || view.unlocked && view.introSeenVersion < CURRENT_NORTH_AMERICA_INTRO_VERSION;
    if (action === 'intro' || action === 'close' && showingHelp) {
      const acknowledged = view.introSeenVersion >= CURRENT_NORTH_AMERICA_INTRO_VERSION
        || mutate(() => state.markCorporationNorthAmericaIntroSeen()).ok;
      if (acknowledged) mode = helpReturnMode;
      host.scrollTop = 0;
      render();
      return;
    }
    if (action === 'close') { onClose(); return; }
    if (action === 'help') { helpReturnMode = mode; mode = 'help'; skipConfirm = false; }
    if (action === 'strategy') { mode = 'strategy'; selectedStrategy = null; }
    if (action === 'select-strategy') selectedStrategy = button.dataset.naStrategy;
    if (action === 'continue') { mode = 'quarter'; selectedCard = null; feedback = null; skipConfirm = false; }
    if (action === 'start' && selectedStrategy) {
      if (mutate(() => state.startCorporationNorthAmericaQuarter(selectedStrategy)).ok) { mode = 'quarter'; selectedCard = null; feedback = null; }
    }
    if (action === 'card') selectedCard = Number(button.dataset.naCard);
    if (action === 'confirm' && selectedCard != null) confirm(selectedCard);
    if (action === 'skip-prompt') { skipConfirm = true; host.scrollTop = 0; }
    if (action === 'skip-cancel') { skipConfirm = false; host.scrollTop = 0; }
    if (action === 'skip' && skipConfirm) confirm('skip');
    if (action === 'result-continue') {
      const result = state.corporationNorthAmericaView.result;
      if (result?.majorPlayerNew) mode = 'milestone';
      else if (result && mutate(() => state.acknowledgeCorporationNorthAmericaResult(result.quarterId)).ok) mode = 'overview';
    }
    if (action === 'milestone-close') {
      const result = state.corporationNorthAmericaView.result;
      if (result && mutate(() => state.acknowledgeCorporationNorthAmericaResult(result.quarterId)).ok) mode = 'overview';
    }
    if (mode !== previousMode) host.scrollTop = 0;
    render();
  }
  state.addEventListener('change', () => {
    if (busy || !visible()) return;
    const view = state.corporationNorthAmericaView;
    if (key(view) !== signature) { render(); return; }
    if (mode !== 'quarter' || !view.quarter) return;
    for (const card of view.quarter.cards) {
      const button = host.querySelector(`[data-na-card="${card.cardIndex}"]`);
      if (button) button.disabled = !card.affordable;
      const shortage = host.querySelector(`[data-na-shortage="${card.cardIndex}"]`);
      if (shortage) shortage.textContent = card.shortage ? `Не хватает ${fmt(card.shortage)} ₽` : '';
    }
    const confirmButton = host.querySelector('[data-na-action="confirm"]');
    if (confirmButton) confirmButton.disabled = selectedCard == null || !view.quarter.cards[selectedCard]?.affordable;
  });
  return { open(nextHost) {
    host = nextHost; mode = 'overview'; helpReturnMode = 'overview'; selectedStrategy = null; selectedCard = null; skipConfirm = false; feedback = null; error = '';
    if (!bound.has(host)) { host.addEventListener('click', click); bound.add(host); }
    host.scrollTop = 0;
    render();
  } };
}
