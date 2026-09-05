const COMPANY_PRICE = 1_500_000;

const DEPARTMENTS = [
  {
    role: 'engineering',
    icon: '🧠',
    name: 'Разработка',
    basePrice: 450_000,
    income: 500,
    text: '+500 ₽/сек за уровень · +8% скорости корпоративных контрактов'
  },
  {
    role: 'sales',
    icon: '🤝',
    name: 'Продажи',
    basePrice: 550_000,
    income: 900,
    text: '+900 ₽/сек за уровень · +10% награды за корпоративные контракты'
  },
  {
    role: 'operations',
    icon: '🛡️',
    name: 'Инфраструктура',
    basePrice: 400_000,
    income: 350,
    text: '+350 ₽/сек за уровень · −8% операционных расходов'
  }
];

const COMPANY_PROJECTS = [
  {
    id: 'enterprise-platform',
    icon: '🏙️',
    name: 'Enterprise-платформа',
    duration: 120_000,
    reward: 750_000,
    rep: 120,
    requirements: { engineering: 1, sales: 1 }
  },
  {
    id: 'digital-transformation',
    icon: '🔄',
    name: 'Цифровая трансформация бизнеса',
    duration: 150_000,
    reward: 1_100_000,
    rep: 170,
    requirements: { engineering: 2, sales: 2 }
  },
  {
    id: 'critical-infrastructure',
    icon: '🛰️',
    name: 'Критическая облачная инфраструктура',
    duration: 180_000,
    reward: 1_500_000,
    rep: 220,
    requirements: { engineering: 3, operations: 3 }
  }
];

