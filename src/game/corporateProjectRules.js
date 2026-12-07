export const CORPORATE_PROJECT_CONFIG = Object.freeze({
  id: 'code-cloud',
  name: 'Code Cloud',
  investment: 2_500_000,
  employeeCount: 10,
  developmentRate: 0.148,
  systemsRate: 0.15,
  promotionRate: 0.12,
  coverageRate: 0.18,
  opportunityInterval: [22, 34],
  phaseQuietTime: [12, 15],
  ordinaryEventCooldown: [12, 18],
  problemLimit: 3,
  opportunityLimit: 2,
  nexoraLaunchTime: [150, 190],
  marketGrace: 15,
  marketDecayRate: 0.2,
  marketDecayCap: 20
});

export const EMPLOYEE_EFFICIENCY = Object.freeze([0, 1, 1.9, 2.65, 3.25, 3.7, 4.05, 4.3, 4.5, 4.65, 4.75]);

export const PROJECT_ROLES = Object.freeze({
  development: { name: 'Разработка', icon: '💻' },
  testing: { name: 'Проверка', icon: '🧪' },
  systems: { name: 'Системы', icon: '⚙️' },
  promotion: { name: 'Продвижение', icon: '📣' }
});

export const PROJECT_PHASES = Object.freeze({
  1: { name: 'Создание прототипа', start: 0, end: 25, systems: 0.6, promotion: 0.25, priority: 'В начале особенно важна разработка; остальные направления поддерживают основу продукта.', readinessWeights: { development: 0.7, systems: 0.2, testing: 0.05, promotion: 0.05 } },
  2: { name: 'Разработка продукта', start: 25, end: 60, systems: 0.8, promotion: 0.6, priority: 'Разработка остаётся ведущей, а проверка и системы заметно влияют на темп.', readinessWeights: { development: 0.5, testing: 0.25, systems: 0.2, promotion: 0.05 } },
  3: { name: 'Подготовка к запуску', start: 60, end: 80, systems: 1.2, promotion: 1.2, priority: 'Инфраструктура и подготовка рынка выходят на первый план; тестирование удерживает устойчивость.', readinessWeights: { systems: 0.4, promotion: 0.3, testing: 0.2, development: 0.1 } },
  4: { name: 'Финальная подготовка', start: 80, end: 100, systems: 1.4, promotion: 1.5, priority: 'Финальная проверка важнее новых функций; системы и продвижение готовят сам запуск.', readinessWeights: { testing: 0.4, systems: 0.25, promotion: 0.25, development: 0.1 } }
});

export const PROJECT_STRATEGIES = Object.freeze({
  quality: {
    name: 'Качество', icon: '🛡️', development: 0.9, testing: 1.25, promotion: 1,
    description: 'Команда уделяет больше внимания проверке и надёжности продукта. Ошибки обнаруживаются раньше, но разработка идёт немного медленнее. Хорошо проработанный релиз получает преимущество.',
    weights: { readiness: 0.25, technical: 0.3, systems: 0.2, audience: 0.15, market: 0.1 }
  },
  speed: {
    name: 'Скорость', icon: '⚡', development: 1.2, testing: 0.85, promotion: 1,
    description: 'Быстрая разработка и ранний выход на рынок. Команда работает в ускоренном темпе, поэтому ошибки сложнее обнаруживать, а технический риск выше. Опережение конкурентов может дать серьёзное преимущество.',
    weights: { readiness: 0.25, technical: 0.2, systems: 0.15, audience: 0.15, market: 0.25 }
  },
  mass: {
    name: 'Массовый рынок', icon: '🌐', development: 1, testing: 1, promotion: 1.25,
    description: 'Продвижение продукта становится эффективнее, а высокий интерес аудитории может значительно усилить запуск. Большой поток пользователей требует хорошо подготовленной инфраструктуры.',
    weights: { readiness: 0.25, technical: 0.2, systems: 0.2, audience: 0.25, market: 0.1 }
  }
});

export const PROBLEM_DEFINITIONS = Object.freeze({
  key_function: { name: 'Ошибка ключевой функции', icon: '🧩', type: 'hidden', requires: { development: 1, testing: 1 }, escalation: 'normal', repair: 'normal', riskWeight: 18, consequence: { technicalRisk: 9 } },
  component_conflict: { name: 'Конфликт компонентов', icon: '🔗', type: 'hidden', requires: { development: 1, systems: 1 }, escalation: 'normal', repair: 'normal', riskWeight: 13, consequence: { technicalRisk: 7, technicalReadiness: -10 } },
  performance: { name: 'Падение производительности', icon: '📉', type: 'hidden', requires: { testing: 1, systems: 1 }, escalation: 'dangerous', repair: 'normal', riskWeight: 16, consequence: { technicalRisk: 10 } },
  security: { name: 'Уязвимость безопасности', icon: '🔓', type: 'hidden', requires: { testing: 1, systems: 1 }, escalation: 'dangerous', repair: 'hard', riskWeight: 24, consequence: { technicalRisk: 16, launchModifier: -3 } },
  failed_change: { name: 'Неудачное изменение', icon: '↩️', type: 'hidden', requires: { development: 1, testing: 1 }, escalation: 'slow', repair: 'normal', riskWeight: 9, consequence: { technicalRisk: 5, qualityModifier: -3 } },
  overload: { name: 'Продукт не выдерживает нагрузку', icon: '🔥', type: 'hidden', requires: { systems: 2 }, escalation: 'dangerous', repair: 'hard', riskWeight: 20, consequence: { technicalRisk: 12, technicalReadiness: -12 } },
  test_environment: { name: 'Сбой тестовой среды', icon: '🧯', type: 'emergency', requires: { systems: 1, testing: 1 }, escalation: 'normal', repair: 'normal', riskWeight: 7, consequence: { technicalRisk: 4 }, testingPenalty: 0.65 },
  overpromise: { name: 'Реклама обещает больше, чем продукт даёт', icon: '📢', type: 'state', requires: { development: 1, promotion: 1 }, escalation: 'normal', repair: 'normal', riskWeight: 5, consequence: { launchModifier: -8, audience: -8 } }
});

