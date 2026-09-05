const EVENT_UI = {
  'Срочный заказ': ['warning', 1],
  'Рекомендация клиента': ['positive', 1],
  'Проблема с ноутбуком': ['negative', 1],
  'Щедрый клиент': ['positive', 1],
  'Негативный отзыв': ['negative', 1],
  'Помощь сообществу': ['warning', 1],
  'Продажа старого шаблона': ['positive', 1],
  'Крупный клиент': ['positive', 1],
  'Клиент недоволен': ['negative', 1],
  'Студию заметили': ['positive', 0],
  'Партнёрское агентство': ['positive', 1],
  'Сломалось оборудование': ['negative', 1],
  'Номинация на премию': ['positive', 1],
  'Вернулся старый клиент': ['positive', 1],
  'Вирусный рост CodeFlow': ['positive', 1],
  'Сбой серверов': ['negative', 1],
  'Корпоративный лид': ['positive', 1],
  'Обзор CodeFlow': ['positive', 1],
  'Найдена уязвимость': ['negative', 1],
  'Приглашение на демо': ['warning', 1],
  'Запрос на интеграцию': ['positive', 1]
};

const TYPE_LABEL = {
  positive: 'Возможность',
  negative: 'Проблема',
  warning: 'Событие'
};

export function bindEventNotifications(state) {
  const panel = document.querySelector('#panel');
  const panelTitle = document.querySelector('#panel-title');
  const panelContent = document.querySelector('#panel-content');
  if (!panel || !panelTitle || !panelContent) return;

  const style = document.createElement('style');
  style.textContent = `
    #event-notification-host{position:fixed;left:18px;top:88px;z-index:8500;width:min(360px,calc(100vw - 36px));pointer-events:none}
    .event-notification{--event-accent:#e4b84b;position:relative;overflow:hidden;padding:15px 16px 14px;border:1px solid color-mix(in srgb,var(--event-accent) 55%,#ffffff 10%);border-left:4px solid var(--event-accent);border-radius:15px;background:rgba(15,20,31,.96);box-shadow:0 14px 34px rgba(0,0,0,.3);color:#fff;pointer-events:auto;animation:event-in .22s ease-out}
    .event-notification.positive{--event-accent:#46c978}.event-notification.negative{--event-accent:#ef6262}.event-notification.warning{--event-accent:#e4b84b}
    .event-notification-head{display:flex;align-items:center;gap:10px}.event-notification-icon{font-size:25px}.event-notification-copy{min-width:0;flex:1}.event-notification-kind{display:block;color:var(--event-accent);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.event-notification-title{display:block;margin-top:2px;font-size:16px}.event-notification-text{margin:9px 0 12px;color:#cbd3e1;font-size:13px;line-height:1.4}.event-notification-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px}.event-notification-timer{font-variant-numeric:tabular-nums;font-weight:800;color:#dce3ee}.event-notification-timer.urgent{color:#ff7474;animation:event-pulse .7s infinite alternate}.event-notification button{min-width:110px;padding:9px 14px;border:0;border-radius:10px;background:var(--event-accent);color:#10151f;font-weight:800;cursor:pointer}.event-notification-progress{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:left;background:var(--event-accent)}
    @keyframes event-in{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}@keyframes event-pulse{to{opacity:.55}}
    @media(max-width:640px){#event-notification-host{left:12px;top:72px;width:calc(100vw - 24px)}}
  `;
  document.head.appendChild(style);

  const host = document.createElement('div');
  host.id = 'event-notification-host';
  document.body.appendChild(host);

  let active = null;
  let suppressObserver = false;

  const snapshot = () => ({
    money: state.money,
    reputation: state.reputation,
    productUsers: state.productUsers,
    productIncomePerSecond: state.productIncomePerSecond
  });

  const restore = saved => {
    state.money = saved.money;
    state.reputation = saved.reputation;
    state.productUsers = saved.productUsers;
    state.productIncomePerSecond = saved.productIncomePerSecond;
    state.emitChange();
  };

  function finishNotification() {
    if (!active) return;
    clearInterval(active.interval);
    active.node.remove();
    active = null;
  }

  function expireEvent() {
    if (!active) return;
    const { type, timeoutChoice } = active;
    const saved = snapshot();
    suppressObserver = true;
    panel.classList.remove('hidden');

    const choices = [...panelContent.querySelectorAll('[data-event-choice]')];
    const button = choices[timeoutChoice] || choices[choices.length - 1];
    if (button && !button.disabled) button.click();

    const confirm = panelContent.querySelector('#confirm-event-choice');
    if (confirm) confirm.click();

    if (type !== 'negative') restore(saved);

    const continueButton = panelContent.querySelector('#event-continue');
    if (continueButton) continueButton.click();
    else panel.classList.add('hidden');

    suppressObserver = false;
    finishNotification();
  }

  function createNotification() {
    if (active || suppressObserver) return;
    const eventCard = panelContent.querySelector('.event-card:not(.result)');
    if (!eventCard || panelTitle.textContent.trim() !== 'Событие') return;

    const title = eventCard.querySelector('h3')?.textContent?.trim();
    const text = eventCard.querySelector('p')?.textContent?.trim();
    const icon = eventCard.querySelector('.event-icon')?.textContent?.trim() || '⚡';
    if (!title || !text) return;

    const [type, timeoutChoice] = EVENT_UI[title] || ['warning', 0];
    const node = document.createElement('div');
    node.className = `event-notification ${type}`;
    node.innerHTML = `
      <div class="event-notification-head">
        <span class="event-notification-icon"></span>
        <div class="event-notification-copy"><small class="event-notification-kind"></small><strong class="event-notification-title"></strong></div>
      </div>
      <p class="event-notification-text"></p>
      <div class="event-notification-bottom"><span class="event-notification-timer">15 сек</span><button type="button">Решить</button></div>
      <div class="event-notification-progress"></div>`;
    node.querySelector('.event-notification-icon').textContent = icon;
    node.querySelector('.event-notification-kind').textContent = TYPE_LABEL[type];
    node.querySelector('.event-notification-title').textContent = title;
    node.querySelector('.event-notification-text').textContent = text;
    host.appendChild(node);

    panel.classList.add('hidden');
    const startedAt = performance.now();
    const timer = node.querySelector('.event-notification-timer');
    const progress = node.querySelector('.event-notification-progress');

    const interval = setInterval(() => {
      if (!active) return;
      const leftMs = Math.max(0, 15000 - (performance.now() - startedAt));
      const seconds = Math.ceil(leftMs / 1000);
      timer.textContent = `${seconds} сек`;
      timer.classList.toggle('urgent', seconds <= 5);
      progress.style.transform = `scaleX(${leftMs / 15000})`;
      if (leftMs <= 0) expireEvent();
    }, 100);

    active = { node, interval, type, timeoutChoice };
    node.querySelector('button').addEventListener('click', () => {
      panel.classList.remove('hidden');
    });
  }

  const observer = new MutationObserver(() => queueMicrotask(createNotification));
  observer.observe(panelContent, { childList: true, subtree: true });
}
