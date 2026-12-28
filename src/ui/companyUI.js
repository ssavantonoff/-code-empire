import { companyIcon } from './companyVisualIcons.js';
import { freelancerIcon } from './freelancerIcons.js';
import { STARTUP_GOALS } from '../game/earlyActions.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
const COMPANY_PRICE = 1_500_000;

const DEPARTMENTS = [
  { role: 'engineering', icon: '🧠', name: 'Разработка', basePrice: 450_000, text: '+500 ₽/сек за уровень · +8% скорости корпоративных контрактов' },
  { role: 'sales', icon: '🤝', name: 'Продажи', basePrice: 550_000, text: '+900 ₽/сек за уровень · +10% награды за корпоративные контракты' },
  { role: 'operations', icon: '🛡️', name: 'Инфраструктура', basePrice: 400_000, text: '+350 ₽/сек за уровень · −8% операционных расходов' }
];

const COMPANY_INVESTMENTS = [
  { id: 'company-analytics', icon: '📊', name: 'Бизнес-аналитика', price: 800_000, text: '+10% к доходу всех отделов' },
  { id: 'company-service-desk', icon: '🎧', name: 'Service Desk', price: 900_000, text: '−12% к операционным расходам' },
  { id: 'company-key-accounts', icon: '💼', name: 'Key Account программа', price: 1_200_000, text: '+10% к награде корпоративных контрактов' }
];

const CLICK_UPGRADES = [
  { id: 'company-click-2', level: 2, boost: 400, price: 250_000 },
  { id: 'company-click-3', level: 3, boost: 550, price: 600_000 },
  { id: 'company-click-4', level: 4, boost: 750, price: 1_200_000 },
  { id: 'company-click-5', level: 5, boost: 1000, price: 2_500_000 }
];

const COMPANY_PROJECTS = [
  { id: 'enterprise-platform', icon: '🏙️', name: 'Enterprise-платформа', duration: 120_000, reward: 750_000, rep: 2, requirements: { engineering: 1, sales: 1 } },
  { id: 'digital-transformation', icon: '🔄', name: 'Цифровая трансформация бизнеса', duration: 150_000, reward: 1_100_000, rep: 3, requirements: { engineering: 2, sales: 2 } },
  { id: 'critical-infrastructure', icon: '🛰️', name: 'Критическая облачная инфраструктура', duration: 180_000, reward: 1_500_000, rep: 4, requirements: { engineering: 3, operations: 3 } },
  { id: 'national-rollout', icon: '🌐', name: 'Национальный запуск платформы', duration: 210_000, reward: 2_200_000, rep: 5, requirements: { engineering: 4, sales: 3, operations: 3 } }
];

