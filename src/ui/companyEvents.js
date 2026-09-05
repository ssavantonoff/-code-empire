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

export function bindCompanyEvents(state) {
  const panel = document.querySelector('#panel');
  const title = document.querySelector('#panel-title');
  const content = document.querySelector('#panel-content');
  if (!panel || !title || !content) return;

  let timer = null;
  let current = null;
  let deck = [];
  let lastId = null;
  let firstInStage = true;

  const money = value => `${Math.abs(value).toLocaleString('ru-RU')} ₽`;
  const randomDelay = (min, max) => Math.round(min + Math.random() * (max - min));

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (lastId && copy.length > 1 && copy[0].id === lastId) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
  }

  function nextEvent() {
    if (!deck.length) deck = shuffle(COMPANY_EVENTS);
    const event = deck.shift();
    lastId = event.id;
    return event;
  }

  function schedule() {
    clearTimeout(timer);
    if (state.stage !== 'company') return;
    const delay = firstInStage ? randomDelay(FIRST_MIN, FIRST_MAX) : randomDelay(NEXT_MIN, NEXT_MAX);
    timer = setTimeout(() => {
      if (state.stage !== 'company') return;
      if (!panel.classList.contains('hidden') || current) {
        timer = setTimeout(schedule, 15000);
        return;
      }
      firstInStage = false;
      openEvent(nextEvent());
    }, delay);
  }

  function showResult(choice) {
    title.textContent = 'Событие';
    content.innerHTML = `<div class="event-card result"><div class="event-icon">${current.icon}</div><h3>${current.title}</h3><p>${choice.result}</p><div class="event-actions"><button id="event-continue">Продолжить</button></div></div>`;
    content.querySelector('#event-continue')?.addEventListener('click', closeEvent, { once: true });
  }

  function applyChoice(choice) {
    if (choice.cost && state.money < choice.cost) return;
    if (choice.project) {
      const project = { ...choice.project };
      current = null;
      panel.classList.add('hidden');
      window.dispatchEvent(new CustomEvent('company-event-project', { detail: project }));
      schedule();
      return;
    }
    if (choice.cost) state.money -= choice.cost;
    if (choice.delta) state.money = Math.max(0, state.money + choice.delta);
    state.emitChange();
    showResult(choice);
  }

  function showNegativeConfirm(choice) {
    content.innerHTML = `<div class="confirm-card"><div class="confirm-icon">⚠️</div><h3>Подтвердить решение?</h3><p>${choice.label}</p><small>Это решение приведёт к потере ${money(choice.delta)}.</small><div class="confirm-actions"><button id="event-confirm-back">Назад</button><button id="confirm-event-choice" class="danger-action">Подтвердить</button></div></div>`;
    content.querySelector('#event-confirm-back')?.addEventListener('click', renderCurrent, { once: true });
    content.querySelector('#confirm-event-choice')?.addEventListener('click', () => applyChoice(choice), { once: true });
  }

  function refreshChoiceAvailability() {
    if (!current || panel.classList.contains('hidden')) return;
    content.querySelectorAll('[data-event-choice]').forEach(button => {
      const choice = current?.choices[Number(button.dataset.eventChoice)];
      if (!choice) return;
      button.disabled = Boolean(choice.cost && state.money < choice.cost);
    });
  }

  function renderCurrent() {
    if (!current) return;
    title.textContent = 'Событие';
    content.innerHTML = `<div class="event-card"><div class="event-icon">${current.icon}</div><h3>${current.title}</h3><p>${current.text}</p><div class="event-actions">${current.choices.map((choice, index) => {
      const disabled = choice.cost && state.money < choice.cost;
      return `<button data-event-choice="${index}" ${disabled ? 'disabled' : ''}>${choice.label}</button>`;
    }).join('')}</div></div>`;

    content.querySelectorAll('[data-event-choice]').forEach(button => {
      button.addEventListener('click', () => {
        const choice = current?.choices[Number(button.dataset.eventChoice)];
        if (!choice || button.disabled) return;
        if (choice.confirm) showNegativeConfirm(choice);
        else applyChoice(choice);
      });
    });
  }

  function openEvent(event) {
    if (state.stage !== 'company' || !event) return;
    current = event;
    panel.classList.remove('hidden');
    renderCurrent();
  }

  function closeEvent() {
    current = null;
    panel.classList.add('hidden');
    schedule();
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
    current = null;
    deck = [];
    lastId = null;
    firstInStage = true;
    if (event.detail === 'company') schedule();
  });

  if (state.stage === 'company') schedule();
}