export const OPPORTUNITY_DEFINITIONS = Object.freeze({
  technical_solution: { name: 'Удачное техническое решение', icon: '💡', requires: { development: 2 }, duration: 12, lifetime: [22, 30], reward: { readiness: 6 } },
  automation_tool: { name: 'Инструмент автоматизации', icon: '🛠️', requires: { development: 1, systems: 1 }, duration: 12, lifetime: [22, 30], reward: { phaseDevelopment: 0.15 } },
  test_feedback: { name: 'Полезный отзыв тестовой группы', icon: '🗣️', requires: { testing: 1, development: 1 }, duration: 12, lifetime: [22, 30], reward: { detect: 1, coverage: 6 } },
  cloud_solution: { name: 'Выгодное облачное решение', icon: '☁️', requires: { systems: 2 }, duration: 14, lifetime: [23, 30], reward: { technicalReadiness: 12 } },
  industry_media: { name: 'Интерес отраслевого медиа', icon: '📰', requires: { promotion: 2 }, duration: 12, lifetime: [20, 28], reward: { audience: 14 } },
  preregistration: { name: 'Предварительная регистрация', icon: '📝', requires: { promotion: 1, systems: 1 }, duration: 15, lifetime: [24, 30], reward: { audience: 10, technicalReadiness: 7 } }
});

export const SPECIAL_TASKS = Object.freeze({
  2: { id: 'closed_testing', name: 'Закрытое тестирование', icon: '🔬', requires: { testing: 2, promotion: 1 }, duration: 18, reward: { detect: 1, coverage: 10, audience: 6 } },
  3: { id: 'load_testing', name: 'Нагрузочное тестирование', icon: '🏋️', requires: { systems: 2, testing: 1 }, duration: 18, reward: { technicalReadiness: 12, loadTested: true, detectTypes: ['overload', 'performance'] } },
  4: { id: 'prerelease_campaign', name: 'Предрелизная кампания', icon: '📡', requires: { promotion: 2 }, duration: 15, reward: { audience: 18 } }
});

export const MAJOR_EVENTS = Object.freeze({
  scope: {
    title: 'Сократить функциональность', text: 'Одна часть Code Cloud отнимает слишком много времени.',
    choices: [
      { id: 'simplify', label: 'Упростить', hint: 'Быстрее завершить этап, пожертвовав частью технического потенциала.' },
      { id: 'keep', label: 'Оставить как есть', hint: 'Продолжить по исходному плану.' },
      { id: 'complete', label: 'Доработать полностью', hint: 'Замедлить текущий этап ради более качественного результата.' }
    ]
  },
  demo: {
    title: 'Публичная демонстрация', text: 'Аудитория хочет увидеть Code Cloud до завершения разработки.',
    choices: [
      { id: 'public', label: 'Провести сейчас', hint: 'Сильный интерес, но сырой продукт может создать проблемы.' },
      { id: 'limited', label: 'Ограниченная аудитория', hint: 'Меньше охват, но полезнее обратная связь.' },
      { id: 'decline', label: 'Отказаться', hint: 'Не менять план.' }
    ]
  },
  client: {
    title: 'Первый крупный клиент', text: 'Большая компания просит ранний доступ к Code Cloud.',
    choices: [
      { id: 'early', label: 'Дать ранний доступ', hint: 'Сильная проверка продукта и инфраструктуры.' },
      { id: 'wait', label: 'Предложить дождаться релиза', hint: 'Осторожно подтвердить рыночный спрос.' },
      { id: 'decline', label: 'Отказаться', hint: 'Не брать дополнительный риск.' }
    ]
  },
  nexora_pressure: {
    title: 'Давление Nexora', text: 'Конкурент ускоряет подготовку своего облачного сервиса.',
    choices: [
      { id: 'accelerate', label: 'Ускорить разработку', hint: 'Быстрее работать до конца этапа ценой технического риска.' },
      { id: 'promote', label: 'Усилить продвижение', hint: 'Сделать ставку на внимание рынка.' },
      { id: 'steady', label: 'Не менять план', hint: 'Сохранить текущий курс.' }
    ]
  }
});

export const LAUNCH_RESULTS = Object.freeze({
  failed: { name: 'Провальный запуск', value: 1_200_000, income: 6_000, reputation: -6 },
  weak: { name: 'Слабый запуск', value: 1_800_000, income: 10_000, reputation: -2 },
  normal: { name: 'Нормальный запуск', value: 2_700_000, income: 14_000, reputation: 1 },
  successful: { name: 'Успешный запуск', value: 3_600_000, income: 18_000, reputation: 3 },
  excellent: { name: 'Отличный запуск', value: 4_800_000, income: 24_000, reputation: 5 }
});

const ESCALATION_RATES = Object.freeze({ slow: 0.45, normal: 0.6, dangerous: 0.8 });
const REPAIR_RATES = Object.freeze({ easy: 3, normal: 2.5, hard: 2 });
export const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Number(value) || 0));
export const employeeEfficiency = count => EMPLOYEE_EFFICIENCY[clamp(Math.round(Number(count) || 0), 0, CORPORATE_PROJECT_CONFIG.employeeCount)];
const randomBetween = (range, rng) => range[0] + (range[1] - range[0]) * rng();
const emptyAssignments = () => Object.fromEntries(Array.from({ length: CORPORATE_PROJECT_CONFIG.employeeCount }, (_, index) => [`employee-${index + 1}`, null]));
const clone = value => JSON.parse(JSON.stringify(value));

