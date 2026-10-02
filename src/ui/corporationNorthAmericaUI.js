const SEGMENT_LABELS = { enterprise: 'Enterprise', consumer: 'Consumer', ecosystem: 'Ecosystem' };
const fmt = value => Math.round(Number(value) || 0).toLocaleString('ru-RU');
const multiplier = value => `×${Number(value).toFixed(2)}`;
const gainText = gains => Object.entries(gains).map(([segment, gain]) => `${SEGMENT_LABELS[segment]} +${gain}`).join(' · ');

function overviewMarkup(view) {
  return `<div class="corp-region-hero"><small>MARKET POSITION</small><strong class="na-total">${view.total} / 300</strong><small>STATUS</small><b class="na-status">${view.status}</b></div>
    <div class="na-segments">${view.segments.map(segment => `<article class="corp-info"><small>${SEGMENT_LABELS[segment.id]}</small><b>${segment.position} / 100</b><div class="corp-bar"><i style="width:${segment.position}%"></i></div><small>Доход: +${fmt(segment.income)} ₽/сек</small></article>`).join('')}</div>
    <div class="corp-region-hero"><small>Доход региона</small><strong>+${fmt(view.income)} ₽/сек</strong></div>
    ${view.fullyDeveloped ? '<p class="na-status-reveal">MARKET FULLY DEVELOPED</p>' : `<p class="corp-note">Следующий этап: <b>${view.nextStatus}</b> · ${view.total} / ${view.nextTarget}${view.nextStatus === 'Major Player' ? '<br>Минимум два сегмента должны достичь 50.' : ''}</p><div class="corp-bar"><i style="width:${view.progress}%"></i></div>${view.needsTwoSegments ? '<p class="na-capacity">Поднимите хотя бы два сегмента рынка до 50.</p>' : ''}
      <button class="corp-primary" data-na-action="${view.quarter ? 'continue' : 'strategy'}">${view.quarter ? `Продолжить квартал · Раунд ${view.quarter.roundNumber}/5` : 'Начать рыночный квартал'}</button>`}
    <section class="na-advantages"><small>MARKET ADVANTAGES</small>${Object.values(view.bonuses).some(Boolean) ? Object.entries(view.bonuses).filter(([, value]) => value).map(([segment, value]) => `<p><b>${segment === 'ecosystem' ? 'SaaS-портфель' : segment === 'enterprise' ? 'Code Cloud — Enterprise Platform' : 'Code Cloud — Scale'}</b><br>Возможности ${SEGMENT_LABELS[segment]} +${value}</p>`).join('') : '<p>Нет активных преимуществ на рынке</p>'}</section>`;
}

