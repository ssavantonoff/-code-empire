import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORPORATE_PROJECT_CONFIG,
  LAUNCH_RESULTS,
  PROJECT_PHASES,
  PROJECT_ROLES,
  activeRoleCounts,
  addReadiness,
  assignEmployeeToTask,
  calculateLaunchOutcome,
  calculateTechnicalRisk,
  cancellationPenalty,
  chooseProjectStrategy,
  confirmPhaseAssignment,
  createCodeCloudProject,
  employeeEfficiency,
  launchCategory,
  nexoraMarketScore,
  overloadPenalty,
  phaseReadinessEfficiency,
  releaseCodeCloud,
  releaseSummaryText,
  releaseEmployeeFromTask,
  requestFinalRedistribution,
  restoreCorporateProject,
  rollLaunchIncident,
  serializeCorporateProject,
  setEmployeeRole,
  spawnOpportunity,
  spawnProblem,
  taskHasFullStaffing,
  tickCorporateProject,
  validatePhaseAssignment
} from '../src/game/corporateProjectRules.js';

const fixed = value => () => value;
const ROLE_PLAN = ['development', 'development', 'development', 'development', 'testing', 'testing', 'systems', 'systems', 'promotion', 'promotion'];

function activeProject(strategy = 'quality', roles = ROLE_PLAN) {
  const project = createCodeCloudProject(fixed(0.5), 1000);
  assert.equal(chooseProjectStrategy(project, strategy), true);
  project.employees.forEach((employee, index) => setEmployeeRole(project, employee.id, roles[index]));
  assert.equal(confirmPhaseAssignment(project, fixed(0.5)), true);
  project.problemPlan[project.phase] = [];
  project.nextOpportunityIn = 10_000;
  return project;
}

function assignRequirements(project, task, kind) {
  for (const [role, amount] of Object.entries(task.requires)) {
    const employees = project.employees.filter(employee => project.assignments[employee.id] === role).slice(0, amount);
    employees.forEach(employee => assert.equal(assignEmployeeToTask(project, employee.id, kind, task.id), true));
  }
}

test('employee efficiency follows the 0-10 diminishing-return curve', () => {
  assert.equal(employeeEfficiency(0), 0);
  assert.equal(employeeEfficiency(1), 1);
  assert.equal(employeeEfficiency(4), 3.25);
  assert.equal(employeeEfficiency(8), 4.5);
  assert.equal(employeeEfficiency(9), 4.65);
  assert.equal(employeeEfficiency(10), 4.75);
  assert.equal(employeeEfficiency(-10), 0);
  assert.equal(employeeEfficiency(20), 4.75);
});

test('weighted readiness can progress without developers and strategy modifiers work', () => {
  const noDevelopment = activeProject('quality', ['testing', 'testing', 'testing', 'testing', 'systems', 'systems', 'systems', 'promotion', 'promotion', 'promotion']);
  noDevelopment.phase = 3;
  noDevelopment.readiness = 60;
  tickCorporateProject(noDevelopment, 10, fixed(0.5));
  assert.ok(noDevelopment.readiness > 60);

  const quality = activeProject('quality');
  const speed = activeProject('speed');
  tickCorporateProject(quality, 10, fixed(0.5));
  tickCorporateProject(speed, 10, fixed(0.5));
  assert.ok(speed.readiness > quality.readiness);
  assert.ok(quality.readiness > 0);
});

test('readiness bonuses clamp at a phase boundary and transition once', () => {
  const project = activeProject();
  project.readiness = 24.9;
  const first = addReadiness(project, 7);
  assert.equal(project.readiness, 25);
  assert.equal(project.phase, 2);
  assert.equal(project.phaseState, 'distribution');
  assert.equal(project.transitionCount, 1);
  assert.equal(first.transition, true);
  const second = addReadiness(project, 7);
  assert.equal(project.readiness, 25);
  assert.equal(project.transitionCount, 1);
  assert.equal(second.added, 0);
});