export function createCodeCloudProject(rng = Math.random, now = Date.now()) {
  const majorIds = Object.keys(MAJOR_EVENTS).sort(() => rng() - 0.5);
  return {
    version: 2,
    id: CORPORATE_PROJECT_CONFIG.id,
    name: CORPORATE_PROJECT_CONFIG.name,
    status: 'strategy',
    investmentPaid: true,
    strategy: null,
    phase: 1,
    phaseState: 'strategy',
    readiness: 0,
    releaseAvailable: false,
    employees: Array.from({ length: CORPORATE_PROJECT_CONFIG.employeeCount }, (_, index) => ({ id: `employee-${index + 1}` })),
    assignments: emptyAssignments(),
    coverage: 0,
    confidenceBonus: 0,
    technicalReadiness: 15,
    audience: 10,
    problems: [],
    opportunities: [],
    specialTask: null,
    majorEvent: null,
    majorPlan: [{ threshold: 42, id: majorIds[0] }, ...(rng() < 0.65 ? [{ threshold: 72, id: majorIds[1] }] : [])],
    resolvedMajorEvents: [],
    problemPlan: {},
    phaseInitialized: {},
    nextOpportunityIn: randomBetween(CORPORATE_PROJECT_CONFIG.opportunityInterval, rng),
    phaseActiveSeconds: 0,
    ordinaryEventCooldown: randomBetween(CORPORATE_PROJECT_CONFIG.phaseQuietTime, rng),
    activeSeconds: 0,
    totalSeconds: 0,
    modifiers: { technicalRisk: 0, launch: 0, quality: 0, market: 0, overload: 1, phaseDevelopment: 1, phasePromotion: 1, loadTested: false },
    nexora: { started: false, elapsed: 0, launchAt: randomBetween(CORPORATE_PROJECT_CONFIG.nexoraLaunchTime, rng), released: false, releasedAt: null, newsFlags: {}, marketPenalty: 0 },
    news: [],
    stats: { detected: 0, expiredOpportunities: 0, consequences: 0, completedOpportunities: 0 },
    tutorial: { distribution: false, problem: false, opportunity: false, temporary: false, release: false },
    transitionCount: 0,
    releaseApplied: false,
    developmentComplete: false,
    cancelled: false,
    createdAt: now,
    updatedAt: now,
    awaySnapshot: null,
    result: null
  };
}

export function chooseProjectStrategy(project, strategy) {
  if (!project || project.status !== 'strategy' || !PROJECT_STRATEGIES[strategy]) return false;
  project.strategy = strategy;
  project.status = 'active';
  project.phaseState = 'distribution';
  return true;
}

export function validatePhaseAssignment(project, assignments = project?.assignments) {
  if (!project || !assignments || project.employees.length !== CORPORATE_PROJECT_CONFIG.employeeCount) return false;
  const ids = project.employees.map(employee => employee.id);
  return ids.length === new Set(ids).size && ids.every(id => Object.hasOwn(assignments, id) && Object.hasOwn(PROJECT_ROLES, assignments[id]));
}

export function setEmployeeRole(project, employeeId, role) {
  if (!project || project.phaseState !== 'distribution' || !project.employees.some(employee => employee.id === employeeId) || !PROJECT_ROLES[role]) return false;
  project.assignments[employeeId] = role;
  return true;
}

function addNews(project, text, kind = 'market') {
  project.news.unshift({ id: `${Date.now()}-${project.news.length}`, text, kind, at: project.totalSeconds });
  project.news = project.news.slice(0, 20);
}

function createPhaseProblemPlan(project, rng) {
  const plans = {
    1: rng() < (project.strategy === 'speed' ? 0.82 : 0.7) ? [{ at: randomBetween([8, 18], rng) }] : [],
    2: [{ at: randomBetween([31, 39], rng) }, ...(rng() < (project.strategy === 'speed' ? 0.7 : 0.55) ? [{ at: randomBetween([46, 55], rng) }] : [])],
    3: [{ at: randomBetween([64, 72], rng) }],
    4: rng() < (project.strategy === 'speed' ? 0.48 : 0.35) ? [{ at: randomBetween([84, 93], rng) }] : []
  };
  project.problemPlan[project.phase] = plans[project.phase].map((entry, index) => ({ ...entry, id: `${project.phase}-${index}`, spawned: false }));
}

export function confirmPhaseAssignment(project, rng = Math.random) {
  if (!project || project.phaseState !== 'distribution' || !validatePhaseAssignment(project)) return false;
  project.phaseState = 'active';
  project.phaseActiveSeconds = 0;
  project.ordinaryEventCooldown = randomBetween(CORPORATE_PROJECT_CONFIG.phaseQuietTime, rng);
  project.modifiers.phaseDevelopment = 1;
  project.modifiers.phasePromotion = 1;
  if (!project.phaseInitialized[project.phase]) {
    project.phaseInitialized[project.phase] = true;
    createPhaseProblemPlan(project, rng);
    const special = SPECIAL_TASKS[project.phase];
    project.specialTask = special ? { ...clone(special), kind: 'special', progress: 0, assigned: [], completed: false } : null;
  }
  return true;
}

export function requestFinalRedistribution(project) {
  if (!project || project.status !== 'active' || project.readiness < 100 || project.phaseState !== 'active' || project.majorEvent?.pending) return false;
  clearTemporaryAssignments(project);
  project.assignments = emptyAssignments();
  project.phaseState = 'distribution';
  return true;
}

export function getTask(project, kind, id) {
  if (kind === 'problem') return project.problems.find(item => item.id === id);
  if (kind === 'opportunity') return project.opportunities.find(item => item.id === id);
  if (kind === 'special') return project.specialTask?.id === id ? project.specialTask : null;
  return null;
}

export function employeeTemporaryTask(project, employeeId) {
  for (const problem of project.problems) if (problem.assigned.includes(employeeId)) return { kind: 'problem', id: problem.id };
  for (const opportunity of project.opportunities) if (opportunity.assigned.includes(employeeId)) return { kind: 'opportunity', id: opportunity.id };
  if (project.specialTask?.assigned.includes(employeeId)) return { kind: 'special', id: project.specialTask.id };
  return null;
}

function roleRequirementAvailable(project, task, employeeId) {
  const role = project.assignments[employeeId];
  const needed = Number(task.requires?.[role] || 0);
  if (!needed) return false;
  const already = task.assigned.filter(id => project.assignments[id] === role).length;
  return already < needed;
}

export function assignEmployeeToTask(project, employeeId, kind, id) {
  if (!project || project.phaseState !== 'active' || employeeTemporaryTask(project, employeeId)) return false;
  const task = getTask(project, kind, id);
  if (!task || task.completed || !roleRequirementAvailable(project, task, employeeId)) return false;
  task.assigned.push(employeeId);
  return true;
}

export function releaseEmployeeFromTask(project, employeeId) {
  const current = employeeTemporaryTask(project, employeeId);
  if (!current) return false;
  const task = getTask(project, current.kind, current.id);
  task.assigned = task.assigned.filter(id => id !== employeeId);
  return true;
}

export function taskHasFullStaffing(project, task) {
  return Object.entries(task.requires || {}).every(([role, count]) => task.assigned.filter(id => project.assignments[id] === role).length >= count);
}

