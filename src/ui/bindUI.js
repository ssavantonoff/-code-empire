const FREELANCER_PROJECTS = [
  { id: 'bug', name: 'Исправить баг', duration: 5000, reward: 300, rep: 1, unlock: 0, icon: '🐛' },
  { id: 'landing', name: 'Лендинг для пиццерии', duration: 10000, reward: 500, rep: 2, unlock: 1, icon: '🍕' },
  { id: 'card', name: 'Сайт-визитка', duration: 15000, reward: 800, rep: 3, unlock: 2, icon: '🌐' },
  { id: 'corporate', name: 'Корпоративный сайт', duration: 25000, reward: 1500, rep: 5, unlock: 5, icon: '🏢' },
  { id: 'shop', name: 'Интернет-магазин', duration: 40000, reward: 3000, rep: 8, unlock: 8, icon: '🛒' }
];

const STUDIO_PROJECTS = [
  { id: 'small-business', name: 'Сайт для малого бизнеса', duration: 20000, reward: 8000, rep: 8, icon: '🏪' },
  { id: 'studio-shop', name: 'Интернет-магазин', duration: 30000, reward: 15000, rep: 12, icon: '🛒' },
  { id: 'company-service', name: 'Сервис для компании', duration: 45000, reward: 25000, rep: 18, icon: '⚙️' },
  { id: 'enterprise-system', name: 'Корпоративная система', duration: 60000, reward: 40000, rep: 25, icon: '🏢' }
];

const FREELANCER_UPGRADES = [
  { id: 'laptop2', icon: '💻', name: 'Подержанный ноутбук', price: 1500, text: '+25% скорости', effect: s => s.speedMultiplier *= 1.25 },
  { id: 'dev1', icon: '⚡', name: 'Навык разработки', price: 1000, text: '+10% скорости', effect: s => s.speedMultiplier *= 1.10 },
  { id: 'experience1', icon: '🧠', name: 'Опыт', price: 1500, text: '+10% награды', effect: s => s.rewardMultiplier *= 1.10 },
  { id: 'monitor', icon: '🖥️', name: 'Второй монитор', price: 2500, text: '+15% скорости', effect: s => s.speedMultiplier *= 1.15 },
  { id: 'automation', icon: '🤖', name: 'Автоматизация', price: 7500, text: '+50 ₽/сек, пока нет активного заказа', effect: s => s.automation = true }
];

const STUDIO_UPGRADES = [
  { id: 'studio-crm', icon: '📊', name: 'CRM для клиентов', price: 20000, text: '+10% к награде за контракты', effect: s => s.rewardMultiplier *= 1.10 },
  { id: 'studio-ads', icon: '📣', name: 'Реклама студии', price: 30000, text: '+200 ₽/сек пассивного дохода', effect: s => s.studioIncomePerSecond += 200 },
  { id: 'studio-processes', icon: '⚙️', name: 'Процессы разработки', price: 45000, text: '+15% к скорости контрактов', effect: s => s.speedMultiplier *= 1.15 },
  { id: 'studio-cloud', icon: '☁️', name: 'Облачные серверы', price: 60000, text: '+300 ₽/сек пассивного дохода', effect: s => s.studioIncomePerSecond += 300 },
  { id: 'studio-sales', icon: '🤖', name: 'Автоматизация отдела продаж', price: 100000, text: '+500 ₽/сек пассивного дохода', effect: s => s.studioIncomePerSecond += 500 }
];

const STAFF = [
  { role: 'junior', icon: '👨‍💻', name: 'Junior-разработчик', basePrice: 10000, income: 100, unlockRep: 0, text: '+100 ₽/сек' },
  { role: 'middle', icon: '🧑‍💻', name: 'Middle-разработчик', basePrice: 35000, income: 300, unlockRep: 80, text: '+300 ₽/сек' },
  { role: 'marketer', icon: '📣', name: 'Маркетолог', basePrice: 70000, income: 400, unlockRep: 120, text: '+400 ₽/сек' },
  { role: 'senior', icon: '🧠', name: 'Senior-разработчик', basePrice: 80000, income: 600, speedBonus: .05, unlockRep: 150, text: '+600 ₽/сек и +5% скорости' },
  { role: 'pm', icon: '📋', name: 'Project Manager', basePrice: 90000, income: 100, rewardBonus: .05, unlockRep: 180, text: '+100 ₽/сек и +5% награды' }
];

const STUDIO_PRICE = 15000;
const STARTUP_PRICE = 300000;
const SEVERANCE_RATE = .25;