test('phase boundaries 25, 60, 80 and 100 require normal progression', () => {
  const project = activeProject();
  for (const [phase, boundary] of [[1, 25], [2, 60], [3, 80]]) {
    project.phase = phase;
    project.phaseState = 'active';
    project.readiness = boundary - 0.1;
    addReadiness(project, 5);
    assert.equal(project.readiness, boundary);
    assert.equal(project.phaseState, 'distribution');
    project.assignments = Object.fromEntries(project.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
    confirmPhaseAssignment(project, fixed(0.5));
  }
  project.phase = 4;
  project.phaseState = 'active';
  project.readiness = 99.9;
  addReadiness(project, 5);
  assert.equal(project.readiness, 100);
  assert.equal(project.releaseAvailable, true);
});

test('all ten unique employees must have one phase role', () => {
  const project = createCodeCloudProject(fixed(0.5));
  chooseProjectStrategy(project, 'quality');
  assert.equal(validatePhaseAssignment(project), false);
  project.employees.forEach((employee, index) => setEmployeeRole(project, employee.id, ROLE_PLAN[index]));
  assert.equal(validatePhaseAssignment(project), true);
  assert.equal(new Set(project.employees.map(employee => employee.id)).size, 10);
  assert.equal(Object.keys(project.assignments).length, 10);
});

test('temporary tasks remove employees from base work and return them once', () => {
  const project = activeProject();
  const problem = spawnProblem(project, 'key_function', fixed(0.5), true);
  const developer = project.employees.find(employee => project.assignments[employee.id] === 'development');
  const before = activeRoleCounts(project).development;
  assert.equal(assignEmployeeToTask(project, developer.id, 'problem', problem.id), true);
  assert.equal(assignEmployeeToTask(project, developer.id, 'problem', problem.id), false);
  assert.equal(activeRoleCounts(project).development, before - 1);
  assert.equal(releaseEmployeeFromTask(project, developer.id), true);
  assert.equal(activeRoleCounts(project).development, before);
});

test('hidden problems escalate without testing and testing detection respects strategies', () => {
  const zeroTesting = activeProject('quality', Array(10).fill('development'));
  const hidden = spawnProblem(zeroTesting, 'key_function', fixed(0.5), true);
  const severity = hidden.severity;
  tickCorporateProject(zeroTesting, 10, fixed(0.5));
  assert.equal(hidden.hidden, true);
  assert.ok(hidden.severity > severity);

  const quality = activeProject('quality');
  const speed = activeProject('speed');
  const qualityProblem = spawnProblem(quality, 'key_function', fixed(0.5), true);
  const speedProblem = spawnProblem(speed, 'key_function', fixed(0.5), true);
  const qualitySeverity = qualityProblem.severity;
  tickCorporateProject(quality, 5, fixed(0.5));
  tickCorporateProject(speed, 5, fixed(0.5));
  assert.ok(qualityProblem.detection > speedProblem.detection);
  assert.ok(qualityProblem.severity > qualitySeverity);
  assert.equal(qualityProblem.hidden, true);
});

test('problem escalation, full staffing repair, partial staffing and one-time consequences', () => {
  const project = activeProject('quality');
  const problem = spawnProblem(project, 'key_function', fixed(0.5), true);
  problem.hidden = false;
  problem.severity = 50;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(problem.severity > 50);

  const developer = project.employees.find(employee => project.assignments[employee.id] === 'development');
  assert.equal(assignEmployeeToTask(project, developer.id, 'problem', problem.id), true);
  const partial = problem.severity;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(problem.severity > partial);

  const tester = project.employees.find(employee => project.assignments[employee.id] === 'testing');
  assert.equal(assignEmployeeToTask(project, tester.id, 'problem', problem.id), true);
  assert.equal(taskHasFullStaffing(project, problem), true);
  const staffed = problem.severity;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(problem.severity < staffed);

  releaseEmployeeFromTask(project, developer.id);
  releaseEmployeeFromTask(project, tester.id);
  problem.severity = 99.9;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(problem.severity, 100);
  assert.equal(problem.consequenceApplied, true);
  const risk = project.modifiers.technicalRisk;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.modifiers.technicalRisk, risk);
  assignEmployeeToTask(project, developer.id, 'problem', problem.id);
  assignEmployeeToTask(project, tester.id, 'problem', problem.id);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(problem.severity < 100);
});