export function bindCompanyUI(state) {
  const $ = selector => document.querySelector(selector);
  const panel = $('#panel');
  const panelTitle = $('#panel-title');
  const panelContent = $('#panel-content');
  const income = $('#income');
  const projectCard = $('#project-card');
  const projectName = $('#project-name');
  const projectMeta = $('#project-meta');
  const projectProgress = $('#project-progress');
  const projectPercent = $('#project-percent');
  const fmt = value => Math.round(value).toLocaleString('ru-RU');
  const card = html => `<div class="item-card">${html}</div>`;

  let companyRunning = false;
  let companyProjectSession = null;
  let clickBoost = 0;
  let taskTimeBoost = 0;
  let pendingTaskTimeBoost = 0;
  let taskSalesBonus = 0;
  let pendingTaskSalesBonus = 0;
  let activeProject = null;
  let activeBaseRewardMultiplier = 1;
  let passiveCarry = 0;
  let activeCompanyTab = 'office';

  function clickLevel() {
    let level = 1;
    for (const upgrade of CLICK_UPGRADES) if (state.purchases.has(upgrade.id)) level = upgrade.level;
    return level;
  }

  function clickPower() {
    const level = clickLevel();
    return level === 1 ? 300 : CLICK_UPGRADES.find(upgrade => upgrade.level === level)?.boost ?? 300;
  }

  function nextClickUpgrade() {
    const level = clickLevel();
    return CLICK_UPGRADES.find(upgrade => upgrade.level === level + 1) || null;
  }

  function setCompanyNavigation(enabled) {
    if (state.stage === 'corporation') return; // Corporation owns its own tabs and pending-deal label.
    const labels = enabled
      ? { office: ['🏢', 'Офис'], work: ['💼', 'Контракты'], growth: ['📊', 'Финансы'], team: ['🏬', 'Отделы'] }
      : { office: ['🏠', 'Офис'], work: ['📋', 'Работа'], growth: ['⬆️', 'Развитие'], team: ['👥', 'Команда'] };
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      const config = labels[button.dataset.tab];
      if (!config) return;
      const markup = `<span>${config[1]}</span>`;
      if(button.innerHTML!==markup)button.innerHTML=markup;
      if(enabled && button.dataset.tab==='team')button.classList.remove('hidden');
    });
  }

  const startupRequirementsReady = () => state.canOpenCompany;

  function renderCompanyHud() {
    if (state.stage !== 'company') return;
    income.classList.remove('hidden');
    if(income.dataset.ceIcon!=='income'||!income.querySelector('.ce-vector-icon')){income.innerHTML=freelancerIcon('income')+'<span></span>';income.dataset.ceIcon='income';}
    const value=`+${fmt(state.companyNetIncomePerSecond)} ₽/сек`;if(income.lastElementChild.textContent!==value)income.lastElementChild.textContent=value;
  }

  function injectCompanyTransition() {
    if (state.stage !== 'startup' || !panelContent || $('#open-company-card')) return;
    if (!(panelContent.textContent || '').includes('Масштабировать стартап')) return;
    const ready = startupRequirementsReady();
    const note = document.createElement('p');
    note.className = 'panel-note';
    note.id = 'company-transition-note';
    note.innerHTML = ready ? 'Стартап готов к масштабированию. Осталось подготовить капитал.' : `Для перехода нужны: CodeFlow v${STARTUP_GOALS.productLevel} · ${fmt(STARTUP_GOALS.productUsers)} пользователей · ${fmt(STARTUP_GOALS.productIncomePerSecond)} ₽/сек с продукта · серверы на ${fmt(STARTUP_GOALS.serverCapacity)} мест · репутация ${state.reputation}% / ${STARTUP_GOALS.reputation}%.`;
    const wrapper = document.createElement('div');
    wrapper.id = 'open-company-card';
    wrapper.innerHTML = card(`<div class="item-main"><div class="item-icon">${freelancerIcon('corporate')}</div><div><strong>Открыть IT-компанию</strong><small>Новый офис, отделы и полноценная экономика бизнеса.</small></div></div><div class="item-actions"><b>${fmt(COMPANY_PRICE)} ₽</b><button id="open-company" ${(!ready || state.money < COMPANY_PRICE) ? 'disabled' : ''}>Открыть</button></div>`);
    panelContent.append(note, wrapper);
    $('#open-company').onclick = openCompany;
    setActionAvailability($('#open-company'), !ready && (state.activeContract ? 'Сначала заверши текущий заказ.' : 'Выполни условия перехода выше.'), cashReason(state, COMPANY_PRICE));
  }

  function refreshCompanyTransitionButton() {
    if (state.stage !== 'startup') return;
    injectCompanyTransition();
    const ready = startupRequirementsReady();
    const button = $('#open-company');
    if (button) setActionAvailability(button, !ready && (state.activeContract ? 'Сначала заверши текущий заказ.' : 'Выполни условия перехода выше.'), cashReason(state, COMPANY_PRICE));
    const note = $('#company-transition-note');
    const text = ready ? 'Стартап готов к масштабированию. Осталось подготовить капитал.' : `Для перехода нужны: CodeFlow v${STARTUP_GOALS.productLevel} · ${fmt(STARTUP_GOALS.productUsers)} пользователей · ${fmt(STARTUP_GOALS.productIncomePerSecond)} ₽/сек с продукта · серверы на ${fmt(STARTUP_GOALS.serverCapacity)} мест · репутация ${state.reputation}% / ${STARTUP_GOALS.reputation}%.`;
    if (note && note.textContent !== text) note.textContent = text;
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
  }

  function departmentPrice(department) {
    return Math.round(department.basePrice * Math.pow(1.7, state.departments[department.role] - 1));
  }

  function renderDepartments() {
    panelTitle.textContent = 'Отделы';
    panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('corporate')}</span><div><small>Главный рычаг роста</small><h3>Управляй тремя направлениями компании</h3></div></div><p class="panel-note">Здесь находятся реальные улучшения главы. Разработка ускоряет контракты, продажи повышают их стоимость, инфраструктура уменьшает расходы.</p><div class="card-list">${DEPARTMENTS.map(department => {
      const level = state.departments[department.role], maxed = level >= state.maxDepartmentLevel, price = departmentPrice(department);
      return card(`<div class="item-main"><div class="item-icon">${companyIcon(department.icon)}</div><div><strong>${department.name} · Lv.${level}</strong><small>${department.text}</small></div></div><div class="item-actions"><b>${maxed ? 'MAX' : `${fmt(price)} ₽`}</b><button data-department="${department.role}" ${(maxed || state.money < price) ? 'disabled' : ''}>${maxed ? 'Готово' : 'Расширить'}</button></div>`);
    }).join('')}</div>`;
    panelContent.querySelectorAll('[data-department]').forEach(button => button.onclick = event => {
      if (event.detail > 1 || !panelContent.contains(button)) return;
      const department = DEPARTMENTS.find(item => item.role === button.dataset.department);
      if (!department) return;
      state.upgradeDepartment(department.role, departmentPrice(department));
    });
    refreshCompanyPurchaseAvailability();
  }

  function renderCompanyGrowth() {
    panelTitle.textContent = 'Финансы';
    const clickUpgrade = nextClickUpgrade();
    const clickCard = card(`<div class="item-main"><div class="item-icon">${freelancerIcon('urgent-fix')}</div><div><strong>Инструменты разработки · Lv.${clickLevel()}</strong><small>Сейчас один клик ускоряет контракт на ${clickPower() / 1000} сек.${clickUpgrade ? ` Следующий уровень: ${clickUpgrade.boost / 1000} сек.` : ' Максимальный уровень.'}</small></div></div><div class="item-actions"><b>${clickUpgrade ? `${fmt(clickUpgrade.price)} ₽` : 'MAX'}</b><button id="upgrade-company-click" ${(!clickUpgrade || state.money < clickUpgrade.price) ? 'disabled' : ''}>${clickUpgrade ? 'Улучшить' : 'Готово'}</button></div>`);
    panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('income')}</span><div><small>Экономика бизнеса</small><h3>Доходы, расходы и стратегические вложения</h3></div></div><div class="startup-stats"><span>${freelancerIcon('income')} <b data-company-gross>+${fmt(state.companyGrossIncomePerSecond)}</b><small>валовый доход ₽/сек</small></span><span>${freelancerIcon('income')} <b data-company-expenses>−${fmt(state.companyExpensesPerSecond)}</b><small>расходы ₽/сек</small></span><span>${freelancerIcon('wallet')} <b data-company-net>+${fmt(state.companyNetIncomePerSecond)}</b><small>чистая прибыль ₽/сек</small></span></div><p class="panel-note">Стратегические вложения меняют экономику компании, а инструменты разработки усиливают ручное ускорение контрактов.</p><div class="card-list">${clickCard}${COMPANY_INVESTMENTS.map(item => {
      const bought = state.purchases.has(item.id);
      return card(`<div class="item-main"><div class="item-icon">${companyIcon(item.icon)}</div><div><strong>${item.name}</strong><small>${item.text}</small></div></div><div class="item-actions"><b>${bought ? 'Куплено' : `${fmt(item.price)} ₽`}</b><button data-company-investment="${item.id}" ${(bought || state.money < item.price) ? 'disabled' : ''}>${bought ? '✓' : 'Инвестировать'}</button></div>`);
    }).join('')}</div>`;
    const clickButton = $('#upgrade-company-click');
    clickButton?.addEventListener('click', event => {
      if (event.detail > 1 || !panelContent.contains(clickButton)) return;
      if (clickUpgrade && nextClickUpgrade()?.id === clickUpgrade.id && state.buy(clickUpgrade.id, clickUpgrade.price, () => {})) renderCompanyGrowth();
    });
    panelContent.querySelectorAll('[data-company-investment]').forEach(button => button.onclick = () => {
      const item = COMPANY_INVESTMENTS.find(entry => entry.id === button.dataset.companyInvestment);
      if (item && state.buy(item.id, item.price, () => {})) renderCompanyGrowth();
    });
    refreshCompanyPurchaseAvailability();
  }

  const projectUnlocked = project => Object.entries(project.requirements || {}).every(([role, level]) => state.departments[role] >= level);
  function projectRequirement(project) {
    const labels = { engineering: 'Разработка', sales: 'Продажи', operations: 'Инфраструктура' };
    return Object.entries(project.requirements || {}).filter(([role, level]) => state.departments[role] < level).map(([role, level]) => `${labels[role]} Lv.${level}`).join(' · ');
  }

  function renderCompanyWork() {
    panelTitle.textContent = 'Контракты';
    if (companyRunning) {
      panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('big-client')}</span><div><small>Корпоративный контракт</small><h3>Сначала заверши текущий проект</h3></div></div><p class="panel-note">Разработка ускоряет выполнение таких контрактов.</p>`;
      return;
    }
    panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('big-client')}</span><div><small>Основной активный заработок</small><h3>Крупные корпоративные проекты</h3></div></div><p class="panel-note">Новые контракты открываются конкретными уровнями отделов, поэтому развитие компании напрямую меняет доступную работу.</p><div class="card-list">${COMPANY_PROJECTS.map(project => {
      const unlocked = projectUnlocked(project), requirement = projectRequirement(project), reward = Math.round(project.reward * state.rewardMultiplier * state.companyContractRewardMultiplier);
      return card(`<div class="item-main"><div class="item-icon">${companyIcon(project.icon)}</div><div><strong>${project.name}</strong><small>${Math.round(project.duration / 1000 / state.companyContractSpeedMultiplier)} сек · +${project.rep}% репутации${requirement ? ` · нужно ${requirement}` : ''}</small></div></div><div class="item-actions"><b>${fmt(reward)} ₽</b><button data-company-project="${project.id}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Взять' : freelancerIcon('lock')}</button></div>`);
    }).join('')}</div>`;
    panelContent.querySelectorAll('[data-company-project]').forEach(button => button.onclick = () => {
      const project = COMPANY_PROJECTS.find(item => item.id === button.dataset.companyProject);
      if (project && panelContent.contains(button) && projectUnlocked(project)) beginCompanyProject(project);
    });
    refreshCompanyProjects();
  }

  function renderCompanyPanel(tab) {
    activeCompanyTab = tab;
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
    panel.classList.remove('hidden');
    if (tab === 'work') renderCompanyWork();
    else if (tab === 'growth') renderCompanyGrowth();
    else if (tab === 'team') renderDepartments();
    else if (tab === 'goals') window.dispatchEvent(new CustomEvent('company-goals-open'));
  }

  function closeCompanyPanel() {
    panel.classList.add('hidden');
    activeCompanyTab = 'office';
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button.dataset.tab === 'office'));
  }

  function currentTaskRewardMultiplier() {
    return activeBaseRewardMultiplier * (1 + taskSalesBonus);
  }

  function refreshActiveProjectMeta() {
    if (!companyRunning || !activeProject) return;
    const expectedReward = Math.round(activeProject.reward * state.rewardMultiplier * currentTaskRewardMultiplier());
    projectMeta.textContent = `${fmt(expectedReward)} ₽ · +${activeProject.rep}% репутации · корпоративный контракт${taskSalesBonus > 0 ? ` · бонус продаж +${Math.round(taskSalesBonus * 100)}%` : ''}`;
  }

  function beginCompanyProject(project) {
    if (companyRunning) return false;
    companyRunning = true;
    if(!state.startTimedContract()){companyRunning=false;return false;}
    activeProject = project;
    clickBoost = 0;
    taskTimeBoost = pendingTaskTimeBoost;
    pendingTaskTimeBoost = 0;
    taskSalesBonus = pendingTaskSalesBonus;
    pendingTaskSalesBonus = 0;
    activeBaseRewardMultiplier = state.companyContractRewardMultiplier;
    closeCompanyPanel();
    projectCard.classList.remove('hidden');
    projectName.classList.remove('ce-project-completed');
    const displayName=project.name.replace(/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D\s]+/u,'');
    projectName.textContent = displayName;
    refreshActiveProjectMeta();
    projectProgress.style.width = '0%'; projectPercent.textContent = '0%';
    const duration = project.duration / state.speedMultiplier / state.companyContractSpeedMultiplier, startedAt = performance.now();
    const session = {};
    companyProjectSession = session;
    const frame = now => {
      if (!companyRunning || companyProjectSession !== session) return;
      if(state.stage!=='company'){companyRunning=false;companyProjectSession=null;activeProject=null;projectCard.classList.add('hidden');return;}
      const value = Math.min(1, (now - startedAt + clickBoost + taskTimeBoost) / duration);
      projectProgress.style.width = `${value * 100}%`; projectPercent.textContent = `${Math.floor(value * 100)}%`;
      if (value < 1) return requestAnimationFrame(frame);
      const rewardMultiplier = currentTaskRewardMultiplier();
      const finalReward = Math.round(project.reward * state.rewardMultiplier * rewardMultiplier);
      if (!state.completeProject(project.reward, project.rep, rewardMultiplier)) {
        setTimeout(() => frame(performance.now()), 500);
        return;
      }
      companyRunning = false;
      activeProject = null;
      taskTimeBoost = 0;
      taskSalesBonus = 0;
      projectPercent.textContent = '100%';
      projectName.textContent = displayName; projectName.classList.add('ce-project-completed');
      projectMeta.textContent = `+${fmt(finalReward)} ₽ · +${project.rep}% репутации`;
      window.dispatchEvent(new CustomEvent('project-complete',{detail:{earned:finalReward}}));
      renderCompanyHud();
      setTimeout(() => {
        if (companyProjectSession === session && projectName.classList.contains('ce-project-completed')) projectCard.classList.add('hidden');
      }, 1100);
      if (!panel.classList.contains('hidden') && activeCompanyTab === 'work' && panelTitle.textContent === 'Контракты') renderCompanyWork();
    };
    requestAnimationFrame(frame);
    return true;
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
    const action = event.target?.dataset?.dev;
    if (action !== 'money' && action !== 'rep') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (action === 'money') state.addMoney(100_000);
    else state.changeReputation(10);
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

  window.addEventListener('laptop-click', () => {
    if (state.stage === 'company' && companyRunning) {clickBoost += clickPower();window.dispatchEvent(new CustomEvent('laptop-feedback'));}
  });

  window.addEventListener('company-task-reward', event => {
    if (state.stage !== 'company' || !event.detail) return;
    const { role, correct } = event.detail;
    if (role === 'engineering') {
      const amount = correct ? 8_000 : 3_000;
      if (companyRunning) taskTimeBoost = Math.min(30_000, taskTimeBoost + amount);
      else pendingTaskTimeBoost = Math.min(30_000, pendingTaskTimeBoost + amount);
    }
    if (role === 'sales') {
      const amount = correct ? 0.03 : 0.01;
      if (companyRunning) {
        taskSalesBonus = Math.min(0.10, taskSalesBonus + amount);
        refreshActiveProjectMeta();
      } else {
        pendingTaskSalesBonus = Math.min(0.10, pendingTaskSalesBonus + amount);
      }
    }
  });

  window.addEventListener('company-event-project', event => {
    if (state.stage !== 'company' || !event.detail) return;
    beginCompanyProject(event.detail);
  });

  window.addEventListener('stage-change', event => {
    if (event.detail === 'freelancer') {
      companyRunning = false;
      companyProjectSession = null;
      activeProject = null;
    }
    if (event.detail !== 'company') return;
    setCompanyNavigation(true);
    closeCompanyPanel();
    renderCompanyHud();
  });

  const observer = new MutationObserver(() => { if (state.stage === 'startup') injectCompanyTransition(); });
  observer.observe(panelContent, { childList: true, subtree: false });

  function refreshCompanyPurchaseAvailability() {
    if (state.stage !== 'company' || panel.classList.contains('hidden')) return;

    if (activeCompanyTab === 'growth') {
      const stats = {
        '[data-company-gross]': `+${fmt(state.companyGrossIncomePerSecond)}`,
        '[data-company-expenses]': `−${fmt(state.companyExpensesPerSecond)}`,
        '[data-company-net]': `+${fmt(state.companyNetIncomePerSecond)}`,
      };
      for (const [selector, value] of Object.entries(stats)) {
        const element = panelContent.querySelector(selector);
        if (element && element.textContent !== value) element.textContent = value;
      }
      const clickUpgrade = nextClickUpgrade();
      const clickButton = $('#upgrade-company-click');
      if (clickButton) setActionAvailability(clickButton, clickUpgrade ? cashReason(state, clickUpgrade.price) : 'Достигнут максимальный уровень.');

      panelContent.querySelectorAll('[data-company-investment]').forEach(button => {
        const item = COMPANY_INVESTMENTS.find(entry => entry.id === button.dataset.companyInvestment);
        if (!item) return;
        setActionAvailability(button, state.purchases.has(item.id) ? 'Улучшение уже куплено.' : cashReason(state, item.price));
      });
    }

    if (activeCompanyTab === 'team') {
      panelContent.querySelectorAll('[data-department]').forEach(button => {
        const department = DEPARTMENTS.find(item => item.role === button.dataset.department);
        if (!department) return;
        const maxed = state.departments[department.role] >= state.maxDepartmentLevel;
        const price = departmentPrice(department);
        const label = maxed ? 'MAX' : `${fmt(price)} ₽`;
        if (button.previousElementSibling.textContent !== label) button.previousElementSibling.textContent = label;
        const name = button.closest('.item-card').querySelector('.item-main strong');
        const title = `${department.name} · Lv.${state.departments[department.role]}`;
        if (name.textContent !== title) name.textContent = title;
        if (button.textContent !== (maxed ? 'Готово' : 'Расширить')) button.textContent = maxed ? 'Готово' : 'Расширить';
        setActionAvailability(button, maxed ? 'Достигнут максимальный уровень.' : cashReason(state, price));
      });
    }
  }

  function refreshCompanyProjects() {
    if (panel.classList.contains('hidden') || activeCompanyTab !== 'work') return;
    panelContent.querySelectorAll('[data-company-project]').forEach(button => {
      const project = COMPANY_PROJECTS.find(item => item.id === button.dataset.companyProject);
      const reasons = projectRequirement(project);
      const reward = `${fmt(Math.round(project.reward * state.rewardMultiplier * state.companyContractRewardMultiplier))} ₽`;
      const info = `${Math.round(project.duration / 1000 / state.companyContractSpeedMultiplier)} сек · +${project.rep}% репутации`;
      const details = button.closest('.item-card').querySelector('.item-main small');
      if (details.textContent !== info) details.textContent = info;
      if (button.previousElementSibling.textContent !== reward) button.previousElementSibling.textContent = reward;
      if (button.textContent !== 'Взять') button.textContent = 'Взять';
      setActionAvailability(button, reasons && `Требуется ${reasons}.`);
    });
  }

  state.addEventListener('change', () => {
    if (state.stage === 'company') {
      renderCompanyHud();
      refreshCompanyPurchaseAvailability();
      refreshCompanyProjects();
    } else {
      setCompanyNavigation(false);
      if (state.stage === 'startup') refreshCompanyTransitionButton();
    }
  });

  if (state.stage === 'company') { setCompanyNavigation(true); renderCompanyHud(); }

  setInterval(() => {
    if (state.stage !== 'company') return;
    const rate = state.companyNetIncomePerSecond;
    if (rate <= 0) return;
    passiveCarry += rate / 4;
    if (passiveCarry >= 1) { const whole = Math.floor(passiveCarry); passiveCarry -= whole; state.accruePassiveIncome(whole); }
  }, 250);
}
