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
      { label: 'Низкий', impact: { ads: 1.6, product: .3 } },
      { label: 'Средний', impact: { ads: .8, capacity: .5 } },
      { label: 'Высокий', impact: { capacity: 1.5, product: .4 } }
    ]
  },
  competition: {
    title: 'Конкуренция',
    values: [
      { label: 'Слабая', impact: { ads: .3, product: .2 } },
      { label: 'Средняя', impact: { ads: .8, product: .7 } },
      { label: 'Сильная', impact: { ads: 1.2, product: 1.5 } }
    ]
  },
  load: {
    title: 'Нагрузка',
    values: [
      { label: 'Низкая', impact: { capacity: .3, service: .2 } },
      { label: 'Средняя', impact: { capacity: 1.0, service: .5 } },
      { label: 'Высокая', impact: { capacity: 1.8, service: .6 } }
    ]
  },
  clients: {
    title: 'Клиенты',
    values: [
      { label: 'Обычные', impact: { service: .5, product: .3 } },
      { label: 'Требовательные', impact: { service: 1.3, product: 1.0 } },
      { label: 'Корпоративные', impact: { service: 1.7, product: 1.4 } }
    ]
  }
};

export function bindCompanyBusinessCenter(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  const gameShell = document.querySelector('.game-shell');
  if (!panel || !title || !content || !gameShell) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');
  let currentBusiness = null;
  let session = null;
  let previousTaskMarker = 'false';

  const style = document.createElement('style');
  style.textContent = `
.company-business-entry{position:absolute;left:18px;top:50%;transform:translateY(-50%);z-index:5;width:92px;padding:11px 8px;border:1px solid rgba(255,255,255,.12);border-radius:16px;background:rgba(12,22,37,.88);color:#fff;backdrop-filter:blur(14px);cursor:pointer;text-align:center;font-weight:800}.company-business-entry.hidden{display:none}.company-business-entry span{display:block;font-size:28px;margin-bottom:4px}.company-business-entry small{display:block;color:#9db2c9;font-size:10px;line-height:1.2}.company-business-entry.locked{opacity:.72}.business-center-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.business-center-summary>div{padding:12px;border-radius:13px;background:#172a44;text-align:center}.business-center-summary b{display:block;font-size:17px}.business-section-title{margin:18px 0 8px;color:#9db2c9;font-size:11px;font-weight:900;letter-spacing:.08em}.business-stage-list{display:grid;gap:8px}.business-stage{padding:12px;border-radius:13px;background:#132238;border:1px solid rgba(255,255,255,.07)}.business-stage-head{display:flex;justify-content:space-between;gap:10px;align-items:center}.business-stage small{color:#9db2c9}.business-stage button,.business-center-back{border:0;border-radius:9px;padding:8px 10px;background:#3c76dc;color:#fff;font-weight:800;cursor:pointer}.business-center-back{margin-top:12px;background:#263a55}.business-market{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.business-market div{display:flex;justify-content:space-between;gap:8px;padding:10px;border-radius:11px;background:#172a44}.business-market b{font-size:12px}.business-points{display:grid;gap:8px}.business-point{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:11px;border-radius:12px;background:#132238}.business-point-controls{display:flex;align-items:center;gap:7px}.business-point-controls button{width:30px;height:30px;border:0;border-radius:8px;background:#263a55;color:#fff;font-weight:900;cursor:pointer}.business-point-controls b{min-width:18px;text-align:center}.business-budget{display:flex;justify-content:space-between;margin:12px 0;padding:12px;border-radius:12px;background:#172a44}.business-result-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.business-result-grid div{padding:11px;border-radius:11px;background:#172a44;display:flex;justify-content:space-between}.business-result-score{text-align:center;padding:20px;border-radius:16px;background:#172a44;margin-bottom:12px}.business-result-score strong{display:block;font-size:34px}.company-business-subsection{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.07)}
@media(max-width:640px){.company-business-entry{left:10px;top:76px;transform:none;width:78px;padding:8px 5px}.company-business-entry span{font-size:22px}.business-market,.business-result-grid{grid-template-columns:1fr}}
`;
  document.head.appendChild(style);

  const entry = document.createElement('button');
  entry.className = 'company-business-entry hidden locked';
  gameShell.appendChild(entry);

  const businessState = id => state.companyBusinesses?.[id] || { level: 0, efficiencies: [0, 0, 0], incomes: [0, 0, 0] };
  const unlocked = () => Boolean(state.companyBusinessCenterUnlocked);
  const unlockReady = () => state.stage === 'company' && state.departments.engineering >= 3 && state.departments.sales >= 3 && state.departments.operations >= 3 && state.companyNetIncomePerSecond >= UNLOCK_PROFIT;

  function updateEntry() {
    const company = state.stage === 'company';
    entry.classList.toggle('hidden', !company);
    entry.classList.toggle('locked', !unlocked());
    entry.innerHTML = unlocked()
      ? '<span>📡</span>Центр<small>Развитие бизнеса</small>'
      : '<span>🔒</span>Центр<small>Нужно 3/3/3 · 6 000 ₽/с</small>';
  }

  function tryUnlock() {
    if (!state.companyBusinessCenterUnlocked && unlockReady()) {
      state.unlockCompanyBusinessCenter();
      window.dispatchEvent(new CustomEvent('company-business-center-unlocked'));
    }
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

  function openLocked() {
    title.textContent = 'Центр развития';
    content.innerHTML = `<div class="goal-hero"><span>🔒</span><div><small>Пока закрыто</small><h3>Развивай IT-компанию</h3></div></div><div class="goal-list">
      <div class="goal ${state.departments.engineering >= 3 ? 'done' : ''}">${state.departments.engineering >= 3 ? '✅' : '⬜'} <span>Разработка Lv.3</span></div>
      <div class="goal ${state.departments.sales >= 3 ? 'done' : ''}">${state.departments.sales >= 3 ? '✅' : '⬜'} <span>Продажи Lv.3</span></div>
      <div class="goal ${state.departments.operations >= 3 ? 'done' : ''}">${state.departments.operations >= 3 ? '✅' : '⬜'} <span>Инфраструктура Lv.3</span></div>
      <div class="goal ${state.companyNetIncomePerSecond >= UNLOCK_PROFIT ? 'done' : ''}">${state.companyNetIncomePerSecond >= UNLOCK_PROFIT ? '✅' : '⬜'} <span>Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})</span></div>
    </div>`;
    panel.classList.remove('hidden');
  }

  function renderCenter() {
    if (!unlocked()) return openLocked();
    setMiniGameBusy(false);
    currentBusiness = null;
    session = null;
    title.textContent = 'Центр развития';
    content.innerHTML = `<div class="goal-hero"><span>📡</span><div><small>Собственный бизнес</small><h3>Создавай постоянный доход</h3></div></div>
      <div class="business-center-summary"><div><b>+${fmt(state.companyBusinessIncomePerSecond)} ₽/с</b><small>доход Центра</small></div><div><b>${BUSINESSES.reduce((sum,b)=>sum+businessState(b.id).level,0)}/12</b><small>этапов развития</small></div></div>
      <div class="card-list">${BUSINESSES.map(business => {
        const data = businessState(business.id);
        const level = data.level;
        const nextCost = level < 3 ? business.costs[level] : 0;
        return `<div class="item-card"><div class="item-main"><div class="item-icon">${business.icon}</div><div><strong>${business.name}</strong><small>${level ? `${STAGES[level-1]} · +${fmt(data.incomes.reduce((a,v)=>a+v,0))} ₽/с` : 'Не запущено'}</small></div></div><div class="item-actions"><b>${level < 3 ? `${fmt(nextCost)} ₽` : 'MAX'}</b><button data-business="${business.id}">${level ? 'Открыть' : 'Запустить'}</button></div></div>`;
      }).join('')}</div>`;
    content.querySelectorAll('[data-business]').forEach(button => button.onclick = () => renderBusiness(button.dataset.business));
    panel.classList.remove('hidden');
  }

  function renderBusiness(id) {
    const business = BUSINESSES.find(item => item.id === id);
    if (!business) return;
    setMiniGameBusy(false);
    currentBusiness = business;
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
        return `<div class="business-stage"><div class="business-stage-head"><div><strong>${index+1}. ${stageName}</strong><small>${completed ? `Лучший результат ${efficiency}% · +${fmt(data.incomes[index] || 0)} ₽/с` : next ? `До ${fmt(business.income[index])} ₽/с` : 'Сначала предыдущий этап'}</small></div>${completed ? `<button data-play-stage="${index}" data-optimize="true" ${state.money < optimizeCost ? 'disabled' : ''}>${fmt(optimizeCost)} ₽</button>` : next ? `<button data-play-stage="${index}" ${state.money < launchCost ? 'disabled' : ''}>${fmt(launchCost)} ₽</button>` : '🔒'}</div></div>`;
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
      return { key, title: group.title, label: value.label };
    });
    if (stageIndex === 1) Object.keys(needs).forEach(key => { needs[key] *= 1.05; });
    if (stageIndex === 2) Object.keys(needs).forEach(key => { needs[key] *= 1.12; });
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
    return Object.values(session.allocation).reduce((sum,value)=>sum+value,0);
  }

  function renderMiniGame() {
    const { business, stageIndex, scenario } = session;
    title.textContent = `${business.name} · ${STAGES[stageIndex]}`;
    content.innerHTML = `<div class="goal-hero"><span>${business.icon}</span><div><small>${STAGES[stageIndex]}</small><h3>Распредели ресурсы</h3></div></div>
      <div class="business-market">${scenario.visible.map(item=>`<div><span>${item.title}</span><b>${item.label}</b></div>`).join('')}</div>
      <div class="business-budget"><span>Очки управления</span><b><span id="business-points-left">${POINTS-allocated()}</span> / ${POINTS}</b></div>
      <div class="business-points">${ALLOCATION.map(([key,icon,label])=>`<div class="business-point"><span>${icon} ${label}</span><div class="business-point-controls"><button data-point-minus="${key}">−</button><b data-point-value="${key}">${session.allocation[key]}</b><button data-point-plus="${key}">+</button></div></div>`).join('')}</div>
      <button class="primary big" id="business-submit" ${allocated() !== POINTS || state.money < session.cost ? 'disabled' : ''}>Запустить · ${fmt(session.cost)} ₽</button>
      <button class="business-center-back" id="business-cancel">← Назад</button>`;

    const refresh = () => {
      content.querySelector('#business-points-left').textContent = String(POINTS - allocated());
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
    const coverage = {};
    let weighted = 0;
    let penalty = 0;
    ALLOCATION.forEach(([key]) => {
      coverage[key] = Math.min(1.05, allocation[key] * multipliers[key] / scenario.needs[key]);
      weighted += coverage[key] * business.weights[key];
      if (coverage[key] < .35 && business.weights[key] >= .23) penalty += .12;
    });
    const jitter = Math.random() * .04 - .02;
    const efficiency = Math.round(Math.max(.20, Math.min(1, weighted - penalty + jitter)) * 100);
    return { efficiency, coverage };
  }

  function grade(value) {
    if (value >= .9) return 'Отлично';
    if (value >= .7) return 'Хорошо';
    if (value >= .5) return 'Слабо';
    return 'Провал';
  }

  function finishSession() {
    if (!session || allocated() !== POINTS || state.money < session.cost) return;
    const result = scoreSession();
    if (!state.spendMoney(session.cost)) return;
    const maxIncome = session.business.income[session.stageIndex];
    const newIncome = Math.round(maxIncome * result.efficiency / 100);
    const saved = state.saveCompanyBusinessResult(session.business.id, session.stageIndex, result.efficiency, newIncome, !session.optimize);
    renderResult(result, newIncome, saved);
  }

  function renderResult(result, newIncome, saved) {
    const { business, stageIndex } = session;
    const oldBest = businessState(business.id).efficiencies[stageIndex] || 0;
    const improved = saved && oldBest === result.efficiency;
    title.textContent = 'Результат';
    content.innerHTML = `<div class="business-result-score"><small>Эффективность</small><strong>${result.efficiency}%</strong><span>${result.efficiency >= 90 ? 'Отлично' : result.efficiency >= 75 ? 'Успешно' : result.efficiency >= 55 ? 'Средне' : 'Слабо'}</span></div>
      <div class="business-result-grid">${ALLOCATION.map(([key,,label])=>`<div><span>${label}</span><b>${grade(result.coverage[key])}</b></div>`).join('')}</div>
      <div class="goal ${improved ? 'done' : ''}">${improved ? '✅' : '↩️'} <span>${improved ? `Новый доход +${fmt(newIncome)} ₽/с` : 'Лучший прошлый результат сохранён'}</span></div>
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

  entry.onclick = () => {
    if (panel.dataset.companyTaskActive === 'true') return;
    unlocked() ? renderCenter() : openLocked();
  };

  window.addEventListener('company-business-center-open', renderCenter);
  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    const nav = event.target.closest?.('.bottom-nav button');
    if (nav) setTimeout(injectSubsections, 0);
    if (event.target.closest?.('#close-panel') && panel.dataset.companyBusinessActive === 'true') setMiniGameBusy(false);
  }, true);

  state.addEventListener('change', () => {
    tryUnlock();
    updateEntry();
    injectSubsections();
    if (session && panel.dataset.companyBusinessActive === 'true') {
      const submit = content.querySelector('#business-submit');
      if (submit) submit.disabled = allocated() !== POINTS || state.money < session.cost;
    }
  });

  window.addEventListener('stage-change', event => {
    if (event.detail !== 'company') setMiniGameBusy(false);
    updateEntry();
  });

  tryUnlock();
  updateEntry();
}