export function activeRoleCounts(project) {
  const counts = Object.fromEntries(Object.keys(PROJECT_ROLES).map(role => [role, 0]));
  for (const employee of project.employees) {
    if (!employeeTemporaryTask(project, employee.id) && PROJECT_ROLES[project.assignments[employee.id]]) counts[project.assignments[employee.id]] += 1;
  }
  return counts;
}

function pickProblemDefinition(project, rng) {
  const existing = new Set(project.problems.map(problem => problem.definitionId));
  const counts = Object.values(project.assignments).reduce((result, role) => ({ ...result, [role]: (result[role] || 0) + 1 }), {});
  let pool = Object.keys(PROBLEM_DEFINITIONS).filter(id => !existing.has(id));
  if (counts.testing <= 1 || counts.development >= 5) pool.push('key_function', 'failed_change');
  if (counts.systems <= 1) pool.push('performance', 'overload', 'component_conflict');
  if (project.audience > project.readiness + 20) pool.push('overpromise', 'overpromise');
  if (!pool.length) pool = Object.keys(PROBLEM_DEFINITIONS);
  return pool[Math.floor(rng() * pool.length)];
}

export function spawnProblem(project, definitionId, rng = Math.random, force = false) {
  if (!project || !PROBLEM_DEFINITIONS[definitionId] || (!force && project.problems.length >= CORPORATE_PROJECT_CONFIG.problemLimit)) return null;
  const definition = PROBLEM_DEFINITIONS[definitionId];
  const emergency = definition.type === 'emergency' || (definition.type !== 'state' && rng() < 0.15);
  const visible = emergency || definition.type === 'state' && project.audience > project.readiness + 18;
  const problem = {
    id: `problem-${project.totalSeconds.toFixed(2)}-${project.problems.length}`,
    definitionId,
    name: definition.name,
    icon: definition.icon,
    requires: clone(definition.requires),
    escalation: definition.escalation,
    repair: definition.repair,
    severity: randomBetween(emergency ? [35, 55] : [12, 20], rng),
    hidden: !visible,
    detection: 0,
    detectionThreshold: randomBetween([18, 30], rng),
    consequenceApplied: false,
    assigned: [],
    completed: false
  };
  project.problems.push(problem);
  if (visible) addNews(project, `Обнаружена проблема: ${problem.name}.`, 'problem');
  return problem;
}

export function detectHiddenProblem(project, preferredTypes = null) {
  let hidden = project.problems.filter(problem => problem.hidden);
  if (preferredTypes?.length) hidden = [...hidden.filter(problem => preferredTypes.includes(problem.definitionId)), ...hidden.filter(problem => !preferredTypes.includes(problem.definitionId))];
  const problem = hidden[0];
  if (!problem) return null;
  problem.hidden = false;
  problem.detection = problem.detectionThreshold;
  project.stats.detected += 1;
  addNews(project, `Проверка обнаружила проблему: ${problem.name}.`, 'problem');
  return problem;
}

export function spawnOpportunity(project, definitionId, rng = Math.random) {
  if (!project || project.readiness >= 100 || project.opportunities.length >= CORPORATE_PROJECT_CONFIG.opportunityLimit || !OPPORTUNITY_DEFINITIONS[definitionId]) return null;
  const definition = OPPORTUNITY_DEFINITIONS[definitionId];
  const opportunity = {
    id: `opportunity-${project.totalSeconds.toFixed(2)}-${project.opportunities.length}`,
    definitionId,
    name: definition.name,
    icon: definition.icon,
    kind: 'opportunity',
    requires: clone(definition.requires),
    duration: definition.duration,
    lifetime: randomBetween(definition.lifetime, rng),
    progress: 0,
    assigned: [],
    completed: false
  };
  project.opportunities.push(opportunity);
  addNews(project, `Появилась возможность: ${opportunity.name}.`, 'opportunity');
  return opportunity;
}

function clearTemporaryAssignments(project) {
  project.problems.forEach(problem => { problem.assigned = []; });
  project.opportunities.forEach(opportunity => { opportunity.assigned = []; });
  if (project.specialTask) project.specialTask.assigned = [];
}

function beginNextPhase(project) {
  const phase = PROJECT_PHASES[project.phase];
  if (!phase || phase.end >= 100) {
    project.readiness = 100;
    project.releaseAvailable = true;
    project.developmentComplete = true;
    project.phaseState = 'distribution';
    project.assignments = emptyAssignments();
    project.phaseActiveSeconds = 0;
    project.ordinaryEventCooldown = 13.5;
    project.transitionCount += 1;
    clearTemporaryAssignments(project);
    return true;
  }
  project.readiness = phase.end;
  project.phase += 1;
  project.phaseState = 'distribution';
  project.assignments = emptyAssignments();
  project.phaseActiveSeconds = 0;
  project.ordinaryEventCooldown = 13.5;
  project.transitionCount += 1;
  project.releaseAvailable = project.readiness >= 80;
  if (project.specialTask && !project.specialTask.completed) project.specialTask = null;
  clearTemporaryAssignments(project);
  if (project.readiness >= 25 && !project.nexora.started) {
    project.nexora.started = true;
    addNews(project, 'Nexora анонсировала конкурирующий облачный сервис.', 'nexora');
  }
  return true;
}

export function addReadiness(project, amount) {
  if (!project || project.phaseState !== 'active' || project.readiness >= 100 || amount <= 0) return { added: 0, transition: false };
  const boundary = PROJECT_PHASES[project.phase].end;
  const before = project.readiness;
  project.readiness = Math.min(boundary, project.readiness + amount);
  const reached = project.readiness >= boundary - 1e-9;
  const transition = reached ? beginNextPhase(project) : false;
  return { added: project.readiness - before, transition, completed: reached && boundary === 100 };
}

function applyReward(project, reward) {
  if (reward.readiness) addReadiness(project, reward.readiness);
  if (reward.technicalReadiness) project.technicalReadiness = clamp(project.technicalReadiness + reward.technicalReadiness);
  if (reward.audience) project.audience = clamp(project.audience + reward.audience * (project.strategy === 'mass' ? 1.25 : 1));
  if (reward.coverage) project.coverage = clamp(project.coverage + reward.coverage);
  if (reward.detect) for (let i = 0; i < reward.detect; i += 1) detectHiddenProblem(project);
  if (reward.detectTypes) detectHiddenProblem(project, reward.detectTypes);
  if (reward.phaseDevelopment) project.modifiers.phaseDevelopment *= 1 + reward.phaseDevelopment;
  if (reward.loadTested) project.modifiers.loadTested = true;
}