test('Quality repairs staffed problems faster when Testing participates', () => {
  const quality = activeProject('quality');
  const speed = activeProject('speed');
  const qualityProblem = spawnProblem(quality, 'key_function', fixed(0.5), true);
  const speedProblem = spawnProblem(speed, 'key_function', fixed(0.5), true);
  qualityProblem.hidden = false;
  speedProblem.hidden = false;
  qualityProblem.severity = 50;
  speedProblem.severity = 50;
  assignRequirements(quality, qualityProblem, 'problem');
  assignRequirements(speed, speedProblem, 'problem');
  tickCorporateProject(quality, 2, fixed(0.5));
  tickCorporateProject(speed, 2, fixed(0.5));
  assert.ok(qualityProblem.severity < speedProblem.severity);
});

test('phase transition keeps problem severity but clears temporary assignments', () => {
  const project = activeProject();
  const problem = spawnProblem(project, 'key_function', fixed(0.5), true);
  problem.hidden = false;
  problem.severity = 42;
  assignRequirements(project, problem, 'problem');
  project.readiness = 24.9;
  addReadiness(project, 2);
  assert.equal(problem.severity, 42);
  assert.deepEqual(problem.assigned, []);
  assert.equal(project.problems.length, 1);
});

test('opportunity lifetime pauses while fully staffed and resumes with 50% progress decay after removal', () => {
  const project = activeProject();
  const opportunity = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  opportunity.lifetime = 10;
  assignRequirements(project, opportunity, 'opportunity');
  const lifetimeWhileWorking = opportunity.lifetime;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(opportunity.lifetime, lifetimeWhileWorking);
  assert.equal(opportunity.progress, 2);
  assert.ok(project.opportunities.includes(opportunity));
  const removed = opportunity.assigned[0];
  releaseEmployeeFromTask(project, removed);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(opportunity.lifetime, 8);
  assert.equal(opportunity.progress, 1);
});

test('opportunity cannot expire while a complete team is actively finishing it', () => {
  const project = activeProject();
  const opportunity = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  opportunity.lifetime = 0.1;
  assignRequirements(project, opportunity, 'opportunity');
  for (let index = 0; index < 5; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(project.opportunities.includes(opportunity));
  assert.equal(opportunity.lifetime, 0.1);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.opportunities.includes(opportunity), false);
  assert.equal(project.stats.completedOpportunities, 1);
  assert.equal(project.stats.expiredOpportunities, 0);
});

test('unclaimed opportunity expires harmlessly and partial progress cannot remain frozen', () => {
  const project = activeProject();
  const opportunity = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  opportunity.lifetime = 3;
  opportunity.progress = 1;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(opportunity.lifetime, 1);
  assert.equal(opportunity.progress, 0);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.opportunities.length, 0);
  assert.equal(project.stats.expiredOpportunities, 1);
});

test('phase distribution freezes opportunity state and the next active phase resumes decay without staffing', () => {
  const project = activeProject();
  const carried = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  carried.lifetime = 12;
  carried.progress = 6;
  assignRequirements(project, carried, 'opportunity');
  project.phaseState = 'distribution';
  carried.assigned = [];
  const lifetime = carried.lifetime;
  const progress = carried.progress;
  tickCorporateProject(project, 10, fixed(0.5));
  assert.equal(carried.lifetime, lifetime);
  assert.equal(carried.progress, progress);
  project.phase = 2;
  project.assignments = Object.fromEntries(project.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
  confirmPhaseAssignment(project, fixed(0.5));
  project.problemPlan[2] = [];
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(carried.lifetime, lifetime - 2);
  assert.equal(carried.progress, progress - 1);
});

test('completed temporary task returns its employees to their base roles', () => {
  const project = activeProject();
  const opportunity = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  assignRequirements(project, opportunity, 'opportunity');
  const activeWhileBusy = activeRoleCounts(project).development;
  opportunity.progress = opportunity.duration - 1;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.opportunities.length, 0);
  assert.equal(activeRoleCounts(project).development, activeWhileBusy + 2);
});

