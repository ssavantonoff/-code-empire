const STUDIO_UPGRADES = [
  { id: 'studio-crm', icon: '📊', name: 'CRM для клиентов', price: 20000, text: '+10% к награде за контракты', effect: s => { s.rewardMultiplier *= 1.10; } },
  { id: 'studio-ads', icon: '📣', name: 'Реклама студии', price: 30000, text: '+200 ₽/сек пассивного дохода', effect: s => { s.studioIncomePerSecond += 200; } },
  { id: 'studio-processes', icon: '⚙️', name: 'Процессы разработки', price: 45000, text: '+15% к скорости контрактов', effect: s => { s.speedMultiplier *= 1.15; } },
  { id: 'studio-cloud', icon: '☁️', name: 'Облачные серверы', price: 60000, text: '+300 ₽/сек пассивного дохода', effect: s => { s.studioIncomePerSecond += 300; } },
  { id: 'studio-sales', icon: '🤖', name: 'Автоматизация отдела продаж', price: 100000, text: '+500 ₽/сек пассивного дохода', effect: s => { s.studioIncomePerSecond += 500; } }
];

export function bindStudioProgression(state) {
  const panel = document.querySelector('#panel');
  const panelTitle = document.querySelector('#panel-title');
  const panelContent = document.querySelector('#panel-content');
  const income = document.querySelector('#income');
  const goalsShort = document.querySelector('#goals-short');
  let passiveCarry = 0;

  const fmt = n => Math.round(n).toLocaleString('ru-RU');
  const card = html => `<div class="item-card">${html}</div>`;

  function studioGoals() {
    return [
      { ok: state.juniors >= 3, text: `Нанять 3 Junior-разработчиков (${state.juniors}/3)` },
      { ok: state.reputation >= 250, text: `Получить 250 репутации (${state.reputation}/250)` },
      { ok: state.money >= 500000, text: `Накопить 500 000 ₽ (${fmt(state.money)}/500 000)` },
      { ok: state.purchases.has('studio-sales'), text: 'Автоматизировать отдел продаж' }
    ];
  }

  function renderStudioGrowth() {
    if (state.stage !== 'studio' || panel.classList.contains('hidden') || panelTitle.textContent !== 'Развитие') return;

    panelContent.innerHTML = `
      <div class="goal-hero"><span>🏢</span><div><small>Развитие студии</small><h3>Строй бизнес, а не только команду</h3></div></div>
      <p class="panel-note">Инвестируй в инфраструктуру. Одни улучшения усиливают контракты, другие создают постоянный пассивный доход.</p>
      <div class="card-list">
        ${STUDIO_UPGRADES.map(u => {
          const bought = state.purchases.has(u.id);
          return card(`
            <div class="item-main">
              <div class="item-icon">${u.icon}</div>
              <div><strong>${u.name}</strong><small>${u.text}</small></div>
            </div>
            <div class="item-actions">
              <b>${bought ? 'Куплено' : fmt(u.price) + ' ₽'}</b>
              <button data-studio-upgrade="${u.id}" ${(bought || state.money < u.price) ? 'disabled' : ''}>${bought ? '✓' : 'Купить'}</button>
            </div>
          `);
        }).join('')}
      </div>
    `;

    panelContent.querySelectorAll('[data-studio-upgrade]').forEach(button => {
      button.onclick = () => {
        const upgrade = STUDIO_UPGRADES.find(u => u.id === button.dataset.studioUpgrade);
        if (upgrade && state.buy(upgrade.id, upgrade.price, upgrade.effect)) {
          window.dispatchEvent(new CustomEvent('office-upgrade', { detail: upgrade.id }));
        }
      };
    });
  }

  function renderStudioGoals() {
    if (state.stage !== 'studio' || panel.classList.contains('hidden') || panelTitle.textContent !== 'Цель главы') return;

    const goals = studioGoals();
    const ready = goals.every(g => g.ok);

    panelContent.innerHTML = `
      <div class="goal-hero"><span>🚀</span><div><small>Следующий этап</small><h3>Создать стартап</h3></div></div>
      <div class="goal-list">${goals.map(g => `<div class="goal ${g.ok ? 'done' : ''}">${g.ok ? '✅' : '⬜'} <span>${g.text}</span></div>`).join('')}</div>
      <p class="panel-note">${ready ? 'Условия стартапа выполнены. Эта глава будет следующим этапом разработки.' : 'Развей студию и выполни все условия для перехода дальше.'}</p>
    `;
  }

  function syncStudioUI() {
    if (state.stage !== 'studio') return;

    const goals = studioGoals();
    income.textContent = `💵 +${fmt(state.totalStudioIncomePerSecond)} ₽/сек`;
    goalsShort.textContent = `${goals.filter(g => g.ok).length}/4`;

    if (panelTitle.textContent === 'Развитие') renderStudioGrowth();
    else if (panelTitle.textContent === 'Цель главы') renderStudioGoals();
  }

  // bindUI сначала обрабатывает клик и рисует стандартную панель.
  // После этого один раз подменяем только студийные экраны.
  document.addEventListener('click', event => {
    const button = event.target.closest?.('button');
    if (!button) return;

    if (button.dataset.tab === 'growth' || button.dataset.tab === 'goals' || button.id === 'goals-button') {
      queueMicrotask(syncStudioUI);
    }
  });

  // bindUI подписан раньше нас, поэтому после каждого изменения состояния
  // он обновляет базовый UI, а мы затем аккуратно обновляем студийную часть.
  state.addEventListener('change', () => queueMicrotask(syncStudioUI));

  setInterval(() => {
    if (state.stage !== 'studio' || state.studioIncomePerSecond <= 0) return;

    passiveCarry += state.studioIncomePerSecond / 4;
    if (passiveCarry >= 1) {
      const whole = Math.floor(passiveCarry);
      passiveCarry -= whole;
      state.addMoney(whole);
    }
  }, 250);

  syncStudioUI();
}