export function bindCompanyUI(state) {
  const $ = selector => document.querySelector(selector);
  const panel = $('#panel');
  const panelTitle = $('#panel-title');
  const panelContent = $('#panel-content');
  const income = $('#income');
  const goalsShort = $('#goals-short');
  const projectCard = $('#project-card');
  const projectName = $('#project-name');
  const projectMeta = $('#project-meta');
  const projectProgress = $('#project-progress');
  const projectPercent = $('#project-percent');
  const fmt = value => Math.round(value).toLocaleString('ru-RU');

  let companyRunning = false;
  let clickBoost = 0;
  let passiveCarry = 0;
  let activeCompanyTab = 'office';

  const card = html => `<div class="item-card">${html}</div>`;

  function companyGoals() {
    return [
      { ok: state.departments.engineering >= 3, text: `Разработка Lv.3 (${state.departments.engineering}/3)` },
      { ok: state.departments.sales >= 3, text: `Продажи Lv.3 (${state.departments.sales}/3)` },
      { ok: state.departments.operations >= 3, text: `Инфраструктура Lv.3 (${state.departments.operations}/3)` },
      { ok: state.companyNetIncomePerSecond >= 8_000, text: `Чистая прибыль 8 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})` }
    ];
  }

  function startupRequirementsReady() {
    return state.productLevel >= 4 &&
      state.productUsers >= 3000 &&
      state.productIncomePerSecond >= 2000 &&
      state.serverCapacity >= 5000;
  }

  function renderCompanyHud() {
    if (state.stage !== 'company') return;
    income.classList.remove('hidden');
    income.textContent = `💵 +${fmt(state.companyNetIncomePerSecond)} ₽/сек`;
    const goals = companyGoals();
    goalsShort.textContent = `${goals.filter(goal => goal.ok).length}/${goals.length}`;
  }

  function injectCompanyTransition() {
    if (state.stage !== 'startup' || !panelContent || $('#open-company-card')) return;
    const heading = panelContent.textContent || '';
    if (!heading.includes('Масштабировать стартап')) return;

    const ready = startupRequirementsReady();
    const wrapper = document.createElement('div');
    wrapper.id = 'open-company-card';
    wrapper.innerHTML = card(`
      <div class="item-main">
        <div class="item-icon">🏙️</div>
        <div>
          <strong>Открыть IT-компанию</strong>
          <small>Новый офис, отделы и полноценная экономика бизнеса.</small>
        </div>
      </div>
      <div class="item-actions">
        <b>${fmt(COMPANY_PRICE)} ₽</b>
        <button id="open-company" ${(!ready || state.money < COMPANY_PRICE) ? 'disabled' : ''}>Открыть</button>
      </div>
    `);

    const requirements = document.createElement('p');
    requirements.className = 'panel-note';
    requirements.innerHTML = ready
      ? '✅ Стартап готов к масштабированию. Осталось подготовить капитал.'
      : `Для перехода нужны: CodeFlow v4 · 3 000 пользователей · 2 000 ₽/сек с продукта · серверы на 5 000 мест.`;

    panelContent.append(requirements, wrapper);
    const button = $('#open-company');
    if (button) button.onclick = openCompany;
  }

  function refreshCompanyTransitionButton() {
    if (state.stage !== 'startup') return;
    injectCompanyTransition();
    const button = $('#open-company');
    if (button) button.disabled = !startupRequirementsReady() || state.money < COMPANY_PRICE;
  }

  function openCompany() {
    if (!startupRequirementsReady() || state.money < COMPANY_PRICE) return;
    if (!state.openCompany(COMPANY_PRICE)) return;
    panel.classList.add('hidden');
    activeCompanyTab = 'office';
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      button.classList.toggle('active', button.dataset.tab === 'office');
    });
    window.dispatchEvent(new CustomEvent('stage-change', { detail: 'company' }));
    window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
    renderCompanyHud();
  }

  function departmentPrice(department) {
    const level = state.departments[department.role];
    return Math.round(department.basePrice * Math.pow(1.7, level - 1));
  }

  function renderDepartments() {
    panelTitle.textContent = 'Отделы';
    panelContent.innerHTML = `
      <div class="goal-hero"><span>🏢</span><div><small>Управление компанией</small><h3>Развивай отделы, а не отдельных сотрудников</h3></div></div>
      <p class="panel-note">У каждого отдела одна понятная роль. Максимальный уровень в этой главе — ${state.maxDepartmentLevel}.</p>
      <div class="card-list">
        ${DEPARTMENTS.map(department => {
          const level = state.departments[department.role];
          const maxed = level >= state.maxDepartmentLevel;
          const price = departmentPrice(department);
          return card(`
            <div class="item-main">
              <div class="item-icon">${department.icon}</div>
              <div>
                <strong>${department.name} · Lv.${level}</strong>
                <small>${department.text}</small>
              </div>
            </div>
            <div class="item-actions">
              <b>${maxed ? 'MAX' : `${fmt(price)} ₽`}</b>
              <button data-department="${department.role}" ${(maxed || state.money < price) ? 'disabled' : ''}>${maxed ? 'Готово' : 'Расширить'}</button>
            </div>
          `);
        }).join('')}
      </div>
    `;

    panelContent.querySelectorAll('[data-department]').forEach(button => {
      button.onclick = () => {
        const department = DEPARTMENTS.find(item => item.role === button.dataset.department);
        if (!department) return;
        const price = departmentPrice(department);
        if (state.upgradeDepartment(department.role, price)) {
          renderCompanyHud();
          renderDepartments();
        }
      };
    });
  }

  function renderCompanyGrowth() {
    panelTitle.textContent = 'Экономика компании';
    panelContent.innerHTML = `
      <div class="goal-hero"><span>📊</span><div><small>Глава 4</small><h3>Компания должна быть прибыльной</h3></div></div>
      <div class="startup-stats">
        <span>📈 <b>+${fmt(state.companyGrossIncomePerSecond)}</b><small>валовый доход ₽/сек</small></span>
        <span>📉 <b>−${fmt(state.companyExpensesPerSecond)}</b><small>расходы ₽/сек</small></span>
        <span>💵 <b>+${fmt(state.companyNetIncomePerSecond)}</b><small>чистая прибыль ₽/сек</small></span>
      </div>
      <p class="panel-note">Расходы появляются только сейчас, когда бизнес стал достаточно большим. Инфраструктура снижает их, а остальные отделы увеличивают возможности компании.</p>
      <div class="card-list">
        ${card(`<div class="item-main"><div class="item-icon">🧠</div><div><strong>Разработка Lv.${state.departments.engineering}</strong><small>Скорость корпоративных контрактов: ×${state.companyContractSpeedMultiplier.toFixed(2)}</small></div></div>`)}
        ${card(`<div class="item-main"><div class="item-icon">🤝</div><div><strong>Продажи Lv.${state.departments.sales}</strong><small>Награда за корпоративные контракты: ×${state.companyContractRewardMultiplier.toFixed(2)}</small></div></div>`)}
        ${card(`<div class="item-main"><div class="item-icon">🛡️</div><div><strong>Инфраструктура Lv.${state.departments.operations}</strong><small>Множитель расходов: ×${state.companyExpenseReductionMultiplier.toFixed(2)}</small></div></div>`)}
      </div>
    `;
  }

  function projectUnlocked(project) {
    return Object.entries(project.requirements || {}).every(([role, level]) => state.departments[role] >= level);
  }

  function projectRequirement(project) {
    const labels = { engineering: 'Разработка', sales: 'Продажи', operations: 'Инфраструктура' };
    return Object.entries(project.requirements || {})
      .filter(([role, level]) => state.departments[role] < level)
      .map(([role, level]) => `${labels[role]} Lv.${level}`)
      .join(' · ');
  }

  function renderCompanyWork() {
    panelTitle.textContent = 'Корпоративные контракты';
    if (companyRunning) {
      panelContent.innerHTML = '<div class="goal-hero"><span>💼</span><div><small>Контракт выполняется</small><h3>Сначала заверши текущий проект</h3></div></div><p class="panel-note">Ноутбуки по-прежнему ускоряют работу, но основной рост теперь идёт через отдел разработки.</p>';
      return;
    }

    panelContent.innerHTML = `
      <p class="panel-note">В компании меньше типов контрактов, но каждый из них крупнее. Новые открываются развитием нужных отделов.</p>
      <div class="card-list">
        ${COMPANY_PROJECTS.map(project => {
          const unlocked = projectUnlocked(project);
          const requirement = projectRequirement(project);
          const reward = Math.round(project.reward * state.rewardMultiplier * state.companyContractRewardMultiplier);
          return card(`
            <div class="item-main">
              <div class="item-icon">${project.icon}</div>
              <div>
                <strong>${project.name}</strong>
                <small>${Math.round(project.duration / 1000 / state.companyContractSpeedMultiplier)} сек · +${project.rep} ⭐${requirement ? ` · нужно ${requirement}` : ''}</small>
              </div>
            </div>
            <div class="item-actions">
              <b>${fmt(reward)} ₽</b>
              <button data-company-project="${project.id}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Взять' : '🔒'}</button>
            </div>
          `);
        }).join('')}
      </div>
    `;

    panelContent.querySelectorAll('[data-company-project]').forEach(button => {
      button.onclick = () => {
        const project = COMPANY_PROJECTS.find(item => item.id === button.dataset.companyProject);
        if (project && projectUnlocked(project)) beginCompanyProject(project);
      };
    });
  }

  function renderCompanyGoals() {
    panelTitle.textContent = 'Цель главы';
    const goals = companyGoals();
    panelContent.innerHTML = `
      <div class="goal-hero"><span>🏙️</span><div><small>Глава 4</small><h3>Построить устойчивую IT-компанию</h3></div></div>
      <div class="goal-list">
        ${goals.map(goal => `<div class="goal ${goal.ok ? 'done' : ''}">${goal.ok ? '✅' : '⬜'} <span>${goal.text}</span></div>`).join('')}
      </div>
      <p class="panel-note">Пока это базовые цели главы. Корпорацию и новые системы добавим только после того, как этот слой будет хорошо ощущаться в игре.</p>
    `;
  }

  function renderCompanyPanel(tab) {
    activeCompanyTab = tab;
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
    panel.classList.remove('hidden');
    if (tab === 'work') renderCompanyWork();
    else if (tab === 'growth') renderCompanyGrowth();
    else if (tab === 'team') renderDepartments();
    else if (tab === 'goals') renderCompanyGoals();
  }

  function closeCompanyPanel() {
    panel.classList.add('hidden');
    activeCompanyTab = 'office';
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button.dataset.tab === 'office'));
  }

  function beginCompanyProject(project) {
    if (companyRunning) return;
    companyRunning = true;
    clickBoost = 0;
    closeCompanyPanel();
    projectCard.classList.remove('hidden');
    projectName.textContent = project.name;
    const expectedReward = Math.round(project.reward * state.rewardMultiplier * state.companyContractRewardMultiplier);
    projectMeta.textContent = `${fmt(expectedReward)} ₽ · +${project.rep} ⭐ · корпоративный контракт`;
    projectProgress.style.width = '0%';
    projectPercent.textContent = '0%';

    const duration = project.duration / state.speedMultiplier / state.companyContractSpeedMultiplier;
    const startedAt = performance.now();
    const frame = now => {
      const progress = Math.min(1, (now - startedAt + clickBoost) / duration);
      projectProgress.style.width = `${progress * 100}%`;
      projectPercent.textContent = `${Math.floor(progress * 100)}%`;
      if (progress < 1) {
        requestAnimationFrame(frame);
        return;
      }

      state.completeProject(project.reward, project.rep, state.companyContractRewardMultiplier);
      companyRunning = false;
      projectPercent.textContent = '100%';
      projectName.textContent = `✅ ${project.name}`;
      projectMeta.textContent = `+${fmt(expectedReward)} ₽ · +${project.rep} ⭐`;
      window.dispatchEvent(new CustomEvent('project-complete'));
      renderCompanyHud();
      setTimeout(() => projectCard.classList.add('hidden'), 1100);
    };
    requestAnimationFrame(frame);
  }

  function interceptCompanyNavigation(event) {
    if (state.stage !== 'company') return;
    const button = event.currentTarget;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.dataset.tab === 'office') closeCompanyPanel();
    else renderCompanyPanel(button.dataset.tab);
  }

  document.querySelectorAll('.bottom-nav button').forEach(button => {
    button.addEventListener('click', interceptCompanyNavigation, true);
  });

  const goalsButton = $('#goals-button');
  if (goalsButton) {
    goalsButton.addEventListener('click', event => {
      if (state.stage === 'company') {
        event.preventDefault();
        event.stopImmediatePropagation();
        renderCompanyPanel('goals');
      } else if (state.stage === 'startup') {
        setTimeout(injectCompanyTransition, 0);
      }
    }, true);
  }

  const closeButton = $('#close-panel');
  if (closeButton) {
    closeButton.addEventListener('click', event => {
      if (state.stage !== 'company') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeCompanyPanel();
    }, true);
  }

  window.addEventListener('laptop-click', () => {
    if (state.stage === 'company' && companyRunning) clickBoost += 300;
  });

  const observer = new MutationObserver(() => {
    if (state.stage === 'startup') injectCompanyTransition();
  });
  observer.observe(panelContent, { childList: true, subtree: false });

  state.addEventListener('change', () => {
    if (state.stage === 'company') {
      renderCompanyHud();
      if (!panel.classList.contains('hidden')) {
        if (activeCompanyTab === 'growth') renderCompanyGrowth();
      }
    } else if (state.stage === 'startup') {
      refreshCompanyTransitionButton();
    }
  });

  setInterval(() => {
    if (state.stage !== 'company') return;
    const rate = state.companyNetIncomePerSecond;
    if (rate <= 0) return;
    passiveCarry += rate / 4;
    if (passiveCarry >= 1) {
      const whole = Math.floor(passiveCarry);
      passiveCarry -= whole;
      state.addMoney(whole);
    }
  }, 250);
}
