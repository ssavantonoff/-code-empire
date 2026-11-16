import { GAME_SAVE_KEY, LEGACY_CORPORATION_SAVE_KEY } from './gameSaveFormat.js';

const MESSAGES = {
  storage: 'Не удалось сохранить прогресс. Проверьте хранилище браузера.',
  invalid: 'Сохранение повреждено. Исходные данные оставлены без изменений.',
  version: 'Эта версия игры не может прочитать сохранение. Исходные данные оставлены без изменений.',
  conflict: 'Прогресс изменился в другой вкладке. Обновите страницу, чтобы загрузить актуальное сохранение.',
  'other-tab': 'Игра уже открыта в другой вкладке. Закройте её и обновите эту страницу, чтобы продолжить с сохранением.',
  unavailable: 'Не удалось сохранить прогресс. Проверьте хранилище браузера. Для безопасного сохранения откройте игру через HTTPS или localhost в современном браузере.'
};

// Hold an exclusive origin lock while this page can write. localStorage alone
// cannot make the comparison and write atomic across multiple tabs.
export async function acquireGameSaveLease(locks = globalThis.navigator?.locks) {
  if (!locks) return { issue: 'unavailable' };
  return new Promise(resolve => {
    Promise.resolve().then(() => locks.request(GAME_SAVE_KEY, { ifAvailable: true }, lock => {
      if (!lock) { resolve({ issue: 'other-tab' }); return; }
      return new Promise(release => resolve({ release }));
    })).catch(() => resolve({ issue: 'unavailable' }));
  });
}

export function bindGameSaveLifecycle(state, lease) {
  const warning = document.createElement('p');
  warning.className = 'game-save-warning';
  warning.setAttribute('role', 'status');
  document.body.appendChild(warning);
  function renderWarning() {
    warning.textContent = MESSAGES[state.saveIssue] || '';
    warning.hidden = !warning.textContent;
  }
  const flush = () => state.saveProgress({ pendingOnly: true });
  state.addEventListener('save-status', renderWarning);
  renderWarning();
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === GAME_SAVE_KEY || event.key === LEGACY_CORPORATION_SAVE_KEY) state.checkSaveAccess();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', () => {
    flush();
    lease.release?.();
    lease.release = undefined;
  });
  window.addEventListener('pageshow', async event => {
    if (!event.persisted || lease.issue) return;
    Object.assign(lease, await acquireGameSaveLease());
    state.checkSaveAccess();
  });
  setInterval(flush, 1000);
}