function completeTask(project, task, reward) {
  task.completed = true;
  task.assigned = [];
  applyReward(project, reward);
}

function applyProblemConsequence(project, problem) {
  if (problem.consequenceApplied) return false;
  problem.consequenceApplied = true;
  problem.hidden = false;
  const effect = PROBLEM_DEFINITIONS[problem.definitionId].consequence || {};
  project.modifiers.technicalRisk += effect.technicalRisk || 0;
  project.modifiers.launch += effect.launchModifier || 0;
  project.modifiers.quality += effect.qualityModifier || 0;
  project.technicalReadiness = clamp(project.technicalReadiness + (effect.technicalReadiness || 0));
  project.audience = clamp(project.audience + (effect.audience || 0));
  project.stats.consequences += 1;
  addNews(project, `Критическая проблема повлияла на проект: ${problem.name}.`, 'critical');
  return true;
}

function tickProblems(project, dt, testingEfficiency, events) {
  const strategy = PROJECT_STRATEGIES[project.strategy];
  const hidden = project.problems.filter(problem => problem.hidden);
  if (hidden.length && testingEfficiency > 0) {
    const detectionPerProblem = testingEfficiency * strategy.testing * dt / hidden.length;
    for (const problem of hidden) {
      problem.detection += detectionPerProblem;
      if (problem.detection >= problem.detectionThreshold) {
        problem.hidden = false;
        project.stats.detected += 1;
        addNews(project, `Проверка обнаружила проблему: ${problem.name}.`, 'problem');
        events.push({ type: 'problem-detected', problemId: problem.id });
      }
    }
  }

  for (const problem of [...project.problems]) {
    if (taskHasFullStaffing(project, problem)) {
      const hasTesting = Object.hasOwn(problem.requires, 'testing');
      const qualityRepair = project.strategy === 'quality' && hasTesting ? 1.15 : 1;
      problem.severity = Math.max(0, problem.severity - REPAIR_RATES[problem.repair] * qualityRepair * dt);
      if (problem.severity <= 0) {
        problem.completed = true;
        problem.assigned = [];
        project.problems = project.problems.filter(item => item !== problem);
        events.push({ type: 'problem-resolved', problemId: problem.id });
      }
    } else {
      const speedEscalation = project.strategy === 'speed' ? 1.12 : 1;
      problem.severity = Math.min(100, problem.severity + ESCALATION_RATES[problem.escalation] * speedEscalation * dt);
      if (problem.severity >= 100 && applyProblemConsequence(project, problem)) events.push({ type: 'problem-consequence', problemId: problem.id });
    }
  }
}

function tickOpportunities(project, dt, rng, events) {
  for (const opportunity of [...project.opportunities]) {
    const working = taskHasFullStaffing(project, opportunity);
    if (working) opportunity.progress += dt;
    else {
      opportunity.lifetime -= dt;
      opportunity.progress = Math.max(0, opportunity.progress - dt * 0.5);
    }
    if (opportunity.progress >= opportunity.duration) {
      completeTask(project, opportunity, OPPORTUNITY_DEFINITIONS[opportunity.definitionId].reward);
      project.opportunities = project.opportunities.filter(item => item !== opportunity);
      project.stats.completedOpportunities += 1;
      events.push({ type: 'opportunity-completed', opportunityId: opportunity.id });
    } else if (opportunity.lifetime <= 0) {
      opportunity.assigned = [];
      project.opportunities = project.opportunities.filter(item => item !== opportunity);
      project.stats.expiredOpportunities += 1;
      events.push({ type: 'opportunity-expired', opportunityId: opportunity.id });
    }
  }
  project.nextOpportunityIn -= dt;
  if (project.nextOpportunityIn <= 0 && project.ordinaryEventCooldown <= 0 && project.readiness < 100 && project.opportunities.length < CORPORATE_PROJECT_CONFIG.opportunityLimit) {
    const ids = Object.keys(OPPORTUNITY_DEFINITIONS);
    const available = ids.filter(id => !project.opportunities.some(item => item.definitionId === id));
    const id = available[Math.floor(rng() * available.length)] || ids[0];
    const opportunity = spawnOpportunity(project, id, rng);
    if (opportunity) events.push({ type: 'opportunity-spawned', opportunityId: opportunity.id });
    project.nextOpportunityIn = randomBetween(CORPORATE_PROJECT_CONFIG.opportunityInterval, rng);
    project.ordinaryEventCooldown = randomBetween(CORPORATE_PROJECT_CONFIG.ordinaryEventCooldown, rng);
  }
}

function tickSpecialTask(project, dt, events) {
  const task = project.specialTask;
  if (!task || task.completed || !taskHasFullStaffing(project, task)) return;
  task.progress += dt;
  if (task.progress >= task.duration) {
    completeTask(project, task, SPECIAL_TASKS[project.phase].reward);
    events.push({ type: 'special-completed', specialId: task.id });
  }
}

