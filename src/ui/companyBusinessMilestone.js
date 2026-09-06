const PROFIT_TARGET = 6_000;
const FINAL_PROFIT_TARGET = 20_000;
const FINAL_TASK_TARGET = 30;
const CORPORATION_PRICE = 50_000_000;

const SPECIAL_UPGRADES = [
  'company-rnd-lab',
  'company-promotion-department',
  'company-capacity-reserve'
];

export function bindCompanyBusinessMilestone(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  const goalsShort = document.querySelector('#goals-short');
  if (!panel || !title || !content || !goalsShort) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');
  if (!Number.isFinite(state.companyCompletedTasks)) state.companyCompletedTasks = 0;
  if (typeof state.companyCorporationCreated !== 'boolean') state.companyCorporationCreated = false;

  function centerProgress() {
    const businesses = Object.values(state.companyBusinesses || {});
    return {
      launched: businesses.filter(business => business.level > 0).length,
      stages: businesses.reduce((sum, business) => sum + business.level, 0)
    };
  }

  function specialProgress() {
    return SPECIAL_UPGRADES.filter(id => state.purchases.has(id)).length;
  }

  function beforeUnlockGoals() {
    return [
      { ok: state.departments.engineering >= 3, text: `Разработка Lv.3 (${state.departments.engineering}/3)` },
      { ok: state.departments.sales >= 3, text: `Продажи Lv.3 (${state.departments.sales}/3)` },
      { ok: state.departments.operations >= 3, text: `Инфраструктура Lv.3 (${state.departments.operations}/3)` },
      { ok: state.companyNetIncomePerSecond >= PROFIT_TARGET, text: `Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})` }
    ];
  }

  function afterUnlockGoals() {
    const progress = centerProgress();
    const lv5Count = ['engineering', 'sales', 'operations'].filter(role => state.departments[role] >= 5).length;
    const specialCount = specialProgress();
    const structureReady = lv5Count === 3 && specialCount === 3;
    return [
      { ok: progress.stages >= 12, text: `Центр развития 12/12 (${Math.min(progress.stages, 12)}/12)` },
      { ok: state.companyNetIncomePerSecond >= FINAL_PROFIT_TARGET, text: `Чистая прибыль 20 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})` },
      { ok: structureReady, text: `Компания полностью развита · отделы Lv.5 ${lv5Count}/3 · специализации ${specialCount}/3` },
      { ok: state.companyCompletedTasks >= FINAL_TASK_TARGET, text: `Выполнить 30 задач (${Math.min(state.companyCompletedTasks, FINAL_TASK_TARGET)}/${FINAL_TASK_TARGET})` }
    ];
  }

  function activeGoals() {
    return state.companyBusinessCenterUnlocked ? afterUnlockGoals() : beforeUnlockGoals();
  }

  function finalGoalsReady() {
    return state.companyBusinessCenterUnlocked && afterUnlockGoals().every(goal => goal.ok);
  }

  function corporationMarkup() {
    if (!state.companyBusinessCenterUnlocked) return '';
    if (state.companyCorporationCreated) {
      return `<div class="item-card" id="corporation-transition-card"><div class="item-main"><div class="item-icon">🏙️</div><div><strong>Корпорация создана</strong><small>Company полностью завершена. Следующую главу проектируем отдельно.</small></div></div><div class="item-actions"><b>Готово</b><button disabled>✓</button></div></div>`;
    }
    if (!finalGoalsReady()) return '';
    return `<div class="item-card" id="corporation-transition-card"><div class="item-main"><div class="item-icon">🏙️</div><div><strong>Создать корпорацию</strong><small>Все требования Company выполнены. Осталось собрать инвестиционный капитал.</small></div></div><div class="item-actions"><b>${fmt(CORPORATION_PRICE)} ₽</b><button id="create-corporation" ${state.money < CORPORATION_PRICE ? 'disabled' : ''}>Создать</button></div></div>`;
  }

  function bindCorporationButton() {
    content.querySelector('#create-corporation')?.addEventListener('click', () => {
      if (!finalGoalsReady() || state.companyCorporationCreated || state.money < CORPORATION_PRICE) return;
      if (!state.spendMoney(CORPORATION_PRICE)) return;
      state.companyCorporationCreated = true;
      state.emitChange();
      renderGoalsPanel();
    }, { once: true });
  }

  function renderGoalsPanel() {
    const goals = activeGoals();
    const secondHalf = state.companyBusinessCenterUnlocked;
    title.textContent = 'Цель главы';
    content.innerHTML = `<div class="goal-hero"><span>${secondHalf ? '📡' : '🏙️'}</span><div><small>Глава 4</small><h3>${secondHalf ? 'Подготовить IT-компанию к Corporation' : 'Подготовить компанию к Центру развития'}</h3></div></div><div class="goal-list">${goals.map((goal, index) => `<div class="goal ${goal.ok ? 'done' : ''}" data-company-milestone-goal="${index}">${goal.ok ? '✅' : '⬜'} <span>${goal.text}</span></div>`).join('')}</div><p class="panel-note">${secondHalf ? '50 000 000 ₽ не входят в цели: после выполнения требований это отдельная инвестиция в переход к Corporation.' : 'Выполни эти условия, затем вручную открой Центр развития.'}</p>${corporationMarkup()}`;
    bindCorporationButton();
  }

  function refreshOpenGoalsPanel(goals) {
    if (panel.classList.contains('hidden') || title.textContent !== 'Цель главы') return;
    if (panel.classList.contains('company-event-window')) return;

    goals.forEach((goal, index) => {
      const row = content.querySelector(`[data-company-milestone-goal="${index}"]`);
      if (!row) return;
      row.classList.toggle('done', goal.ok);
      row.innerHTML = `${goal.ok ? '✅' : '⬜'} <span>${goal.text}</span>`;
    });

    const card = content.querySelector('#corporation-transition-card');
    const shouldHaveCard = state.companyCorporationCreated || finalGoalsReady();
    if (Boolean(card) !== shouldHaveCard) {
      renderGoalsPanel();
      return;
    }

    const button = content.querySelector('#create-corporation');
    if (button) button.disabled = state.money < CORPORATION_PRICE || !finalGoalsReady();
  }

  function sync() {
    if (state.stage !== 'company') return;
    const goals = activeGoals();
    goalsShort.textContent = `${goals.filter(goal => goal.ok).length}/${goals.length}`;
    refreshOpenGoalsPanel(goals);
  }

  state.addEventListener('change', sync);
  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    if (event.target.closest?.('#goals-button')) setTimeout(() => {
      if (panel.classList.contains('company-event-window')) return;
      renderGoalsPanel();
      sync();
    }, 0);
  }, true);
  window.addEventListener('company-business-center-unlocked', () => setTimeout(() => {
    if (!panel.classList.contains('company-event-window') && title.textContent === 'Цель главы') renderGoalsPanel();
    sync();
  }, 0));
  sync();
}
