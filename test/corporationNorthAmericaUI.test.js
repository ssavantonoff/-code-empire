import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/game/GameState.js';
import { northAmericaPanelMarkup, createNorthAmericaPanel } from '../src/ui/corporationNorthAmericaUI.js';

function stateForUI() {
  const storage = new Map();
  globalThis.localStorage = { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) };
  const state = new GameState();
  state.stage = 'corporation'; state.companyCorporationCreated = true;
  state.money = 100_000_000; state.reputation = 40; state.corporationEuropeCampaignsWon = 2; state.emitChange();
  return state;
}
function quarterState() {
  const state = stateForUI();
  state.markCorporationNorthAmericaIntroSeen();
  state.startCorporationNorthAmericaQuarter('enterprise', () => 0);
  state.corporationNorthAmerica.activeQuarter.rounds[0] = { cards: [{ templateId: 'corporate_tender' }, { templateId: 'platform_partnership' }, { templateId: 'counteroffer' }], targetIndex: 0 };
  return state;
}

test('Locked, onboarding and overview show existing prerequisites and permanent income', () => {
  const state = stateForUI();
  state.corporationNorthAmerica.unlocked = false;
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /data-na-view="locked"/);
  state.corporationNorthAmerica.unlocked = true;
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /data-na-view="help"/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /data-na-action="intro"/);
  state.markCorporationNorthAmericaIntroSeen();
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(markup, /data-na-view="overview"/);
  assert.match(markup, /0 \/ 300/);
  assert.match(markup, /Старт/);
  assert.doesNotMatch(markup, /na-advantages/);
  assert.match(markup, /data-na-action="strategy"/);
});

test('Strategy selection and quarter cards present final values, target, Counteroffer and capacity', () => {
  const state = quarterState();
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'strategy', selectedStrategy: 'consumer' }), /aria-pressed="true"/);
  const quarter = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', selectedCard: 0 });
  assert.match(quarter, /Round 1 \/ 5/);
  assert.match(quarter, /Компании \+11/);
  assert.match(quarter, /Цель Nexora/);
  assert.match(quarter, /Пропустить: влияние Nexora \+16/);
  assert.match(quarter, /Влияние Nexora -20/);
  assert.match(quarter, /Компании \+3/);
  assert.match(quarter, /data-na-action="confirm" >Подтвердить/);
  state.corporationNorthAmerica.positions.enterprise = 98;
  const limited = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter' });
  assert.match(limited, /Компании \+2/);
  assert.match(limited, /Предел/);
  assert.match(limited, /Ограничено ёмкостью рынка/);
});

test('Unaffordable cards remain visible with shortage and Skip has explicit confirmation', () => {
  const state = quarterState(); state.money = 0;
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter' });
  assert.match(markup, /data-na-card="0"[^>]*disabled/);
  assert.match(markup, /Не хватает/);
  const confirmation = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', skipConfirm: true });
  assert.match(confirmation, /Nexora получит \+16 влияния/);
  assert.match(confirmation, /data-na-action="skip-cancel"/);
  assert.match(confirmation, /data-na-action="skip"/);
});

test('Continue, threshold feedback, result and milestone states match permanent progression', () => {
  const state = quarterState();
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Продолжить квартал · Round 1 \/ 5/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', feedback: {
    gains: { enterprise: 7 }, cost: 1800000, beforePressure: 1, pressure: .85
  } }), /Влияние Nexora выросло/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 49, ecosystem: 11 };
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /доведите ещё одно направление до 50/);
  state.corporationNorthAmerica.majorPlayerReached = true;
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Крупный игрок/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 70, ecosystem: 50 };
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Лидер рынка/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 100, ecosystem: 100 };
  state.corporationNorthAmerica.activeQuarter = null;
  const full = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(full, /300 \/ 300/);
  assert.match(full, /46[\s\u00a0]000/);
  assert.match(full, /РЫНОК ПОЛНОСТЬЮ ОСВОЕН/);
  assert.doesNotMatch(full, /data-na-action="strategy"/);
  state.corporationNorthAmerica.lastResult = { quarterId: 'na-quarter-1', before: { enterprise: 90, consumer: 95, ecosystem: 95 },
    after: { enterprise: 100, consumer: 100, ecosystem: 100 }, gains: { enterprise: 10, consumer: 5, ecosystem: 5 },
    totalGain: 20, moneySpent: 6000000, momentum: 65, totalBefore: 280, totalAfter: 300, incomeBefore: 42850, incomeAfter: 46000,
    reputationDelta: 0, reputationEnabled: false, majorPlayerNew: true, marketLeaderNew: true };
  const result = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(result, /data-na-view="result"/);
  assert.match(result, /280 → 300/);
  assert.match(result, /Лидер рынка/);
  assert.match(result, /Репутация<br><b>0<\/b>/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'milestone' }), /Крупный игрок/);
});

