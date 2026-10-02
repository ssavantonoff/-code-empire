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
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /data-na-view="intro"/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /data-na-action="intro"/);
  state.markCorporationNorthAmericaIntroSeen();
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(markup, /data-na-view="overview"/);
  assert.match(markup, /0 \/ 300/);
  assert.match(markup, /Market Entry/);
  assert.match(markup, /Нет активных преимуществ/);
  assert.match(markup, /data-na-action="strategy"/);
});

test('Strategy selection and quarter cards present final values, target, Counteroffer and capacity', () => {
  const state = quarterState();
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'strategy', selectedStrategy: 'consumer' }), /aria-pressed="true"/);
  const quarter = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', selectedCard: 0 });
  assert.match(quarter, /Раунд 1\/5/);
  assert.match(quarter, /Enterprise \+11/);
  assert.match(quarter, /NEXORA TARGET/);
  assert.match(quarter, /Momentum \+16/);
  assert.match(quarter, /Nexora Momentum −20/);
  assert.match(quarter, /Enterprise \+3/);
  assert.match(quarter, /data-na-action="confirm" >Подтвердить/);
  state.corporationNorthAmerica.positions.enterprise = 98;
  const limited = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter' });
  assert.match(limited, /Enterprise \+2/);
  assert.match(limited, /MAX/);
  assert.match(limited, /Ограничено ёмкостью рынка/);
});

test('Unaffordable cards remain visible with shortage and Skip has explicit confirmation', () => {
  const state = quarterState(); state.money = 0;
  const markup = northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', skipConfirm: true });
  assert.match(markup, /data-na-card="0"[^>]*disabled/);
  assert.match(markup, /Не хватает/);
  assert.match(markup, /Nexora получит \+16 Momentum/);
  assert.match(markup, /data-na-action="skip-cancel"/);
  assert.match(markup, /data-na-action="skip"/);
});

test('Continue, threshold feedback, result and milestone states match permanent progression', () => {
  const state = quarterState();
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Продолжить квартал · Раунд 1\/5/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'quarter', feedback: {
    gains: { enterprise: 7 }, cost: 1800000, beforePressure: 1, pressure: .85
  } }), /Давление рынка усилилось/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 49, ecosystem: 11 };
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /хотя бы два сегмента рынка до 50/);
  state.corporationNorthAmerica.majorPlayerReached = true;
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Major Player/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 70, ecosystem: 50 };
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView), /Market Leader/);
  state.corporationNorthAmerica.positions = { enterprise: 100, consumer: 100, ecosystem: 100 };
  state.corporationNorthAmerica.activeQuarter = null;
  const full = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(full, /300 \/ 300/);
  assert.match(full, /46[\s\u00a0]000/);
  assert.match(full, /MARKET FULLY DEVELOPED/);
  assert.doesNotMatch(full, /data-na-action="strategy"/);
  state.corporationNorthAmerica.lastResult = { quarterId: 'na-quarter-1', before: { enterprise: 90, consumer: 95, ecosystem: 95 },
    after: { enterprise: 100, consumer: 100, ecosystem: 100 }, gains: { enterprise: 10, consumer: 5, ecosystem: 5 },
    totalGain: 20, moneySpent: 6000000, momentum: 65, totalBefore: 280, totalAfter: 300, incomeBefore: 42850, incomeAfter: 46000,
    reputationDelta: 0, reputationEnabled: false, majorPlayerNew: true, marketLeaderNew: true };
  const result = northAmericaPanelMarkup(state.corporationNorthAmericaView);
  assert.match(result, /data-na-view="result"/);
  assert.match(result, /280 → 300/);
  assert.match(result, /MARKET LEADER/);
  assert.doesNotMatch(result, /Репутация/);
  assert.match(northAmericaPanelMarkup(state.corporationNorthAmericaView, { mode: 'milestone' }), /MAJOR PLAYER/);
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
  assert.match(host.innerHTML, /Раунд 2\/5/);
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
  assert.match(host.innerHTML, /MAJOR PLAYER/);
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
