const UNLOCK_PROFIT = 6_000;
const POINTS = 10;

const BUSINESSES = [
  {
    id: 'cloud', icon: '☁️', name: 'Облачная платформа',
    costs: [300_000, 750_000, 1_500_000],
    income: [1_000, 1_800, 3_200],
    base: { product: 1.8, capacity: 2.8, ads: 1.2, service: 1.2 },
    weights: { product: .25, capacity: .35, ads: .20, service: .20 }
  },
  {
    id: 'analytics', icon: '📊', name: 'Бизнес-аналитика',
    costs: [350_000, 850_000, 1_650_000],
    income: [1_100, 2_000, 3_500],
    base: { product: 2.8, capacity: 1.3, ads: 1.7, service: 1.5 },
    weights: { product: .35, capacity: .20, ads: .25, service: .20 }
  },
  {
    id: 'security', icon: '🛡️', name: 'Защита бизнеса',
    costs: [400_000, 950_000, 1_800_000],
    income: [1_200, 2_200, 3_800],
    base: { product: 2.5, capacity: 1.7, ads: 1.1, service: 2.2 },
    weights: { product: .32, capacity: .20, ads: .16, service: .32 }
  },
  {
    id: 'hosting', icon: '🌐', name: 'Хостинг',
    costs: [250_000, 650_000, 1_350_000],
    income: [850, 1_600, 2_900],
    base: { product: 1.5, capacity: 2.7, ads: 1.8, service: 1.1 },
    weights: { product: .20, capacity: .35, ads: .28, service: .17 }
  }
];

const STAGES = ['Запуск', 'Масштабирование', 'Лидер рынка'];
const ALLOCATION = [
  ['product', '📦', 'Продукт'],
  ['capacity', '🖥️', 'Мощности'],
  ['ads', '📣', 'Реклама'],
  ['service', '🎧', 'Сервис']
];

const CONDITIONS = {
  demand: {
    title: 'Спрос',
    values: [
      { label: 'Низкий', impact: { ads: 2.8, product: .4 } },
      { label: 'Средний', impact: { ads: 1.0, capacity: .6 } },
      { label: 'Высокий', impact: { capacity: 2.5, product: .5 } }
    ]
  },
  competition: {
    title: 'Конкуренция',
    values: [
      { label: 'Слабая', impact: { ads: .3, product: .3 } },
      { label: 'Средняя', impact: { ads: 1.0, product: 1.0 } },
      { label: 'Сильная', impact: { ads: 1.8, product: 2.6 } }
    ]
  },
  load: {
    title: 'Нагрузка',
    values: [
      { label: 'Низкая', impact: { capacity: .3, service: .2 } },
      { label: 'Средняя', impact: { capacity: 1.2, service: .6 } },
      { label: 'Высокая', impact: { capacity: 3.0, service: .8 } }
    ]
  },
  clients: {
    title: 'Клиенты',
    values: [
      { label: 'Обычные', impact: { service: .5, product: .3 } },
      { label: 'Требовательные', impact: { service: 1.7, product: 1.1 } },
      { label: 'Корпоративные', impact: { service: 2.6, product: 1.5 } }
    ]
  }
};