// Small event/element fixture exercises the real controller without introducing a DOM dependency.
function controllerFixture(t, state) {
  const previous = { document: globalThis.document, window: globalThis.window, requestAnimationFrame: globalThis.requestAnimationFrame };
  t.after(() => Object.assign(globalThis, previous));
  globalThis.document = { createElement: () => ({ textContent: '' }), head: { appendChild() {} } };
  globalThis.window = { matchMedia: () => ({ matches: true }) };
  globalThis.requestAnimationFrame = callback => callback();
  let markup = '', buttons = [], listener;
  const classes = new Set();
  const host = { isConnected: true, scrollTop: 0, classList: { contains: name => classes.has(name), add: name => classes.add(name), remove: name => classes.delete(name) },
    addEventListener(type, callback) { if (type === 'click') listener = callback; },
    contains(button) { return buttons.includes(button); },
    get innerHTML() { return markup; },
    set innerHTML(value) {
      markup = value;
      buttons = [...value.matchAll(/<button\b([^>]*)>/g)].map(match => ({ disabled: /\bdisabled\b/.test(match[1]),
        dataset: Object.fromEntries([...match[1].matchAll(/data-([\w-]+)="([^"]*)"/g)].map(([, key, val]) => [key.replace(/-([a-z])/g, (_, char) => char.toUpperCase()), val])) }));
    },
    querySelector(selector) {
      if (selector === '.na-panel') return markup.includes('class="na-panel"') ? {} : null;
      const action = selector.match(/^\[data-na-action="([^"]+)"\]$/);
      if (action) return buttons.find(button => button.dataset.naAction === action[1]) || null;
      const card = selector.match(/^\[data-na-card="(\d+)"\]$/);
      if (card) return buttons.find(button => button.dataset.naCard === card[1]) || null;
      return null;
    }
  };
  const panel = createNorthAmericaPanel(state, { onClose: () => host.classList.add('hidden') });
  panel.open(host);
  const click = (action, dataValue) => {
    const button = buttons.find(item => item.dataset.naAction === action && (dataValue == null || item.dataset.naCard === String(dataValue) || item.dataset.naStrategy === dataValue));
    assert.ok(button, `Missing ${action}: ${dataValue}`);
    listener({ target: { closest: () => button } });
  };
  return { host, click, panel };
}

test('Controller requires selection then Confirm, permits reselection, and persists intro and Strategy', t => {
  const state = stateForUI();
  const { host, click } = controllerFixture(t, state);
  click('intro');
  assert.equal(new GameState().corporationNorthAmerica.introSeen, true);
  click('strategy');
  click('start');
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  click('select-strategy', 'consumer'); host.scrollTop = 200; click('start');
  assert.equal(state.corporationNorthAmerica.activeQuarter.strategy, 'consumer');
  assert.equal(host.scrollTop, 0);
  const before = state.money;
  click('card', 0); click('card', 1);
  assert.equal(state.money, before);
  const cost = state.corporationNorthAmericaView.quarter.cards[1].cost;
  click('confirm');
  assert.equal(state.money, before - cost);
  assert.equal(state.corporationNorthAmerica.activeQuarter.roundIndex, 1);
  assert.match(host.innerHTML, /Round 2 \/ 5/);
});

test('Controller keeps Skip free and confirmed, updates cash availability, and resumes an unchanged quarter', t => {
  const state = quarterState();
  const { host, click, panel } = controllerFixture(t, state);
  click('continue');
  state.money = 0; state.emitChange();
  assert.equal(host.querySelector('[data-na-card="0"]').disabled, true);
  click('card', 0); click('confirm');
  assert.equal(state.corporationNorthAmerica.activeQuarter.roundIndex, 0);
  click('skip-prompt'); click('skip-cancel');
  assert.equal(state.corporationNorthAmerica.activeQuarter.roundIndex, 0);
  click('skip-prompt'); click('skip');
  assert.equal(state.corporationNorthAmerica.activeQuarter.roundIndex, 1);
  assert.equal(state.money, 0);
  const before = JSON.stringify(state.corporationNorthAmerica.activeQuarter);
  click('close');
  host.classList.remove('hidden'); panel.open(host); click('continue');
  assert.equal(JSON.stringify(state.corporationNorthAmerica.activeQuarter), before);
  state.money = 5000000; state.emitChange();
  assert.equal(host.querySelector('[data-na-card="0"]').disabled, false);
});

test('Controller applies Counteroffer and displays result; Major Player reveal acknowledges once', t => {
  const state = quarterState();
  const { host, click, panel } = controllerFixture(t, state);
  click('continue'); click('card', 2); click('confirm');
  assert.equal(state.corporationNorthAmerica.activeQuarter.momentum, 0);
  assert.equal(state.corporationNorthAmerica.activeQuarter.gains.enterprise, 3);
  for (let i = 0; i < 4; i++) { click('skip-prompt'); click('skip'); }
  assert.match(host.innerHTML, /data-na-view="result"/);
  assert.equal(state.corporationNorthAmerica.activeQuarter, null);
  state.corporationNorthAmerica.lastResult.majorPlayerNew = true;
  click('result-continue');
  assert.match(host.innerHTML, /Крупный игрок/);
  click('milestone-close');
  assert.equal(state.corporationNorthAmerica.lastResult, null);
  panel.open(host);
  assert.doesNotMatch(host.innerHTML, /data-na-view="milestone"/);
});

test('Region integration uses the existing owner and UI has no RNG, timer or canonical writes', () => {
  const ui = readFileSync(new URL('../src/ui/corporationNorthAmericaUI.js', import.meta.url), 'utf8');
  const owner = readFileSync(new URL('../src/ui/corporationUI.js', import.meta.url), 'utf8');
  const tabs = readFileSync(new URL('../src/ui/corporationTabs.js', import.meta.url), 'utf8');
  assert.match(owner, /northAmericaPanel\.open\(host\)/);
  assert.match(tabs, /data-corp-market="north-america"/);
  assert.match(ui, /prefers-reduced-motion/);
  for (const forbidden of ['Math.random', 'setInterval', 'localStorage', 'state.money +=', 'state.money -=', 'state.reputation =']) assert.equal(ui.includes(forbidden), false);
});

test('Overview localizes directions/status, explains partnerships and uses remaining positions', () => {
  const state = stateForUI(); state.markCorporationNorthAmericaIntroSeen();
  const initial = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  for (const label of ['Позиция на рынке', 'Статус', 'Старт', 'Компании', 'Аудитория', 'Партнёрства', 'Снижает стартовое влияние Nexora', 'Как помогают партнёрства?', 'Каждые 25 позиций', '0–24 → 20', '100 → 12', 'Начать квартал', '? Как играть']) assert.ok(initial.includes(label), label);
  for (const label of ['MARKET POSITION', 'STATUS', 'Market Entry', 'Enterprise', 'Consumer', 'Ecosystem', 'MARKET ADVANTAGES']) assert.equal(initial.includes(label), false, label);
  assert.match(initial, /До статуса «Закрепление»: ещё 40 позиций/);
  state.corporationNorthAmerica.positions = { enterprise: 6, consumer: 21, ecosystem: 11 };
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /До статуса «Закрепление»: ещё 2 позиции/);
  state.corporationNorthAmerica.positions.consumer++;
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /ещё 1 позиция/);
});

test('Bonus block is absent when empty and shows only real localized advantages', () => {
  const state = stateForUI(); state.markCorporationNorthAmericaIntroSeen();
  assert.doesNotMatch(northAmericaPanelMarkup(state.corporationNorthAmericaView), /na-advantages/);
  state.corporationProducts.codeCloud = { developmentStage: 3, specialization: 'enterprise' };
  state.corporationAssets = [{ acquired: true, upgradeLevel: 2 }, { acquired: true, upgradeLevel: 2 }];
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(markup, /na-advantages/);
  assert.match(markup, /Бонусы/);
  assert.match(markup, /Code Cloud<\/b><br>Компании \+2/);
  assert.match(markup, /Развитые SaaS<\/b><br>Партнёрства \+2/);
  assert.doesNotMatch(markup, /Нет активных|Enterprise Platform|Scale/);
});

test('Major Player missing-direction hints do not display a meaningless zero/progress', () => {
  const state = stateForUI(); state.markCorporationNorthAmericaIntroSeen();
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 49, ecosystem: 11 };
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(markup, /Для статуса «Крупный игрок» доведите ещё одно направление до 50/);
  assert.doesNotMatch(markup, /ещё 0|Следующий этап|160 \/ 160/);
  // Covers the generic hint with a presentation fixture (no alternative domain rules).
  const view = state.corporationNorthAmericaView;
  view.segments.forEach(segment => { segment.position = 49; });
  assert.match(northAmericaPanelMarkup(view), /доведите минимум два направления до 50/);
});

test('Target, Counteroffer, strategies and pressure feedback use player-facing Russian labels', () => {
  const state = quarterState(); const view = state.corporationNorthAmericaView;
  const quarter = northAmericaPanelMarkup(view, { mode: 'quarter' });
  for (const label of ['Цель Nexora', 'Забрать: влияние Nexora -5', 'Пропустить: влияние Nexora +16', 'Крупный контракт', 'Контрпредложение', 'Перехватить цель Nexora', 'Компании +3', 'Влияние Nexora -20', 'Влияние Nexora', 'Рост рынка', 'С учётом бонусов']) assert.ok(quarter.includes(label), label);
  for (const label of ['Enterprise', 'Consumer', 'Ecosystem', 'NEXORA', 'MOMENTUM', 'MARKET PRESSURE', 'Counteroffer', 'Momentum']) assert.equal(quarter.includes(label), false, label);
  const strategy = northAmericaPanelMarkup(view, { mode: 'strategy' });
  for (const label of ['Фокус на компаниях', 'Фокус на аудитории', 'Фокус на партнёрствах', 'Стратегия действует только в этом квартале', 'Другие направления всё равно можно развивать']) assert.ok(strategy.includes(label), label);
  state.corporationNorthAmerica.activeQuarter.momentum = 67;
  const reduced = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', feedback: { gains: {}, beforePressure: 1, pressure: .85 } });
  assert.match(reduced, /Рост рынка снижен/); assert.match(reduced, /×1.00 → ×0.85/); assert.match(reduced, /Влияние Nexora выросло/);
  const increased = northAmericaPanelMarkup(view, { mode: 'quarter', feedback: { gains: {}, beforePressure: 1, pressure: 1.1 } });
  assert.match(increased, /Влияние Nexora снизилось/); assert.match(increased, /×1.00 → ×1.10/);
});

test('Every opportunity, including major variants, is localized without altering canonical data', async () => {
  const { NORTH_AMERICA_CARDS } = await import('../src/game/northAmericaRules.js');
  const { northAmericaCardLabel } = await import('../src/ui/northAmericaPresentation.js');
  const labels = ['Крупный контракт', 'Облачный контракт', 'Массовый запуск', 'Рекламная кампания', 'Партнёрство с платформой', 'Сообщество разработчиков', 'Совместный проект', 'Партнёрская акция', 'Контрпредложение'];
  Object.keys(NORTH_AMERICA_CARDS).filter(id => id !== 'major_opportunity').forEach((id, index) => assert.equal(northAmericaCardLabel({ templateId: id }), labels[index]));
  for (const [segment, label] of Object.entries({ enterprise: 'Очень крупный контракт', consumer: 'Большой запуск', ecosystem: 'Крупное партнёрство' })) assert.equal(northAmericaCardLabel({ templateId: 'major_opportunity', rewards: { [segment]: 11 } }), label);
});

test('Help v2 acknowledges once, reopens on demand, restores the previous screen and resets scroll', t => {
  const state = stateForUI(); const { host, panel, click } = controllerFixture(t, state);
  assert.match(host.innerHTML, /data-na-view="help"/);
  for (const label of ['Крупные клиенты и контракты', 'Рост количества пользователей', 'Партнёры и интеграции', '5 Round', 'выбрать можно только одну', 'снизится на 5', 'конкурент получит цель', 'тем меньше позиции', '+20%', 'Понятно']) assert.ok(host.innerHTML.includes(label), label);
  host.scrollTop = 300; click('intro');
  assert.equal(host.scrollTop, 0); assert.equal(state.corporationNorthAmerica.introSeenVersion, 2);
  host.scrollTop = 200; panel.open(host);
  assert.equal(host.scrollTop, 0); assert.match(host.innerHTML, /data-na-view="overview"/);
  click('help'); assert.match(host.innerHTML, /data-na-view="help"/);
  host.scrollTop = 200; click('intro'); assert.equal(host.scrollTop, 0); assert.match(host.innerHTML, /data-na-view="overview"/);
  click('strategy'); click('select-strategy', 'consumer');
  click('help'); click('close');
  assert.match(host.innerHTML, /data-na-view="strategy"/); assert.match(host.innerHTML, /aria-pressed="true"/);
  assert.equal(host.classList.contains('hidden'), false);
  click('close'); assert.equal(host.classList.contains('hidden'), true);
});

test('Legacy introSeen save sees Help v2 once without changing its generated quarter', t => {
  const state = quarterState(); const old = state.corporationSaveSnapshot();
  delete old.corporationNorthAmerica.introSeenVersion;
  old.corporationNorthAmerica.introSeen = true;
  localStorage.removeItem('code-empire-save-v2');
  localStorage.setItem('code-empire-corporation-v1', JSON.stringify(old));
  const restored = new GameState(); const quarter = JSON.stringify(restored.corporationNorthAmerica.activeQuarter);
  const { host, click, panel } = controllerFixture(t, restored);
  assert.equal(restored.corporationNorthAmerica.introSeenVersion, 1);
  assert.match(host.innerHTML, /data-na-view="help"/);
  click('close');
  assert.equal(restored.corporationNorthAmerica.introSeenVersion, 2);
  assert.equal(JSON.stringify(restored.corporationNorthAmerica.activeQuarter), quarter);
  panel.open(host); assert.match(host.innerHTML, /data-na-view="overview"/);
  assert.equal(new GameState().corporationNorthAmerica.introSeenVersion, 2);
  click('continue'); click('card', 0); click('help'); click('intro');
  assert.match(host.innerHTML, /data-na-view="quarter"/);
  assert.equal(JSON.stringify(restored.corporationNorthAmerica.activeQuarter), quarter);
  assert.equal(host.querySelector('[data-na-action="confirm"]').disabled, false);
});

test('Help remains available while a result is pending, without acknowledging its receipt', t => {
  const state = quarterState();
  for (let i = 0; i < 5; i++) { const q = state.corporationNorthAmerica.activeQuarter; state.confirmCorporationNorthAmericaRound(q.id, q.roundIndex, 'skip'); }
  const result = JSON.stringify(state.corporationNorthAmerica.lastResult);
  const { host, click } = controllerFixture(t, state);
  click('help'); assert.match(host.innerHTML, /data-na-view="help"/);
  click('intro'); assert.match(host.innerHTML, /data-na-view="result"/);
  assert.equal(JSON.stringify(state.corporationNorthAmerica.lastResult), result);
  for (const label of ['Квартал завершён', 'Расходы за квартал', 'Рост позиции', 'Влияние Nexora', 'Позиция на рынке', 'Доход региона', 'Репутация']) assert.ok(host.innerHTML.includes(label), label);
});

test('Layout bounds all views within the existing shell and uses a sticky close header', () => {
  const ui = readFileSync(new URL('../src/ui/corporationNorthAmericaUI.js', import.meta.url), 'utf8');
  assert.match(ui, /#corp-side:has\(>\.na-panel\)\{top:78px;bottom:12px;padding:0;overflow:auto/);
  assert.match(ui, /\.na-header\{position:sticky;top:0/);
  assert.match(ui, /overscroll-behavior:contain/);
  assert.match(ui, /\.corp-world:has\(>#corp-side:not\(\.hidden\)>\.na-panel\)\{overflow:clip\}/);
  assert.doesNotMatch(ui, /position:fixed|padding-top:26px/);
});
