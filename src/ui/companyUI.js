const COMPANY_PRICE = 1_500_000;
const STRATEGY_SWITCH_PRICE = 400_000;

const DEPARTMENTS = [
  { role: 'engineering', icon: '🧠', name: 'Разработка', basePrice: 450_000, text: '+500 ₽/сек за уровень · +8% скорости корпоративных контрактов' },
  { role: 'sales', icon: '🤝', name: 'Продажи', basePrice: 550_000, text: '+900 ₽/сек за уровень · +10% награды корпоративных контрактов' },
  { role: 'operations', icon: '🛡️', name: 'Инфраструктура', basePrice: 400_000, text: '+350 ₽/сек за уровень · −8% операционных расходов' }
];

const COMPANY_STRATEGIES = [
  { id: 'technology', icon: '🧠', name: 'Технологическое лидерство', text: '+15% скорости контрактов · +5% расходов', short: 'скорость и сложные проекты' },
  { id: 'growth', icon: '🚀', name: 'Агрессивный рост', text: '+15% награды контрактов · +10% расходов', short: 'максимум выручки' },
  { id: 'efficiency', icon: '⚙️', name: 'Операционная эффективность', text: '−18% расходов · −8% дохода отделов и наград', short: 'стабильная прибыль' }
];

const COMPANY_INVESTMENTS = [
  { id: 'company-analytics', icon: '📊', name: 'Бизнес-аналитика', price: 800_000, text: '+10% к доходу всех отделов' },
  { id: 'company-service-desk', icon: '🎧', name: 'Service Desk', price: 900_000, text: '−12% к операционным расходам' },
  { id: 'company-key-accounts', icon: '💼', name: 'Key Account программа', price: 1_200_000, text: '+10% к награде корпоративных контрактов' }
];

const COMPANY_PROJECTS = [
  { id: 'enterprise-platform', icon: '🏙️', name: 'Enterprise-платформа', duration: 120_000, reward: 750_000, rep: 120, requirements: { engineering: 1, sales: 1 } },
  { id: 'digital-transformation', icon: '🔄', name: 'Цифровая трансформация бизнеса', duration: 150_000, reward: 1_100_000, rep: 170, requirements: { engineering: 2, sales: 2 } },
  { id: 'critical-infrastructure', icon: '🛰️', name: 'Критическая облачная инфраструктура', duration: 180_000, reward: 1_500_000, rep: 220, requirements: { engineering: 3, operations: 3 } },
  { id: 'national-rollout', icon: '🌐', name: 'Национальный запуск платформы', duration: 210_000, reward: 2_200_000, rep: 300, requirements: { engineering: 4, sales: 3, operations: 3 } }
];

