const PROFIT_TARGET = 6_000;
const CENTER_INCOME_TARGET = 8_000;

export function bindCompanyBusinessMilestone(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  const goalsShort = document.querySelector('#goals-short');
  if (!panel || !title || !content || !goalsShort) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');

  function centerProgress() {
    const businesses = Object.values(state.companyBusinesses || {});
    const launched = businesses.filter(business => business.level > 0).length;
    const stages = businesses.reduce((sum, business) => sum + business.level, 0);
    return { launched, stages };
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
    const allDepartmentsLv4 = state.departments.engineering >= 4 && state.departments.sales >= 4 && state.departments.operations >= 4;
    return [
      { ok: progress.launched >= 3, text: `Запустить 3 направления (${progress.launched}/3)` },
      { ok: progress.stages >= 6, text: `Развить 6 этапов Центра (${progress.stages}/6)` },
      { ok: state.companyBusinessIncomePerSecond >= CENTER_INCOME_TARGET, text: `Доход Центра 8 000 ₽/сек (+${fmt(state.companyBusinessIncomePerSecond)})` },
      { ok: allDepartmentsLv4, text: `Все отделы Lv.4 (${state.departments.engineering}/${state.departments.sales}/${state.departments.operations})` }
    ];
  }

  function activeGoals() {
    return state.companyBusinessCenterUnlocked ? afterUnlockGoals() : beforeUnlockGoals();
  }

  function renderGoalsPanel() {
    const goals = activeGoals();
    title.textContent = 'Цель главы';
    content.innerHTML = `<div class="goal-hero"><span>${state.companyBusinessCenterUnlocked ? '📡' : '🏙️'}</span><div><small>Глава 4</small><h3>${state.companyBusinessCenterUnlocked ? 'Развить собственный бизнес' : 'Подготовить компанию к новому этапу'}</h3></div></div><div class="goal-list">${goals.map(goal => `<div class="goal ${goal.ok ? 'done' : ''}">${goal.ok ? '✅' : '⬜'} <span>${goal.text}</span></div>`).join('')}</div><p class="panel-note">${state.companyBusinessCenterUnlocked ? 'Это цели второй половины Company. Числа пока тестовые — после игрового прогона мы отдельно отбалансируем переход в Corporation.' : 'Выполни эти условия, затем вручную открой Центр развития бизнеса.'}</p>`;
  }

  function sync() {
    if (state.stage !== 'company') return;
    const goals = activeGoals();
    goalsShort.textContent = `${goals.filter(goal => goal.ok).length}/${goals.length}`;
    if (!panel.classList.contains('hidden') && title.textContent === 'Цель главы') renderGoalsPanel();
  }

  state.addEventListener('change', sync);
  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    if (event.target.closest?.('#goals-button')) setTimeout(() => {
      renderGoalsPanel();
      sync();
    }, 0);
  }, true);
  window.addEventListener('company-business-center-unlocked', () => setTimeout(sync, 0));
  sync();
}