test('special tasks do not carry into the next phase', () => {
  const project = activeProject();
  project.phase = 2;
  project.phaseState = 'distribution';
  project.assignments = Object.fromEntries(project.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
  confirmPhaseAssignment(project, fixed(0.5));
  assert.ok(project.specialTask);
  project.readiness = 59.9;
  addReadiness(project, 2);
  assert.equal(project.specialTask, null);
});

test('fully staffed special task completes and returns its employees', () => {
  const project = activeProject();
  project.phase = 2;
  project.phaseState = 'distribution';
  project.readiness = 25;
  project.assignments = Object.fromEntries(project.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
  confirmPhaseAssignment(project, fixed(0.5));
  project.problemPlan[2] = [];
  assignRequirements(project, project.specialTask, 'special');
  const audienceBefore = project.audience;
  const coverageBefore = project.coverage;
  for (let index = 0; index < 9; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.specialTask.completed, true);
  assert.deepEqual(project.specialTask.assigned, []);
  assert.ok(project.audience > audienceBefore);
  assert.ok(project.coverage > coverageBefore);
  assert.equal(Object.values(activeRoleCounts(project)).reduce((sum, count) => sum + count, 0), 10);
});

test('systems and promotion require staff, use phase modifiers, mass promotion is stronger and values clamp', () => {
  const none = activeProject('quality', Array(10).fill('development'));
  const technical = none.technicalReadiness;
  const audience = none.audience;
  tickCorporateProject(none, 10, fixed(0.5));
  assert.equal(none.technicalReadiness, technical);
  assert.equal(none.audience, audience);

  const early = activeProject('quality');
  const late = activeProject('quality');
  late.phase = 4;
  tickCorporateProject(early, 10, fixed(0.5));
  tickCorporateProject(late, 10, fixed(0.5));
  assert.ok(late.technicalReadiness > early.technicalReadiness);
  assert.ok(late.audience > early.audience);

  const normal = activeProject('quality');
  const mass = activeProject('mass');
  tickCorporateProject(normal, 10, fixed(0.5));
  tickCorporateProject(mass, 10, fixed(0.5));
  assert.ok(mass.audience > normal.audience);
  mass.audience = 99.9;
  mass.technicalReadiness = 99.9;
  tickCorporateProject(mass, 10, fixed(0.5));
  assert.ok(mass.audience <= 100);
  assert.ok(mass.technicalReadiness <= 100);
});

test('Nexora starts at 25, launches once, market scores and decay are bounded', () => {
  const project = activeProject();
  project.readiness = 24.9;
  addReadiness(project, 1);
  assert.equal(project.nexora.started, true);
  assert.equal(project.news.filter(item => item.text.includes('анонсировала')).length, 1);
  project.assignments = Object.fromEntries(project.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
  confirmPhaseAssignment(project, fixed(0.5));
  project.nexora.launchAt = 120;
  for (const [elapsed, expected] of [[80, 100], [100, 85], [120, 65], [140, 45], [160, 25]]) {
    project.nexora.elapsed = elapsed;
    assert.equal(nexoraMarketScore(project), expected);
  }
  project.nexora.elapsed = 119;
  project.nexora.released = false;
  project.nexora.newsFlags.variable = true;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.nexora.released, true);
  const releaseNews = project.news.filter(item => item.text.includes('выпустила')).length;
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.news.filter(item => item.text.includes('выпустила')).length, releaseNews);
  project.majorEvent = { id: 'scope', pending: true };
  project.nexora.elapsed = project.nexora.launchAt;
  for (let index = 0; index < 7; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.nexora.marketPenalty, 0);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.ok(project.nexora.marketPenalty > 0);
  for (let index = 0; index < 100; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.nexora.marketPenalty, 20);
});

test('launch categories include every boundary and clamp', () => {
  assert.equal(launchCategory(-20), 'failed');
  assert.equal(launchCategory(34), 'failed');
  assert.equal(launchCategory(35), 'weak');
  assert.equal(launchCategory(49), 'weak');
  assert.equal(launchCategory(50), 'normal');
  assert.equal(launchCategory(64), 'normal');
  assert.equal(launchCategory(65), 'successful');
  assert.equal(launchCategory(79), 'successful');
  assert.equal(launchCategory(80), 'excellent');
  assert.equal(launchCategory(500), 'excellent');
});

test('strategy weights emphasize technical quality, market and audience respectively', () => {
  const base = strategy => {
    const project = activeProject(strategy);
    project.readiness = 95;
    project.technicalReadiness = 65;
    project.audience = 60;
    project.nexora.started = true;
    project.nexora.launchAt = 120;
    project.nexora.elapsed = 120;
    return project;
  };
  const qualityA = base('quality');
  const qualityB = base('quality');
  const speedA = base('speed');
  const speedB = base('speed');
  qualityB.modifiers.technicalRisk = 40;
  speedB.modifiers.technicalRisk = 40;
  const qualityTechnicalLoss = calculateLaunchOutcome(qualityA, fixed(0)).score - calculateLaunchOutcome(qualityB, fixed(0)).score;
  const speedTechnicalLoss = calculateLaunchOutcome(speedA, fixed(0)).score - calculateLaunchOutcome(speedB, fixed(0)).score;
  assert.ok(qualityTechnicalLoss > speedTechnicalLoss);

  const speedMarketGood = base('speed');
  const speedMarketBad = base('speed');
  speedMarketGood.nexora.elapsed = 80;
  speedMarketBad.nexora.elapsed = 160;
  assert.ok(calculateLaunchOutcome(speedMarketGood, fixed(0)).score - calculateLaunchOutcome(speedMarketBad, fixed(0)).score > 20);

  const massHigh = base('mass');
  const massLow = base('mass');
  massHigh.technicalReadiness = 100;
  massLow.technicalReadiness = 100;
  massHigh.audience = 90;
  massLow.audience = 30;
  assert.ok(calculateLaunchOutcome(massHigh, fixed(0)).score - calculateLaunchOutcome(massLow, fixed(0)).score > 10);
});

test('speed early bonus, quality critical penalty and mass overload are active', () => {
  const early = activeProject('speed');
  early.readiness = 90;
  early.technicalReadiness = 70;
  early.audience = 60;
  early.nexora.started = true;
  early.nexora.launchAt = 120;
  early.nexora.elapsed = 100;
  const close = restoreCorporateProject(serializeCorporateProject(early));
  close.nexora.elapsed = 115;
  assert.ok(calculateLaunchOutcome(early, fixed(0)).score > calculateLaunchOutcome(close, fixed(0)).score);

  const quality = activeProject('quality');
  quality.readiness = 95;
  const critical = spawnProblem(quality, 'key_function', fixed(0.5), true);
  critical.hidden = false;
  critical.severity = 70;
  const hiddenVersion = restoreCorporateProject(serializeCorporateProject(quality));
  hiddenVersion.problems[0].hidden = true;
  assert.ok(calculateLaunchOutcome(quality, fixed(0)).score < calculateLaunchOutcome(hiddenVersion, fixed(0)).score);

  const mass = activeProject('mass');
  mass.audience = 95;
  mass.technicalReadiness = 30;
  const withoutLoadTest = overloadPenalty(mass);
  assert.ok(withoutLoadTest > 15);
  mass.modifiers.loadTested = true;
  assert.ok(Math.abs(overloadPenalty(mass) - withoutLoadTest * 0.7) < 1e-9);
});

test('fixed RNG covers all four release incident outcomes', () => {
  assert.equal(rollLaunchIncident(10, fixed(0.1)), 'none');
  assert.equal(rollLaunchIncident(30, fixed(0.8)), 'minor');
  assert.equal(rollLaunchIncident(50, fixed(0.8)), 'serious');
  assert.equal(rollLaunchIncident(90, fixed(0.9)), 'critical');
});

test('economy and reputation tables match all five outcomes', () => {
  assert.deepEqual(Object.values(LAUNCH_RESULTS).map(item => [item.value, item.income]), [[1_200_000, 6_000], [1_800_000, 10_000], [2_700_000, 14_000], [3_600_000, 18_000], [4_800_000, 24_000]]);
  assert.deepEqual(Object.values(LAUNCH_RESULTS).map(item => item.reputation), [-6, -2, 1, 3, 5]);
});

test('cancellation penalties depend on phase and do not refund investment in the model', () => {
  assert.deepEqual([1, 2, 3, 4].map(cancellationPenalty), [-1, -2, -3, -4]);
  const project = createCodeCloudProject(fixed(0.5));
  assert.equal(project.investmentPaid, true);
  assert.equal(project.investmentRefund, undefined);
});

test('project persistence round-trip keeps live state without offline progress', () => {
  const project = activeProject();
  const opportunity = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  const employee = project.employees.find(item => project.assignments[item.id] === 'development');
  assignEmployeeToTask(project, employee.id, 'opportunity', opportunity.id);
  project.readiness = 42;
  project.updatedAt = 10;
  const restored = restoreCorporateProject(serializeCorporateProject(project), 999_000);
  assert.equal(restored.readiness, 42);
  assert.deepEqual(restored.opportunities[0].assigned, [employee.id]);
  assert.equal(restored.updatedAt, 999_000);
  assert.equal(restored.opportunities[0].lifetime, opportunity.lifetime);
});

test('restore normalizes invalid and duplicate temporary employee assignments', () => {
  const project = activeProject();
  const first = spawnOpportunity(project, 'technical_solution', fixed(0.5));
  const second = spawnOpportunity(project, 'automation_tool', fixed(0.5));
  const developer = project.employees.find(item => project.assignments[item.id] === 'development');
  first.assigned = [developer.id, developer.id, 'missing-employee'];
  second.assigned = [developer.id];
  const restored = restoreCorporateProject(serializeCorporateProject(project));
  assert.deepEqual(restored.opportunities[0].assigned, [developer.id]);
  assert.deepEqual(restored.opportunities[1].assigned, []);
});

test('release creates one persistent product and cannot apply twice', () => {
  const project = activeProject('quality');
  project.readiness = 90;
  project.technicalReadiness = 75;
  project.audience = 70;
  const first = releaseCodeCloud(project, fixed(0));
  assert.ok(first);
  assert.equal(project.releaseApplied, true);
  assert.equal(releaseCodeCloud(project, fixed(0)), null);
  assert.equal(first.productValue, LAUNCH_RESULTS[first.category].value);
});

test('balance sanity: reckless speed loses to prepared speed', () => {
  const prepared = activeProject('speed');
  prepared.readiness = 90;
  prepared.technicalReadiness = 75;
  prepared.audience = 65;
  prepared.coverage = 70;
  prepared.nexora.started = true;
  prepared.nexora.launchAt = 130;
  prepared.nexora.elapsed = 110;

  const reckless = activeProject('speed');
  reckless.readiness = 90;
  reckless.technicalReadiness = 20;
  reckless.audience = 25;
  reckless.coverage = 0;
  reckless.modifiers.technicalRisk = 50;
  reckless.nexora.started = true;
  reckless.nexora.launchAt = 130;
  reckless.nexora.elapsed = 105;
  assert.ok(calculateLaunchOutcome(prepared, fixed(0)).score > calculateLaunchOutcome(reckless, fixed(0)).score);
  assert.notEqual(calculateLaunchOutcome(reckless, fixed(0)).category, 'excellent');
});

test('balance sanity: reasonable Quality and Speed can reach strong outcomes', () => {
  const quality = activeProject('quality');
  Object.assign(quality, { readiness: 95, technicalReadiness: 75, audience: 65, coverage: 70 });
  quality.nexora = { ...quality.nexora, started: true, launchAt: 130, elapsed: 115 };
  assert.ok(['successful', 'excellent'].includes(calculateLaunchOutcome(quality, fixed(0)).category));

  const speed = activeProject('speed');
  Object.assign(speed, { readiness: 88, technicalReadiness: 75, audience: 65, coverage: 65 });
  speed.nexora = { ...speed.nexora, started: true, launchAt: 130, elapsed: 110 };
  const outcome = calculateLaunchOutcome(speed, fixed(0));
  assert.ok(['successful', 'excellent'].includes(outcome.category));
  assert.ok(outcome.risk > calculateTechnicalRisk(quality));
});

test('balance sanity: balanced mass market beats overloaded mass market', () => {
  const balanced = activeProject('mass');
  balanced.readiness = 95;
  balanced.technicalReadiness = 85;
  balanced.audience = 90;
  balanced.modifiers.loadTested = true;
  const overloaded = restoreCorporateProject(serializeCorporateProject(balanced));
  overloaded.technicalReadiness = 25;
  overloaded.modifiers.loadTested = false;
  assert.ok(calculateLaunchOutcome(balanced, fixed(0)).score > calculateLaunchOutcome(overloaded, fixed(0)).score);
  assert.equal(calculateLaunchOutcome(balanced, fixed(0)).category, 'excellent');
});

test('balance sanity: waiting long after Nexora release lowers the result', () => {
  const onTime = activeProject('quality');
  Object.assign(onTime, { readiness: 95, technicalReadiness: 75, audience: 65, coverage: 70 });
  onTime.nexora = { ...onTime.nexora, started: true, launchAt: 130, elapsed: 130, marketPenalty: 0 };
  const late = restoreCorporateProject(serializeCorporateProject(onTime));
  late.nexora.elapsed = 260;
  late.nexora.marketPenalty = 20;
  assert.ok(calculateLaunchOutcome(onTime, fixed(0)).score > calculateLaunchOutcome(late, fixed(0)).score);
});

test('release summary treats limited audience as a negative factor', () => {
  const text = releaseSummaryText({ category: 'normal', factors: ['опережение Nexora', 'слабая техническая готовность', 'ограниченный интерес аудитории'] });
  assert.match(text, /рабочий старт/);
  assert.match(text, /Помешали слабая техническая готовность и ограниченный интерес аудитории/);
});

test('all four phases use the agreed weighted readiness model', () => {
  assert.deepEqual(PROJECT_PHASES[1].readinessWeights, { development: 0.7, systems: 0.2, testing: 0.05, promotion: 0.05 });
  assert.deepEqual(PROJECT_PHASES[2].readinessWeights, { development: 0.5, testing: 0.25, systems: 0.2, promotion: 0.05 });
  assert.deepEqual(PROJECT_PHASES[3].readinessWeights, { systems: 0.4, promotion: 0.3, testing: 0.2, development: 0.1 });
  assert.deepEqual(PROJECT_PHASES[4].readinessWeights, { testing: 0.4, systems: 0.25, promotion: 0.25, development: 0.1 });
  const project = activeProject('quality');
  const counts = activeRoleCounts(project);
  const expected = employeeEfficiency(counts.development) * 0.9 * 0.7
    + employeeEfficiency(counts.testing) * 1.25 * 0.05
    + employeeEfficiency(counts.systems) * 0.2
    + employeeEfficiency(counts.promotion) * 0.05;
  assert.ok(Math.abs(phaseReadinessEfficiency(project, counts) - expected) < 1e-9);
});

test('Nexora also starts after 60 active seconds and launch timing is counted from that moment', () => {
  const project = activeProject('quality', Array(10).fill('development'));
  assert.ok(project.nexora.launchAt >= 150 && project.nexora.launchAt <= 190);
  for (let index = 0; index < 29; index += 1) {
    tickCorporateProject(project, 2, fixed(0.5));
    project.readiness = 0;
  }
  assert.equal(project.nexora.started, false);
  tickCorporateProject(project, 2, fixed(0.5));
  project.readiness = 0;
  assert.equal(project.nexora.started, true);
  assert.equal(project.nexora.elapsed, 0);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.nexora.elapsed, 2);
});