export function bindCompanyBusinessCenter(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  const nav = document.querySelector('.bottom-nav');
  if (!panel || !title || !content || !nav) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');
  let session = null;
  let previousTaskMarker = 'false';

  const style = document.createElement('style');
  style.textContent = `
.business-center-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.business-center-summary>div{padding:12px;border-radius:13px;background:#172a44;text-align:center}.business-center-summary b{display:block;font-size:17px}.business-section-title{margin:18px 0 8px;color:#9db2c9;font-size:11px;font-weight:900;letter-spacing:.08em}.business-stage-list{display:grid;gap:8px}.business-stage{padding:12px;border-radius:13px;background:#132238;border:1px solid rgba(255,255,255,.07)}.business-stage-head{display:flex;justify-content:space-between;gap:10px;align-items:center}.business-stage small{color:#9db2c9}.business-stage-action{display:grid;gap:4px;justify-items:end}.business-stage-action small{font-size:10px}.business-stage button,.business-center-back{border:0;border-radius:9px;padding:8px 10px;background:#3c76dc;color:#fff;font-weight:800;cursor:pointer}.business-stage button:disabled{opacity:.45}.business-center-back{margin-top:12px;background:#263a55}.business-market{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.business-market div{display:flex;justify-content:space-between;gap:8px;padding:10px;border-radius:11px;background:#172a44}.business-market b{font-size:12px}.business-points{display:grid;gap:8px}.business-point{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:11px;border-radius:12px;background:#132238}.business-point-controls{display:flex;align-items:center;gap:7px}.business-point-controls button{width:30px;height:30px;border:0;border-radius:8px;background:#263a55;color:#fff;font-weight:900;cursor:pointer}.business-point-controls b{min-width:18px;text-align:center}.business-budget{display:flex;justify-content:space-between;margin:12px 0;padding:12px;border-radius:12px;background:#172a44}.business-result-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.business-result-grid div{padding:11px;border-radius:11px;background:#172a44;display:flex;justify-content:space-between}.business-result-score{text-align:center;padding:20px;border-radius:16px;background:#172a44;margin-bottom:12px}.business-result-score strong{display:block;font-size:34px}.company-business-subsection{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.07)}.business-unlock-ready{margin-top:14px}.business-unlock-ready .primary{margin-top:12px}
@media(max-width:640px){.business-market,.business-result-grid{grid-template-columns:1fr}.business-stage-head{align-items:flex-start}.business-stage-action button{font-size:11px}}
`;
  document.head.appendChild(style);

  let navButton = nav.querySelector('[data-company-business-nav]');
  if (!navButton) {
    navButton = document.createElement('button');
    navButton.dataset.tab = 'business';
    navButton.dataset.companyBusinessNav = 'true';
    navButton.className = 'hidden';
    const teamButton = nav.querySelector('[data-tab="team"]');
    if (teamButton) teamButton.after(navButton);
    else nav.appendChild(navButton);
  }

  const businessState = id => state.companyBusinesses?.[id] || { level: 0, efficiencies: [0, 0, 0], incomes: [0, 0, 0] };
  const unlocked = () => Boolean(state.companyBusinessCenterUnlocked);
  const unlockReady = () => state.stage === 'company' && state.departments.engineering >= 3 && state.departments.sales >= 3 && state.departments.operations >= 3 && state.companyNetIncomePerSecond >= UNLOCK_PROFIT;

  function setNavActive(active) {
    if (active) document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button === navButton));
    else navButton.classList.remove('active');
  }

  function updateNavButton() {
    const company = state.stage === 'company';
    navButton.classList.toggle('hidden', !company);
    const icon = unlocked() || unlockReady() ? '📡' : '🔒';
    navButton.innerHTML = `${icon}<span>Центр</span>`;
  }

  function setMiniGameBusy(value) {
    if (value) {
      previousTaskMarker = panel.dataset.companyTaskActive || 'false';
      panel.dataset.companyTaskActive = 'true';
      panel.dataset.companyBusinessActive = 'true';
    } else {
      panel.dataset.companyTaskActive = previousTaskMarker;
      panel.dataset.companyBusinessActive = 'false';
    }
  }

  function unlockGoalsMarkup() {
    const goals = [
      [state.departments.engineering >= 3, 'Разработка Lv.3'],
      [state.departments.sales >= 3, 'Продажи Lv.3'],
      [state.departments.operations >= 3, 'Инфраструктура Lv.3'],
      [state.companyNetIncomePerSecond >= UNLOCK_PROFIT, `Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})`]
    ];
    return goals.map(([ok, text]) => `<div class="goal ${ok ? 'done' : ''}">${ok ? '✅' : '⬜'} <span>${text}</span></div>`).join('');
  }

  function renderLocked() {
    setMiniGameBusy(false);
    setNavActive(true);
    title.textContent = 'Центр развития';
    const ready = unlockReady();
    content.innerHTML = `<div class="goal-hero"><span>${ready ? '📡' : '🔒'}</span><div><small>${ready ? 'Все условия выполнены' : 'Пока закрыто'}</small><h3>${ready ? 'Центр готов к открытию' : 'Развивай IT-компанию'}</h3></div></div><div class="goal-list">${unlockGoalsMarkup()}</div>${ready ? '<div class="business-unlock-ready"><button class="primary" id="unlock-business-center">Открыть центр развития</button></div>' : ''}`;
    panel.classList.remove('hidden');
    content.querySelector('#unlock-business-center')?.addEventListener('click', () => {
      if (!unlockReady() || !state.unlockCompanyBusinessCenter()) return;
      window.dispatchEvent(new CustomEvent('company-business-center-unlocked'));
      updateNavButton();
      renderUnlockSuccess();
    }, { once: true });
  }

  function renderUnlockSuccess() {
    setMiniGameBusy(false);
    setNavActive(true);
    title.textContent = 'Центр развития';
    content.innerHTML = `<div class="task-result success"><div class="task-result-icon">📡</div><h3>Центр развития открыт</h3><p>Теперь компания может запускать собственные бизнес-направления.</p><div class="task-reward">Новая фаза Company</div><button class="primary big" id="business-unlock-continue">Перейти в Центр</button></div>`;
    panel.classList.remove('hidden');
    content.querySelector('#business-unlock-continue').onclick = renderCenter;
  }

  function renderCenter() {
    if (!unlocked()) return renderLocked();
    setMiniGameBusy(false);
    setNavActive(true);
    session = null;
    title.textContent = 'Центр развития';
    content.innerHTML = `<div class="goal-hero"><span>📡</span><div><small>Собственный бизнес</small><h3>Создавай постоянный доход</h3></div></div>
      <div class="business-center-summary"><div><b>+${fmt(state.companyBusinessIncomePerSecond)} ₽/с</b><small>доход Центра</small></div><div><b>${BUSINESSES.reduce((sum,b)=>sum+businessState(b.id).level,0)}/12</b><small>этапов развития</small></div></div>
      <div class="card-list">${BUSINESSES.map(business => {
        const data = businessState(business.id);
        const level = data.level;
        return `<div class="item-card"><div class="item-main"><div class="item-icon">${business.icon}</div><div><strong>${business.name}</strong><small>${level ? `${STAGES[level-1]} · +${fmt(data.incomes.reduce((a,v)=>a+v,0))} ₽/с` : 'Не запущено'}</small></div></div><div class="item-actions"><button data-business="${business.id}">${level ? 'Открыть' : 'Запустить'}</button></div></div>`;
      }).join('')}</div>`;
    content.querySelectorAll('[data-business]').forEach(button => button.onclick = () => renderBusiness(button.dataset.business));
    panel.classList.remove('hidden');
  }

  function renderBusiness(id) {
    const business = BUSINESSES.find(item => item.id === id);
    if (!business) return;
    setMiniGameBusy(false);
    setNavActive(true);
    const data = businessState(id);
    title.textContent = business.name;
    content.innerHTML = `<div class="goal-hero"><span>${business.icon}</span><div><small>Бизнес-направление</small><h3>${business.name}</h3></div></div>
      <div class="business-center-summary"><div><b>Lv.${data.level}/3</b><small>развитие</small></div><div><b>+${fmt(data.incomes.reduce((a,v)=>a+v,0))} ₽/с</b><small>доход</small></div></div>
      <div class="business-stage-list">${STAGES.map((stageName,index) => {
        const completed = index < data.level;
        const next = index === data.level;
        const efficiency = data.efficiencies[index] || 0;
        const launchCost = business.costs[index];
        const optimizeCost = Math.round(launchCost * .2);
        let action = '🔒';
        if (completed) action = `<span class="business-stage-action"><small>Повторить попытку</small><button data-play-stage="${index}" data-optimize="true" ${state.money < optimizeCost ? 'disabled' : ''}>Улучшить · ${fmt(optimizeCost)} ₽</button></span>`;
        else if (next) action = `<span class="business-stage-action"><small>${stageName}</small><button data-play-stage="${index}" ${state.money < launchCost ? 'disabled' : ''}>Запустить · ${fmt(launchCost)} ₽</button></span>`;
        return `<div class="business-stage"><div class="business-stage-head"><div><strong>${index+1}. ${stageName}</strong><small>${completed ? `Лучший результат ${efficiency}% · +${fmt(data.incomes[index] || 0)} ₽/с` : next ? `Максимум +${fmt(business.income[index])} ₽/с` : 'Сначала предыдущий этап'}</small></div>${action}</div></div>`;
      }).join('')}</div><button class="business-center-back" id="business-center-back">← К направлениям</button>`;
    content.querySelector('#business-center-back').onclick = renderCenter;
    content.querySelectorAll('[data-play-stage]').forEach(button => button.onclick = () => beginSession(business, Number(button.dataset.playStage), button.dataset.optimize === 'true'));
    panel.classList.remove('hidden');
  }

  function randomValue(group) {
    return group.values[Math.floor(Math.random() * group.values.length)];
  }

  function makeScenario(business, stageIndex) {
    const keys = stageIndex === 0 ? ['demand', 'competition', 'load'] : ['demand', 'competition', 'load', 'clients'];
    const needs = { ...business.base };
    const visible = keys.map(key => {
      const group = CONDITIONS[key];
      const value = randomValue(group);
      Object.entries(value.impact).forEach(([field, amount]) => { needs[field] += amount; });
      return { title: group.title, label: value.label };
    });
    const stageMultiplier = stageIndex === 1 ? 1.06 : stageIndex === 2 ? 1.13 : 1;
    Object.keys(needs).forEach(key => { needs[key] *= stageMultiplier; });
    return { visible, needs };
  }

  function beginSession(business, stageIndex, optimize) {
    const cost = optimize ? Math.round(business.costs[stageIndex] * .2) : business.costs[stageIndex];
    if (state.money < cost) return;
    session = {
      business, stageIndex, optimize, cost,
      allocation: { product: 0, capacity: 0, ads: 0, service: 0 },
      scenario: makeScenario(business, stageIndex)
    };
    setMiniGameBusy(true);
    renderMiniGame();
  }

  function allocated() {
    return session ? Object.values(session.allocation).reduce((sum,value)=>sum+value,0) : 0;
  }

  function renderMiniGame() {
    if (!session) return;
    const { business, stageIndex, scenario, optimize, cost } = session;
    setNavActive(true);
    title.textContent = `${business.name} · ${STAGES[stageIndex]}`;
    content.innerHTML = `<div class="goal-hero"><span>${business.icon}</span><div><small>${STAGES[stageIndex]}</small><h3>Распредели ресурсы</h3></div></div>
      <div class="business-market">${scenario.visible.map(item=>`<div><span>${item.title}</span><b>${item.label}</b></div>`).join('')}</div>
      <div class="business-budget"><span>Очки управления</span><b><span id="business-points-left">${POINTS-allocated()}</span> / ${POINTS}</b></div>
      <div class="business-points">${ALLOCATION.map(([key,icon,label])=>`<div class="business-point"><span>${icon} ${label}</span><div class="business-point-controls"><button data-point-minus="${key}">−</button><b data-point-value="${key}">${session.allocation[key]}</b><button data-point-plus="${key}">+</button></div></div>`).join('')}</div>
      <button class="primary big" id="business-submit" disabled>${optimize ? 'Оптимизировать' : 'Запустить'} · ${fmt(cost)} ₽</button>
      <button class="business-center-back" id="business-cancel">← Назад</button>`;

    const refresh = () => {
      const left = content.querySelector('#business-points-left');
      if (!left || !session) return;
      left.textContent = String(POINTS - allocated());
      ALLOCATION.forEach(([key]) => {
        content.querySelector(`[data-point-value="${key}"]`).textContent = String(session.allocation[key]);
        content.querySelector(`[data-point-minus="${key}"]`).disabled = session.allocation[key] <= 0;
        content.querySelector(`[data-point-plus="${key}"]`).disabled = allocated() >= POINTS;
      });
      content.querySelector('#business-submit').disabled = allocated() !== POINTS || state.money < session.cost;
    };

    content.querySelectorAll('[data-point-plus]').forEach(button => button.onclick = () => { if (allocated() < POINTS) session.allocation[button.dataset.pointPlus] += 1; refresh(); });
    content.querySelectorAll('[data-point-minus]').forEach(button => button.onclick = () => { const key=button.dataset.pointMinus; if(session.allocation[key]>0)session.allocation[key]-=1; refresh(); });
    content.querySelector('#business-submit').onclick = finishSession;
    content.querySelector('#business-cancel').onclick = () => renderBusiness(business.id);
    refresh();
  }

  function scoreSession() {
    const { business, scenario, allocation } = session;
    const multipliers = {
      product: 1 + state.departments.engineering * .02,
      capacity: 1 + state.departments.operations * .02,
      ads: 1 + state.departments.sales * .02,
      service: state.purchases.has('company-service-desk') ? 1.10 : 1
    };
    const needTotal = Object.values(scenario.needs).reduce((sum, value) => sum + value, 0);
    const rawWeights = {};
    let rawWeightTotal = 0;
    ALLOCATION.forEach(([key]) => {
      rawWeights[key] = business.weights[key] * .5 + (scenario.needs[key] / needTotal) * .5;
      rawWeightTotal += rawWeights[key];
    });

    const coverage = {};
    let weighted = 0;
    let penalty = 0;
    ALLOCATION.forEach(([key]) => {
      const effective = allocation[key] * multipliers[key];
      coverage[key] = Math.min(1.05, effective / scenario.needs[key]);
      const weight = rawWeights[key] / rawWeightTotal;
      weighted += Math.pow(coverage[key], 1.18) * weight;
      if (coverage[key] < .40 && weight >= .24) penalty += .08;
    });

    const jitter = Math.random() * .02 - .01;
    const efficiency = Math.round(Math.max(.20, Math.min(1, weighted - penalty + jitter)) * 100);
    return { efficiency, coverage };
  }

  function grade(value) {
    if (value >= .90) return 'Отлично';
    if (value >= .70) return 'Хорошо';
    if (value >= .50) return 'Слабо';
    return 'Провал';
  }

  function finishSession() {
    if (!session || allocated() !== POINTS || state.money < session.cost) return;
    const result = scoreSession();
    const previousBest = businessState(session.business.id).efficiencies[session.stageIndex] || 0;
    if (!state.spendMoney(session.cost)) return;
    const maxIncome = session.business.income[session.stageIndex];
    const candidateIncome = Math.round(maxIncome * result.efficiency / 100);
    const saved = state.saveCompanyBusinessResult(session.business.id, session.stageIndex, result.efficiency, candidateIncome, !session.optimize);
    const stored = businessState(session.business.id);
    const storedBest = stored.efficiencies[session.stageIndex] || previousBest;
    const storedIncome = stored.incomes[session.stageIndex] || 0;
    renderResult(result, storedBest, storedIncome, saved && storedBest > previousBest);
  }

  function renderResult(result, storedBest, storedIncome, improved) {
    if (!session) return;
    const { business } = session;
    title.textContent = 'Результат';
    content.innerHTML = `<div class="business-result-score"><small>Эффективность попытки</small><strong>${result.efficiency}%</strong><span>${result.efficiency >= 90 ? 'Отлично' : result.efficiency >= 75 ? 'Успешно' : result.efficiency >= 55 ? 'Средне' : 'Слабо'}</span></div>
      <div class="business-result-grid">${ALLOCATION.map(([key,,label])=>`<div><span>${label}</span><b>${grade(result.coverage[key])}</b></div>`).join('')}</div>
      <div class="goal ${improved ? 'done' : ''}">${improved ? '✅' : '↩️'} <span>${improved ? `Новый лучший результат ${storedBest}% · +${fmt(storedIncome)} ₽/с` : `Лучший результат сохранён: ${storedBest}% · +${fmt(storedIncome)} ₽/с`}</span></div>
      <button class="primary big" id="business-result-continue">Продолжить</button>`;
    content.querySelector('#business-result-continue').onclick = () => renderBusiness(business.id);
  }

  function injectSubsections() {
    if (!unlocked() || panel.classList.contains('hidden')) return;
    if (title.textContent === 'Финансы' && !content.querySelector('#company-business-finance')) {
      const section = document.createElement('div');
      section.id = 'company-business-finance';
      section.className = 'company-business-subsection';
      section.innerHTML = `<div class="business-section-title">ЦЕНТР РАЗВИТИЯ</div><div class="item-card"><div class="item-main"><div class="item-icon">📡</div><div><strong>Собственные направления</strong><small>+${fmt(state.companyBusinessIncomePerSecond)} ₽/сек постоянного дохода</small></div></div><div class="item-actions"><button data-open-business-center>Открыть</button></div></div>`;
      content.appendChild(section);
    }
    if (title.textContent === 'Отделы' && !content.querySelector('#company-business-departments')) {
      const section = document.createElement('div');
      section.id = 'company-business-departments';
      section.className = 'company-business-subsection';
      section.innerHTML = `<div class="business-section-title">БОНУСЫ ЦЕНТРА</div><div class="card-list">
        <div class="item-card"><div class="item-main"><div class="item-icon">📦</div><div><strong>Продукт</strong><small>Разработка Lv.${state.departments.engineering} усиливает решения</small></div></div></div>
        <div class="item-card"><div class="item-main"><div class="item-icon">📣</div><div><strong>Реклама</strong><small>Продажи Lv.${state.departments.sales} усиливают решения</small></div></div></div>
        <div class="item-card"><div class="item-main"><div class="item-icon">🖥️</div><div><strong>Мощности</strong><small>Инфраструктура Lv.${state.departments.operations} усиливает решения</small></div></div></div>
      </div>`;
      content.appendChild(section);
    }
    content.querySelectorAll('[data-open-business-center]').forEach(button => button.onclick = renderCenter);
  }

  navButton.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (panel.dataset.companyTaskActive === 'true' && panel.dataset.companyBusinessActive !== 'true') return;
    unlocked() ? renderCenter() : renderLocked();
  }, true);

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    const clickedNav = event.target.closest?.('.bottom-nav button');
    if (clickedNav && clickedNav !== navButton) {
      setNavActive(false);
      if (panel.dataset.companyBusinessActive === 'true') setMiniGameBusy(false);
      session = null;
    }
    if (event.target.closest?.('#close-panel')) {
      setNavActive(false);
      if (panel.dataset.companyBusinessActive === 'true') setMiniGameBusy(false);
      session = null;
    }
  }, true);

  const panelObserver = new MutationObserver(() => {
    if (panel.classList.contains('company-event-window')) {
      setNavActive(false);
      if (panel.dataset.companyBusinessActive === 'true') setMiniGameBusy(false);
      session = null;
    }
  });
  panelObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('company-business-center-open', renderCenter);
  window.addEventListener('company-business-center-unlocked', updateNavButton);
  window.addEventListener('stage-change', event => {
    if (event.detail !== 'company') {
      setNavActive(false);
      setMiniGameBusy(false);
      session = null;
    }
    updateNavButton();
  });

  state.addEventListener('change', () => {
    updateNavButton();
    injectSubsections();
    if (session && panel.dataset.companyBusinessActive === 'true') {
      const submit = content.querySelector('#business-submit');
      if (submit) submit.disabled = allocated() !== POINTS || state.money < session.cost;
    }
    if (!unlocked() && navButton.classList.contains('active') && !panel.classList.contains('hidden') && title.textContent === 'Центр развития') {
      const readyButton = content.querySelector('#unlock-business-center');
      if (unlockReady() && !readyButton) renderLocked();
    }
  });

  updateNavButton();
}
