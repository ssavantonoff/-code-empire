import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { staffOffer, startupOffer } from '../src/game/earlyActions.js';
import { GAME_SAVE_KEY } from '../src/game/gameSaveFormat.js';
import { cashReason, hireReasons, serverReason, setActionAvailability } from '../src/ui/actionAvailability.js';

function fresh(t) {
  let snapshot = null;
  const storage = {
    blocked: false,
    writes: 0,
    getItem: key => key === GAME_SAVE_KEY ? snapshot : null,
    setItem(key, value) {
      assert.equal(key, GAME_SAVE_KEY);
      if (this.blocked) throw new Error('Storage unavailable');
      snapshot = value;
      this.writes++;
    },
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  return { state: new GameState(), storage };
}

test('Studio Middle hire unlocks at 25% on the same button, then reacts to money and remaining slots', t => {
  const { state } = fresh(t);
  state.openStudio(0, true);
  state.setReputation(24);
  state.addMoney(35_000);
  const button = {
    title: '',
    ownerDocument: {
      createElement: () => ({
        textContent: '',
        classList: { contains: name => name === 'action-reason' },
      }),
    },
    after(note) { this.nextElementSibling = note; },
  };
  const refresh = () => setActionAvailability(button, ...hireReasons(state, 'middle', state.staff.middle));
  state.addEventListener('change', refresh);
  refresh();
  const note = button.nextElementSibling;
  assert.equal(button.disabled, true);
  assert.equal(note.textContent, 'Требуется 25% репутации.');
  assert.equal(state.changeEarlyTeam('middle', 0), false);

  state.changeReputation(1);
  assert.equal(button.disabled, false);
  assert.equal(note.hidden, true);
  state.setReputation(29);
  assert.equal(button.disabled, false);

  state.addMoney(-1);
  assert.equal(button.disabled, true);
  assert.match(note.textContent, /Недостаточно денег.*35\s000 ₽/);
  assert.equal(state.changeEarlyTeam('middle', 0), false);
  state.addMoney(500_000);
  for (let count = 0; count < state.employeeLimit; count++) {
    assert.equal(state.changeEarlyTeam('junior', count), true);
  }
  assert.equal(button.disabled, true);
  assert.equal(button.nextElementSibling, note);
  assert.match(note.textContent, /Нет свободных мест/);
  assert.equal(state.changeEarlyTeam('middle', 0), false);
  assert.equal(state.changeEarlyTeam('junior', 6, true), true);
  assert.equal(button.disabled, false);
});

test('hire uses the current catalog price, persists in v2 and rejects the same offer twice', t => {
  const { state, storage } = fresh(t);
  state.openStudio(0, true);
  state.setReputation(25);
  state.addMoney(100_000);
  const before = storage.writes;
  assert.equal(staffOffer(state, 'middle').price, 35_000);
  assert.equal(state.changeEarlyTeam('middle', 0), true);
  assert.equal(state.changeEarlyTeam('middle', 0), false);
  assert.equal(state.money, 65_000);
  assert.equal(state.teamIncomePerSecond, 300);
  assert.equal(storage.writes, before + 1);
  const restored = new GameState();
  assert.equal(restored.staff.middle, 1);
  assert.equal(restored.money, 65_000);
  assert.equal(staffOffer(restored, 'middle').price, 47_250);
  assert.deepEqual(hireReasons(restored, 'middle', 1).filter(Boolean), []);
});

test('Startup capacity reason reports the exact missing places and clears at the boundary', t => {
  const { state } = fresh(t);
  state.openStudio(0, true);
  state.fundStartup(0, true);
  state.productUsers = 800;
  assert.match(serverReason(state, 300), /300 пользователей.*100\./);
  assert.match(serverReason(state, 400), /400 пользователей.*200\./);
  assert.match(cashReason(state, 50_000), /50\s000 ₽/);
  state.productUsers = 700;
  assert.equal(serverReason(state, 300), '');
  assert.match(serverReason(state, 400), /100\./);
});

test('Startup growth updates limits and next price and rejects replay, including after reload', t => {
  const { state } = fresh(t);
  state.openStudio(0, true);
  state.fundStartup(0, true);
  state.addMoney(1_000_000);
  state.productUsers = 800;
  const product = startupOffer(state, 'product');
  assert.equal(product.price, 80_000);
  assert.match(serverReason(state, product.users), /50\./);
  assert.equal(state.buyStartupGrowth('product', product.level), false);
  assert.equal(state.buyStartupGrowth('servers', 2), true);
  assert.equal(serverReason(state, product.users), '');
  assert.equal(state.buyStartupGrowth('product', product.level), true);
  assert.equal(state.buyStartupGrowth('product', product.level), false);
  assert.equal(startupOffer(state, 'product').price, 160_000);
  const restored = new GameState();
  assert.equal(restored.productLevel, 2);
  assert.equal(restored.productUsers, 1050);
  assert.equal(restored.money, 800_000);
  assert.equal(restored.buyStartupGrowth('product', product.level), false);
  assert.equal(restored.buyStartupGrowth('product', 3), true);
  assert.equal(startupOffer(restored, 'product').price, 280_000);
});

test('contract reward and chapter progress publish together and rollback on a failed write', t => {
  const { state, storage } = fresh(t);
  state.addMoney(15_000);
  state.setReputation(58);
  state.buy('automation', 0, value => { value.automation = true; });
  for (let order = 0; order < 9; order++) state.completeProject(0, 0);
  const updates = [];
  state.addEventListener('change', () => updates.push({
    money: state.money, count: state.completedProjects, ready: state.canOpenStudio,
  }));
  const before = storage.writes;
  storage.blocked = true;
  assert.equal(state.completeProject(300, 2), false);
  assert.equal(state.completedProjects, 9);
  assert.equal(state.money, 15_000);
  assert.equal(state.reputation, 58);
  assert.equal(updates.length, 0);
  storage.blocked = false;
  assert.equal(state.completeProject(300, 2), true);
  assert.deepEqual(updates, [{ money: 15_300, count: 10, ready: true }]);
  assert.equal(storage.writes, before + 1);
  const restored = new GameState();
  assert.equal(restored.completedProjects, 10);
  assert.equal(restored.money, 15_300);
  assert.equal(restored.canOpenStudio, true);
});

test('one-time upgrade cannot charge or apply its bonus twice', t => {
  const { state, storage } = fresh(t);
  state.addMoney(2_000);
  const before = storage.writes;
  const effect = value => { value.speedMultiplier *= 1.25; };
  assert.equal(state.buy('laptop2', 1500, effect), true);
  assert.equal(state.buy('laptop2', 1500, effect), false);
  const restored = new GameState();
  assert.equal(storage.writes, before + 1);
  assert.equal(restored.money, 500);
  assert.equal(restored.speedMultiplier, 1.25);
  assert.equal(restored.buy('laptop2', 1500, effect), false);
});