function tickNexora(project, dt, rng, events) {
  const nexora = project.nexora;
  if (!nexora.started || project.phaseState === 'distribution') return;
  nexora.elapsed += dt;
  const milestones = [
    ['testing', 0.3, 'Nexora начала закрытое тестирование.'],
    ['preregistration', 0.58, 'Nexora открыла предварительную регистрацию.'],
    ['prelaunch', 0.82, 'Nexora готовится к запуску.']
  ];
  for (const [id, share, text] of milestones) {
    if (!nexora.newsFlags[id] && nexora.elapsed >= nexora.launchAt * share) {
      nexora.newsFlags[id] = true;
      addNews(project, text, 'nexora');
      events.push({ type: 'nexora-news', id });
    }
  }
  if (!nexora.newsFlags.variable && nexora.elapsed >= nexora.launchAt * 0.68) {
    nexora.newsFlags.variable = true;
    const roll = rng();
    if (roll < 0.34) { nexora.launchAt = Math.max(nexora.elapsed + 8, nexora.launchAt - 7); addNews(project, 'Nexora усилила рекламную кампанию.', 'nexora'); }
    else if (roll < 0.67) { nexora.launchAt += 9; addNews(project, 'Разработка Nexora столкнулась с задержкой.', 'nexora'); }
    else { nexora.launchAt = Math.max(nexora.elapsed + 6, nexora.launchAt - 4); addNews(project, 'Nexora привлекла крупного корпоративного клиента.', 'nexora'); }
  }
  if (!nexora.released && nexora.elapsed >= nexora.launchAt) {
    nexora.released = true;
    nexora.releasedAt = nexora.launchAt;
    addNews(project, 'Nexora выпустила конкурирующий продукт.', 'nexora');
    events.push({ type: 'nexora-launched' });
  }
  if (nexora.released) {
    const late = Math.max(0, nexora.elapsed - nexora.launchAt - CORPORATE_PROJECT_CONFIG.marketGrace);
    nexora.marketPenalty = Math.min(CORPORATE_PROJECT_CONFIG.marketDecayCap, late * CORPORATE_PROJECT_CONFIG.marketDecayRate);
    if (late >= 15 && !nexora.newsFlags.capture) {
      nexora.newsFlags.capture = true;
      addNews(project, 'Nexora активно захватывает рынок.', 'nexora');
    }
  }
}

function maybeSpawnProblems(project, rng, events) {
  if (project.problems.length >= CORPORATE_PROJECT_CONFIG.problemLimit || project.ordinaryEventCooldown > 0) return;
  for (const plan of project.problemPlan[project.phase] || []) {
    if (!plan.spawned && project.readiness >= plan.at && project.problems.length < CORPORATE_PROJECT_CONFIG.problemLimit) {
      plan.spawned = true;
      const id = pickProblemDefinition(project, rng);
      const problem = spawnProblem(project, id, rng);
      if (problem) events.push({ type: problem.hidden ? 'problem-hidden-spawned' : 'problem-spawned', problemId: problem.id });
      project.ordinaryEventCooldown = randomBetween(CORPORATE_PROJECT_CONFIG.ordinaryEventCooldown, rng);
      break;
    }
  }
}

function startNexora(project, events) {
  if (project.nexora.started || project.readiness < 25 && project.activeSeconds < 60) return;
  project.nexora.started = true;
  addNews(project, 'Nexora анонсировала конкурирующий облачный сервис.', 'nexora');
  events.push({ type: 'nexora-started' });
}

export function phaseReadinessEfficiency(project, counts = activeRoleCounts(project)) {
  const strategy = PROJECT_STRATEGIES[project.strategy];
  const phase = PROJECT_PHASES[project.phase];
  if (!strategy || !phase) return 0;
  const testingDisruption = project.problems.some(problem => problem.definitionId === 'test_environment') ? PROBLEM_DEFINITIONS.test_environment.testingPenalty : 1;
  const roleEfficiency = {
    development: employeeEfficiency(counts.development) * strategy.development * project.modifiers.phaseDevelopment,
    testing: employeeEfficiency(counts.testing) * strategy.testing * testingDisruption,
    systems: employeeEfficiency(counts.systems),
    promotion: employeeEfficiency(counts.promotion) * strategy.promotion * project.modifiers.phasePromotion
  };
  return Object.entries(phase.readinessWeights).reduce((total, [role, weight]) => total + roleEfficiency[role] * weight, 0);
}

function maybeStartMajorEvent(project, events) {
  if (project.majorEvent) return;
  const next = project.majorPlan.find(plan => !plan.triggered && project.readiness >= plan.threshold);
  if (!next) return;
  next.triggered = true;
  project.majorEvent = { id: next.id, pending: true };
  events.push({ type: 'major-event', id: next.id });
}

export function tickCorporateProject(project, dt, rng = Math.random) {
  const events = [];
  if (!project || project.status !== 'active' || !project.strategy || dt <= 0) return events;
  const seconds = Math.min(2, Number(dt) || 0);
  project.totalSeconds += seconds;
  tickNexora(project, seconds, rng, events);
  if (project.phaseState !== 'active' || project.majorEvent?.pending) return events;

  project.activeSeconds += seconds;
  project.phaseActiveSeconds += seconds;
  project.ordinaryEventCooldown = Math.max(0, project.ordinaryEventCooldown - seconds);
  const counts = activeRoleCounts(project);
  const strategy = PROJECT_STRATEGIES[project.strategy];
  const phase = PROJECT_PHASES[project.phase];
  const testingDisruption = project.problems.some(problem => problem.definitionId === 'test_environment') ? PROBLEM_DEFINITIONS.test_environment.testingPenalty : 1;
  const testing = employeeEfficiency(counts.testing) * testingDisruption;
  const systems = employeeEfficiency(counts.systems);
  const promotion = employeeEfficiency(counts.promotion);

  const readinessResult = addReadiness(project, CORPORATE_PROJECT_CONFIG.developmentRate * phaseReadinessEfficiency(project, counts) * seconds);
  project.coverage = clamp(project.coverage + CORPORATE_PROJECT_CONFIG.coverageRate * testing * strategy.testing * seconds);
  project.technicalReadiness = clamp(project.technicalReadiness + CORPORATE_PROJECT_CONFIG.systemsRate * systems * phase.systems * seconds);
  project.audience = clamp(project.audience + CORPORATE_PROJECT_CONFIG.promotionRate * promotion * phase.promotion * strategy.promotion * project.modifiers.phasePromotion * seconds);
  tickProblems(project, seconds, testing, events);
  tickSpecialTask(project, seconds, events);
  maybeSpawnProblems(project, rng, events);
  tickOpportunities(project, seconds, rng, events);
  maybeStartMajorEvent(project, events);
  startNexora(project, events);
  if (readinessResult.transition) events.push({ type: 'phase-transition', phase: project.phase });
  if (readinessResult.completed) events.push({ type: 'development-complete' });
  project.updatedAt = Date.now();
  return events;
}