test('Nexora reveal and first announcement survive save/load exactly once', () => {
  const project = activeProject();
  assert.equal(project.nexora.started, false);
  assert.equal(project.news.some(item => item.text.includes('Nexora')), false);
  project.readiness = 24.99;
  addReadiness(project, 1);
  assert.equal(project.nexora.started, true);
  assert.equal(project.news.filter(item => item.text.includes('анонсировала')).length, 1);
  const restored = restoreCorporateProject(serializeCorporateProject(project));
  assert.equal(restored.nexora.started, true);
  restored.assignments = Object.fromEntries(restored.employees.map((employee, index) => [employee.id, ROLE_PLAN[index]]));
  confirmPhaseAssignment(restored, fixed(0.5));
  tickCorporateProject(restored, 2, fixed(0.5));
  assert.equal(restored.news.filter(item => item.text.includes('анонсировала')).length, 1);
});

test('100% enters final redistribution and non-development work continues without a softlock', () => {
  const project = activeProject('quality');
  project.phase = 4;
  project.readiness = 99.99;
  project.majorPlan = [];
  addReadiness(project, 1);
  assert.equal(project.readiness, 100);
  assert.equal(project.phaseState, 'distribution');
  assert.equal(project.developmentComplete, true);
  const finalRoles = ['testing', 'testing', 'testing', 'testing', 'systems', 'systems', 'systems', 'promotion', 'promotion', 'promotion'];
  project.employees.forEach((employee, index) => setEmployeeRole(project, employee.id, finalRoles[index]));
  assert.equal(confirmPhaseAssignment(project, fixed(0.5)), true);
  const before = { coverage: project.coverage, technical: project.technicalReadiness, audience: project.audience };
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.readiness, 100);
  assert.ok(project.coverage > before.coverage);
  assert.ok(project.technicalReadiness > before.technical);
  assert.ok(project.audience > before.audience);
  assert.equal(requestFinalRedistribution(project), true);
  assert.equal(project.phaseState, 'distribution');
  project.employees.forEach((employee, index) => setEmployeeRole(project, employee.id, finalRoles[index]));
  assert.equal(confirmPhaseAssignment(project, fixed(0.5)), true);
  assert.equal(requestFinalRedistribution(project), true);
});

