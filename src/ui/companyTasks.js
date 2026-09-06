const MAX_TASKS = 5;
const URGENT_CHANCE = 0.25;
const URGENT_MS = 60_000;

const CATEGORY = {
  engineering: { icon: '💻', name: 'Разработка' },
  sales: { icon: '💼', name: 'Продажи' },
  operations: { icon: '🖥️', name: 'Инфраструктура' }
};

const TASKS = [
  {
    id: 'code-review', role: 'engineering', title: 'Code Review',
    prompt: 'В каком месте нарушена логика?',
    variants: [
      { context: 'Получение заказа', options: ['Проверить пользователя → списать деньги → проверить баланс → создать заказ', 'Проверить пользователя → проверить баланс → списать деньги → создать заказ', 'Создать заказ → проверить пользователя → списать деньги'], correct: 1 },
      { context: 'Сброс пароля', options: ['Найти аккаунт → отправить код → проверить код → сменить пароль', 'Сменить пароль → найти аккаунт → отправить код', 'Отправить код → сменить пароль → проверить код'], correct: 0 },
      { context: 'Оплата подписки', options: ['Проверить тариф → проверить оплату → активировать подписку', 'Активировать подписку → проверить оплату → проверить тариф', 'Проверить оплату → вернуть деньги → активировать подписку'], correct: 0 }
    ]
  },
  {
    id: 'priorities', role: 'engineering', title: 'Приоритет разработки',
    prompt: 'Что команда должна взять в работу первым?',
    variants: [
      { context: 'До релиза несколько часов', options: ['Критический баг оплаты', 'Новый цвет кнопки', 'Обновление документации'], correct: 0 },
      { context: 'Пользователи не могут войти', options: ['Ошибка авторизации', 'Новая анимация', 'Рефакторинг старого экрана'], correct: 0 },
      { context: 'Сервис теряет данные', options: ['Добавить новый фильтр', 'Исправить потерю данных', 'Обновить иконки'], correct: 1 }
    ]
  },
  {
    id: 'find-bug', role: 'engineering', title: 'Найти баг',
    prompt: 'Какой этап стоит не на своём месте?',
    variants: [
      { context: 'Регистрация', options: ['Создать аккаунт → подтвердить почту → войти', 'Подтвердить почту → войти → создать аккаунт', 'Создать аккаунт → войти → открыть профиль'], correct: 1 },
      { context: 'Загрузка файла', options: ['Выбрать файл → загрузить → подтвердить успех', 'Подтвердить успех → выбрать файл → загрузить', 'Выбрать файл → проверить тип → загрузить'], correct: 1 },
      { context: 'Покупка', options: ['Выбрать товар → оплатить → создать заказ', 'Оплатить → выбрать товар → создать заказ', 'Выбрать товар → проверить наличие → оплатить'], correct: 1 }
    ]
  },
  {
    id: 'bad-service', role: 'operations', title: 'Неисправный сервис',
    prompt: 'Какой компонент выглядит проблемным?',
    variants: [
      { context: 'Пользователи жалуются на медленную загрузку данных', options: ['API · 97%', 'Database · 43% ⚠️', 'Storage · 91%'], correct: 1 },
      { context: 'Резко выросло время ответа', options: ['API · 28 ms', 'Database · 420 ms ⚠️', 'Storage · 35 ms'], correct: 1 },
      { context: 'Сервис упирается в ресурсы', options: ['API · CPU 32%', 'Database · CPU 94% ⚠️', 'Storage · CPU 48%'], correct: 1 }
    ]
  },
  {
    id: 'restore-service', role: 'operations', title: 'Восстановление сервиса',
    prompt: 'Выбери правильную последовательность восстановления.',
    variants: [
      { context: 'Сервис недоступен', options: ['Мониторинг → причина → восстановление → проверка', 'Восстановление → мониторинг → причина → проверка', 'Причина → проверка → мониторинг → восстановление'], correct: 0 },
      { context: 'После релиза выросли ошибки', options: ['Проверить мониторинг → локализовать ошибку → откатить/исправить → проверить', 'Откатить → ничего не проверять → закрыть инцидент', 'Сообщить клиенту → ждать → проверить завтра'], correct: 0 },
      { context: 'База отвечает с перебоями', options: ['Проверить метрики → найти узкое место → исправить → повторно проверить', 'Перезапустить всё → потом смотреть метрики', 'Игнорировать → увеличить таймаут'], correct: 0 }
    ]
  },
  {
    id: 'load-balance', role: 'operations', title: 'Распределение нагрузки',
    prompt: 'Куда безопаснее направить новую нагрузку?',
    variants: [
      { context: 'CPU', options: ['Server A · 95%', 'Server B · 48%', 'Server C · 21%'], correct: 2 },
      { context: 'CPU / RAM', options: ['A · 80% / 30%', 'B · 45% / 92%', 'C · 35% / 40%'], correct: 2 },
      { context: 'Средняя загрузка', options: ['A · 74%', 'B · 29%', 'C · 63%'], correct: 1 }
    ]
  },
  {
    id: 'client-offer', role: 'sales', title: 'Предложение клиенту',
    prompt: 'Какое предложение лучше подходит клиенту?',
    variants: [
      { context: 'Крупная компания · высокий бюджет · главное: безопасность', options: ['Базовый тариф', 'Enterprise + усиленная безопасность', 'Самый дешёвый быстрый запуск'], correct: 1 },
      { context: 'Стартап · низкий бюджет · главное: быстрый запуск', options: ['Enterprise-пакет', 'Базовый пакет с быстрым запуском', 'Дорогая индивидуальная инфраструктура'], correct: 1 },
      { context: 'Средний бизнес · важны интеграции', options: ['Пакет с API и интеграциями', 'Только дизайн', 'Минимальный тариф без API'], correct: 0 }
    ]
  },
  {
    id: 'lead-quality', role: 'sales', title: 'Квалификация клиента',
    prompt: 'Какой лид выглядит наиболее перспективным?',
    variants: [
      { context: 'Сравни бюджет, сроки и требования', options: ['900 000 ₽ · 2 месяца · требования ясные', '80 000 ₽ · завтра · огромный объём', '250 000 ₽ · неделя · требования неясные'], correct: 0 },
      { context: 'Выбери реалистичную сделку', options: ['1 200 000 ₽ · 3 месяца · понятный scope', '150 000 ₽ · 2 дня · корпоративная платформа', '500 000 ₽ · без сроков и ТЗ'], correct: 0 },
      { context: 'Кого брать в работу первым?', options: ['700 000 ₽ · 10 недель · решение согласовано', '90 000 ₽ · сегодня · 20 интеграций', '300 000 ₽ · бюджет не подтверждён'], correct: 0 }
    ]
  },
  {
    id: 'client-reply', role: 'sales', title: 'Ответ клиенту',
    prompt: 'Как лучше ответить?',
    variants: [
      { context: 'После обновления сотрудники не могут войти. Нужно решение сегодня.', options: ['Ответим на следующей неделе', 'Уточним затронутых пользователей и сразу передадим технической команде', 'Попробуйте перезагрузить компьютеры'], correct: 1 },
      { context: 'Клиент просит оценить новую интеграцию.', options: ['Сразу обещать срок без оценки', 'Уточнить требования и передать на оценку команде', 'Игнорировать до следующего контракта'], correct: 1 },
      { context: 'Клиент сообщает о периодических ошибках.', options: ['Запросить примеры/время ошибок и открыть техническую проверку', 'Сказать, что у нас всё работает', 'Предложить купить другой тариф'], correct: 0 }
    ]
  }
];