export function resolveMajorEvent(project, choiceId, rng = Math.random) {
  const eventId = project?.majorEvent?.id;
  if (!eventId || !MAJOR_EVENTS[eventId]?.choices.some(choice => choice.id === choiceId)) return false;
  if (eventId === 'scope') {
    if (choiceId === 'simplify') { addReadiness(project, 7); project.modifiers.launch -= 4; }
    if (choiceId === 'complete') { project.modifiers.phaseDevelopment *= 0.88; project.modifiers.quality += 5; }
  }
  if (eventId === 'demo') {
    if (choiceId === 'public') {
      project.audience = clamp(project.audience + 16 * (project.strategy === 'mass' ? 1.25 : 1));
      if ((project.readiness < 55 || project.problems.some(problem => problem.severity >= 67)) && rng() < 0.45) { project.modifiers.technicalRisk += 6; addNews(project, 'Сырая демонстрация вызвала негативные отзывы.', 'critical'); }
    }
    if (choiceId === 'limited') { project.audience = clamp(project.audience + 8); project.coverage = clamp(project.coverage + 5); detectHiddenProblem(project); }
  }
  if (eventId === 'client') {
    if (choiceId === 'early') {
      const ready = project.technicalReadiness >= 50 && !project.problems.some(problem => problem.severity >= 67);
      if (ready) { project.modifiers.market += 6; project.audience = clamp(project.audience + 5); }
      else { project.modifiers.technicalRisk += 6; project.modifiers.launch -= 4; addNews(project, 'Ранний доступ выявил неподготовленность Code Cloud.', 'critical'); }
    }
    if (choiceId === 'wait') { project.audience = clamp(project.audience + 4); project.modifiers.market += 2; }
  }
  if (eventId === 'nexora_pressure') {
    if (choiceId === 'accelerate') { project.modifiers.phaseDevelopment *= 1.18; project.modifiers.technicalRisk += 4; }
    if (choiceId === 'promote') { project.modifiers.phasePromotion *= 1.18; project.audience = clamp(project.audience + 10); }
  }
  project.resolvedMajorEvents.push({ id: eventId, choiceId });
  project.majorEvent = null;
  return true;
}

export function qualityConfidence(project) {
  const known = project.problems.filter(problem => !problem.hidden);
  const knownPenalty = known.reduce((sum, problem) => sum + problem.severity * 0.18, 0);
  let confidence = clamp(project.coverage + project.confidenceBonus + project.modifiers.quality - knownPenalty);
  if (known.some(problem => problem.severity >= 67)) confidence = Math.min(confidence, 44);
  return confidence;
}

export function qualitative(value) {
  const score = clamp(value);
  if (score < 25) return 'Очень низкая';
  if (score < 45) return 'Низкая';
  if (score < 65) return 'Средняя';
  if (score < 85) return 'Высокая';
  return 'Очень высокая';
}

export function calculateTechnicalRisk(project) {
  const problemRisk = project.problems.reduce((sum, problem) => sum + problem.severity / 100 * PROBLEM_DEFINITIONS[problem.definitionId].riskWeight, 0);
  const speedRisk = project.strategy === 'speed' ? 7 : 0;
  return clamp(problemRisk + project.modifiers.technicalRisk + speedRisk - project.modifiers.quality);
}

export function nexoraMarketScore(project) {
  if (!project.nexora.started) return 100;
  const lead = project.nexora.launchAt - project.nexora.elapsed;
  if (lead > 30) return 100;
  if (lead >= 10) return 85;
  if (lead > -10) return 65;
  if (lead >= -30) return 45;
  return 25;
}

export function rollLaunchIncident(risk, rng = Math.random) {
  const roll = rng();
  const bands = risk <= 20
    ? [['none', 0.9], ['minor', 1]]
    : risk <= 40
      ? [['none', 0.7], ['minor', 0.92], ['serious', 1]]
      : risk <= 60
        ? [['none', 0.45], ['minor', 0.75], ['serious', 0.95], ['critical', 1]]
        : risk <= 80
          ? [['none', 0.25], ['minor', 0.55], ['serious', 0.85], ['critical', 1]]
          : [['none', 0.1], ['minor', 0.35], ['serious', 0.75], ['critical', 1]];
  return bands.find(([, limit]) => roll < limit)?.[0] || 'critical';
}

export function launchCategory(score) {
  const value = clamp(score);
  if (value < 35) return 'failed';
  if (value < 50) return 'weak';
  if (value < 65) return 'normal';
  if (value < 80) return 'successful';
  return 'excellent';
}

function readinessScore(project) {
  const readiness = clamp(project.readiness, 80, 100);
  if (project.strategy === 'speed' && readiness < 90) return 55 + (readiness - 80) * 2;
  return 50 + (readiness - 80) * 2.5;
}

export function overloadPenalty(project) {
  const gap = project.audience - project.technicalReadiness - 10;
  if (gap <= 0) return 0;
  let penalty = Math.min(18, gap * 0.35) * (project.strategy === 'mass' ? 1.23 : 1);
  if (project.modifiers.loadTested) penalty *= 0.7;
  return penalty;
}

export function calculateLaunchOutcome(project, rng = Math.random) {
  const strategy = PROJECT_STRATEGIES[project.strategy];
  const risk = calculateTechnicalRisk(project);
  const incident = rollLaunchIncident(risk, rng);
  const incidentModifier = { none: 0, minor: -3, serious: -8, critical: -15 }[incident];
  const market = clamp(nexoraMarketScore(project) + project.modifiers.market);
  const technical = clamp(100 - risk);
  const components = { readiness: readinessScore(project), technical, systems: project.technicalReadiness, audience: project.audience, market };
  let score = Object.entries(strategy.weights).reduce((sum, [key, weight]) => sum + components[key] * weight, 0);
  const knownCritical = project.problems.some(problem => !problem.hidden && problem.severity >= 67);
  const earlyLead = project.nexora.launchAt - project.nexora.elapsed;
  if (project.strategy === 'quality' && knownCritical) score -= 6;
  if (project.strategy === 'speed' && earlyLead >= 10) score += 7;
  score -= overloadPenalty(project);
  score -= project.nexora.marketPenalty;
  score += project.modifiers.launch;
  score += incidentModifier;
  score = clamp(score);
  const category = launchCategory(score);
  const factors = [];
  if (project.technicalReadiness >= 70) factors.push('подготовленная инфраструктура');
  else if (project.technicalReadiness < 40) factors.push('слабая техническая готовность');
  if (project.audience >= 70) factors.push('сильный интерес аудитории');
  else if (project.audience < 35) factors.push('ограниченный интерес аудитории');
  if (risk >= 55 || incident === 'serious' || incident === 'critical') factors.push('технические проблемы на старте');
  else if (risk <= 25) factors.push('надёжное качество продукта');
  if (earlyLead >= 10) factors.push('опережение Nexora');
  else if (earlyLead <= -30) factors.push('поздний выход относительно Nexora');
  return { score, category, incident, risk, components, factors: factors.slice(0, 3), economy: clone(LAUNCH_RESULTS[category]) };
}

