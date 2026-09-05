const COMPANY_EVENTS = [
  {
    id: 'company-big-client', icon: '🏢', title: 'Крупный корпоративный клиент',
    text: 'Международная компания готова быстро заключить крупный контракт с вашей IT-компанией.',
    type: 'positive',
    choices: [
      { label: 'Заключить контракт', project: { id: 'event-company-big-client', name: '🏢 Международный корпоративный контракт', duration: 150000, reward: 1800000, rep: 180 } },
      { label: 'Отказаться', delta: 0, result: 'Компания сохранила ресурсы для текущих задач.' }
    ]
  },
  {
    id: 'company-outage', icon: '🚨', title: 'Сбой инфраструктуры',
    text: 'Часть корпоративной инфраструктуры вышла из строя. Нужно решить, как реагировать.',
    type: 'negative',
    choices: [
      { label: 'Срочное восстановление · 350 000 ₽', cost: 350000, delta: 0, result: '−350 000 ₽' },
      { label: 'Переждать сбой', delta: -700000, confirm: true, result: '−700 000 ₽' }
    ]
  },
  {
    id: 'company-poaching', icon: '🧑‍💼', title: 'Конкурент переманивает специалистов',
    text: 'Конкурент предложил ключевым сотрудникам повышенные условия. Компания рискует потерять деньги на замене команды.',
    type: 'negative',
    choices: [
      { label: 'Удержать команду · 450 000 ₽', cost: 450000, delta: 0, result: '−450 000 ₽' },
      { label: 'Не вмешиваться', delta: -900000, confirm: true, result: '−900 000 ₽' }
    ]
  },
  {
    id: 'company-rating', icon: '🏆', title: 'Отраслевой рейтинг',
    text: 'Компания вошла в отраслевой рейтинг. Внимание рынка привело премиального заказчика.',
    type: 'positive',
    choices: [
      { label: 'Принять премиальный заказ', project: { id: 'event-company-rating', name: '🏆 Премиальный проект после рейтинга', duration: 135000, reward: 1500000, rep: 160 } },
      { label: 'Не отвлекаться', delta: 0, result: 'Компания продолжила работать в обычном режиме.' }
    ]
  },
  {
    id: 'company-tender', icon: '📑', title: 'Крупный тендер',
    text: 'Компания получила шанс на особенно крупный тендер. Контракт долгий, но его оплата значительно выше обычной.',
    type: 'warning',
    choices: [
      { label: 'Взяться за тендер', project: { id: 'event-company-tender', name: '📑 Крупный отраслевой тендер', duration: 260000, reward: 3500000, rep: 320 } },
      { label: 'Пропустить тендер', delta: 0, result: 'Компания отказалась от крупного тендера.' }
    ]
  },
  {
    id: 'company-vulnerability', icon: '🛡️', title: 'Критическая уязвимость',
    text: 'Аудит обнаружил серьёзную уязвимость в корпоративной системе. Исправление дорогое, но инцидент может обойтись ещё дороже.',
    type: 'negative',
    choices: [
      { label: 'Закрыть уязвимость · 500 000 ₽', cost: 500000, delta: 0, result: '−500 000 ₽' },
      { label: 'Отложить исправление', delta: -1200000, confirm: true, result: '−1 200 000 ₽' }
    ]
  },
  {
    id: 'company-partnership', icon: '🤝', title: 'Стратегическое партнёрство',
    text: 'Крупный технологический партнёр предлагает совместный проект с высокой стоимостью контракта.',
    type: 'positive',
    choices: [
      { label: 'Запустить совместный проект', project: { id: 'event-company-partnership', name: '🤝 Совместный проект с технологическим партнёром', duration: 180000, reward: 2400000, rep: 230 } },
      { label: 'Отказаться', delta: 0, result: 'Компания сохранила независимость.' }
    ]
  }
];

const FIRST_MIN = 120000;
const FIRST_MAX = 180000;
const NEXT_MIN = 90000;
const NEXT_MAX = 180000;
const EVENT_DURATION = 15000;

