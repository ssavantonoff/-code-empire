import { freelancerIcon } from './freelancerIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';

export function bindClickProgression(state) {
  const panel = document.querySelector('#panel');
  const panelContent = document.querySelector('#panel-content');
  if (!panel || !panelContent) return;

  const UPGRADES = {
    studio: {
      id: 'studio-hotkeys',
      icon: freelancerIcon('studio-hotkeys'),
      name: 'Горячие клавиши',
      price: 25_000,
      power: 400,
      text: 'Сила клика: 0,3 → 0,4 сек'
    },
    startup: {
      id: 'startup-click-tools',
      icon: freelancerIcon('startup-click-tools'),
      name: 'Инструменты команды',
      price: 150_000,
      power: 550,
      text: 'Сила клика: 0,4 → 0,55 сек'
    }
  };

  let extraCarry = 0;
  const fmt = value => Math.round(value).toLocaleString('ru-RU');

  function syncPower() {
    let power = 300;
    if (state.purchases.has(UPGRADES.studio.id)) power = 400;
    if (state.purchases.has(UPGRADES.startup.id)) power = 550;
    state.clickPowerMs = power;
  }

  function currentUpgrade() {
    if (state.stage === 'studio') return UPGRADES.studio;
    if (state.stage === 'startup') return UPGRADES.startup;
    return null;
  }

  const panelTitle = () => document.querySelector('#panel-title')?.textContent;

  function renderUpgradeCard() {
    if (panel.classList.contains('hidden')) return;
    const upgrade = currentUpgrade();
    if (!upgrade) return;

    if (panelTitle() !== 'Развитие' && panelTitle() !== 'Развитие стартапа') return;
    const list = panelContent.querySelector('.card-list');
    if (!list) return;

    panelContent.querySelector('#click-progression-card')?.remove();
    const bought = state.purchases.has(upgrade.id);
    const currentPower = (state.clickPowerMs || 300) / 1000;
    const wrapper = document.createElement('div');
    wrapper.id = 'click-progression-card';
    wrapper.className = 'item-card';
    wrapper.innerHTML = `<div class="item-main"><div class="item-icon">${upgrade.icon}</div><div><strong>${upgrade.name}</strong><small>${bought ? `Сила клика: ${currentPower.toLocaleString('ru-RU')} сек` : upgrade.text}</small></div></div><div class="item-actions"><b>${bought ? 'Куплено' : `${fmt(upgrade.price)} ₽`}</b><button id="buy-click-progression" ${(bought || state.money < upgrade.price) ? 'disabled' : ''}>${bought ? '✓' : 'Улучшить'}</button></div>`;
    list.prepend(wrapper);

    wrapper.querySelector('#buy-click-progression')?.addEventListener('click', () => {
      if (currentUpgrade() === upgrade && wrapper.isConnected && state.buy(upgrade.id, upgrade.price, s => { s.clickPowerMs = Math.max(s.clickPowerMs || 300, upgrade.power); })) {
        syncPower();
        renderUpgradeCard();
      }
    });
    refreshAvailability();
  }

  function refreshAvailability() {
    const upgrade = currentUpgrade();
    const button = panelContent.querySelector('#buy-click-progression');
    if (upgrade && button) setActionAvailability(button, state.purchases.has(upgrade.id) ? 'Улучшение уже куплено.' : cashReason(state, upgrade.price));
  }

  state.addEventListener('change', refreshAvailability);

  document.addEventListener('click', event => {
    const nav = event.target?.closest?.('.bottom-nav button');
    if (nav?.dataset?.tab === 'growth' && (state.stage === 'studio' || state.stage === 'startup')) {
      setTimeout(renderUpgradeCard, 0);
    }
  }, true);

  window.addEventListener('laptop-click', event => {
    if (event.detail?.clickProgressionSynthetic) return;
    if (state.stage !== 'studio' && state.stage !== 'startup') return;
    syncPower();
    const extra = Math.max(0, state.clickPowerMs - 300);
    extraCarry += extra;
    while (extraCarry >= 300) {
      extraCarry -= 300;
      window.dispatchEvent(new CustomEvent('laptop-click', { detail: { clickProgressionSynthetic: true } }));
    }
  });

  window.addEventListener('stage-change', () => {
    extraCarry = 0;
    syncPower();
  });
}