test('ordinary events respect the phase quiet time and shared cooldown', () => {
  const project = activeProject();
  project.readiness = 10;
  project.problemPlan[1] = [
    { id: 'quiet-first', at: 0, spawned: false },
    { id: 'quiet-second', at: 0, spawned: false }
  ];
  for (let index = 0; index < 6; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.problems.length, 0);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.problems.length, 1);
  for (let index = 0; index < 7; index += 1) tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.problems.length, 1);
  tickCorporateProject(project, 2, fixed(0.5));
  assert.equal(project.problems.length, 2);
});

test('legacy eight-person saves migrate to ten employees without losing active roles', () => {
  const project = activeProject();
  const raw = serializeCorporateProject(project);
  raw.version = 1;
  raw.employees = raw.employees.slice(0, 8);
  raw.assignments = Object.fromEntries(Object.entries(raw.assignments).slice(0, 8));
  const restored = restoreCorporateProject(raw);
  assert.equal(restored.employees.length, 10);
  assert.equal(validatePhaseAssignment(restored), true);
  assert.deepEqual(restored.employees.slice(0, 8).map(employee => restored.assignments[employee.id]), raw.employees.map(employee => raw.assignments[employee.id]));
});

test('release summary tone matches every category and weak results make no confident claim', () => {
  const categories = ['failed', 'weak', 'normal', 'successful', 'excellent'];
  const texts = categories.map(category => releaseSummaryText({ category, factors: [] }));
  assert.match(texts[0], /провалился/);
  assert.match(texts[1], /слабо/);
  assert.doesNotMatch(texts[1], /хорош|уверенн/i);
  assert.match(texts[2], /рабочий/);
  assert.match(texts[3], /уверенно/);
  assert.match(texts[4], /отличного/);
});