const pick = list => list[Math.floor(Math.random() * list.length)];
const randomBetween = (min, max) => min + Math.random() * (max - min);

export function bindCompanyTasks(state) {
  const panel = document.querySelector('#panel');
  const panelTitle = document.querySelector('#panel-title');
  const panelContent = document.querySelector('#panel-content');
  const bottomNav = document.querySelector('.bottom-nav');
  if (!panel || !panelTitle || !panelContent || !bottomNav) return;

  const tasks = [];
  let sequence = 0;
  let generationTimer = null;
  let urgentTimer = null;
  let activeTaskId = null;
  let lastTemplateId = null;
  let tasksButton = null;

  const taskById = id => tasks.find(task => task.uid === id);

  function ensureButton() {
    if (!tasksButton) {
      tasksButton = document.createElement('button');
      tasksButton.dataset.tab = 'tasks';
      tasksButton.className = 'company-tasks-nav hidden';
      tasksButton.addEventListener('click', event => {
        if (state.stage !== 'company') return;
        event.preventDefault();
        event.stopImmediatePropagation();
        renderList();
      }, true);
      bottomNav.appendChild(tasksButton);
    }
    tasksButton.classList.toggle('hidden', state.stage !== 'company');
    updateButton();
  }

  function updateButton() {
    if (!tasksButton) return;
    const urgent = tasks.some(task => task.urgent && task.expiresAt > Date.now());
    tasksButton.innerHTML = `📋<span>Задачи${tasks.length ? ` (${tasks.length})` : ''}${urgent ? ' !' : ''}</span>`;
  }

  function setActiveNav() {
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button === tasksButton));
  }

  function createTask() {
    if (state.stage !== 'company' || tasks.length >= MAX_TASKS) return false;
    let candidates = TASKS.filter(template => template.id !== lastTemplateId);
    if (!candidates.length) candidates = TASKS;
    const template = pick(candidates);
    const variant = pick(template.variants);
    const urgent = Math.random() < URGENT_CHANCE;
    tasks.push({
      uid: `company-task-${++sequence}`,
      template,
      variant,
      urgent,
      createdAt: Date.now(),
      expiresAt: urgent ? Date.now() + URGENT_MS : Infinity
    });
    lastTemplateId = template.id;
    updateButton();
    if (!panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) renderList();
    return true;
  }

  function removeExpired() {
    const now = Date.now();
    let changed = false;
    for (let i = tasks.length - 1; i >= 0; i -= 1) {
      if (tasks[i].urgent && tasks[i].expiresAt <= now) {
        if (activeTaskId === tasks[i].uid) activeTaskId = null;
        tasks.splice(i, 1);
        changed = true;
      }
    }
    if (changed) {
      updateButton();
      if (!panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) renderList();
    } else if (!panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) {
      updateUrgentLabels();
    }
  }

  function updateUrgentLabels() {
    panelContent.querySelectorAll('[data-task-deadline]').forEach(element => {
      const task = taskById(element.dataset.taskDeadline);
      if (!task || !task.urgent) return;
      const seconds = Math.max(0, Math.ceil((task.expiresAt - Date.now()) / 1000));
      element.textContent = `🔴 Срочная · ${seconds} сек`;
    });
  }

  function rewardText(role, quality) {
    if (role === 'engineering') return quality === 'full' ? '−8 сек к текущему/следующему контракту' : '−3 сек к текущему/следующему контракту';
    if (role === 'sales') return quality === 'full' ? '+3% к награде текущего/следующего контракта' : '+1% к награде текущего/следующего контракта';
    return quality === 'full' ? '−8% расходов на 90 сек' : '−3% расходов на 90 сек';
  }

  function grantReward(task, correct) {
    const quality = correct ? 'full' : 'partial';
    if (task.template.role === 'operations') {
      state.activateCompanyTaskExpenseReduction(correct ? 0.08 : 0.03, 90_000);
    } else {
      window.dispatchEvent(new CustomEvent('company-task-reward', {
        detail: { role: task.template.role, correct }
      }));
    }
    return rewardText(task.template.role, quality);
  }

  function resolveTask(uid, optionIndex) {
    const task = taskById(uid);
    if (!task) return;
    const correct = optionIndex === task.variant.correct;
    const reward = grantReward(task, correct);
    const category = CATEGORY[task.template.role];
    tasks.splice(tasks.indexOf(task), 1);
    activeTaskId = null;
    updateButton();
    panelTitle.textContent = 'Задача выполнена';
    panelContent.innerHTML = `<div class="task-result ${correct ? 'success' : 'partial'}"><div class="task-result-icon">${correct ? '✅' : '⚠️'}</div><h3>${correct ? 'Решение верное' : 'Решение неидеальное'}</h3><p>${correct ? 'Команда получила полный эффект.' : 'Компания всё равно получила уменьшенный бонус.'}</p><div class="task-reward">${category.icon} ${reward}</div><button class="primary" id="back-to-company-tasks">К списку задач</button></div>`;
    document.querySelector('#back-to-company-tasks')?.addEventListener('click', renderList);
  }

  function renderTask(uid) {
    const task = taskById(uid);
    if (!task) return renderList();
    activeTaskId = uid;
    setActiveNav();
    panel.classList.remove('hidden');
    panelTitle.textContent = task.template.title;
    const category = CATEGORY[task.template.role];
    panelContent.innerHTML = `<div class="goal-hero"><span>${category.icon}</span><div><small>${category.name}${task.urgent ? ' · срочная задача' : ''}</small><h3>${task.template.title}</h3></div></div><p class="panel-note">${task.variant.context}</p><div class="task-question"><strong>${task.template.prompt}</strong><div class="task-options">${task.variant.options.map((option, index) => `<button data-task-answer="${index}">${option}</button>`).join('')}</div></div><button class="task-back" id="task-back">← Назад к очереди</button>`;
    panelContent.querySelectorAll('[data-task-answer]').forEach(button => button.addEventListener('click', () => resolveTask(uid, Number(button.dataset.taskAnswer))));
    document.querySelector('#task-back')?.addEventListener('click', renderList);
  }

  function renderList() {
    if (state.stage !== 'company') return;
    activeTaskId = null;
    setActiveNav();
    panel.classList.remove('hidden');
    panelTitle.textContent = 'Задачи';
    panelContent.innerHTML = `<div class="goal-hero"><span>📋</span><div><small>Рабочая очередь · ${tasks.length}/${MAX_TASKS}</small><h3>Текущие дела компании</h3></div></div><p class="panel-note">Задачи появляются сами и не останавливают контракты. Выбирай, чем заняться сейчас.</p>${tasks.length ? `<div class="card-list">${tasks.map(task => {
      const category = CATEGORY[task.template.role];
      const urgency = task.urgent ? `<small data-task-deadline="${task.uid}">🔴 Срочная</small>` : '<small>🟢 Обычная</small>';
      return `<div class="item-card company-task-card"><div class="item-main"><div class="item-icon">${category.icon}</div><div><strong>${task.template.title}</strong><small>${category.name}</small>${urgency}</div></div><div class="item-actions"><button data-open-task="${task.uid}">Решить</button></div></div>`;
    }).join('')}</div>` : '<div class="task-empty"><span>☕</span><strong>Сейчас очередь пуста</strong><small>Новые задачи появятся автоматически.</small></div>'}`;
    panelContent.querySelectorAll('[data-open-task]').forEach(button => button.addEventListener('click', () => renderTask(button.dataset.openTask)));
    updateUrgentLabels();
  }

  function scheduleNext() {
    clearTimeout(generationTimer);
    if (state.stage !== 'company') return;
    const delay = randomBetween(22_000, 55_000);
    generationTimer = setTimeout(() => {
      if (tasks.length < MAX_TASKS) {
        createTask();
        if (Math.random() < 0.28 && tasks.length < MAX_TASKS) {
          setTimeout(() => { if (state.stage === 'company') createTask(); }, randomBetween(7_000, 16_000));
        }
      }
      scheduleNext();
    }, delay);
  }

  function startForCompany() {
    ensureButton();
    clearTimeout(generationTimer);
    generationTimer = setTimeout(() => {
      if (state.stage === 'company') createTask();
      scheduleNext();
    }, randomBetween(25_000, 45_000));
    if (!urgentTimer) urgentTimer = setInterval(removeExpired, 1000);
  }

  function stopOutsideCompany() {
    clearTimeout(generationTimer);
    generationTimer = null;
    tasksButton?.classList.add('hidden');
  }

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;
    const action = event.target?.dataset?.dev;
    if (action === 'company-task') {
      event.preventDefault();
      event.stopImmediatePropagation();
      createTask();
    } else if (action === 'company-task-clear') {
      event.preventDefault();
      event.stopImmediatePropagation();
      tasks.splice(0, tasks.length);
      activeTaskId = null;
      updateButton();
      if (!panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) renderList();
    }
  }, true);

  window.addEventListener('stage-change', event => {
    if (event.detail === 'company') startForCompany();
    else stopOutsideCompany();
  });

  state.addEventListener('change', () => {
    ensureButton();
    if (state.stage !== 'company') stopOutsideCompany();
  });

  ensureButton();
  if (state.stage === 'company') startForCompany();
}