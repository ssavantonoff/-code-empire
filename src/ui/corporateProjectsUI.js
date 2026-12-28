import { corpIcon } from './corporationIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
import {
  CORPORATE_PROJECT_CONFIG,
  LAUNCH_RESULTS,
  MAJOR_EVENTS,
  PROJECT_PHASES,
  PROJECT_ROLES,
  PROJECT_STRATEGIES,
  PROBLEM_DEFINITIONS,
  activeRoleCounts,
  employeeTemporaryTask,
  qualitative,
  qualityConfidence,
  releaseSummaryText,
  taskHasFullStaffing
} from '../game/corporateProjectRules.js';

export function bindCorporateProjectsUI(state) {
  const shell = document.querySelector('.game-shell');
  if (!shell) return;
  const fmt = value => Math.round(Number(value) || 0).toLocaleString('ru-RU');
  const overlay = document.createElement('section');
  overlay.id = 'corporate-project-screen';
  overlay.className = 'corporate-project-screen hidden';
  shell.appendChild(overlay);
  const notice = document.createElement('div');
  notice.className = 'corporate-project-notice hidden';
  shell.appendChild(notice);
  const miniCard = document.createElement('button');
  miniCard.className = 'corporate-project-mini hidden';
  miniCard.type = 'button';
  miniCard.dataset.cpOpen = '';
  shell.appendChild(miniCard);

  const style = document.createElement('style');
  style.textContent = `
    .corporate-project-screen{position:absolute;z-index:45;inset:10px;overflow:hidden;border:1px solid rgba(111,196,255,.22);border-radius:22px;background:radial-gradient(circle at 15% 0,rgba(33,100,155,.23),transparent 30%),linear-gradient(180deg,#081725,#06111d);color:#edf6ff;box-shadow:0 28px 80px rgba(0,0,0,.62)}.corporate-project-screen.hidden{display:none}
    .cp-shell{height:100%;display:flex;flex-direction:column}.cp-header{display:flex;align-items:center;gap:14px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(7,20,34,.95)}.cp-header-main{min-width:0;flex:1}.cp-kicker{font-size:10px;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:#6e94b5}.cp-header h1{margin:2px 0 0;font-size:24px}.cp-header-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cp-pill{padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.045);color:#9fb5c8;font-size:11px}.cp-pill b{color:#fff}.cp-header button{white-space:nowrap}.cp-close{width:38px;height:38px;padding:0;border-radius:11px;background:#152d42}.cp-danger{border:1px solid rgba(255,105,105,.26)!important;background:rgba(255,105,105,.08)!important;color:#ff9c9c!important}.cp-release{background:#277a50!important;color:#fff!important}
    .cp-body{flex:1;min-height:0;overflow:auto;padding:16px 18px 28px}.cp-readiness{height:10px;overflow:hidden;border-radius:12px;background:#172b3d}.cp-readiness i{display:block;height:100%;background:linear-gradient(90deg,#448ee4,#70c9ff);transition:width .6s ease}.cp-main-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(270px,.65fr);gap:14px;margin-top:14px}.cp-card{padding:14px;border:1px solid rgba(126,177,218,.14);border-radius:16px;background:rgba(255,255,255,.025)}.cp-card h2,.cp-card h3{margin:0}.cp-card-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:11px}.cp-card-head small{color:#819bb1}.cp-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.cp-stat{padding:10px;border-radius:11px;background:rgba(255,255,255,.035)}.cp-stat small{display:block;color:#829bb0;font-size:9px}.cp-stat b{display:block;margin-top:4px;font-size:12px}
    .cp-team{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.cp-role{min-height:112px;padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:13px;background:rgba(255,255,255,.022);transition:.15s}.cp-role.selected,.cp-role.drag-over{border-color:#65baff;background:rgba(62,145,212,.12)}.cp-role-head{display:flex;justify-content:space-between;gap:5px;font-size:11px}.cp-role-head b{font-size:12px}.cp-role-status{margin:6px 0;color:#8ea8bc;font-size:9px;min-height:22px}.cp-employees{display:flex;flex-wrap:wrap;gap:5px}.cp-employee{display:inline-flex;align-items:center;gap:4px;min-width:0;padding:5px 7px;border:1px solid rgba(119,180,225,.18);border-radius:9px;background:#102b40;color:#dceeff;font-size:9px;cursor:pointer}.cp-employee.selected{outline:2px solid #72c6ff}.cp-employee.busy{border-color:#dcae55;color:#ffd98c}.cp-employee[draggable=true]{cursor:grab}.cp-pool{min-height:50px;margin-bottom:10px;padding:8px;border:1px dashed rgba(130,177,212,.25);border-radius:12px}.cp-pool.drag-over{border-color:#69bfff;background:rgba(69,151,215,.08)}.cp-pool small{display:block;margin-bottom:6px;color:#829bb0}
    .cp-events{display:grid;gap:8px}.cp-event{padding:11px;border:1px solid rgba(255,255,255,.08);border-radius:13px;background:rgba(255,255,255,.025)}.cp-event.problem{border-color:rgba(255,124,124,.2)}.cp-event.opportunity{border-color:rgba(105,203,155,.2)}.cp-event.special{border-color:rgba(221,178,88,.24)}.cp-event-top{display:flex;justify-content:space-between;gap:8px}.cp-event-top span{font-size:9px;color:#91a9bc}.cp-event-title{font-size:12px}.cp-event-meta{margin:6px 0;color:#91a6b8;font-size:9px;line-height:1.4}.cp-meter{height:6px;overflow:hidden;border-radius:7px;background:rgba(255,255,255,.07)}.cp-meter i{display:block;height:100%;background:#ef7777;transition:width .6s ease}.cp-event.opportunity .cp-meter i,.cp-event.special .cp-meter i{background:#68d496}.cp-event.opportunity.working{border-color:rgba(105,203,155,.42);background:rgba(68,170,110,.07)}.cp-task-target{cursor:pointer}.cp-task-target.drag-over{border-color:#6fc4ff;background:rgba(83,158,218,.1)}.cp-assigned{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}.cp-return{display:inline-grid;place-items:center;width:30px;height:28px;padding:0;border:0;border-radius:7px;background:#253a4b;color:#dbe8f2;font-size:13px}
    .cp-news{display:grid;gap:7px}.cp-news-item{padding:8px 9px;border-left:2px solid #4e9de0;border-radius:8px;background:rgba(255,255,255,.022);color:#a8bac8;font-size:10px;line-height:1.4}.cp-empty{padding:14px;text-align:center;color:#7992a7;font-size:11px}.cp-actions{display:flex;gap:8px;margin-top:12px}.cp-actions button,.cp-primary{padding:10px 13px;border:0;border-radius:11px;background:#347ed0;color:#fff;font-weight:850;cursor:pointer}.cp-actions button{flex:1}.cp-actions button:disabled,.cp-primary:disabled{opacity:.4;cursor:not-allowed}
    .cp-center{height:100%;display:grid;place-items:center;padding:20px}.cp-modal{width:min(760px,100%);max-height:100%;overflow:auto;padding:22px;border:1px solid rgba(118,180,229,.2);border-radius:20px;background:#0a1c2d;box-shadow:0 22px 60px rgba(0,0,0,.48)}.cp-modal h1{margin:4px 0 9px}.cp-modal p{color:#9db0c1;line-height:1.5}.cp-strategies{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0}.cp-strategy{padding:15px;text-align:left;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.025);color:#eaf5ff;cursor:pointer}.cp-strategy:hover{border-color:#62b6f6;background:rgba(74,145,202,.11)}.cp-strategy strong{display:block;margin:7px 0;font-size:15px}.cp-strategy small{color:#91a7ba;line-height:1.45}
    .cp-tutorial,.cp-report,.cp-warning{margin:0 0 11px;padding:10px 12px;border:1px solid rgba(102,181,238,.2);border-radius:12px;background:rgba(52,125,181,.09);color:#b7d4e8;font-size:10px;line-height:1.45}.cp-report b{display:block;margin-bottom:5px}.cp-warning{border-color:rgba(255,181,85,.28);background:rgba(255,181,85,.07);color:#e5c18d}.cp-distribution-summary{margin:10px 0;color:#9db2c4;font-size:11px}.cp-phase-problems{margin:10px 0;padding:10px;border-radius:11px;background:rgba(255,255,255,.025);color:#9fb2c2;font-size:10px}.cp-product-card{padding:13px;border:1px solid rgba(103,211,147,.2);border-radius:14px;background:rgba(68,170,110,.07)}.cp-product-card strong{display:block}.cp-product-card small{display:block;margin:5px 0 10px;color:#9db2c2}.cp-result-icon{font-size:46px}.cp-result-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.cp-result-grid div{padding:12px;border-radius:12px;background:rgba(255,255,255,.035)}.cp-result-grid small{display:block;color:#849caf;font-size:9px}.cp-result-grid b{display:block;margin-top:4px}
    .corp-products-block{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}.corp-products-block h3{margin:0 0 4px}.corp-products-block>p{margin:0 0 10px;color:#8fa5b8;font-size:11px}.corp-product-entry{padding:12px;border:1px solid rgba(92,183,239,.18);border-radius:13px;background:rgba(38,100,148,.08)}.corp-product-entry strong{display:block}.corp-product-entry small{display:block;margin:4px 0 9px;color:#92a9bc}.corp-product-entry button{width:100%;padding:9px}
    .corporate-project-notice{position:absolute;z-index:60;left:50%;top:18px;transform:translateX(-50%);width:min(520px,calc(100% - 30px));padding:11px 14px;border:1px solid rgba(105,194,255,.28);border-radius:13px;background:rgba(7,24,39,.97);color:#e9f6ff;box-shadow:0 16px 40px rgba(0,0,0,.45);font-size:12px;text-align:center}.corporate-project-notice.hidden{display:none}
    @media(max-width:900px){.corporate-project-screen{inset:4px}.cp-main-grid{grid-template-columns:1fr}.cp-team{grid-template-columns:repeat(2,1fr)}.cp-strategies{grid-template-columns:1fr}.cp-header{align-items:flex-start;flex-wrap:wrap}.cp-header-main{width:100%}.cp-body{padding:12px}.cp-stats{grid-template-columns:1fr 1fr}}
  `;
  style.textContent += `
    .game-shell.cp-overlay-open+.bottom-nav{pointer-events:none;filter:saturate(.55);opacity:.62}.cp-overlay-open .corporate-project-mini{display:none!important}
    .corporate-project-mini{position:absolute;z-index:34;left:18px;bottom:18px;width:min(310px,calc(100% - 36px));padding:12px 14px;text-align:left;border:1px solid rgba(94,183,239,.25);border-radius:15px;background:rgba(7,25,41,.96);color:#eef8ff;box-shadow:0 16px 42px rgba(0,0,0,.42);cursor:pointer}.corporate-project-mini.hidden{display:none}.corporate-project-mini.attention{border-color:#f0b75f;background:rgba(45,32,15,.97)}.corporate-project-mini strong,.corporate-project-mini small{display:block}.corporate-project-mini small{margin-top:4px;color:#9db4c6}.corporate-project-mini .cp-mini-progress{height:5px;margin-top:9px;overflow:hidden;border-radius:5px;background:rgba(255,255,255,.09)}.corporate-project-mini i{display:block;height:100%;background:#62b8ef}
    .cp-role.role-development{border-color:rgba(76,157,255,.3);background:rgba(42,116,207,.08)}.cp-role.role-testing{border-color:rgba(91,211,142,.28);background:rgba(50,164,99,.07)}.cp-role.role-systems{border-color:rgba(242,181,74,.3);background:rgba(199,130,31,.07)}.cp-role.role-promotion{border-color:rgba(179,113,255,.3);background:rgba(126,67,190,.08)}
    .cp-role-badge{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:7px;font-size:12px}.cp-role-badge.development{background:#225f9e}.cp-role-badge.testing{background:#247b4c}.cp-role-badge.systems{background:#8a5b20}.cp-role-badge.promotion{background:#663a91}.cp-employee{justify-content:center;width:34px;height:32px;padding:4px;font-size:0}.cp-team{grid-template-columns:repeat(4,minmax(130px,1fr));gap:10px}.cp-role{min-height:132px;padding:12px}
    .cp-metric{padding:11px;border-radius:12px;background:rgba(255,255,255,.035)}.cp-metric-head{display:flex;justify-content:space-between;gap:8px;margin-bottom:7px;font-size:10px}.cp-metric-head span{color:#89a3b7}.cp-metric-bar{height:7px;overflow:hidden;border-radius:8px;background:rgba(255,255,255,.07)}.cp-metric-bar i{display:block;height:100%;background:linear-gradient(90deg,#397ec8,#69bff3);transition:width .6s ease}
    .cp-events-panel{height:clamp(260px,38vh,410px);display:flex;flex-direction:column}.cp-events-panel .cp-events{min-height:0;overflow:auto;padding-right:4px}.cp-news-panel{height:clamp(310px,52vh,510px);display:flex;flex-direction:column}.cp-news-panel .cp-news{min-height:0;overflow:auto;padding-right:4px}.cp-nexora-status{margin-bottom:10px;padding:13px;border:1px solid rgba(210,106,255,.2);border-radius:13px;background:linear-gradient(135deg,rgba(135,54,180,.13),rgba(255,255,255,.02))}.cp-nexora-status small,.cp-nexora-status strong{display:block}.cp-nexora-status small{color:#a98fc0;font-size:9px}.cp-nexora-status strong{margin-top:4px;font-size:13px}
    .cp-event.problem.neutral{border-color:rgba(255,190,98,.2)}.cp-event.problem.serious{border-color:rgba(255,139,78,.38);background:rgba(169,71,32,.08)}.cp-event.problem.critical{border-color:rgba(255,76,91,.55);background:rgba(185,37,54,.11)}
    .cp-strategy.selected{border-color:#6fc7ff;background:rgba(63,146,210,.16);box-shadow:inset 0 0 0 1px rgba(111,199,255,.18)}.cp-start-price{display:flex;justify-content:space-between;gap:12px;margin:12px 0;padding:12px;border-radius:12px;background:rgba(255,255,255,.035)}
    @media(max-width:900px){.corporate-project-mini{left:8px;bottom:8px}.cp-team{grid-template-columns:repeat(2,minmax(0,1fr))}.cp-events-panel,.cp-news-panel{height:auto;max-height:390px}.cp-events-panel .cp-events,.cp-news-panel .cp-news{max-height:310px}}
    @media(max-width:520px){.cp-team{grid-template-columns:1fr}.cp-role{min-height:88px}.cp-actions{flex-direction:column}.cp-result-grid{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(style);

  let mode = 'project';
  let selectedEmployee = null;
  let draggingEmployee = null;
  let reportLines = [];
  let activeTutorial = null;
  let noticeTimer = null;
  let lastTick = performance.now();
  let lastRender = 0;
  let selectedStartStrategy = null;

  const project = () => state.corporateProject;
  const product = () => state.corporationProducts?.codeCloud;
  const isOpen = () => !overlay.classList.contains('hidden');

  function showNotice(text) {
    clearTimeout(noticeTimer);
    notice.textContent = text;
    notice.classList.remove('hidden');
    noticeTimer = setTimeout(() => notice.classList.add('hidden'), 4500);
  }

  function tutorialText(current) {
    const hints = [
      ['distribution', current.phaseState === 'distribution', 'Распределите всех 10 универсальных сотрудников между четырьмя направлениями. Перед каждым новым этапом роли можно назначить заново.'],
      ['problem', current.problems.some(item => !item.hidden), 'Проверка помогает находить скрытые проблемы раньше. Видимую проблему можно остановить только полным требуемым составом.'],
      ['opportunity', current.opportunities.length > 0, 'Возможности временные, но отказ от них не даёт прямого штрафа. Назначенный сотрудник временно прекращает основную работу.'],
      ['temporary', current.problems.some(item => item.assigned.length) || current.opportunities.some(item => item.assigned.length) || Boolean(current.specialTask?.assigned.length), 'Сотрудники на временной задаче не участвуют в основном направлении. Их можно вернуть вручную в любой момент.'],
      ['release', current.readiness >= 80, 'Code Cloud уже можно выпустить. 100% означает выполненный объём разработки, но не гарантирует идеальное качество.']
    ];
    if (activeTutorial) {
      const active = hints.find(([key]) => key === activeTutorial.key);
      if (active?.[1]) return activeTutorial.text;
      activeTutorial = null;
    }
    const next = hints.find(([key, visible]) => visible && !current.tutorial[key]);
    if (next) {
      current.tutorial[next[0]] = true;
      activeTutorial = { key: next[0], text: next[2] };
      return next[2];
    }
    return '';
  }

  function employeeChip(employee, current, distribution = false) {
    const temporary = employeeTemporaryTask(current, employee.id);
    const selected = selectedEmployee === employee.id ? ' selected' : '';
    const role = current.assignments[employee.id];
    return `<button class="cp-employee${selected}${temporary ? ' busy' : ''}" draggable="true" data-cp-employee="${employee.id}" title="${temporary ? 'Временно занят' : 'Универсальный сотрудник'}" aria-label="${temporary ? 'Временно занятый сотрудник' : 'Сотрудник'}"><span class="cp-role-badge ${role || ''}">${corpIcon('junior')}</span></button>`;
  }

  function requirementText(requires) {
    return Object.entries(requires).map(([role, count]) => `${corpIcon(PROJECT_ROLES[role].icon)} ${PROJECT_ROLES[role].name} ×${count}`).join(' · ');
  }

  function assignedMarkup(current, task) {
    if (!task.assigned.length) return '<div class="cp-assigned"><small>Никто не назначен</small></div>';
    return `<div class="cp-assigned">${task.assigned.map(id => {
      return `<button class="cp-return" data-cp-return="${id}" title="Вернуть сотрудника к основной роли" aria-label="Вернуть сотрудника">${corpIcon('junior')}</button>`;
    }).join('')}</div>`;
  }

  function problemCard(current, problem) {
    const definition = PROBLEM_DEFINITIONS[problem.definitionId];
    const stateLabel = problem.severity >= 100 ? 'Последствие произошло' : problem.severity >= 67 ? 'Критическая проблема' : problem.severity >= 34 ? 'Серьёзная проблема' : 'Проблема';
    const staffing = taskHasFullStaffing(current, problem);
    const severityClass = problem.severity >= 67 ? 'critical' : problem.severity >= 34 ? 'serious' : 'neutral';
    return `<article class="cp-event problem ${severityClass} cp-task-target" data-event-key="problem:${problem.id}" data-task-target="problem:${problem.id}">
      <div class="cp-event-top"><b class="cp-event-title">${corpIcon(definition.icon)} ${definition.name}</b><span data-problem-status>${stateLabel}</span></div>
      <div class="cp-event-meta" data-event-meta>${requirementText(problem.requires)} · <span data-event-state>${staffing ? 'исправление идёт' : problem.assigned.length ? 'нужен полный состав' : 'ухудшается'}</span></div>
      <div class="cp-meter"><i data-event-progress style="width:${problem.severity}%"></i></div>${assignedMarkup(current, problem)}
    </article>`;
  }

  function opportunityCard(current, opportunity) {
    const progress = Math.min(100, opportunity.progress / opportunity.duration * 100);
    const working = taskHasFullStaffing(current, opportunity);
    return `<article class="cp-event opportunity ${working ? 'working' : ''} cp-task-target" data-event-key="opportunity:${opportunity.id}" data-task-target="opportunity:${opportunity.id}">
      <div class="cp-event-top"><b class="cp-event-title">${corpIcon(opportunity.icon)} ${opportunity.name}</b><span data-opportunity-status>${working ? `В работе — ${Math.round(progress)}%` : `Окно возможности: ${Math.max(0, Math.ceil(opportunity.lifetime))} сек`}</span></div>
      <div class="cp-event-meta" data-event-meta>${requirementText(opportunity.requires)} · <span data-event-state>${working ? 'таймер остановлен, команда выполняет задачу' : opportunity.progress > 0 ? 'выполнение остановлено, прогресс снижается' : 'ожидает команду'}</span></div>
      <div class="cp-meter"><i data-event-progress style="width:${progress}%"></i></div>${assignedMarkup(current, opportunity)}
    </article>`;
  }

  function specialCard(current) {
    const task = current.specialTask;
    if (!task || task.completed) return '';
    const progress = Math.min(100, task.progress / task.duration * 100);
    const closeToEnd = PROJECT_PHASES[current.phase].end - current.readiness < 2 && task.progress > 0;
    return `<article class="cp-event special cp-task-target" data-event-key="special:${task.id}" data-task-target="special:${task.id}">
      <div class="cp-event-top"><b class="cp-event-title">${corpIcon(task.icon)} ${task.name}</b><span>До конца этапа</span></div>
      <div class="cp-event-meta">${requirementText(task.requires)} · ${taskHasFullStaffing(current, task) ? 'выполняется' : 'необязательная задача'}</div>
      ${closeToEnd ? '<div class="cp-warning">Этап почти завершён: незаконченная специальная задача будет потеряна.</div>' : ''}
      <div class="cp-meter"><i data-event-progress style="width:${progress}%"></i></div>${assignedMarkup(current, task)}
    </article>`;
  }

  function nexoraStatusText(current) {
    return current.nexora.released ? current.nexora.marketPenalty > 0 ? 'Nexora укрепляет позиции после релиза' : 'Конкурирующий продукт уже вышел' : current.nexora.newsFlags.prelaunch ? 'Nexora близка к запуску' : current.nexora.newsFlags.preregistration ? 'Идёт предварительная регистрация' : current.nexora.newsFlags.testing ? 'Идёт закрытое тестирование' : 'Nexora начала разработку';
  }

  function strategyScreen(current) {
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Новый продукт · Code Empire</div><h1>Выберите стратегию Code Cloud</h1><p>Стратегия фиксируется до релиза. Внутренние коэффициенты скрыты — ориентируйтесь на стиль управления и риски.</p><div class="cp-strategies">${Object.entries(PROJECT_STRATEGIES).map(([id, strategy]) => `<button class="cp-strategy" data-cp-strategy="${id}"><span>${corpIcon(strategy.icon)}</span><strong>${strategy.name}</strong><small>${strategy.description}</small></button>`).join('')}</div><div class="cp-actions"><button data-cp-close>Закрыть окно</button><button class="cp-danger" data-cp-cancel>Отменить проект</button></div></div></div>`;
  }

  function distributionScreen(current) {
    const phase = PROJECT_PHASES[current.phase];
    const assigned = Object.values(current.assignments).filter(Boolean).length;
    const pool = current.employees.filter(employee => !current.assignments[employee.id]);
    const knownProblems = current.problems.filter(item => !item.hidden);
    const tutorial = tutorialText(current);
    const finalDistribution = current.readiness >= 100;
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">${finalDistribution ? 'Разработка завершена' : `Этап ${current.phase} из 4`}</div><h1>${finalDistribution ? 'Финальная подготовка к релизу' : phase.name}</h1><p>${finalDistribution ? 'Готовность зафиксирована на 100%. Перераспределите команду для проверки, систем, продвижения и решения оставшихся проблем.' : phase.priority}</p>
      ${tutorial ? `<div class="cp-tutorial">${corpIcon('idea')} ${tutorial}</div>` : ''}
      ${knownProblems.length ? `<div class="cp-phase-problems"><b>Активные проблемы сохранятся:</b> ${knownProblems.map(item => item.name).join(', ')}. Временные назначения нужно сделать заново после старта этапа.</div>` : ''}
      <div class="cp-pool" data-role-target=""><small>Свободная команда · ${pool.length}</small><div class="cp-employees">${pool.map(employee => employeeChip(employee, current, true)).join('')}</div></div>
      <div class="cp-team">${Object.entries(PROJECT_ROLES).map(([role, data]) => {
        const employees = current.employees.filter(employee => current.assignments[employee.id] === role);
        return `<div class="cp-role role-${role}${selectedEmployee ? ' selected' : ''}" data-role-target="${role}"><div class="cp-role-head"><b>${corpIcon(data.icon)} ${data.name}</b><span>${employees.length}</span></div><div class="cp-employees">${employees.map(employee => employeeChip(employee, current, true)).join('')}</div></div>`;
      }).join('')}</div>
      <div class="cp-distribution-summary">Распределено ${assigned}/10. Нулевое назначение разрешено: на поздних этапах готовность может расти за счёт других направлений.</div>
      <div class="cp-actions"><button class="cp-primary" data-cp-confirm-distribution ${assigned === 10 ? '' : 'disabled'}>${finalDistribution ? 'Продолжить подготовку' : 'Начать этап'}</button></div>
      ${current.readiness >= 80 ? '<button class="cp-primary cp-release" data-cp-release style="width:100%;margin-top:8px">Выпустить продукт сейчас</button>' : ''}
      <button class="cp-danger" data-cp-cancel style="width:100%;margin-top:8px;padding:9px">Отменить проект</button>
    </div></div>`;
  }

  function activeProjectScreen(current) {
    const phase = PROJECT_PHASES[current.phase];
    const counts = activeRoleCounts(current);
    const tutorial = tutorialText(current);
    const visibleProblems = current.problems.filter(item => !item.hidden);
    const eventCards = [
      ...visibleProblems.map(item => problemCard(current, item)),
      ...current.opportunities.map(item => opportunityCard(current, item)),
      specialCard(current)
    ].filter(Boolean).join('');
    const nexoraStatus = nexoraStatusText(current);
    const completeLabel = current.readiness >= 100 ? 'Разработка завершена' : phase.name;
    return `<div class="cp-shell"><header class="cp-header"><div class="cp-header-main"><div class="cp-kicker">${corpIcon(PROJECT_STRATEGIES[current.strategy].icon)} ${PROJECT_STRATEGIES[current.strategy].name} · этап ${current.phase}/4</div><h1>${corpIcon('studio-cloud')} Code Cloud</h1></div><div class="cp-header-meta"><span class="cp-pill">${completeLabel}</span><span class="cp-pill"><b data-cp-readiness-text>${current.readiness.toFixed(1)}%</b> готово</span></div>${current.readiness >= 100 ? '<button class="cp-primary" data-cp-redistribute>Перераспределить команду</button>' : ''}${current.readiness >= 80 ? '<button class="cp-primary cp-release" data-cp-release>Выпустить продукт</button>' : ''}<button class="cp-danger" data-cp-cancel>Отменить</button><button class="cp-close" data-cp-close aria-label="Закрыть">${corpIcon('close')}</button></header>
      <div class="cp-body"><div class="cp-readiness"><i data-cp-readiness-bar style="width:${current.readiness}%"></i></div>${current.phase >= 3 && current.readiness < 100 ? `<div class="cp-tutorial" style="margin-top:10px"><b>${current.phase === 3 ? 'Фокус этапа: готовность к запуску' : 'Фокус этапа: финальная проверка'}</b><br>${phase.priority}</div>` : ''}
      ${reportLines.length ? `<div class="cp-report"><b>Пока вас не было</b>${reportLines.map(line => `<div>• ${line}</div>`).join('')}</div>` : ''}
      ${tutorial ? `<div class="cp-tutorial">${corpIcon('idea')} ${tutorial}</div>` : ''}
      <div class="cp-stats"><div class="cp-stat"><small>Уверенность в качестве</small><b data-cp-confidence>${qualitative(qualityConfidence(current))}</b></div><div class="cp-metric" title="Показывает готовность инфраструктуры выдержать запуск и нагрузку аудитории."><div class="cp-metric-head"><span>Техническая готовность ⓘ</span><b data-cp-metric-label="technical">${qualitative(current.technicalReadiness)}</b></div><div class="cp-metric-bar"><i data-cp-metric-bar="technical" style="width:${current.technicalReadiness}%"></i></div></div><div class="cp-metric" title="Показывает текущий интерес рынка к Code Cloud и влияет на результат запуска."><div class="cp-metric-head"><span>Интерес аудитории ⓘ</span><b data-cp-metric-label="audience">${qualitative(current.audience)}</b></div><div class="cp-metric-bar"><i data-cp-metric-bar="audience" style="width:${current.audience}%"></i></div></div></div>
      <div class="cp-main-grid"><div><section class="cp-card"><div class="cp-card-head"><div><h2>Команда</h2><small>10 универсальных сотрудников · роли фиксируются до конца этапа</small></div></div><div class="cp-team">${Object.entries(PROJECT_ROLES).map(([role, data]) => {
        const employees = current.employees.filter(employee => current.assignments[employee.id] === role);
        const active = counts[role];
        const status = employees.length === 0 ? `${data.name} остановлена` : active < employees.length ? `Работают ${active} из ${employees.length}` : active >= 4 ? 'Высокая эффективность' : active >= 2 ? 'Умеренная эффективность' : 'Низкая эффективность';
        return `<div class="cp-role role-${role}"><div class="cp-role-head"><b>${corpIcon(data.icon)} ${data.name}</b><span>${active}/${employees.length}</span></div><div class="cp-role-status">${status}</div><div class="cp-employees">${employees.map(employee => employeeChip(employee, current)).join('')}</div></div>`;
      }).join('')}</div></section>
      <section class="cp-card cp-events-panel" style="margin-top:12px"><div class="cp-card-head"><div><h2>События проекта</h2><small>Выберите сотрудника, затем карточку задачи — или перетащите его</small></div></div><div class="cp-events">${eventCards || '<div class="cp-empty">Сейчас команда работает по плану. Новых событий нет.</div>'}</div></section></div>
      <aside><section class="cp-card cp-news-panel"><div class="cp-card-head"><div><h3>Новости рынка</h3><small>${current.nexora.started ? 'Точный прогресс конкурента скрыт' : 'Внешних угроз пока не обнаружено'}</small></div></div>${current.nexora.started ? `<div class="cp-nexora-status"><small>ТЕКУЩИЙ СТАТУС NEXORA</small><strong data-cp-nexora-status>${nexoraStatus}</strong></div>` : ''}<div class="cp-news">${current.news.length ? current.news.slice(0, 8).map(item => `<div class="cp-news-item" data-news-id="${item.id}">${item.text}</div>`).join('') : '<div class="cp-empty">Значимых новостей пока нет.</div>'}</div></section></aside></div></div></div>`;
  }

  function majorDecisionScreen(current) {
    const event = MAJOR_EVENTS[current.majorEvent.id];
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Code Cloud требует решения</div><h1>${event.title}</h1><p>${event.text}</p><div class="cp-strategies">${event.choices.map(choice => `<button class="cp-strategy" data-cp-major-choice="${choice.id}"><strong>${choice.label}</strong><small>${choice.hint}</small></button>`).join('')}</div><p>Внутренняя работа проекта ожидает решения. Рыночное время Nexora продолжает идти.</p></div></div>`;
  }

  function refreshStartConfirm() {
    const button = overlay.querySelector('[data-cp-start]');
    if (button) setActionAvailability(button, !selectedStartStrategy && 'Выберите подход к разработке.', cashReason(state, CORPORATE_PROJECT_CONFIG.investment));
  }

  function startConfirmScreen() {
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Новый продукт</div><h1>Создать Code Cloud?</h1><div class="cp-start-price"><span>Инвестиция при запуске</span><b>2 500 000 ₽</b></div><p>Сначала выберите подход. До нажатия кнопки запуска деньги не списываются, а проект не создаётся.</p><div class="cp-strategies">${Object.entries(PROJECT_STRATEGIES).map(([id, strategy]) => `<button class="cp-strategy ${selectedStartStrategy === id ? 'selected' : ''}" data-cp-start-strategy="${id}"><span>${corpIcon(strategy.icon)}</span><strong>${strategy.name}</strong><small>${strategy.description}</small></button>`).join('')}</div><div class="cp-actions"><button data-cp-close>Отмена</button><button class="cp-primary" data-cp-start ${!selectedStartStrategy || state.money < CORPORATE_PROJECT_CONFIG.investment ? 'disabled' : ''}>Начать разработку — 2.5m</button></div></div></div>`;
  }

  function cancelConfirmScreen(current) {
    const penalty = -current.phase;
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Отмена проекта</div><h1>Отменить Code Cloud?</h1><p>Вложенные <b>2 500 000 ₽</b> полностью потеряны. Репутация снизится на <b>${penalty}%</b>.</p><div class="cp-actions"><button data-cp-cancel-back>Продолжить разработку</button><button class="cp-danger" data-cp-cancel-confirm>Подтвердить отмену</button></div></div></div>`;
  }

  function releaseConfirmScreen(current) {
    const known = current.problems.filter(item => !item.hidden);
    const critical = known.some(item => item.severity >= 67);
    const market = !current.nexora.started ? 'У Code Empire пока нет объявленного конкурента' : current.nexora.released ? current.nexora.marketPenalty > 0 ? 'Nexora уже укрепляет позиции' : 'Nexora уже вышла на рынок' : current.nexora.newsFlags.prelaunch ? 'Nexora близка к запуску' : 'Nexora ещё готовит продукт';
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Подтверждение релиза</div><h1>Выпустить Code Cloud?</h1><div class="cp-result-grid"><div><small>Готовность</small><b>${current.readiness.toFixed(1)}%</b></div><div><small>Уверенность в качестве</small><b>${qualitative(qualityConfidence(current))}</b></div><div><small>Известные проблемы</small><b>${known.length}${critical ? ' · есть критическая' : ''}</b></div><div><small>Техническая готовность</small><b>${qualitative(current.technicalReadiness)}</b></div><div><small>Интерес аудитории</small><b>${qualitative(current.audience)}</b></div><div><small>Положение Nexora</small><b>${market}</b></div></div><p>Точный итог зависит от реального технического состояния продукта и рыночного момента.</p><div class="cp-actions"><button data-cp-release-back>Вернуться к разработке</button><button class="cp-release" data-cp-release-confirm>Выпустить Code Cloud</button></div></div></div>`;
  }

  function resultScreen(current, releasedProduct) {
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-result-icon">${corpIcon('studio-cloud')}</div><div class="cp-kicker">Результат релиза</div><h1>${releasedProduct.categoryName}</h1><p>${releaseSummaryText(releasedProduct)}</p><div class="cp-result-grid"><div><small>Product Value</small><b>${fmt(releasedProduct.productValue)} ₽</b></div><div><small>Пассивный доход</small><b>+${fmt(releasedProduct.incomePerSecond)} ₽/сек</b></div><div><small>Репутация</small><b>${releasedProduct.reputationChange > 0 ? '+' : ''}${releasedProduct.reputationChange}%</b></div></div><p>Product Value — стоимость актива и не добавляется в наличные деньги.</p><button class="cp-primary" data-cp-close style="width:100%">Вернуться в Code Empire</button></div></div>`;
  }

  function productDetailsScreen(releasedProduct) {
    const strategy = PROJECT_STRATEGIES[releasedProduct.strategy];
    return `<div class="cp-center"><div class="cp-modal"><div class="cp-kicker">Активный продукт</div><h1>${corpIcon('studio-cloud')} Code Cloud</h1><p>${releaseSummaryText(releasedProduct)}</p><div class="cp-result-grid"><div><small>Итог запуска</small><b>${releasedProduct.categoryName}</b></div><div><small>Стратегия</small><b>${strategy?.name || '—'}</b></div><div><small>Готовность при релизе</small><b>${Number(releasedProduct.readiness).toFixed(1)}%</b></div><div><small>Уверенность в качестве</small><b>${qualitative(releasedProduct.qualityConfidence)}</b></div><div><small>Техническая готовность</small><b>${qualitative(releasedProduct.technicalReadiness)}</b></div><div><small>Интерес аудитории</small><b>${qualitative(releasedProduct.audience)}</b></div><div><small>Product Value</small><b>${fmt(releasedProduct.productValue)} ₽</b></div><div><small>Доход</small><b>+${fmt(releasedProduct.incomePerSecond)} ₽/сек</b></div></div><button class="cp-primary" data-cp-close style="width:100%">Закрыть</button></div></div>`;
  }

  function renderOverlay() {
    if (!isOpen()) return;
    shell.classList.add('cp-overlay-open');
    const body = overlay.querySelector('.cp-body');
    const scroll = body?.scrollTop || 0;
    const eventsScroll = overlay.querySelector('.cp-events')?.scrollTop || 0;
    const newsScroll = overlay.querySelector('.cp-news')?.scrollTop || 0;
    const current = project();
    if (mode === 'start-confirm') {
      overlay.innerHTML = startConfirmScreen();
      refreshStartConfirm();
    }
    else if (mode === 'product') overlay.innerHTML = productDetailsScreen(product());
    else if (!current) { overlay.classList.add('hidden'); shell.classList.remove('cp-overlay-open'); return; }
    else if (mode === 'cancel') overlay.innerHTML = cancelConfirmScreen(current);
    else if (mode === 'release') overlay.innerHTML = releaseConfirmScreen(current);
    else if (mode === 'result' && product()) overlay.innerHTML = resultScreen(current, product());
    else if (current.status === 'strategy') overlay.innerHTML = strategyScreen(current);
    else if (current.majorEvent?.pending) overlay.innerHTML = majorDecisionScreen(current);
    else if (current.phaseState === 'distribution') overlay.innerHTML = distributionScreen(current);
    else overlay.innerHTML = activeProjectScreen(current);
    const nextBody = overlay.querySelector('.cp-body');
    if (nextBody) nextBody.scrollTop = scroll;
    const nextEvents = overlay.querySelector('.cp-events');
    const nextNews = overlay.querySelector('.cp-news');
    if (nextEvents) nextEvents.scrollTop = eventsScroll;
    if (nextNews) nextNews.scrollTop = newsScroll;
  }

  function updateActiveProjectView(current) {
    const eventElements = [...overlay.querySelectorAll('[data-event-key]')];
    const eventKeys = eventElements.map(element => element.dataset.eventKey);
    const expectedKeys = [
      ...current.problems.filter(item => !item.hidden).map(item => `problem:${item.id}`),
      ...current.opportunities.map(item => `opportunity:${item.id}`),
      ...(current.specialTask && !current.specialTask.completed ? [`special:${current.specialTask.id}`] : [])
    ];
    const newsIds = [...overlay.querySelectorAll('[data-news-id]')].map(element => element.dataset.newsId);
    const expectedNewsIds = current.news.slice(0, 8).map(item => item.id);
    const same = (left, right) => left.length === right.length && left.every((value, index) => value === right[index]);
    const releaseVisible = Boolean(overlay.querySelector('[data-cp-release]'));
    const redistributeVisible = Boolean(overlay.querySelector('[data-cp-redistribute]'));
    const nexoraVisible = Boolean(overlay.querySelector('.cp-nexora-status'));
    if (!same(eventKeys, expectedKeys) || !same(newsIds, expectedNewsIds) || releaseVisible !== (current.readiness >= 80) || redistributeVisible !== (current.readiness >= 100) || nexoraVisible !== current.nexora.started) return false;

    const setWidth = (selector, value) => { const bar = overlay.querySelector(selector); if (bar) bar.style.width = `${Math.max(0, Math.min(100, value))}%`; };
    setWidth('[data-cp-readiness-bar]', current.readiness);
    const readinessText = overlay.querySelector('[data-cp-readiness-text]');
    if (readinessText) readinessText.textContent = `${current.readiness.toFixed(1)}%`;
    const confidence = overlay.querySelector('[data-cp-confidence]');
    if (confidence) confidence.textContent = qualitative(qualityConfidence(current));
    for (const [key, value] of [['technical', current.technicalReadiness], ['audience', current.audience]]) {
      setWidth(`[data-cp-metric-bar="${key}"]`, value);
      const label = overlay.querySelector(`[data-cp-metric-label="${key}"]`);
      if (label) label.textContent = qualitative(value);
    }

    const cards = new Map(eventElements.map(element => [element.dataset.eventKey, element]));
    for (const problem of current.problems.filter(item => !item.hidden)) {
      const card = cards.get(`problem:${problem.id}`);
      const staffing = taskHasFullStaffing(current, problem);
      const status = problem.severity >= 100 ? 'Последствие произошло' : problem.severity >= 67 ? 'Критическая проблема' : problem.severity >= 34 ? 'Серьёзная проблема' : 'Проблема';
      card.classList.remove('neutral', 'serious', 'critical');
      card.classList.add(problem.severity >= 67 ? 'critical' : problem.severity >= 34 ? 'serious' : 'neutral');
      card.querySelector('[data-problem-status]').textContent = status;
      card.querySelector('[data-event-state]').textContent = staffing ? 'исправление идёт' : problem.assigned.length ? 'нужен полный состав' : 'ухудшается';
      card.querySelector('[data-event-progress]').style.width = `${problem.severity}%`;
    }
    for (const opportunity of current.opportunities) {
      const card = cards.get(`opportunity:${opportunity.id}`);
      const working = taskHasFullStaffing(current, opportunity);
      const progress = Math.min(100, opportunity.progress / opportunity.duration * 100);
      card.classList.toggle('working', working);
      card.querySelector('[data-opportunity-status]').textContent = working ? `В работе — ${Math.round(progress)}%` : `Окно возможности: ${Math.max(0, Math.ceil(opportunity.lifetime))} сек`;
      card.querySelector('[data-event-state]').textContent = working ? 'таймер остановлен, команда выполняет задачу' : opportunity.progress > 0 ? 'выполнение остановлено, прогресс снижается' : 'ожидает команду';
      card.querySelector('[data-event-progress]').style.width = `${progress}%`;
    }
    if (current.specialTask && !current.specialTask.completed) {
      const card = cards.get(`special:${current.specialTask.id}`);
      const needsWarning = PROJECT_PHASES[current.phase].end - current.readiness < 2 && current.specialTask.progress > 0;
      if (Boolean(card.querySelector('.cp-warning')) !== needsWarning) return false;
      card.querySelector('[data-event-progress]').style.width = `${Math.min(100, current.specialTask.progress / current.specialTask.duration * 100)}%`;
    }
    const nexoraStatus = overlay.querySelector('[data-cp-nexora-status]');
    if (nexoraStatus) nexoraStatus.textContent = nexoraStatusText(current);
    return true;
  }

  function buildAwayReport(current) {
    const away = current.awaySnapshot;
    reportLines = [];
    activeTutorial = null;
    if (!away || Date.now() - away.at < 30_000 || current.majorEvent?.pending) return;
    if (current.readiness > away.readiness + 0.05) reportLines.push(`готовность выросла ${away.readiness.toFixed(1)}% → ${current.readiness.toFixed(1)}%`);
    const detected = current.stats.detected - away.stats.detected;
    const expired = current.stats.expiredOpportunities - away.stats.expiredOpportunities;
    const news = current.news.length - away.newsCount;
    if (detected > 0) reportLines.push(`обнаружено проблем: ${detected}`);
    if (expired > 0) reportLines.push(`пропущено возможностей: ${expired}`);
    if (news > 0) reportLines.push(`новостей рынка: ${news}`);
  }

  function openProject() {
    const current = project();
    if (!current) return;
    buildAwayReport(current);
    current.awaySnapshot = null;
    mode = current.status === 'released' && product() ? 'product' : 'project';
    overlay.classList.remove('hidden');
    shell.classList.add('cp-overlay-open');
    renderOverlay();
  }

  function closeProject() {
    const current = project();
    if (current?.status === 'active') current.awaySnapshot = { at: Date.now(), readiness: current.readiness, stats: { ...current.stats }, newsCount: current.news.length };
    reportLines = [];
    selectedEmployee = null;
    overlay.classList.add('hidden');
    shell.classList.remove('cp-overlay-open');
    renderHomeIntegration();
    renderMiniCard();
  }

  function renderMiniCard() {
    const current = project();
    if (state.stage !== 'corporation' || !current || current.status !== 'active' || isOpen()) {
      miniCard.classList.add('hidden');
      return;
    }
    const attention = current.phaseState === 'distribution' || Boolean(current.majorEvent?.pending);
    const status = current.majorEvent?.pending ? 'Требуется управленческое решение' : current.phaseState === 'distribution' ? current.readiness >= 100 ? 'Нужно финальное распределение команды' : 'Нужно распределить команду на новый этап' : current.readiness >= 100 ? 'Разработка завершена · можно выпускать' : `${PROJECT_PHASES[current.phase]?.name || 'Разработка'} · ${current.readiness.toFixed(1)}%`;
    if (!miniCard.firstElementChild) {
      miniCard.innerHTML = `<strong>${corpIcon('studio-cloud')} <span></span></strong><small></small><div class="cp-mini-progress"><i></i></div>`;
    }
    const label = 'Code Cloud' + (attention ? ' · требуется внимание' : '');
    const heading = miniCard.querySelector('strong span'), detail = miniCard.querySelector('small');
    if (heading.textContent !== label) heading.textContent = label;
    if (detail.textContent !== status) detail.textContent = status;
    const bar = miniCard.querySelector('.cp-mini-progress i'), width = current.readiness + '%';
    if (bar.style.width !== width) bar.style.width = width;
    miniCard.classList.toggle('attention', attention);
    miniCard.classList.remove('hidden');
  }

  function renderHomeIntegration() {
    const host = document.querySelector('#corporation-screen #corp-code-empire-products');
    if (!host) return;
    const current = project();
    const releasedProduct = product();
    const modeKey = releasedProduct ? 'product' : current ? 'project' : 'create';
    const existing = host.querySelector('.corp-products-block');
    if (existing?.dataset.cpMode === modeKey) {
      const details = existing.querySelector('.corp-product-entry small');
      if (modeKey === 'project' && details) details.textContent = current.status === 'strategy' ? 'Ожидает выбора стратегии' : `${PROJECT_PHASES[current.phase]?.name || 'Разработка'} · ${current.readiness.toFixed(1)}%`;
      if (modeKey === 'create') {
        const createButton = existing.querySelector('[data-cp-create]');
        if (createButton) setActionAvailability(createButton, cashReason(state, CORPORATE_PROJECT_CONFIG.investment));
      }
      return;
    }
    existing?.remove();
    let content;
    if (releasedProduct) {
      content = `<h3>Продукты компании</h3><p>Постоянные продукты Code Empire.</p><div class="corp-product-entry"><strong>${corpIcon('studio-cloud')} Code Cloud</strong><small>Активный продукт · ${releasedProduct.categoryName}<br>Стоимость ${fmt(releasedProduct.productValue)} ₽ · +${fmt(releasedProduct.incomePerSecond)} ₽/сек</small><button data-cp-product-details>Открыть детали</button></div>`;
    } else if (current) {
      content = `<h3>Corporate Projects</h3><p>Один активный проект может продолжать работу в фоне.</p><div class="corp-product-entry"><strong>${corpIcon('studio-cloud')} Code Cloud</strong><small>${current.status === 'strategy' ? 'Ожидает выбора стратегии' : `${PROJECT_PHASES[current.phase]?.name || 'Разработка'} · ${current.readiness.toFixed(1)}%`}</small><button data-cp-open>Открыть проект</button></div>`;
    } else {
      content = `<h3>Новый продукт</h3><p>Создайте первый постоянный продукт Code Empire.</p><div class="corp-product-entry"><strong>${corpIcon('studio-cloud')} Code Cloud</strong><small>Облачная платформа · инвестиция 2 500 000 ₽</small><button data-cp-create ${state.money < CORPORATE_PROJECT_CONFIG.investment ? 'disabled' : ''}>Создать продукт</button></div>`;
    }
    host.insertAdjacentHTML('beforeend', `<section class="corp-products-block" data-cp-mode="${modeKey}">${content}</section>`);
    const createButton = host.querySelector('[data-cp-create]');
    if (createButton) setActionAvailability(createButton, cashReason(state, CORPORATE_PROJECT_CONFIG.investment));
  }

  function moveEmployeeToTask(employeeId, encoded) {
    const [kind, id] = encoded.split(':');
    if (employeeTemporaryTask(project(), employeeId)) state.releaseCorporateEmployee(employeeId);
    const moved = state.assignCorporateEmployeeToTask(employeeId, kind, id);
    if (moved) selectedEmployee = null;
    return moved;
  }

  overlay.addEventListener('click', event => {
    const employee = event.target.closest('[data-cp-employee]');
    if (employee) { selectedEmployee = selectedEmployee === employee.dataset.cpEmployee ? null : employee.dataset.cpEmployee; renderOverlay(); return; }
    const role = event.target.closest('[data-role-target]');
    if (role && selectedEmployee && project()?.phaseState === 'distribution' && role.dataset.roleTarget) {
      state.assignCorporateEmployeeRole(selectedEmployee, role.dataset.roleTarget);
      selectedEmployee = null;
      renderOverlay();
      return;
    }
    const returned = event.target.closest('[data-cp-return]');
    if (returned) { state.releaseCorporateEmployee(returned.dataset.cpReturn); renderOverlay(); return; }
    const task = event.target.closest('[data-task-target]');
    if (task && selectedEmployee) { moveEmployeeToTask(selectedEmployee, task.dataset.taskTarget); renderOverlay(); return; }
    if (event.target.closest('[data-cp-close]')) { closeProject(); return; }
    const startStrategy = event.target.closest('[data-cp-start-strategy]');
    if (startStrategy) { selectedStartStrategy = startStrategy.dataset.cpStartStrategy; renderOverlay(); return; }
    if (event.target.closest('[data-cp-start]')) {
      if (state.startCorporateProject(selectedStartStrategy)) { selectedStartStrategy = null; mode = 'project'; renderOverlay(); renderHomeIntegration(); }
      return;
    }
    const strategy = event.target.closest('[data-cp-strategy]');
    if (strategy) { state.chooseCorporateProjectStrategy(strategy.dataset.cpStrategy); renderOverlay(); return; }
    if (event.target.closest('[data-cp-confirm-distribution]')) { state.confirmCorporateProjectDistribution(); renderOverlay(); return; }
    if (event.target.closest('[data-cp-redistribute]')) { state.redistributeCorporateProjectTeam(); renderOverlay(); return; }
    if (event.target.closest('[data-cp-cancel]')) { mode = 'cancel'; renderOverlay(); return; }
    if (event.target.closest('[data-cp-cancel-back]')) { mode = 'project'; renderOverlay(); return; }
    if (event.target.closest('[data-cp-cancel-confirm]')) {
      if (state.cancelCorporateProject()) { closeProject(); renderHomeIntegration(); }
      return;
    }
    if (event.target.closest('[data-cp-release]')) { mode = 'release'; renderOverlay(); return; }
    if (event.target.closest('[data-cp-release-back]')) { mode = 'project'; renderOverlay(); return; }
    if (event.target.closest('[data-cp-release-confirm]')) {
      const released = state.releaseCorporateProject();
      if (released) { mode = 'result'; renderOverlay(); renderHomeIntegration(); }
      return;
    }
    const majorChoice = event.target.closest('[data-cp-major-choice]');
    if (majorChoice && state.resolveCorporateMajorEvent(majorChoice.dataset.cpMajorChoice)) renderOverlay();
  });

  overlay.addEventListener('dragstart', event => {
    const employee = event.target.closest('[data-cp-employee]');
    if (!employee) return;
    draggingEmployee = employee.dataset.cpEmployee;
    selectedEmployee = draggingEmployee;
    event.dataTransfer?.setData('text/plain', draggingEmployee);
  });
  overlay.addEventListener('dragend', () => { draggingEmployee = null; overlay.querySelectorAll('.drag-over').forEach(item => item.classList.remove('drag-over')); });
  overlay.addEventListener('dragover', event => {
    const target = event.target.closest('[data-role-target],[data-task-target]');
    if (!target) return;
    event.preventDefault();
    target.classList.add('drag-over');
  });
  overlay.addEventListener('dragleave', event => event.target.closest('[data-role-target],[data-task-target]')?.classList.remove('drag-over'));
  overlay.addEventListener('drop', event => {
    const target = event.target.closest('[data-role-target],[data-task-target]');
    if (!target || !draggingEmployee) return;
    event.preventDefault();
    if (target.dataset.roleTarget && project()?.phaseState === 'distribution') state.assignCorporateEmployeeRole(draggingEmployee, target.dataset.roleTarget);
    if (target.dataset.taskTarget) moveEmployeeToTask(draggingEmployee, target.dataset.taskTarget);
    draggingEmployee = null;
    selectedEmployee = null;
    renderOverlay();
  });

  document.addEventListener('click', event => {
    if (state.stage !== 'corporation') return;
    if (event.target.closest('[data-cp-create]')) { selectedStartStrategy = null; mode = 'start-confirm'; overlay.classList.remove('hidden'); shell.classList.add('cp-overlay-open'); renderOverlay(); return; }
    if (event.target.closest('[data-cp-open]')) { openProject(); return; }
    if (event.target.closest('[data-cp-product-details]')) { mode = 'product'; overlay.classList.remove('hidden'); renderOverlay(); }
  });

  function processTickEvents(events) {
    if (!events.length) return;
    if (isOpen() && events.some(item => item.type === 'phase-transition' || item.type === 'major-event')) {
      activeTutorial = null;
      renderOverlay();
    }
    if (!isOpen()) {
      if (events.some(item => item.type === 'phase-transition')) showNotice('Code Cloud завершил этап. Требуется распределить команду.');
      else if (events.some(item => item.type === 'major-event')) showNotice('Code Cloud требует вашего решения.');
    }
    renderMiniCard();
    if (events.some(item => item.type === 'problem-detected') && isOpen()) showNotice('Проверка обнаружила новую проблему Code Cloud.');
  }

  setInterval(() => {
    const now = performance.now();
    const seconds = (now - lastTick) / 1000;
    lastTick = now;
    const current = project();
    if (state.stage !== 'corporation' || !current || current.status !== 'active') return;
    const events = state.tickCorporateProject(seconds);
    processTickEvents(events);
    if (isOpen() && mode === 'project' && current.phaseState === 'active' && !current.majorEvent?.pending && !draggingEmployee && now - lastRender >= 1000) { lastRender = now; if (!updateActiveProjectView(current)) renderOverlay(); }
    else if (!isOpen()) { renderHomeIntegration(); renderMiniCard(); }
  }, 250);

  state.addEventListener('change', () => {
    if (mode === 'start-confirm') refreshStartConfirm();
    renderHomeIntegration();
    renderMiniCard();
  });
  window.addEventListener('corporation-market-rendered', event => { if (event.detail === 'home') setTimeout(renderHomeIntegration, 0); });
  window.addEventListener('stage-change', event => {
    lastTick = performance.now();
    if (event.detail !== 'corporation') { overlay.classList.add('hidden'); shell.classList.remove('cp-overlay-open'); }
    else setTimeout(() => { renderHomeIntegration(); renderMiniCard(); }, 0);
  });
  renderMiniCard();
}
