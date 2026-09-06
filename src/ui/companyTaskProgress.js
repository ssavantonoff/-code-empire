export function bindCompanyTaskProgress(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  if (!panel || !title || !content) return;

  const TARGET = 30;

  function progressText() {
    const completed = Math.min(Number(state.companyCompletedTasks) || 0, TARGET);
    return `Выполнено задач для цели Company: ${completed}/${TARGET}`;
  }

  function inject() {
    if (state.stage !== 'company' || panel.classList.contains('hidden') || title.textContent !== 'Задачи') return;
    let progress = content.querySelector('#company-task-total-progress');
    if (!progress) {
      progress = document.createElement('div');
      progress.id = 'company-task-total-progress';
      progress.className = 'task-difficulty';
      const hero = content.querySelector('.goal-hero');
      if (hero) hero.after(progress);
      else content.prepend(progress);
    }
    progress.textContent = progressText();
  }

  document.addEventListener('click', event => {
    const nav = event.target.closest?.('.bottom-nav button');
    if (nav?.dataset?.tab === 'tasks' || event.target.closest?.('#back-to-company-tasks') || event.target.closest?.('#task-back')) {
      setTimeout(inject, 0);
    }
  }, true);

  state.addEventListener('change', () => {
    const progress = content.querySelector('#company-task-total-progress');
    if (progress) progress.textContent = progressText();
  });
}