export function bindCompanyEvents(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  if (!panel || !title || !content) return;

  const style = document.createElement('style');
  style.textContent = `
#panel.company-event-window{left:16px;right:auto;border-color:var(--company-event-accent);box-shadow:0 24px 70px rgba(0,0,0,.38),inset 4px 0 0 var(--company-event-accent)}
#panel.company-event-positive{--company-event-accent:#46c978}#panel.company-event-negative{--company-event-accent:#ef6262}#panel.company-event-warning{--company-event-accent:#e4b84b}
#panel.company-event-window .panel-head{border-bottom-color:color-mix(in srgb,var(--company-event-accent) 35%,transparent)}
#panel.company-event-window #panel-title{color:var(--company-event-accent)}
.company-event-countdown{margin:14px 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--company-event-accent) 12%,#132238);color:#dce5ef;font-weight:800}.company-event-countdown b{color:var(--company-event-accent);font-variant-numeric:tabular-nums}.company-event-countdown-track{height:4px;margin-top:8px;border-radius:999px;background:#26364b;overflow:hidden}.company-event-countdown-bar{height:100%;width:100%;background:var(--company-event-accent);transform-origin:left}
@media(max-width:640px){#panel.company-event-window{left:8px;right:8px;top:auto;bottom:8px;width:auto}}
`;
  document.head.appendChild(style);

  let timer = null;
  let countdownTimer = null;
  let deadline = 0;
  let current = null;
  let deck = [];
  let lastId = null;
  let firstInStage = true;
  let confirming = false;

  const money = value => `${Math.abs(value).toLocaleString('ru-RU')} ₽`;
  const randomDelay = (min, max) => Math.round(min + Math.random() * (max - min));

  function clearCountdown() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = null;
  }

  function clearEventClasses() {
    panel.classList.remove('company-event-window', 'company-event-positive', 'company-event-negative', 'company-event-warning');
  }

  function hideEventWindow() {
    panel.classList.add('hidden');
    requestAnimationFrame(() => clearEventClasses());
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (lastId && copy.length > 1 && copy[0].id === lastId) [copy[0], copy[1]] = [copy[1], copy[0]];
    return copy;
  }

  function nextEvent() {
    if (!deck.length) deck = shuffle(COMPANY_EVENTS);
    const event = deck.shift();
    lastId = event.id;
    return event;
  }

  function attemptOpenScheduledEvent() {
    if (state.stage !== 'company') return;
    if (!panel.classList.contains('hidden') || current) {
      timer = setTimeout(attemptOpenScheduledEvent, 15000);
      return;
    }
    firstInStage = false;
    openEvent(nextEvent());
  }

  function schedule() {
    clearTimeout(timer);
    if (state.stage !== 'company') return;
    const delay = firstInStage ? randomDelay(FIRST_MIN, FIRST_MAX) : randomDelay(NEXT_MIN, NEXT_MAX);
    timer = setTimeout(attemptOpenScheduledEvent, delay);
  }

  function countdownMarkup() {
    return '<div class="company-event-countdown">Решение нужно принять за <b>15</b> сек<div class="company-event-countdown-track"><div class="company-event-countdown-bar"></div></div></div>';
  }

  function updateCountdown() {
    if (!current) return;
    const left = Math.max(0, deadline - performance.now());
    const seconds = Math.ceil(left / 1000);
    content.querySelectorAll('.company-event-countdown').forEach(box => {
      const number = box.querySelector('b');
      const bar = box.querySelector('.company-event-countdown-bar');
      if (number) number.textContent = String(seconds);
      if (bar) bar.style.transform = `scaleX(${left / EVENT_DURATION})`;
    });
    if (left <= 0) timeoutEvent();
  }

  function startCountdown() {
    clearCountdown();
    countdownTimer = setInterval(updateCountdown, 100);
    updateCountdown();
  }

  function refreshChoiceAvailability() {
    if (!current || panel.classList.contains('hidden') || confirming) return;
    content.querySelectorAll('[data-event-choice]').forEach(button => {
      const choice = current.choices[Number(button.dataset.eventChoice)];
      if (choice) button.disabled = Boolean(choice.cost && state.money < choice.cost);
    });
  }

  function finishEvent() {
    clearCountdown();
    confirming = false;
    current = null;
    hideEventWindow();
    schedule();
  }

  function applyChoice(choice) {
    if (!current) return;
    if (choice.cost && state.money < choice.cost) return;
    if (choice.project) {
      const project = { ...choice.project };
      clearCountdown();
      confirming = false;
      current = null;
      hideEventWindow();
      window.dispatchEvent(new CustomEvent('company-event-project', { detail: project }));
      schedule();
      return;
    }
    if (choice.cost) state.money -= choice.cost;
    if (choice.delta) state.money = Math.max(0, state.money + choice.delta);
    state.emitChange();
    finishEvent();
  }

  function showConfirm(choice, decline = false) {
    if (!current) return;
    confirming = true;
    const lossText = choice.delta < 0 ? `Это решение приведёт к потере ${money(choice.delta)}.` : decline ? 'После подтверждения возможность будет упущена.' : 'Подтверди выбранное решение.';
    content.innerHTML = `<div class="confirm-card"><div class="confirm-icon">⚠️</div><h3>${decline ? 'Отказаться от возможности?' : 'Подтвердить решение?'}</h3><p>${choice.label}</p>${countdownMarkup()}<small>${lossText}</small><div class="confirm-actions"><button id="event-confirm-back">Назад</button><button id="confirm-event-choice" class="danger-action">Подтвердить</button></div></div>`;
    content.querySelector('#event-confirm-back')?.addEventListener('click', () => { confirming = false; renderCurrent(); }, { once: true });
    content.querySelector('#confirm-event-choice')?.addEventListener('click', () => applyChoice(choice), { once: true });
    updateCountdown();
  }

  function choose(index, bypassConfirm = false) {
    const choice = current?.choices[index];
    if (!choice) return;
    if (choice.cost && state.money < choice.cost) return;
    const declineNeedsConfirm = !bypassConfirm && index > 0 && (current.type === 'positive' || current.type === 'warning');
    if (choice.confirm && !bypassConfirm) showConfirm(choice, false);
    else if (declineNeedsConfirm) showConfirm(choice, true);
    else applyChoice(choice);
  }

  function renderCurrent() {
    if (!current) return;
    confirming = false;
    title.textContent = 'Событие';
    content.innerHTML = `<div class="event-card"><div class="event-icon">${current.icon}</div><small>СЛУЧАЙНОЕ СОБЫТИЕ</small><h3>${current.title}</h3><p>${current.text}</p>${countdownMarkup()}<div class="event-actions">${current.choices.map((choice, index) => {
      const disabled = choice.cost && state.money < choice.cost;
      return `<button data-event-choice="${index}" ${disabled ? 'disabled' : ''}>${choice.label}</button>`;
    }).join('')}</div></div>`;
    content.querySelectorAll('[data-event-choice]').forEach(button => button.addEventListener('click', () => choose(Number(button.dataset.eventChoice))));
    updateCountdown();
  }

  function timeoutEvent() {
    if (!current) return;
    clearCountdown();
    const fallbackIndex = Math.min(1, current.choices.length - 1);
    choose(fallbackIndex, true);
  }

  function openEvent(event) {
    if (state.stage !== 'company' || !event || current) return;
    current = event;
    deadline = performance.now() + EVENT_DURATION;
    clearEventClasses();
    panel.classList.add('company-event-window', `company-event-${event.type}`);
    panel.classList.remove('hidden');
    renderCurrent();
    startCountdown();
  }

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    const action = event.target?.dataset?.dev;
    if (action !== 'event') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!current) openEvent(nextEvent());
  }, true);

  state.addEventListener('change', refreshChoiceAvailability);

  window.addEventListener('stage-change', event => {
    clearTimeout(timer);
    clearCountdown();
    current = null;
    confirming = false;
    deck = [];
    lastId = null;
    firstInStage = true;
    if (!panel.classList.contains('hidden')) panel.classList.add('hidden');
    clearEventClasses();
    if (event.detail === 'company') schedule();
  });

  if (state.stage === 'company') schedule();
}