test('balance simulation keeps normal no-distraction completion in the target windows', () => {
  const phasePlans = {
    1: ['development', 'development', 'development', 'development', 'development', 'testing', 'testing', 'systems', 'systems', 'promotion'],
    2: ['development', 'development', 'development', 'development', 'testing', 'testing', 'testing', 'systems', 'systems', 'promotion'],
    3: ['development', 'testing', 'testing', 'systems', 'systems', 'systems', 'systems', 'promotion', 'promotion', 'promotion'],
    4: ['development', 'testing', 'testing', 'testing', 'testing', 'systems', 'systems', 'systems', 'promotion', 'promotion']
  };
  for (const strategy of ['quality', 'speed', 'mass']) {
    const project = createCodeCloudProject(fixed(0.5));
    chooseProjectStrategy(project, strategy);
    project.majorPlan = [];
    project.nextOpportunityIn = 10_000;
    let seconds = 0;
    let toEighty = null;
    while (project.readiness < 100 && seconds < 360) {
      if (project.phaseState === 'distribution') {
        project.employees.forEach((employee, index) => setEmployeeRole(project, employee.id, phasePlans[project.phase][index]));
        confirmPhaseAssignment(project, fixed(0.5));
        project.problemPlan[project.phase] = [];
      }
      tickCorporateProject(project, 0.5, fixed(0.5));
      seconds += 0.5;
      if (toEighty === null && project.readiness >= 80) toEighty = seconds;
    }
    assert.ok(toEighty >= 180 && toEighty <= 210, `${strategy} reached 80% in ${toEighty}s`);
    assert.ok(seconds >= 225 && seconds <= 255, `${strategy} reached 100% in ${seconds}s`);
    if (strategy === 'speed') assert.ok(seconds <= 240, `speed completed in ${seconds}s`);
  }
});

test('all configured roles are valid assignment targets', () => {
  assert.deepEqual(Object.keys(PROJECT_ROLES), ['development', 'testing', 'systems', 'promotion']);
});