export function releaseCodeCloud(project, rng = Math.random, now = Date.now()) {
  if (!project || project.status !== 'active' || project.releaseApplied || project.readiness < 80) return null;
  const launch = calculateLaunchOutcome(project, rng);
  project.releaseApplied = true;
  project.status = 'released';
  project.phaseState = 'released';
  clearTemporaryAssignments(project);
  project.result = launch;
  return {
    id: 'code-cloud',
    name: 'Code Cloud',
    status: 'active',
    strategy: project.strategy,
    releasedAt: now,
    readiness: project.readiness,
    qualityConfidence: qualityConfidence(project),
    technicalReadiness: project.technicalReadiness,
    audience: project.audience,
    category: launch.category,
    categoryName: LAUNCH_RESULTS[launch.category].name,
    productValue: launch.economy.value,
    incomePerSecond: launch.economy.income,
    reputationChange: launch.economy.reputation,
    incident: launch.incident,
    factors: launch.factors
  };
}

export const cancellationPenalty = phase => -clamp(Math.round(phase), 1, 4);

export function serializeCorporateProject(project) {
  return project ? clone(project) : null;
}

export function restoreCorporateProject(raw, now = Date.now()) {
  if (!raw || raw.id !== CORPORATE_PROJECT_CONFIG.id) return null;
  const base = createCodeCloudProject(() => 0.5, now);
  const restored = { ...base, ...clone(raw) };
  const savedEmployees = Array.isArray(raw.employees) ? raw.employees : [];
  const savedIds = new Set(savedEmployees.map(employee => employee?.id).filter(Boolean));
  const validEmployees = savedEmployees.length === CORPORATE_PROJECT_CONFIG.employeeCount && savedIds.size === CORPORATE_PROJECT_CONFIG.employeeCount;
  restored.employees = validEmployees ? base.employees.map(employee => ({ id: employee.id })) : base.employees;
  restored.assignments = Object.fromEntries(restored.employees.map(employee => {
    const role = raw.assignments?.[employee.id];
    return [employee.id, Object.hasOwn(PROJECT_ROLES, role) ? role : null];
  }));
  if (savedEmployees.length === 8 && restored.phaseState === 'active') {
    const roleCounts = Object.fromEntries(Object.keys(PROJECT_ROLES).map(role => [role, Object.values(restored.assignments).filter(value => value === role).length]));
    for (const employee of restored.employees.slice(8)) {
      const role = Object.keys(PROJECT_ROLES).sort((left, right) => roleCounts[left] - roleCounts[right])[0];
      restored.assignments[employee.id] = role;
      roleCounts[role] += 1;
    }
  }
  restored.problems = Array.isArray(raw.problems) ? raw.problems : [];
  restored.opportunities = Array.isArray(raw.opportunities) ? raw.opportunities : [];
  restored.news = Array.isArray(raw.news) ? raw.news.slice(0, 20) : [];
  restored.modifiers = { ...base.modifiers, ...(raw.modifiers || {}) };
  restored.nexora = { ...base.nexora, ...(raw.nexora || {}), newsFlags: { ...base.nexora.newsFlags, ...(raw.nexora?.newsFlags || {}) } };
  restored.stats = { ...base.stats, ...(raw.stats || {}) };
  restored.tutorial = { ...base.tutorial, ...(raw.tutorial || {}) };
  restored.version = 2;
  restored.phaseActiveSeconds = Math.max(0, Number(restored.phaseActiveSeconds) || 0);
  restored.ordinaryEventCooldown = Math.max(0, Number(restored.ordinaryEventCooldown) || 0);
  restored.developmentComplete = Boolean(restored.developmentComplete || restored.readiness >= 100);
  if (restored.developmentComplete && restored.phaseState === 'active') restored.releaseAvailable = true;
  const employeeIds = new Set(restored.employees.map(employee => employee.id));
  const temporarilyAssigned = new Set();
  const normalizeTask = task => {
    if (!task || typeof task !== 'object') return task;
    task.assigned = (Array.isArray(task.assigned) ? task.assigned : []).filter(employeeId => {
      if (!employeeIds.has(employeeId) || temporarilyAssigned.has(employeeId)) return false;
      const role = restored.assignments[employeeId];
      if (!role || !Number(task.requires?.[role] || 0)) return false;
      temporarilyAssigned.add(employeeId);
      return true;
    });
    return task;
  };
  restored.problems.forEach(normalizeTask);
  restored.opportunities.forEach(normalizeTask);
  restored.specialTask = normalizeTask(restored.specialTask);
  restored.updatedAt = now;
  return restored;
}

export function releaseSummaryText(product) {
  const introductions = {
    failed: 'Запуск Code Cloud провалился и не смог закрепить продукт на рынке.',
    weak: 'Code Cloud вышел на рынок слабо и пока не убедил аудиторию.',
    normal: 'Code Cloud получил сдержанный, но рабочий старт.',
    successful: 'Code Cloud уверенно вышел на рынок и занял устойчивую позицию.',
    excellent: 'Code Cloud добился отличного запуска и сразу стал заметным продуктом.'
  };
  const negativeWords = ['слаб', 'ограниченн', 'проблем', 'поздний'];
  const factors = Array.isArray(product.factors) ? product.factors : [];
  const positive = factors.filter(factor => !negativeWords.some(word => factor.includes(word)));
  const negative = factors.filter(factor => !positive.includes(factor));
  const intro = introductions[product.category] || introductions.normal;
  if (product.category === 'failed' || product.category === 'weak') {
    if (negative.length) return `${intro} Главные причины: ${negative.slice(0, 2).join(' и ')}.`;
    return `${intro} Сильных факторов оказалось недостаточно для более заметного результата.`;
  }
  const benefit = positive.length ? ` Сильные факторы: ${positive.slice(0, 2).join(' и ')}.` : '';
  const obstacle = negative.length ? ` Помешали ${negative.slice(0, 2).join(' и ')}.` : '';
  return intro + benefit + obstacle;
}
