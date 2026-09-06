const PROFIT_TARGET = 6_000;

export function bindCompanyBusinessMilestone(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  const goalsShort = document.querySelector('#goals-short');
  if (!panel || !title || !content || !goalsShort) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');

  function goals() {
    return [
      state.departments.engineering >= 3,
      state.departments.sales >= 3,
      state.departments.operations >= 3,
      state.companyNetIncomePerSecond >= PROFIT_TARGET
    ];
  }

  function sync() {
    if (state.stage !== 'company') return;
    const values = goals();
    goalsShort.textContent = `${values.filter(Boolean).length}/4`;

    if (panel.classList.contains('hidden') || title.textContent !== 'Цель главы') return;
    const rows = content.querySelectorAll('.goal-list .goal');
    if (rows.length < 4) return;

    rows[3].classList.toggle('done', values[3]);
    rows[3].innerHTML = `${values[3] ? '✅' : '⬜'} <span>Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})</span>`;

    const note = content.querySelector('.panel-note');
    if (note) note.textContent = state.companyBusinessCenterUnlocked
      ? 'Центр развития открыт. Теперь создавай собственные бизнес-направления и наращивай постоянный доход.'
      : 'Эти четыре цели открывают Центр развития бизнеса — вторую половину главы Company.';
  }

  state.addEventListener('change', sync);
  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    if (event.target.closest?.('#goals-button')) setTimeout(sync, 0);
  }, true);
  window.addEventListener('company-business-center-unlocked', () => setTimeout(sync, 0));
  sync();
}
