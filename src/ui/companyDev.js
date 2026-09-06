const STARTUP_PRICE = 300_000;
const COMPANY_PRICE = 1_500_000;

export function bindCompanyDev(state) {
  function ensureCompanyButton() {
    const panel = document.querySelector('#dev-panel');
    if (!panel) return;

    const resetButton = panel.querySelector('[data-dev="reset"]');

    if (!panel.querySelector('[data-company-dev="company"]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.companyDev = 'company';
      button.textContent = 'Открыть IT-компанию';
      if (resetButton?.parentElement) resetButton.parentElement.insertBefore(button, resetButton);
      else panel.appendChild(button);
    }

    if (!panel.querySelector('[data-dev="company-task"]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.dev = 'company-task';
      button.textContent = '+ Mini Task';
      if (resetButton?.parentElement) resetButton.parentElement.insertBefore(button, resetButton);
      else panel.appendChild(button);
    }

    if (!panel.querySelector('[data-dev="company-task-clear"]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.dev = 'company-task-clear';
      button.textContent = 'Clear Tasks';
      if (resetButton?.parentElement) resetButton.parentElement.insertBefore(button, resetButton);
      else panel.appendChild(button);
    }
  }

  function openCompanyFromDev() {
    if (state.stage === 'company') return;

    if (state.stage === 'freelancer') state.openStudio();

    if (state.stage === 'studio') {
      state.money += STARTUP_PRICE;
      state.fundStartup(STARTUP_PRICE);
    }

    if (state.stage !== 'startup') return;

    state.productLevel = Math.max(state.productLevel, 4);
    state.productUsers = Math.max(state.productUsers, 3000);
    state.productIncomePerSecond = Math.max(state.productIncomePerSecond, 2000);
    state.serverCapacity = Math.max(state.serverCapacity, 5000);
    state.money += COMPANY_PRICE;

    if (!state.openCompany(COMPANY_PRICE)) return;

    document.querySelector('#panel')?.classList.add('hidden');
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      button.classList.toggle('active', button.dataset.tab === 'office');
    });

    window.dispatchEvent(new CustomEvent('stage-change', { detail: 'company' }));
    window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
  }

  window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'd' || event.repeat) return;
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    queueMicrotask(ensureCompanyButton);
  });

  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-company-dev="company"]');
    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    openCompanyFromDev();
  }, true);
}