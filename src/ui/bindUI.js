const FREELANCER_PROJECTS = [
  { id: 'bug', name: 'Исправить баг', duration: 5000, reward: 300, rep: 1, unlock: 0, icon: '🐛' },
  { id: 'landing', name: 'Лендинг для пиццерии', duration: 10000, reward: 500, rep: 2, unlock: 0, icon: '🍕' },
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

const UPGRADES = [
  { id: 'laptop2', icon: '💻', name: 'Подержанный ноутбук', price: 1500, text: '+25% скорости', effect: s => s.speedMultiplier *= 1.25 },
  { id: 'dev1', icon: '⚡', name: 'Навык разработки', price: 1000, text: '+10% скорости', effect: s => s.speedMultiplier *= 1.10 },
  { id: 'experience1', icon: '🧠', name: 'Опыт', price: 1500, text: '+10% награды', effect: s => s.rewardMultiplier *= 1.10 },
  { id: 'monitor', icon: '🖥️', name: 'Второй монитор', price: 2500, text: '+15% скорости', effect: s => s.speedMultiplier *= 1.15 },
  { id: 'automation', icon: '🤖', name: 'Автоматизация', price: 7500, text: '+50 ₽/сек, пока нет активного заказа', effect: s => s.automation = true }
];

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
  let idleCarry = 0;

  const fmt = n => Math.round(n).toLocaleString('ru-RU');
  const unlocked = p => state.completedProjects >= (p.unlock ?? 0);
  const currentProjects = () => state.stage === 'freelancer' ? FREELANCER_PROJECTS : STUDIO_PROJECTS;

  const freelancerGoals = () => [
    { ok: state.completedProjects >= 10, text: `Выполнить 10 проектов (${Math.min(state.completedProjects, 10)}/10)` },
    { ok: state.automation, text: 'Настроить автоматизацию' },
    { ok: state.money >= 15000, text: `Накопить 15 000 ₽ (${fmt(state.money)}/15 000)` }
  ];

  const studioGoals = () => [
    { ok: state.juniors >= 3, text: `Нанять 3 Junior-разработчиков (${state.juniors}/3)` },
    { ok: state.reputation >= 100, text: `Получить 100 репутации (${state.reputation}/100)` },
    { ok: state.money >= 150000, text: `Накопить 150 000 ₽ (${fmt(state.money)}/150 000)` }
  ];

  const goals = () => state.stage === 'freelancer' ? freelancerGoals() : studioGoals();

  function render() {
    money.textContent = `💰 ${fmt(state.money)} ₽`;
    rep.textContent = `⭐ ${state.reputation}`;
    goalsShort.textContent = `${goals().filter(g => g.ok).length}/3`;
    income.classList.toggle('hidden', state.stage === 'freelancer');
    income.textContent = `💵 +${fmt(state.teamIncomePerSecond)} ₽/сек`;
    idleBadge.classList.toggle('hidden', !(state.stage === 'freelancer' && state.automation && !running));
    document.querySelectorAll('.stage-only').forEach(x => x.classList.toggle('hidden', state.stage === 'freelancer'));

    if (!panel.classList.contains('hidden')) {
      renderPanel(activeTab);
    }
  }

  const card = html => `<div class="item-card">${html}</div>`;

  function renderPanel(tab) {
    activeTab = tab;
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

    if (tab === 'work') {
      panelTitle.textContent = state.stage === 'freelancer' ? 'Работа' : 'Контракты студии';

      if (running) {
        panelContent.innerHTML = `
          <div class="goal-hero"><span>💻</span><div><small>Проект уже выполняется</small><h3>Сначала заверши текущий заказ</h3></div></div>
          <p class="panel-note">Прогресс текущего проекта отображается над нижним меню. Нажимай на ноутбук, чтобы ускорить работу.</p>
        `;
        return;
      }

      const projects = currentProjects();
      const intro = state.stage === 'freelancer'
        ? 'Выбери заказ. Во время работы нажимай на ноутбук, чтобы ускоряться.'
        : 'Студия берёт более крупные контракты. Выбери следующий проект для команды.';

      panelContent.innerHTML = `
        <p class="panel-note">${intro}</p>
        <div class="card-list">
          ${projects.map(p => card(`
            <div class="item-main">
              <div class="item-icon">${p.icon}</div>
              <div>
                <strong>${p.name}</strong>
                <small>${p.duration / 1000} сек · +${p.rep} ⭐ ${p.unlock ? `· нужно ${p.unlock} проектов` : ''}</small>
              </div>
            </div>
            <div class="item-actions">
              <b>${fmt(p.reward)} ₽</b>
              <button data-project="${p.id}" ${!unlocked(p) ? 'disabled' : ''}>${unlocked(p) ? 'Взять' : '🔒'}</button>
            </div>
          `)).join('')}
        </div>
      `;

      panelContent.querySelectorAll('[data-project]').forEach(b => {
        b.onclick = () => {
          const p = projects.find(x => x.id === b.dataset.project);
          closePanel();
          beginProject(p);
        };
      });
    }
    else if (tab === 'growth') {
      panelTitle.textContent = 'Развитие';
      panelContent.innerHTML = state.stage === 'freelancer'
        ? `<p class="panel-note">Улучшай личную эффективность и подготовься к открытию студии.</p><div class="card-list">${UPGRADES.map(u => {
            const bought = state.purchases.has(u.id);
            return card(`<div class="item-main"><div class="item-icon">${u.icon}</div><div><strong>${u.name}</strong><small>${u.text}</small></div></div><div class="item-actions"><b>${bought ? 'Куплено' : fmt(u.price) + ' ₽'}</b><button data-upgrade="${u.id}" ${(bought || state.money < u.price) ? 'disabled' : ''}>${bought ? '✓' : 'Купить'}</button></div>`);
          }).join('')}</div>`
        : `<div class="goal-hero"><span>🏢</span><div><small>Студия</small><h3>Первый настоящий офис</h3></div></div><p class="panel-note">Нанимай Junior-разработчиков, выполняй крупные контракты и наращивай доход студии.</p>`;

      panelContent.querySelectorAll('[data-upgrade]').forEach(b => b.onclick = () => {
        const u = UPGRADES.find(x => x.id === b.dataset.upgrade);
        if (state.buy(u.id, u.price, u.effect)) {
          window.dispatchEvent(new CustomEvent('office-upgrade', { detail: u.id }));
          render();
        }
      });
    }
    else if (tab === 'team') {
      panelTitle.textContent = 'Команда';
      const price = Math.round(10000 * Math.pow(1.5, state.juniors));
      panelContent.innerHTML = `<div class="team-summary"><span>👨‍💻 Junior: <b>${state.juniors}</b></span><span>💵 Команда: <b>+${fmt(state.teamIncomePerSecond)} ₽/сек</b></span></div>${card(`<div class="item-main"><div class="item-icon">👨‍💻</div><div><strong>Junior-разработчик</strong><small>Автоматически приносит +100 ₽/сек</small></div></div><div class="item-actions"><b>${fmt(price)} ₽</b><button id="hire-junior" ${state.money < price ? 'disabled' : ''}>Нанять</button></div>`)}`;
      const h = $('#hire-junior');
      if (h) h.onclick = () => {
        if (state.hireJunior(price)) {
          window.dispatchEvent(new CustomEvent('team-change', { detail: state.juniors }));
          render();
        }
      };
    }
    else if (tab === 'goals') {
      panelTitle.textContent = 'Цель главы';
      const ready = goals().every(g => g.ok);
      const next = state.stage === 'freelancer' ? 'Открыть студию' : 'Создать стартап';
      panelContent.innerHTML = `<div class="goal-hero"><span>${state.stage === 'freelancer' ? '🏢' : '🚀'}</span><div><small>Следующий этап</small><h3>${next}</h3></div></div><div class="goal-list">${goals().map(g => `<div class="goal ${g.ok ? 'done' : ''}">${g.ok ? '✅' : '⬜'} <span>${g.text}</span></div>`).join('')}</div>${ready && state.stage === 'freelancer' ? '<button class="primary big" id="open-studio">Открыть студию</button>' : ready ? '<p class="panel-note">Условия стартапа выполнены. Эта глава будет следующим этапом разработки.</p>' : '<p class="panel-note">Выполни все условия для перехода дальше.</p>'}`;
      const btn = $('#open-studio');
      if (btn) btn.onclick = () => {
        state.openStudio();
        closePanel();
        window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' }));
      };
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

  function beginProject(p) {
    if (running) return;

    running = true;
    clickBoost = 0;
    projectCard.classList.remove('hidden');
    idleBadge.classList.add('hidden');
    projectName.textContent = p.name;
    projectMeta.textContent = `${fmt(p.reward)} ₽ · +${p.rep} ⭐`;
    progress.style.width = '0%';
    projectPercent.textContent = '0%';

    const duration = p.duration / state.speedMultiplier;
    const startedAt = performance.now();

    const frame = now => {
      const value = Math.min(1, (now - startedAt + clickBoost) / duration);
      const pct = Math.floor(value * 100);
      progress.style.width = `${value * 100}%`;
      projectPercent.textContent = `${pct}%`;

      if (value < 1) {
        requestAnimationFrame(frame);
        return;
      }

      const earned = Math.round(p.reward * state.rewardMultiplier);
      state.completeProject(p.reward, p.rep);
      running = false;
      projectPercent.textContent = '100%';
      projectName.textContent = `✅ ${p.name}`;
      projectMeta.textContent = `+${fmt(earned)} ₽ · +${p.rep} ⭐`;
      window.dispatchEvent(new CustomEvent('project-complete'));

      setTimeout(() => {
        projectCard.classList.add('hidden');
        render();
      }, 1100);
    };

    requestAnimationFrame(frame);
  }

  function ensureDevPanel() {
    let dev = document.querySelector('#dev-panel');
    if (dev) return dev;

    dev = document.createElement('div');
    dev.id = 'dev-panel';
    dev.style.cssText = 'position:fixed;right:16px;top:76px;z-index:9999;width:260px;padding:14px;border-radius:16px;background:rgba(15,18,28,.96);color:white;box-shadow:0 16px 50px rgba(0,0,0,.35);font-family:inherit;display:none;border:1px solid rgba(255,255,255,.12)';
    dev.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <strong>🧪 DEV-панель</strong>
        <small style="opacity:.65">D — закрыть</small>
      </div>
      <div style="display:grid;gap:8px">
        <button data-dev="money">+100 000 ₽</button>
        <button data-dev="rep">+100 репутации</button>
        <button data-dev="studio">Открыть студию</button>
        <button data-dev="juniors">Нанять 3 Junior</button>
        <button data-dev="freelancer">Вернуться к фрилансеру</button>
        <button data-dev="reset">Сбросить тестовый прогресс</button>
      </div>
    `;

    dev.querySelectorAll('button').forEach(button => {
      button.style.cssText = 'padding:10px 12px;border:0;border-radius:10px;cursor:pointer;font:inherit;font-weight:700';
    });

    dev.addEventListener('click', event => {
      const action = event.target?.dataset?.dev;
      if (!action) return;

      if (action === 'money') {
        state.addMoney(100000);
      }
      else if (action === 'rep') {
        state.reputation += 100;
        state.emitChange();
      }
      else if (action === 'studio') {
        if (state.stage === 'freelancer') {
          state.openStudio();
          window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' }));
        }
      }
      else if (action === 'juniors') {
        if (state.stage === 'freelancer') {
          state.openStudio();
          window.dispatchEvent(new CustomEvent('stage-change', { detail: 'studio' }));
        }
        state.juniors = Math.max(state.juniors, 3);
        state.teamIncomePerSecond = state.juniors * 100;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('team-change', { detail: state.juniors }));
      }
      else if (action === 'freelancer') {
        state.stage = 'freelancer';
        state.juniors = 0;
        state.teamIncomePerSecond = 0;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('stage-change', { detail: 'freelancer' }));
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
        state.juniors = 0;
        state.teamIncomePerSecond = 0;
        state.emitChange();
        window.dispatchEvent(new CustomEvent('stage-change', { detail: 'freelancer' }));
        window.dispatchEvent(new CustomEvent('team-change', { detail: 0 }));
        closePanel();
      }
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

  state.addEventListener('change', render);

  document.querySelectorAll('.bottom-nav button').forEach(b => {
    b.onclick = () => b.dataset.tab === 'office' ? closePanel() : openPanel(b.dataset.tab);
  });

  $('#close-panel').onclick = closePanel;
  $('#goals-button').onclick = () => openPanel('goals');

  setInterval(() => {
    let rate = 0;
    if (state.stage === 'freelancer' && state.automation && !running) rate = 50;
    if (state.stage === 'studio') rate += state.teamIncomePerSecond;

    if (rate > 0) {
      idleCarry += rate / 4;
      if (idleCarry >= 1) {
        const whole = Math.floor(idleCarry);
        idleCarry -= whole;
        state.addMoney(whole);
      }
    }
  }, 250);

  render();
}