export function bindUI(state) {
  const $ = s => document.querySelector(s);
  const money = $('#money');
  const rep = $('#reputation');
  const income = $('#income');
  const progress = $('#project-progress');
  const projectName = $('#project-name');
  const projectPercent = $('#project-percent');
  const projectMeta = $('#project-meta');
  const projectCard = $('#project-card');
  const idleBadge = $('#idle-badge');
  const panel = $('#panel');
  const panelTitle = $('#panel-title');
  const panelContent = $('#panel-content');
  const goalsShort = $('#goals-short');

  let running = false;
  let clickBoost = 0;
  let activeTab = 'office';
  let passiveCarry = 0;

  const fmt = n => Math.round(n).toLocaleString('ru-RU');
  const unlocked = p => state.completedProjects >= (p.unlock ?? 0);
  const currentProjects = () => state.stage === 'freelancer' ? FREELANCER_PROJECTS : STUDIO_PROJECTS;

  const freelancerGoals = () => [
    { ok: state.completedProjects >= 10, text: `Выполнить 10 проектов (${Math.min(state.completedProjects, 10)}/10)` },
    { ok: state.automation, text: 'Настроить автоматизацию' },
    { ok: state.money >= STUDIO_PRICE, text: `Накопить ${fmt(STUDIO_PRICE)} ₽ (${fmt(state.money)}/${fmt(STUDIO_PRICE)})` }
  ];

  const studioGoals = () => [
    { ok: state.juniors >= 3, text: `Нанять 3 Junior-разработчиков (${state.juniors}/3)` },
    { ok: state.reputation >= 250, text: `Получить 250 репутации (${state.reputation}/250)` },
    { ok: state.money >= 500000, text: `Накопить 500 000 ₽ (${fmt(state.money)}/500 000)` },
    { ok: state.purchases.has('studio-sales'), text: 'Автоматизировать отдел продаж' }
  ];

  const goals = () => state.stage === 'freelancer' ? freelancerGoals() : studioGoals();

  function renderHud() {
    money.textContent = `💰 ${fmt(state.money)} ₽`;
    rep.textContent = `⭐ ${state.reputation}`;
    const currentGoals = goals();
    goalsShort.textContent = `${currentGoals.filter(g => g.ok).length}/${currentGoals.length}`;
    income.classList.toggle('hidden', state.stage === 'freelancer');
    income.textContent = `💵 +${fmt(state.totalStudioIncomePerSecond ?? state.teamIncomePerSecond)} ₽/сек`;
    idleBadge.classList.toggle('hidden', !(state.stage === 'freelancer' && state.automation && !running));
    document.querySelectorAll('.stage-only').forEach(x => x.classList.toggle('hidden', state.stage === 'freelancer'));
  }

  const card = html => `<div class="item-card">${html}</div>`;

  function renderUpgradeList(upgrades, intro, studio = false) {
    const hero = studio ? '<div class="goal-hero"><span>🏢</span><div><small>Развитие студии</small><h3>Строй бизнес, а не только команду</h3></div></div>' : '';
    panelContent.innerHTML = `${hero}<p class="panel-note">${intro}</p><div class="card-list">${upgrades.map(u => {
      const bought = state.purchases.has(u.id);
      return card(`<div class="item-main"><div class="item-icon">${u.icon}</div><div><strong>${u.name}</strong><small>${u.text}</small></div></div><div class="item-actions"><b>${bought ? 'Куплено' : fmt(u.price) + ' ₽'}</b><button data-upgrade="${u.id}" ${(bought || state.money < u.price) ? 'disabled' : ''}>${bought ? '✓' : 'Купить'}</button></div>`);
    }).join('')}</div>`;

    panelContent.querySelectorAll('[data-upgrade]').forEach(button => {
      button.onclick = () => {
        const upgrade = upgrades.find(u => u.id === button.dataset.upgrade);
        if (upgrade && state.buy(upgrade.id, upgrade.price, upgrade.effect)) {
          window.dispatchEvent(new CustomEvent('office-upgrade', { detail: upgrade.id }));
          renderHud();
          renderPanel('growth');
        }
      };
    });
  }

  function renderTeam() {
    panelTitle.textContent = 'Команда';
    const full = state.employeeCount >= state.employeeLimit;
    panelContent.innerHTML = `
      <div class="team-summary"><span>👥 Сотрудники: <b>${state.employeeCount}/${state.employeeLimit}</b></span><span>💵 Команда: <b>+${fmt(state.teamIncomePerSecond)} ₽/сек</b></span></div>
      ${full ? '<p class="panel-note team-limit-note">В маленькой студии все 6 рабочих мест заняты. Освободи место увольнением или меняй состав позже через расширение офиса.</p>' : '<p class="panel-note">У офиса 6 рабочих мест. Выбирай состав команды — места ограничены.</p>'}
      <div class="card-list">${STAFF.map(member => {
        const count = state.staff[member.role] ?? 0;
        const hirePrice = Math.round(member.basePrice * Math.pow(1.35, count));
        const lastHirePrice = count > 0 ? Math.round(member.basePrice * Math.pow(1.35, count - 1)) : 0;
        const severance = Math.max(1, Math.round(lastHirePrice * SEVERANCE_RATE));
        const locked = state.reputation < member.unlockRep;
        const hireDisabled = full || locked || state.money < hirePrice;
        const fireDisabled = count <= 0 || state.money < severance;
        return card(`<div class="item-main"><div class="item-icon">${member.icon}</div><div><strong>${member.name}${count ? ` ×${count}` : ''}</strong><small>${member.text}${member.unlockRep ? ` · нужно ${member.unlockRep} ⭐` : ''}</small>${count ? `<small>Выходное пособие при увольнении: ${fmt(severance)} ₽</small>` : ''}</div></div><div class="item-actions"><b>${locked ? 'Закрыто' : fmt(hirePrice) + ' ₽'}</b><button data-hire-role="${member.role}" ${hireDisabled ? 'disabled' : ''}>${full ? 'Нет мест' : locked ? '🔒' : 'Нанять'}</button>${count ? `<button class="danger-action" data-fire-role="${member.role}" ${fireDisabled ? 'disabled' : ''}>Уволить</button>` : ''}</div>`);
      }).join('')}</div>`;

    panelContent.querySelectorAll('[data-hire-role]').forEach(button => {
      button.onclick = () => {
        const member = STAFF.find(x => x.role === button.dataset.hireRole);
        if (!member) return;
        const count = state.staff[member.role] ?? 0;
        const price = Math.round(member.basePrice * Math.pow(1.35, count));
        if (state.hireEmployee({ ...member, price })) {
          window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
          renderHud();
          renderTeam();
        }
      };
    });

    panelContent.querySelectorAll('[data-fire-role]').forEach(button => {
      button.onclick = () => {
        const member = STAFF.find(x => x.role === button.dataset.fireRole);
        if (!member) return;
        const count = state.staff[member.role] ?? 0;
        if (count <= 0) return;
        const lastHirePrice = Math.round(member.basePrice * Math.pow(1.35, count - 1));
        const severance = Math.max(1, Math.round(lastHirePrice * SEVERANCE_RATE));
        if (state.fireEmployee({ ...member, severance })) {
          window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
          renderHud();
          renderTeam();
        }
      };
    });
  }

  function renderPanel(tab) {
    activeTab = tab;
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

    if (tab === 'work') {
      panelTitle.textContent = state.stage === 'freelancer' ? 'Работа' : 'Контракты студии';
      if (running) {
        panelContent.innerHTML = '<div class="goal-hero"><span>💻</span><div><small>Проект уже выполняется</small><h3>Сначала заверши текущий заказ</h3></div></div><p class="panel-note">Нажимай на любой ноутбук в офисе, чтобы ускорять текущий проект.</p>';
        return;
      }

      const projects = currentProjects();
      const intro = state.stage === 'freelancer'
        ? 'Начни с простых задач. Новые заказы открываются по мере выполненных проектов.'
        : 'Студия берёт более крупные контракты. Выбери следующий проект для команды.';

      panelContent.innerHTML = `<p class="panel-note">${intro}</p><div class="card-list">${projects.map(p => card(`<div class="item-main"><div class="item-icon">${p.icon}</div><div><strong>${p.name}</strong><small>${p.duration / 1000} сек · +${p.rep} ⭐ ${p.unlock ? `· нужно ${p.unlock} проектов` : ''}</small></div></div><div class="item-actions"><b>${fmt(p.reward)} ₽</b><button data-project="${p.id}" ${!unlocked(p) ? 'disabled' : ''}>${unlocked(p) ? 'Взять' : '🔒'}</button></div>`)).join('')}</div>`;

      panelContent.querySelectorAll('[data-project]').forEach(button => {
        button.onclick = () => {
          const project = projects.find(x => x.id === button.dataset.project);
          if (!project) return;
          closePanel();
          beginProject(project);
        };
      });
    }
    else if (tab === 'growth') {
      panelTitle.textContent = 'Развитие';
      if (state.stage === 'freelancer') renderUpgradeList(FREELANCER_UPGRADES, 'Улучшай личную эффективность и подготовься к открытию студии.');
      else renderUpgradeList(STUDIO_UPGRADES, 'Инвестируй в инфраструктуру. Одни улучшения усиливают контракты, другие создают постоянный пассивный доход.', true);
    }
    else if (tab === 'team') {
      renderTeam();
    }
    else if (tab === 'goals') {
      panelTitle.textContent = 'Цель главы';
      const currentGoals = goals();
      const ready = currentGoals.every(g => g.ok);

      if (state.stage === 'freelancer') {
        panelContent.innerHTML = `<div class="goal-hero"><span>🏢</span><div><small>Следующий этап</small><h3>Открыть студию</h3></div></div><div class="goal-list">${currentGoals.map(g => `<div class="goal ${g.ok ? 'done' : ''}">${g.ok ? '✅' : '⬜'} <span>${g.text}</span></div>`).join('')}</div>${card(`<div class="item-main"><div class="item-icon">🔑</div><div><strong>Открытие студии</strong><small>Аренда офиса, мебель и запуск бизнеса.</small></div></div><div class="item-actions"><b>${fmt(STUDIO_PRICE)} ₽</b><button id="open-studio" ${ready ? '' : 'disabled'}>Открыть</button></div>`)}<p class="panel-note">${ready ? `Все условия выполнены. Открытие студии спишет ${fmt(STUDIO_PRICE)} ₽.` : 'Выполни все условия для перехода дальше.'}</p>`;
        const btn = $('#open-studio');
        if (btn && ready) btn.onclick = () => {
          if (state.openStudio(STUDIO_PRICE)) {
            closePanel();
            window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' }));
            window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
            renderHud();
          }
        };
      } else {
        const canFund = ready && state.money >= STARTUP_PRICE && !state.startupFunded;
        panelContent.innerHTML = `<div class="goal-hero"><span>🚀</span><div><small>Следующий этап</small><h3>Создать стартап</h3></div></div><div class="goal-list">${currentGoals.map(g => `<div class="goal ${g.ok ? 'done' : ''}">${g.ok ? '✅' : '⬜'} <span>${g.text}</span></div>`).join('')}</div>${card(`<div class="item-main"><div class="item-icon">💸</div><div><strong>Инвестиция в стартап</strong><small>После выполнения условий вложи 300 000 ₽ в переход к следующей главе.</small></div></div><div class="item-actions"><b>${state.startupFunded ? 'Оплачено' : fmt(STARTUP_PRICE) + ' ₽'}</b><button id="fund-startup" ${canFund ? '' : 'disabled'}>${state.startupFunded ? '✓' : 'Создать'}</button></div>`)}<p class="panel-note">${state.startupFunded ? 'Стартап профинансирован. Глава 3 будет следующим этапом разработки.' : ready ? 'Все требования выполнены. Теперь оплати создание стартапа.' : 'Развей студию и выполни все условия для перехода дальше.'}</p>`;
        const fund = $('#fund-startup');
        if (fund && canFund) fund.onclick = () => {
          if (state.fundStartup(STARTUP_PRICE)) {
            renderHud();
            renderPanel('goals');
          }
        };
      }
    }
  }

  function openPanel(tab) {
    panel.classList.remove('hidden');
    renderPanel(tab);
  }

  function closePanel() {
    panel.classList.add('hidden');
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === 'office'));
    activeTab = 'office';
  }

  function beginProject(project) {
    if (running) return;
    running = true;
    clickBoost = 0;
    projectCard.classList.remove('hidden');
    idleBadge.classList.add('hidden');
    projectName.textContent = project.name;
    projectMeta.textContent = `${fmt(project.reward)} ₽ · +${project.rep} ⭐`;
    progress.style.width = '0%';
    projectPercent.textContent = '0%';

    const duration = project.duration / state.speedMultiplier;
    const startedAt = performance.now();
    const frame = now => {
      const value = Math.min(1, (now - startedAt + clickBoost) / duration);
      progress.style.width = `${value * 100}%`;
      projectPercent.textContent = `${Math.floor(value * 100)}%`;
      if (value < 1) {
        requestAnimationFrame(frame);
        return;
      }

      const earned = Math.round(project.reward * state.rewardMultiplier);
      state.completeProject(project.reward, project.rep);
      running = false;
      projectPercent.textContent = '100%';
      projectName.textContent = `✅ ${project.name}`;
      projectMeta.textContent = `+${fmt(earned)} ₽ · +${project.rep} ⭐`;
      window.dispatchEvent(new CustomEvent('project-complete'));
      renderHud();

      if (!panel.classList.contains('hidden') && activeTab === 'work') {
        renderPanel('work');
      }

      setTimeout(() => projectCard.classList.add('hidden'), 1100);
    };
    requestAnimationFrame(frame);
  }

  function resetStaff() {
    state.staff = { junior: 0, middle: 0, senior: 0, pm: 0, marketer: 0 };
    state.juniors = 0;
    state.teamIncomePerSecond = 0;
  }

  function ensureDevPanel() {
    let dev = document.querySelector('#dev-panel');
    if (dev) return dev;
    dev = document.createElement('div');
    dev.id = 'dev-panel';
    dev.style.cssText = 'position:fixed;right:16px;top:76px;z-index:9999;width:260px;padding:14px;border-radius:16px;background:rgba(15,18,28,.96);color:white;box-shadow:0 16px 50px rgba(0,0,0,.35);font-family:inherit;display:none;border:1px solid rgba(255,255,255,.12)';
    dev.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><strong>🧪 DEV-панель</strong><small style="opacity:.65">D — закрыть</small></div><div style="display:grid;gap:8px"><button data-dev="money">+100 000 ₽</button><button data-dev="rep">+100 репутации</button><button data-dev="studio">Открыть студию бесплатно</button><button data-dev="juniors">Добавить 3 Junior</button><button data-dev="freelancer">Вернуться к фрилансеру</button><button data-dev="reset">Сбросить тестовый прогресс</button></div>';
    dev.querySelectorAll('button').forEach(button => button.style.cssText = 'padding:10px 12px;border:0;border-radius:10px;cursor:pointer;font:inherit;font-weight:700');
    dev.addEventListener('click', event => {
      const action = event.target?.dataset?.dev;
      if (!action) return;
      if (action === 'money') state.addMoney(100000);
      else if (action === 'rep') { state.reputation += 100; state.emitChange(); }
      else if (action === 'studio' && state.stage === 'freelancer') { state.openStudio(); window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' })); }
      else if (action === 'juniors') {
        if (state.stage === 'freelancer') { state.openStudio(); window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' })); }
        while (state.staff.junior < 3 && state.employeeCount < state.employeeLimit) {
          state.staff.junior += 1;
          state.teamIncomePerSecond += 100;
        }
        state.juniors = state.staff.junior;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
      }
      else if (action === 'freelancer') {
        state.stage = 'freelancer';
        resetStaff();
        state.studioIncomePerSecond = 0;
        state.startupFunded = false;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('stage-change', { detail: 'freelancer' }));
        window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
      }
      else if (action === 'reset') {
        state.money = 0;
        state.reputation = 0;
        state.completedProjects = 0;
        state.speedMultiplier = 1;
        state.rewardMultiplier = 1;
        state.automation = false;
        state.purchases.clear();
        state.stage = 'freelancer';
        resetStaff();
        state.studioIncomePerSecond = 0;
        state.startupFunded = false;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('stage-change', { detail: 'freelancer' }));
        window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
        closePanel();
      }
      renderHud();
      if (!panel.classList.contains('hidden') && activeTab !== 'office') renderPanel(activeTab);
    });
    document.body.appendChild(dev);
    return dev;
  }

  window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'd' || event.repeat) return;
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    const dev = ensureDevPanel();
    dev.style.display = dev.style.display === 'none' ? 'block' : 'none';
  });

  window.addEventListener('laptop-click', () => {
    if (running) {
      clickBoost += 300;
      window.dispatchEvent(new CustomEvent('laptop-feedback'));
    }
  });

  state.addEventListener('change', renderHud);

  document.querySelectorAll('.bottom-nav button').forEach(button => {
    button.onclick = () => button.dataset.tab === 'office' ? closePanel() : openPanel(button.dataset.tab);
  });

  $('#close-panel').onclick = closePanel;
  $('#goals-button').onclick = () => openPanel('goals');

  setInterval(() => {
    let rate = 0;
    if (state.stage === 'freelancer' && state.automation && !running) rate = 50;
    if (state.stage === 'studio') rate = state.totalStudioIncomePerSecond;
    if (rate <= 0) return;
    passiveCarry += rate / 4;
    if (passiveCarry >= 1) {
      const whole = Math.floor(passiveCarry);
      passiveCarry -= whole;
      state.addMoney(whole);
    }
  }, 250);

  renderHud();
}
