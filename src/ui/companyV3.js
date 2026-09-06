const SPECIAL_UPGRADES = [
  {
    id: 'company-rnd-lab',
    icon: '🧪',
    name: 'R&D лаборатория',
    role: 'engineering',
    price: 1_500_000,
    text: 'Усиливает Продукт в Центре развития на 12%.'
  },
  {
    id: 'company-promotion-department',
    icon: '📣',
    name: 'Отдел продвижения',
    role: 'sales',
    price: 1_500_000,
    text: 'Усиливает Рекламу в Центре развития на 12%.'
  },
  {
    id: 'company-capacity-reserve',
    icon: '🖥️',
    name: 'Резерв мощностей',
    role: 'operations',
    price: 1_500_000,
    text: 'Усиливает Мощности в Центре развития на 12%.'
  }
];

export function bindCompanyV3(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  if (!panel || !title || !content) return;

  const fmt = value => Math.round(value).toLocaleString('ru-RU');
  if (!Number.isFinite(state.companyCompletedTasks)) state.companyCompletedTasks = 0;
  if (typeof state.companyBusinessTutorialSeen !== 'boolean') state.companyBusinessTutorialSeen = false;
  if (typeof state.companyCorporationCreated !== 'boolean') state.companyCorporationCreated = false;

  const style = document.createElement('style');
  style.textContent = `
.company-special-upgrades{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}
.company-special-upgrades-title{margin-bottom:8px;color:#9db2c9;font-size:11px;font-weight:900;letter-spacing:.08em}
.company-business-tutorial{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,18,30,.94);border-radius:inherit}
.company-business-tutorial-card{width:min(100%,430px);padding:18px;border-radius:16px;background:#132238;border:1px solid rgba(255,255,255,.09);box-shadow:0 20px 60px rgba(0,0,0,.35)}
.company-business-tutorial-card h3{margin:0 0 8px}.company-business-tutorial-card>p{margin:0 0 14px;color:#aebed0;line-height:1.45}
.company-business-tutorial-list{display:grid;gap:8px;margin-bottom:14px}.company-business-tutorial-list div{padding:10px 11px;border-radius:10px;background:#172a44}.company-business-tutorial-list strong{display:block;margin-bottom:2px}.company-business-tutorial-list small{color:#aebed0}
.company-business-tutorial-note{margin-bottom:14px;padding:10px 11px;border-radius:10px;background:#172a44;color:#dce5ef;font-size:12px;line-height:1.45}
.company-business-tutorial-card button{width:100%}
`;
  document.head.appendChild(style);

  const eventWindowOpen = () => panel.classList.contains('company-event-window') && !panel.classList.contains('hidden');

  function specialBoughtCount() {
    return SPECIAL_UPGRADES.filter(upgrade => state.purchases.has(upgrade.id)).length;
  }

  function refreshSpecialAvailability() {
    const section = content.querySelector('#company-special-upgrades');
    if (!section) return;
    section.querySelectorAll('[data-company-special-upgrade]').forEach(button => {
      const upgrade = SPECIAL_UPGRADES.find(item => item.id === button.dataset.companySpecialUpgrade);
      if (!upgrade) return;
      const bought = state.purchases.has(upgrade.id);
      button.disabled = bought || state.money < upgrade.price;
      button.textContent = bought ? '✓' : 'Улучшить';
      const price = button.closest('.item-card')?.querySelector('[data-special-price]');
      if (price) price.textContent = bought ? 'Куплено' : `${fmt(upgrade.price)} ₽`;
    });
  }

  function injectSpecialUpgrades() {
    if (state.stage !== 'company' || !state.companyBusinessCenterUnlocked || eventWindowOpen()) return;
    if (panel.classList.contains('hidden') || title.textContent !== 'Отделы') return;

    let section = content.querySelector('#company-special-upgrades');
    if (!section) {
      section = document.createElement('div');
      section.id = 'company-special-upgrades';
      section.className = 'company-special-upgrades';
      section.innerHTML = `<div class="company-special-upgrades-title">СПЕЦИАЛИЗАЦИЯ ОТДЕЛОВ · ${specialBoughtCount()}/3</div><div class="card-list">${SPECIAL_UPGRADES.map(upgrade => {
        const bought = state.purchases.has(upgrade.id);
        return `<div class="item-card"><div class="item-main"><div class="item-icon">${upgrade.icon}</div><div><strong>${upgrade.name}</strong><small>${upgrade.text}</small></div></div><div class="item-actions"><b data-special-price>${bought ? 'Куплено' : `${fmt(upgrade.price)} ₽`}</b><button data-company-special-upgrade="${upgrade.id}" ${(bought || state.money < upgrade.price) ? 'disabled' : ''}>${bought ? '✓' : 'Улучшить'}</button></div></div>`;
      }).join('')}</div>`;
      content.appendChild(section);

      section.querySelectorAll('[data-company-special-upgrade]').forEach(button => {
        button.addEventListener('click', () => {
          const upgrade = SPECIAL_UPGRADES.find(item => item.id === button.dataset.companySpecialUpgrade);
          if (!upgrade || state.purchases.has(upgrade.id)) return;
          if (state.buy(upgrade.id, upgrade.price, () => {})) {
            const heading = content.querySelector('.company-special-upgrades-title');
            if (heading) heading.textContent = `СПЕЦИАЛИЗАЦИЯ ОТДЕЛОВ · ${specialBoughtCount()}/3`;
            refreshSpecialAvailability();
          }
        });
      });
    }
    refreshSpecialAvailability();
  }

  function showBusinessTutorial(triggerButton) {
    if (content.querySelector('#company-business-tutorial')) return;
    const previousTaskMarker = panel.dataset.companyTaskActive || 'false';
    panel.dataset.companyTaskActive = 'true';

    const overlay = document.createElement('div');
    overlay.id = 'company-business-tutorial';
    overlay.className = 'company-business-tutorial';
    overlay.innerHTML = `<div class="company-business-tutorial-card"><h3>Как развивать бизнес</h3><p>Изучи условия рынка и распредели <b>10 очков управления</b>.</p><div class="company-business-tutorial-list"><div><strong>📦 Продукт</strong><small>Качество продукта</small></div><div><strong>🖥️ Мощности</strong><small>Стабильность работы</small></div><div><strong>📣 Реклама</strong><small>Привлечение клиентов</small></div><div><strong>🎧 Сервис</strong><small>Работа с клиентами</small></div></div><div class="company-business-tutorial-note">Учитывай условия рынка — одного идеального распределения нет.</div><button class="primary big" id="company-business-tutorial-ok">Понятно</button></div>`;
    panel.appendChild(overlay);

    overlay.querySelector('#company-business-tutorial-ok').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      state.companyBusinessTutorialSeen = true;
      overlay.remove();
      panel.dataset.companyTaskActive = previousTaskMarker;
      triggerButton.click();
    }, { once: true });
  }

  function applySpecialScoringBoostForCurrentClick() {
    const original = { ...state.departments };
    let changed = false;
    SPECIAL_UPGRADES.forEach(upgrade => {
      if (!state.purchases.has(upgrade.id)) return;
      state.departments[upgrade.role] += 6; // V2 scoring uses +2% per department level: +6 = +12 percentage points.
      changed = true;
    });
    if (!changed) return;
    queueMicrotask(() => {
      state.departments.engineering = original.engineering;
      state.departments.sales = original.sales;
      state.departments.operations = original.operations;
    });
  }

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;

    const devAction = event.target?.dataset?.dev;
    if (eventWindowOpen() && (devAction === 'money' || devAction === 'rep')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (devAction === 'money') state.addMoney(100_000);
      else {
        state.reputation += 100;
        state.emitChange();
      }
      return;
    }

    const taskAnswer = event.target.closest?.('[data-task-answer]');
    if (taskAnswer && panel.dataset.companyTaskActive === 'true' && taskAnswer.dataset.companyCounted !== 'true') {
      taskAnswer.dataset.companyCounted = 'true';
      state.companyCompletedTasks += 1;
      state.emitChange();
    }

    const stageButton = event.target.closest?.('[data-play-stage]');
    if (stageButton && state.companyBusinessCenterUnlocked && !state.companyBusinessTutorialSeen) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showBusinessTutorial(stageButton);
      return;
    }

    if (event.target.closest?.('#business-submit')) applySpecialScoringBoostForCurrentClick();

    const navButton = event.target.closest?.('.bottom-nav button');
    if (navButton?.dataset?.tab === 'team' || event.target.closest?.('[data-department]')) {
      setTimeout(injectSpecialUpgrades, 0);
    }
  }, true);

  state.addEventListener('change', () => {
    if (state.stage !== 'company') return;
    refreshSpecialAvailability();
  });

  window.addEventListener('company-business-center-unlocked', () => setTimeout(injectSpecialUpgrades, 0));
}