const STRATEGY_PROJECTS = {
  technology: { id: 'ai-modernization', icon: '🤖', name: 'AI-модернизация банка', duration: 190_000, reward: 2_600_000, rep: 280, requirements: { engineering: 3, operations: 2 } },
  growth: { id: 'market-expansion', icon: '📈', name: 'Масштабирование маркетплейса', duration: 200_000, reward: 2_900_000, rep: 300, requirements: { engineering: 2, sales: 4 } },
  efficiency: { id: 'cost-optimization', icon: '🏦', name: 'Оптимизация банковской платформы', duration: 175_000, reward: 2_300_000, rep: 260, requirements: { engineering: 2, operations: 4 } }
};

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
  const card = html => `<div class="item-card">${html}</div>`;

  let companyRunning = false;
  let clickBoost = 0;
  let passiveCarry = 0;
  let activeCompanyTab = 'office';

  function setCompanyNavigation(enabled) {
    const labels = enabled
      ? { office: ['🏢', 'Офис'], work: ['💼', 'Контракты'], growth: ['📊', 'Финансы'], team: ['🏬', 'Отделы'] }
      : { office: ['🏠', 'Офис'], work: ['📋', 'Работа'], growth: ['⬆️', 'Развитие'], team: ['👥', 'Команда'] };
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      const config = labels[button.dataset.tab];
      if (!config) return;
      button.innerHTML = `${config[0]}<span>${config[1]}</span>`;
    });
  }

  function syncDevPanel() {
    const dev = $('#dev-panel');
    if (!dev) return;
    const companyMode = state.stage === 'company';
    const wantedMode = companyMode ? 'company' : 'default';
    if (dev.dataset.mode === wantedMode) return;
    dev.dataset.mode = wantedMode;
    dev.innerHTML = companyMode
      ? '<div><strong>🧪 DEV · IT-компания</strong></div><div style="display:grid;gap:8px;margin-top:10px"><button data-company-dev="money">+1 000 000 ₽</button><button data-company-dev="rep">+500 репутации</button><button data-company-dev="departments">Все отделы +1 Lv.</button><button data-company-dev="investments">Купить все инвестиции</button><button data-dev="reset">Сбросить прогресс</button></div>'
      : '<div><strong>🧪 DEV-панель</strong></div><div style="display:grid;gap:8px;margin-top:10px"><button data-dev="money">+100 000 ₽</button><button data-dev="rep">+100 репутации</button><button data-dev="event">Случайное событие</button><button data-dev="studio">Открыть студию</button><button data-dev="startup">Открыть стартап</button><button data-dev="reset">Сбросить прогресс</button></div>';
  }

  function refreshOpenCompanyPanel() {
    if (panel.classList.contains('hidden') || activeCompanyTab === 'office') return;
    renderCompanyPanel(activeCompanyTab);
  }

  function currentStrategy() {
    return COMPANY_STRATEGIES.find(strategy => strategy.id === state.companyStrategy) || null;
  }

  function companyGoals() {
    return [
      { ok: state.companyStrategy !== 'balanced', text: `Выбрать стратегию компании${currentStrategy() ? ` (${currentStrategy().name})` : ''}` },
      { ok: state.departments.engineering >= 3, text: `Разработка Lv.3 (${state.departments.engineering}/3)` },
      { ok: state.departments.sales >= 3, text: `Продажи Lv.3 (${state.departments.sales}/3)` },
      { ok: state.departments.operations >= 3, text: `Инфраструктура Lv.3 (${state.departments.operations}/3)` },
      { ok: state.companyNetIncomePerSecond >= 8_000, text: `Чистая прибыль 8 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})` }
    ];
  }

  const startupRequirementsReady = () => state.productLevel >= 4 && state.productUsers >= 3000 && state.productIncomePerSecond >= 2000 && state.serverCapacity >= 5000;

  function renderCompanyHud() {
    if (state.stage !== 'company') return;
    income.classList.remove('hidden');
    income.textContent = `💵 +${fmt(state.companyNetIncomePerSecond)} ₽/сек`;
    const goals = companyGoals();
    goalsShort.textContent = `${goals.filter(goal => goal.ok).length}/${goals.length}`;
  }

  function injectCompanyTransition() {
    if (state.stage !== 'startup' || !panelContent || $('#open-company-card')) return;
    if (!(panelContent.textContent || '').includes('Масштабировать стартап')) return;
    const ready = startupRequirementsReady();
    const note = document.createElement('p');
    note.className = 'panel-note';
    note.innerHTML = ready ? '✅ Стартап готов к масштабированию. Осталось подготовить капитал.' : 'Для перехода нужны: CodeFlow v4 · 3 000 пользователей · 2 000 ₽/сек с продукта · серверы на 5 000 мест.';
    const wrapper = document.createElement('div');
    wrapper.id = 'open-company-card';
    wrapper.innerHTML = card(`<div class="item-main"><div class="item-icon">🏙️</div><div><strong>Открыть IT-компанию</strong><small>Новый офис, отделы и полноценная экономика бизнеса.</small></div></div><div class="item-actions"><b>${fmt(COMPANY_PRICE)} ₽</b><button id="open-company" ${(!ready || state.money < COMPANY_PRICE) ? 'disabled' : ''}>Открыть</button></div>`);
    panelContent.append(note, wrapper);
    $('#open-company').onclick = openCompany;
  }

  function refreshCompanyTransitionButton() {
    if (state.stage !== 'startup') return;
    injectCompanyTransition();
    const button = $('#open-company');
    if (button) button.disabled = !startupRequirementsReady() || state.money < COMPANY_PRICE;
  }

  function openCompany() {
    if (!startupRequirementsReady() || state.money < COMPANY_PRICE || !state.openCompany(COMPANY_PRICE)) return;
    setCompanyNavigation(true);
    panel.classList.add('hidden');
    activeCompanyTab = 'office';
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button.dataset.tab === 'office'));
    window.dispatchEvent(new CustomEvent('stage-change', { detail: 'company' }));
    window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
    renderCompanyHud();
    syncDevPanel();
  }

  function departmentPrice(department) {
    return Math.round(department.basePrice * Math.pow(1.7, state.departments[department.role] - 1));
  }

  function renderDepartments() {
    panelTitle.textContent = 'Отделы';
    panelContent.innerHTML = `<div class="goal-hero"><span>🏬</span><div><small>Главный рычаг роста</small><h3>Управляй тремя направлениями компании</h3></div></div><p class="panel-note">Разработка ускоряет контракты, продажи повышают их стоимость, инфраструктура уменьшает расходы. Некоторые крупные проекты требуют конкретного уровня отдела.</p><div class="card-list">${DEPARTMENTS.map(department => {
      const level = state.departments[department.role], maxed = level >= state.maxDepartmentLevel, price = departmentPrice(department);
      return card(`<div class="item-main"><div class="item-icon">${department.icon}</div><div><strong>${department.name} · Lv.${level}</strong><small>${department.text}</small></div></div><div class="item-actions"><b>${maxed ? 'MAX' : `${fmt(price)} ₽`}</b><button data-department="${department.role}" ${(maxed || state.money < price) ? 'disabled' : ''}>${maxed ? 'Готово' : 'Расширить'}</button></div>`);
    }).join('')}</div>`;
    panelContent.querySelectorAll('[data-department]').forEach(button => button.onclick = () => {
      const department = DEPARTMENTS.find(item => item.role === button.dataset.department);
      if (!department) return;
      if (state.upgradeDepartment(department.role, departmentPrice(department))) renderDepartments();
    });
  }

  function renderCompanyGrowth() {
    panelTitle.textContent = 'Финансы';
    const strategy = currentStrategy();
    const firstChoice = state.companyStrategy === 'balanced';
    panelContent.innerHTML = `<div class="goal-hero"><span>📊</span><div><small>Экономика бизнеса</small><h3>Выбирай направление, а не просто покупай бонусы</h3></div></div><div class="startup-stats"><span>📈 <b>+${fmt(state.companyGrossIncomePerSecond)}</b><small>валовый доход ₽/сек</small></span><span>📉 <b>−${fmt(state.companyExpensesPerSecond)}</b><small>расходы ₽/сек</small></span><span>💵 <b>+${fmt(state.companyNetIncomePerSecond)}</b><small>чистая прибыль ₽/сек</small></span></div><p class="panel-note">${strategy ? `Текущая стратегия: <b>${strategy.name}</b> — ${strategy.short}. Сменить направление можно за ${fmt(STRATEGY_SWITCH_PRICE)} ₽.` : 'Сейчас компания работает без специализации. Первый выбор стратегии бесплатный, дальше смена направления стоит денег.'}</p><div class="card-list">${COMPANY_STRATEGIES.map(item => {
      const active = state.companyStrategy === item.id;
      const price = firstChoice ? 0 : STRATEGY_SWITCH_PRICE;
      const disabled = active || (!firstChoice && state.money < price);
      return card(`<div class="item-main"><div class="item-icon">${item.icon}</div><div><strong>${item.name}</strong><small>${item.text}</small></div></div><div class="item-actions"><b>${active ? 'Активна' : firstChoice ? 'Бесплатно' : `${fmt(price)} ₽`}</b><button data-company-strategy="${item.id}" ${disabled ? 'disabled' : ''}>${active ? '✓' : firstChoice ? 'Выбрать' : 'Сменить'}</button></div>`);
    }).join('')}</div><p class="panel-note">Стратегия также открывает один специальный корпоративный контракт во вкладке «Контракты».</p><div class="card-list">${COMPANY_INVESTMENTS.map(item => {
      const bought = state.purchases.has(item.id);
      return card(`<div class="item-main"><div class="item-icon">${item.icon}</div><div><strong>${item.name}</strong><small>${item.text}</small></div></div><div class="item-actions"><b>${bought ? 'Куплено' : `${fmt(item.price)} ₽`}</b><button data-company-investment="${item.id}" ${(bought || state.money < item.price) ? 'disabled' : ''}>${bought ? '✓' : 'Инвестировать'}</button></div>`);
    }).join('')}</div>`;

    panelContent.querySelectorAll('[data-company-strategy]').forEach(button => button.onclick = () => {
      const price = state.companyStrategy === 'balanced' ? 0 : STRATEGY_SWITCH_PRICE;
      if (state.setCompanyStrategy(button.dataset.companyStrategy, price)) renderCompanyGrowth();
    });
    panelContent.querySelectorAll('[data-company-investment]').forEach(button => button.onclick = () => {
      const item = COMPANY_INVESTMENTS.find(entry => entry.id === button.dataset.companyInvestment);
      if (item && state.buy(item.id, item.price, () => {})) renderCompanyGrowth();
    });
  }

  const projectUnlocked = project => Object.entries(project.requirements || {}).every(([role, level]) => state.departments[role] >= level);
  function projectRequirement(project) {
    const labels = { engineering: 'Разработка', sales: 'Продажи', operations: 'Инфраструктура' };
    return Object.entries(project.requirements || {}).filter(([role, level]) => state.departments[role] < level).map(([role, level]) => `${labels[role]} Lv.${level}`).join(' · ');
  }

  function projectCard(project, special = false) {
    const unlocked = projectUnlocked(project), requirement = projectRequirement(project), reward = Math.round(project.reward * state.rewardMultiplier * state.companyContractRewardMultiplier);
    return card(`<div class="item-main"><div class="item-icon">${project.icon}</div><div><strong>${project.name}${special ? ' · спецконтракт' : ''}</strong><small>${Math.round(project.duration / 1000 / state.companyContractSpeedMultiplier)} сек · +${project.rep} ⭐${requirement ? ` · нужно ${requirement}` : ''}</small></div></div><div class="item-actions"><b>${fmt(reward)} ₽</b><button data-company-project="${project.id}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Взять' : '🔒'}</button></div>`);
  }

  function renderCompanyWork() {
    panelTitle.textContent = 'Контракты';
    if (companyRunning) {
      panelContent.innerHTML = '<div class="goal-hero"><span>💼</span><div><small>Корпоративный контракт</small><h3>Сначала заверши текущий проект</h3></div></div><p class="panel-note">Разработка и выбранная стратегия влияют на скорость выполнения.</p>';
      return;
    }
    const special = STRATEGY_PROJECTS[state.companyStrategy];
    const projects = special ? [...COMPANY_PROJECTS, special] : COMPANY_PROJECTS;
    panelContent.innerHTML = `<div class="goal-hero"><span>💼</span><div><small>Основной активный заработок</small><h3>Крупные корпоративные проекты</h3></div></div><p class="panel-note">Отделы открывают более сложные контракты. ${special ? `Стратегия «${currentStrategy().name}» дала компании отдельный спецконтракт.` : 'Выбери стратегию в «Финансах», чтобы открыть дополнительный спецконтракт.'}</p><div class="card-list">${COMPANY_PROJECTS.map(project => projectCard(project)).join('')}${special ? projectCard(special, true) : ''}</div>`;
    panelContent.querySelectorAll('[data-company-project]').forEach(button => button.onclick = () => {
      const project = projects.find(item => item.id === button.dataset.companyProject);
      if (project && projectUnlocked(project)) beginCompanyProject(project);
    });
  }

  function renderCompanyGoals() {
    panelTitle.textContent = 'Цель главы';
    const goals = companyGoals();
    panelContent.innerHTML = `<div class="goal-hero"><span>🏙️</span><div><small>Глава 4</small><h3>Построить устойчивую IT-компанию</h3></div></div><div class="goal-list">${goals.map(goal => `<div class="goal ${goal.ok ? 'done' : ''}">${goal.ok ? '✅' : '⬜'} <span>${goal.text}</span></div>`).join('')}</div><p class="panel-note">В этой главе важно не только увеличить цифры, но и выбрать, какой компанией ты строишь Code Empire.</p>`;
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
    companyRunning = true; clickBoost = 0; closeCompanyPanel(); projectCard.classList.remove('hidden'); projectName.textContent = project.name;
    const rewardMultiplier = state.companyContractRewardMultiplier;
    const expectedReward = Math.round(project.reward * state.rewardMultiplier * rewardMultiplier);
    projectMeta.textContent = `${fmt(expectedReward)} ₽ · +${project.rep} ⭐ · корпоративный контракт`;
    projectProgress.style.width = '0%'; projectPercent.textContent = '0%';
    const duration = project.duration / state.speedMultiplier / state.companyContractSpeedMultiplier, startedAt = performance.now();
    const frame = now => {
      const value = Math.min(1, (now - startedAt + clickBoost) / duration);
      projectProgress.style.width = `${value * 100}%`; projectPercent.textContent = `${Math.floor(value * 100)}%`;
      if (value < 1) return requestAnimationFrame(frame);
      state.completeProject(project.reward, project.rep, rewardMultiplier); companyRunning = false; projectPercent.textContent = '100%'; projectName.textContent = `✅ ${project.name}`; projectMeta.textContent = `+${fmt(expectedReward)} ₽ · +${project.rep} ⭐`; window.dispatchEvent(new CustomEvent('project-complete')); renderCompanyHud(); setTimeout(() => projectCard.classList.add('hidden'), 1100);
    };
    requestAnimationFrame(frame);
  }

  function interceptCompanyNavigation(event) {
    if (state.stage !== 'company') return;
    event.preventDefault(); event.stopImmediatePropagation();
    const tab = event.currentTarget.dataset.tab;
    tab === 'office' ? closeCompanyPanel() : renderCompanyPanel(tab);
  }

  document.querySelectorAll('.bottom-nav button').forEach(button => button.addEventListener('click', interceptCompanyNavigation, true));

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    const action = event.target?.dataset?.companyDev;
    if (!action) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    if (action === 'money') state.addMoney(1_000_000);
    else if (action === 'rep') { state.reputation += 500; state.emitChange(); }
    else if (action === 'departments') {
      let changed = false;
      Object.keys(state.departments).forEach(role => {
        if (state.departments[role] < state.maxDepartmentLevel) {
          state.departments[role] += 1;
          changed = true;
        }
      });
      if (changed) state.emitChange();
    } else if (action === 'investments') {
      let changed = false;
      COMPANY_INVESTMENTS.forEach(item => {
        if (!state.purchases.has(item.id)) {
          state.purchases.add(item.id);
          changed = true;
        }
      });
      if (changed) state.emitChange();
    }
    refreshOpenCompanyPanel();
  }, true);

  const goalsButton = $('#goals-button');
  if (goalsButton) {
    const baseGoalsHandler = goalsButton.onclick;
    goalsButton.onclick = event => {
      if (state.stage === 'company') {
        event?.preventDefault?.();
        renderCompanyPanel('goals');
        return;
      }
      baseGoalsHandler?.call(goalsButton, event);
      if (state.stage === 'startup') setTimeout(injectCompanyTransition, 0);
    };
  }

  $('#close-panel')?.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    event.preventDefault(); event.stopImmediatePropagation(); closeCompanyPanel();
  }, true);
  window.addEventListener('laptop-click', () => { if (state.stage === 'company' && companyRunning) clickBoost += 300; });
  window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'd' || event.repeat) return;
    setTimeout(syncDevPanel, 0);
  });

  window.addEventListener('stage-change', event => {
    if (event.detail === 'company') {
      setCompanyNavigation(true);
      closeCompanyPanel();
      renderCompanyHud();
    }
    setTimeout(syncDevPanel, 0);
  });

  const observer = new MutationObserver(() => { if (state.stage === 'startup') injectCompanyTransition(); });
  observer.observe(panelContent, { childList: true, subtree: false });

  state.addEventListener('change', () => {
    syncDevPanel();
    if (state.stage === 'company') {
      setCompanyNavigation(true); renderCompanyHud();
      if (!panel.classList.contains('hidden') && activeCompanyTab === 'growth') renderCompanyGrowth();
    } else {
      setCompanyNavigation(false);
      if (state.stage === 'startup') refreshCompanyTransitionButton();
      if (state.stage === 'freelancer' && state.companyOpened) state.resetCompanyProgress();
    }
  });

  setInterval(() => {
    if (state.stage !== 'company') return;
    const rate = state.companyNetIncomePerSecond;
    if (rate <= 0) return;
    passiveCarry += rate / 4;
    if (passiveCarry >= 1) { const whole = Math.floor(passiveCarry); passiveCarry -= whole; state.addMoney(whole); }
  }, 250);
}