function quarterMarkup(view, ui) {
  const quarter = view.quarter;
  if (!quarter) return '';
  const last = ui.feedback;
  return `<div class="na-quarter-head"><b>Раунд ${quarter.roundNumber}/5</b><small>${view.strategies[quarter.strategy].name}</small></div>
    <div class="corp-info-grid"><div class="corp-info"><small>NEXORA MOMENTUM</small><b data-na-momentum>${quarter.momentum} / 100</b></div><div class="corp-info"><small>MARKET PRESSURE</small><b>${multiplier(quarter.pressure)}</b></div></div>
    <div class="corp-bar na-momentum"><i data-na-momentum-bar style="width:${quarter.momentum}%"></i></div>
    ${last ? `<div class="na-feedback" role="status">${gainText(last.gains)}${last.cost ? `<br>−${fmt(last.cost)} ₽` : ''}${last.beforePressure !== last.pressure ? `<br><b>Давление рынка ${last.pressure < last.beforePressure ? 'усилилось' : 'снизилось'}</b> · ${multiplier(last.beforePressure)} → ${multiplier(last.pressure)}` : ''}</div>` : ''}
    <div class="na-opportunities">${quarter.cards.map(card => `<button class="na-opportunity ${ui.selectedCard === card.cardIndex ? 'selected' : ''}" data-na-action="card" data-na-card="${card.cardIndex}" aria-pressed="${ui.selectedCard === card.cardIndex}" ${card.affordable ? '' : 'disabled'}>
      <strong>${card.name}</strong><div class="na-reward">${Object.entries(card.rewards).map(([segment, gain]) => `<span>${SEGMENT_LABELS[segment]} +${gain}${card.maxed[segment] ? ' <em>MAX</em>' : ''}</span>`).join('')}</div>
      <b>${fmt(card.cost)} ₽</b>${card.target ? `<span class="na-target">NEXORA TARGET</span><small>Если пропустить: Nexora Momentum +${card.ignoredMomentum}</small>` : ''}
      ${card.counter ? '<small>Перехват цели · Nexora Momentum −20<br>Фиксированный бонус +3; только предел рынка.</small>' : card.includesBonuses ? '<small>Бонусы уже учтены</small>' : ''}
      ${Object.values(card.limited).some(Boolean) ? '<small class="na-capacity">Ограничено ёмкостью рынка</small>' : ''}
      <small class="na-shortage" data-na-shortage="${card.cardIndex}">${card.shortage ? `Не хватает ${fmt(card.shortage)} ₽` : ''}</small></button>`).join('')}</div>
    <div class="na-actions"><button class="corp-primary" data-na-action="confirm" ${ui.selectedCard == null || !quarter.cards[ui.selectedCard]?.affordable ? 'disabled' : ''}>Подтвердить</button><button data-na-action="skip-prompt">Пропустить раунд</button></div>
    <p class="corp-note">Рост этого квартала: ${gainText(quarter.gains)}<br>Вложения: ${fmt(quarter.moneySpent)} ₽. Постоянная позиция и доход изменятся после пятого раунда.</p>
    ${ui.skipConfirm ? `<div class="na-overlay" role="dialog" aria-modal="true" aria-label="Пропустить раунд"><div><h3>Пропустить раунд?</h3><p>Nexora получит +${quarter.targetIgnoredMomentum} Momentum.</p><div class="na-actions"><button data-na-action="skip-cancel">Отмена</button><button data-na-action="skip">Пропустить</button></div></div></div>` : ''}`;
}

function resultMarkup(result) {
  return `<div class="corp-result na-result"><h3>РЫНОЧНЫЙ КВАРТАЛ ЗАВЕРШЁН</h3><div class="na-result-growth">${Object.entries(result.gains).map(([segment, gain]) => `<div><span>${SEGMENT_LABELS[segment]}</span><b>+${gain}</b></div>`).join('')}<div><span>Общий рост</span><b>+${result.totalGain}</b></div></div>
    <p>Вложения за квартал: <b>${fmt(result.moneySpent)} ₽</b></p><p>Nexora Momentum: <b>${result.momentum} / 100</b></p>
    <div class="na-result-growth">${Object.keys(result.before).map(segment => `<div><span>${SEGMENT_LABELS[segment]}</span><b>${result.before[segment]} → ${result.after[segment]}</b></div>`).join('')}</div>
    <p>MARKET POSITION<br><b>${result.totalBefore} → ${result.totalAfter} / 300</b></p><p>Доход региона<br><b>+${fmt(result.incomeBefore)} → +${fmt(result.incomeAfter)} ₽/сек</b></p>
    ${result.reputationEnabled && result.reputationDelta ? `<p>Репутация ${result.reputationDelta > 0 ? '+' : ''}${result.reputationDelta}</p>` : ''}
    ${result.marketLeaderNew ? '<p class="na-status-reveal">MARKET LEADER</p>' : ''}<button class="corp-primary" data-na-action="result-continue">Продолжить</button></div>`;
}

export function northAmericaPanelMarkup(view, ui = {}) {
  const header = '<div class="corp-side-head"><div><div class="corp-kicker">Corporation · постоянный рынок</div><h2>🌎 Северная Америка</h2></div><button class="corp-close" data-na-action="close" aria-label="Закрыть">✕</button></div>';
  if (!view.unlocked) return `<section class="na-panel" data-na-view="locked">${header}<div class="corp-locked-panel">🔒<p>Нужно: репутация Code Empire 40 и две успешные кампании в Европе.</p></div></section>`;
  let mode = ui.mode || 'overview', body;
  if (!view.introSeen) mode = 'intro';
  else if (view.result && mode !== 'milestone') mode = 'result';
  if (mode === 'strategy') body = `<h3>Стратегия квартала</h3><p class="corp-note">Бонус действует только в этом квартале. Все три сегмента остаются доступны.</p><div class="na-strategies">${Object.entries(view.strategies).map(([id, strategy]) => `<button class="na-strategy ${ui.selectedStrategy === id ? 'selected' : ''}" data-na-action="select-strategy" data-na-strategy="${id}" aria-pressed="${ui.selectedStrategy === id}"><b>${strategy.name}</b><small>Рост ${SEGMENT_LABELS[strategy.segment]} +20%</small></button>`).join('')}</div><button class="corp-primary" data-na-action="start" ${ui.selectedStrategy ? '' : 'disabled'}>Начать квартал</button>`;
  else if (mode === 'quarter') body = quarterMarkup(view, ui);
  else if (mode === 'result') body = resultMarkup(view.result);
  else body = overviewMarkup(view);
  if (mode === 'intro') body += '<div class="na-overlay" role="dialog" aria-modal="true" aria-label="Знакомство с Северной Америкой"><div><small>NORTH AMERICA</small><h3>Высокая конкуренция</h3><p>Code Empire выходит на новый рынок. Развивайте позиции в трёх сегментах и не позволяйте Nexora забирать самые сильные возможности.</p><button class="corp-primary" data-na-action="intro">Продолжить</button></div></div>';
  if (mode === 'milestone') body += '<div class="na-overlay na-status-reveal" role="dialog" aria-modal="true" aria-label="Major Player"><div><small>NORTH AMERICA</small><h3>MAJOR PLAYER</h3><p>Code Empire закрепилась в Северной Америке и стала крупным участником рынка.</p><button class="corp-primary" data-na-action="milestone-close">Продолжить</button></div></div>';
  return `<section class="na-panel" data-na-view="${mode}">${header}${body}<p class="na-error" role="alert">${ui.error || ''}</p></section>`;
}

export function createNorthAmericaPanel(state, { onClose }) {
  let host = null, mode = 'overview', selectedStrategy = null, selectedCard = null, skipConfirm = false, feedback = null, error = '', busy = false;
  let signature = '';
  let animatedFeedback = null;
  const bound = new WeakSet();
  const style = document.createElement('style');
  style.textContent = `
    .na-panel{min-height:100%;position:relative}.na-total{font-size:30px!important}.na-status{display:block;margin-top:5px;color:#7ddfa7}.na-segments,.na-opportunities,.na-strategies{display:grid;gap:10px;margin:16px 0}.na-segments .corp-info{padding:13px}.na-segments .corp-bar{margin:9px 0}.na-advantages{margin-top:20px;padding:15px;border:1px solid rgba(132,180,220,.16);border-radius:14px}.na-advantages>small{color:#8fa6bd;font-weight:900;letter-spacing:.08em}.na-advantages p{font-size:11px;color:#a1b8cc;line-height:1.6}.na-quarter-head{display:flex;justify-content:space-between;gap:12px;margin:12px 0}.na-quarter-head small{color:#9aafc3}.na-strategy,.na-opportunity{width:100%;min-width:0;text-align:left;padding:15px;border:1px solid rgba(132,180,220,.2);border-radius:14px;background:rgba(255,255,255,.035);color:#edf5ff;transition:border-color .18s,background .18s,transform .18s}.na-strategy small,.na-opportunity small{display:block;margin-top:6px;color:#a4b9cd;line-height:1.45;font-size:11px}.na-strategy.selected,.na-opportunity.selected{border-color:#75bfff;background:rgba(75,160,225,.15);box-shadow:0 0 0 1px rgba(117,191,255,.18);transform:translateY(-1px)}.na-opportunity:disabled{opacity:.6;cursor:not-allowed}.na-reward{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;color:#88e3ad;font-size:15px;font-weight:900}.na-reward em{font-size:9px;font-style:normal;color:#f4ca78}.na-target{display:inline-block;margin:10px 0 0;padding:4px 7px;border-radius:6px;background:rgba(241,179,83,.13);color:#f1c77f;font-size:9px;font-weight:900;letter-spacing:.06em}.na-opportunity .na-shortage,.na-capacity{color:#edbd7d;font-size:11px}.na-actions{display:flex;gap:9px;margin-top:14px}.na-actions button{flex:1;min-width:0;margin-top:0}.na-momentum{margin:12px 0;background:rgba(255,255,255,.06)}.na-momentum i{background:#dba86b!important;transition:width .32s ease!important}.na-feedback{padding:10px 12px;border:1px solid rgba(109,187,240,.18);border-radius:11px;color:#a6d3ef;font-size:11px;line-height:1.6;animation:naFeedback .3s ease both}.na-result-growth{display:grid;gap:9px;margin:20px 0;text-align:left;animation:naReveal .4s ease both}.na-result-growth div{display:flex;justify-content:space-between;gap:10px;padding:9px;border-radius:9px;background:rgba(255,255,255,.04)}.na-result-growth b{color:#88e3ad}.na-status-reveal{color:#8ee8b5;text-align:center;font-weight:900;animation:naReveal .4s ease both}.na-overlay{position:fixed;z-index:35;inset:0;display:grid;place-items:center;background:rgba(2,9,17,.82);padding:24px}.na-overlay>div{width:min(440px,100%);padding:26px;border:1px solid rgba(132,180,220,.3);border-radius:19px;background:#0b2031;box-shadow:0 20px 60px rgba(0,0,0,.4);text-align:center;animation:naReveal .3s ease both}.na-overlay p{color:#a3b8ca;font-size:13px;line-height:1.65}.na-overlay h3{font-size:23px}.na-error{color:#ffad9f;font-size:11px;min-height:14px}
    @keyframes naFeedback{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@keyframes naReveal{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
    @media(prefers-reduced-motion:reduce){.na-panel *{animation:none!important;transition:none!important;transform:none!important}}
  `;
  style.textContent += '.na-panel>.corp-side-head{padding-top:26px}.na-panel .corp-region-hero>small,.na-panel .corp-region-hero>strong{display:block}.na-total{margin:5px 0}.na-panel .corp-region-hero>strong:not(.na-total){margin-top:5px}';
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
    if (action === 'close') { onClose(); return; }
    if (action === 'intro') mutate(() => state.markCorporationNorthAmericaIntroSeen());
    if (action === 'strategy') { mode = 'strategy'; selectedStrategy = null; }
    if (action === 'select-strategy') selectedStrategy = button.dataset.naStrategy;
    if (action === 'continue') { mode = 'quarter'; selectedCard = null; feedback = null; skipConfirm = false; }
    if (action === 'start' && selectedStrategy) {
      if (mutate(() => state.startCorporationNorthAmericaQuarter(selectedStrategy)).ok) { mode = 'quarter'; selectedCard = null; feedback = null; }
    }
    if (action === 'card') selectedCard = Number(button.dataset.naCard);
    if (action === 'confirm' && selectedCard != null) confirm(selectedCard);
    if (action === 'skip-prompt') skipConfirm = true;
    if (action === 'skip-cancel') skipConfirm = false;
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
    host = nextHost; mode = 'overview'; selectedStrategy = null; selectedCard = null; skipConfirm = false; feedback = null; error = '';
    if (!bound.has(host)) { host.addEventListener('click', click); bound.add(host); }
    host.scrollTop = 0;
    render();
  } };
}
