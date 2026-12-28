import { freelancerIcon } from './freelancerIcons.js';
import { companyIcon } from './companyVisualIcons.js';
const MAX_TASKS = 5;
const URGENT_CHANCE = 0.25;
const URGENT_MS = 60_000;

const CATEGORY = {
  engineering: { icon: '💻', name: 'Разработка' },
  sales: { icon: '💼', name: 'Продажи' },
  operations: { icon: '🖥️', name: 'Инфраструктура' }
};

const DIFFICULTY_NAME = { 1: 'Базовая', 2: 'Рабочая', 3: 'Сложная' };

const TASKS = [
  {
    id: 'code-review', role: 'engineering', title: 'Проверка логики', prompt: 'Какой вариант построен правильнее?',
    variants: [
      { level: 1, context: 'Оформление заказа', options: ['Проверить пользователя → проверить баланс → списать деньги → создать заказ', 'Проверить пользователя → списать деньги → проверить баланс → создать заказ', 'Создать заказ → проверить баланс → списать деньги'], correct: 0 },
      { level: 1, context: 'Сброс пароля', options: ['Найти аккаунт → отправить код → проверить код → сменить пароль', 'Сменить пароль → найти аккаунт → отправить код', 'Отправить код → сменить пароль → проверить код'], correct: 0 },
      { level: 2, context: 'Оплата подписки', options: ['Проверить тариф → проверить оплату → активировать подписку', 'Активировать подписку → проверить оплату → проверить тариф', 'Проверить оплату → активировать подписку → проверить тариф'], correct: 0 },
      { level: 2, context: 'Удаление аккаунта', options: ['Проверить владельца → запросить подтверждение → удалить данные → завершить сессию', 'Удалить данные → проверить владельца → запросить подтверждение', 'Завершить сессию → удалить данные → проверить владельца'], correct: 0 },
      { level: 3, context: 'Возврат платежа после отмены заказа', options: ['Проверить заказ → проверить факт оплаты → отменить заказ → оформить возврат → зафиксировать операцию', 'Оформить возврат → проверить заказ → отменить заказ → зафиксировать операцию', 'Отменить заказ → удалить запись об оплате → оформить возврат'], correct: 0 },
      { level: 3, context: 'Изменение прав сотрудника', options: ['Проверить администратора → проверить сотрудника → изменить права → записать изменение в журнал', 'Изменить права → проверить администратора → записать изменение', 'Проверить сотрудника → удалить старые права → завершить без записи'], correct: 0 }
    ]
  },
  {
    id: 'priorities', role: 'engineering', title: 'Приоритет разработки', prompt: 'Что команда должна взять в работу первым?',
    variants: [
      { level: 1, context: 'До релиза несколько часов', options: ['Критический баг оплаты', 'Новый цвет кнопки', 'Обновление документации'], correct: 0 },
      { level: 1, context: 'Пользователи не могут войти', options: ['Ошибка авторизации', 'Новая анимация', 'Рефакторинг старого экрана'], correct: 0 },
      { level: 2, context: 'После обновления выросли ошибки, а через день запланирована новая функция', options: ['Разобраться с ошибками после обновления', 'Начать новую функцию', 'Перерисовать иконки'], correct: 0 },
      { level: 2, context: 'Часть пользователей теряет несохранённые данные', options: ['Исправить потерю данных', 'Ускорить анимацию загрузки', 'Добавить новый фильтр'], correct: 0 },
      { level: 3, context: 'Есть редкий сбой оплаты, медленный отчёт и запрос на новую функцию от одного клиента', options: ['Сначала устранить сбой оплаты', 'Сначала ускорить отчёт', 'Сразу делать новую функцию'], correct: 0 },
      { level: 3, context: 'Сервис работает, но нагрузка растёт и мониторинг показывает приближение к пределу', options: ['Подготовить оптимизацию до отказа сервиса', 'Игнорировать до падения', 'Заняться косметическими изменениями интерфейса'], correct: 0 }
    ]
  },
  {
    id: 'find-bug', role: 'engineering', title: 'Найти ошибку в процессе', prompt: 'Какой вариант содержит неправильный порядок действий?',
    variants: [
      { level: 1, context: 'Регистрация пользователя', options: ['Создать аккаунт → подтвердить почту → войти', 'Подтвердить почту → войти → создать аккаунт', 'Создать аккаунт → подтвердить почту → открыть профиль'], correct: 1 },
      { level: 1, context: 'Загрузка файла', options: ['Выбрать файл → проверить тип → загрузить', 'Подтвердить успешную загрузку → выбрать файл → загрузить', 'Выбрать файл → загрузить → показать результат'], correct: 1 },
      { level: 2, context: 'Покупка товара', options: ['Выбрать товар → проверить наличие → оплатить → создать заказ', 'Оплатить → выбрать товар → проверить наличие → создать заказ', 'Выбрать товар → оплатить → создать заказ'], correct: 1 },
      { level: 2, context: 'Вход с двухфакторной защитой', options: ['Ввести пароль → проверить пароль → запросить код → проверить код → войти', 'Запросить код → войти → проверить пароль', 'Ввести пароль → запросить код → проверить код → войти'], correct: 1 },
      { level: 3, context: 'Обновление данных профиля', options: ['Проверить права → проверить новые данные → сохранить → записать изменение', 'Сохранить новые данные → проверить права → записать изменение', 'Проверить права → сохранить допустимые изменения → записать результат'], correct: 1 },
      { level: 3, context: 'Создание резервной копии перед обновлением', options: ['Остановить изменения → создать копию → проверить копию → начать обновление', 'Начать обновление → потом создать резервную копию → проверить её', 'Создать копию → проверить её → начать обновление'], correct: 1 }
    ]
  },
  {
    id: 'bad-service', role: 'operations', title: 'Диагностика сервиса', prompt: 'Какой компонент вероятнее всего создаёт проблему?',
    variants: [
      { level: 1, context: 'Пользователи жалуются на медленную загрузку данных', options: ['API · доступность 99%', 'База данных · доступность 61%', 'Хранилище · доступность 98%'], correct: 1 },
      { level: 1, context: 'Резко выросло время ответа', options: ['API · задержка 28 мс', 'База данных · задержка 420 мс', 'Хранилище · задержка 35 мс'], correct: 1 },
      { level: 2, context: 'Запросы к данным стали заметно медленнее', options: ['API · ЦП 38% · 30 мс', 'База данных · ЦП 91% · 330 мс', 'Хранилище · ЦП 47% · 42 мс'], correct: 1 },
      { level: 2, context: 'Часть запросов периодически зависает', options: ['API · ошибки 0,2% · 31 мс', 'База данных · ошибки 7,8% · 290 мс', 'Хранилище · ошибки 0,4% · 39 мс'], correct: 1 },
      { level: 3, context: 'Система медленная только при пиковых запросах к данным', options: ['API · ЦП 68% · память 42% · 55 мс', 'База данных · ЦП 86% · память 93% · 410 мс', 'Хранилище · ЦП 52% · память 61% · 70 мс'], correct: 1 },
      { level: 3, context: 'Ошибки появляются при сохранении больших объёмов информации', options: ['API · 0,4% ошибок · 50 мс', 'База данных · 1,1% ошибок · 80 мс', 'Хранилище · 9,2% ошибок · 460 мс'], correct: 2 }
    ]
  },
  {
    id: 'restore-service', role: 'operations', title: 'Восстановление сервиса', prompt: 'Выбери правильную последовательность действий.',
    variants: [
      { level: 1, context: 'Сервис недоступен', options: ['Проверить мониторинг → найти причину → восстановить → проверить работу', 'Восстановить → проверить мониторинг → искать причину', 'Найти причину → закрыть инцидент → проверить завтра'], correct: 0 },
      { level: 1, context: 'После релиза выросло число ошибок', options: ['Проверить метрики → локализовать ошибку → откатить или исправить → проверить', 'Откатить всё → ничего не проверять → закрыть инцидент', 'Ждать жалоб клиентов → проверить позже'], correct: 0 },
      { level: 2, context: 'База данных отвечает с перебоями', options: ['Проверить метрики → найти узкое место → исправить → повторно проверить', 'Перезапустить всё → потом смотреть метрики', 'Увеличить время ожидания и не искать причину'], correct: 0 },
      { level: 2, context: 'Один из серверов перегружен', options: ['Подтвердить перегрузку → перенести часть нагрузки → проверить состояние → найти долгосрочную причину', 'Отключить сервер → закрыть инцидент', 'Сразу купить новый сервер без проверки'], correct: 0 },
      { level: 3, context: 'После сбоя сервис восстановился сам, но причина неизвестна', options: ['Сохранить данные инцидента → найти первопричину → устранить риск повторения → проверить', 'Раз всё работает, ничего не делать', 'Перезапустить все сервисы и удалить журналы'], correct: 0 },
      { level: 3, context: 'Проблема возникает только под высокой нагрузкой', options: ['Воспроизвести нагрузку → измерить узкое место → исправить → повторить тест', 'Снизить мониторинг → ждать следующего сбоя', 'Сразу увеличить все ресурсы без диагностики'], correct: 0 }
    ]
  },
  {
    id: 'load-balance', role: 'operations', title: 'Распределение нагрузки', prompt: 'Куда безопаснее направить новую нагрузку?',
    variants: [
      { level: 1, context: 'Сравни загрузку процессора', options: ['Сервер A · 95%', 'Сервер B · 48%', 'Сервер C · 21%'], correct: 2 },
      { level: 1, context: 'Сравни общую загрузку', options: ['Сервер A · 74%', 'Сервер B · 29%', 'Сервер C · 63%'], correct: 1 },
      { level: 2, context: 'Учитывай процессор и память', options: ['A · ЦП 80% · память 30%', 'B · ЦП 45% · память 92%', 'C · ЦП 35% · память 40%'], correct: 2 },
      { level: 2, context: 'Новой задаче нужны и процессор, и память', options: ['A · ЦП 42% · память 84%', 'B · ЦП 57% · память 55%', 'C · ЦП 76% · память 39%'], correct: 1 },
      { level: 3, context: 'Нагрузка чувствительна и к ресурсам, и к задержке', options: ['A · ЦП 45% · память 52% · 140 мс', 'B · ЦП 62% · память 48% · 38 мс', 'C · ЦП 39% · память 44% · 31 мс'], correct: 2 },
      { level: 3, context: 'Выбери наиболее сбалансированный сервер', options: ['A · ЦП 28% · память 91% · 45 мс', 'B · ЦП 54% · память 52% · 36 мс', 'C · ЦП 83% · память 34% · 29 мс'], correct: 1 }
    ]
  },
  {
    id: 'client-offer', role: 'sales', title: 'Предложение клиенту', prompt: 'Какое предложение лучше соответствует запросу?',
    variants: [
      { level: 1, context: 'Крупная компания · высокий бюджет · главное требование: безопасность', options: ['Базовый тариф', 'Корпоративный тариф с усиленной защитой', 'Самый дешёвый быстрый запуск'], correct: 1 },
      { level: 1, context: 'Небольшой стартап · ограниченный бюджет · нужен быстрый запуск', options: ['Корпоративный тариф', 'Базовый пакет с быстрым запуском', 'Дорогая индивидуальная инфраструктура'], correct: 1 },
      { level: 2, context: 'Средний бизнес · нужно связать продукт с несколькими внешними сервисами', options: ['Тариф с поддержкой интеграций и API', 'Только дизайн интерфейса', 'Минимальный тариф без интеграций'], correct: 0 },
      { level: 2, context: 'Компания хранит чувствительные данные и требует резервирование', options: ['Корпоративный пакет: защита + резервное копирование', 'Базовый пакет без резервирования', 'Только ускоренная разработка'], correct: 0 },
      { level: 3, context: 'Сеть магазинов · средний бюджет · нужны интеграции, стабильность и поэтапный запуск', options: ['Максимально дорогой пакет со всеми функциями', 'Пакет с интеграциями и поэтапным внедрением', 'Минимальный тариф без поддержки'], correct: 1 },
      { level: 3, context: 'Крупный клиент хочет быстро запуститься, но не готов жертвовать безопасностью', options: ['Быстрый запуск без дополнительной защиты', 'Поэтапный запуск с приоритетом критичных функций и защиты', 'Долгая разработка всех возможных функций сразу'], correct: 1 }
    ]
  },
  {
    id: 'lead-quality', role: 'sales', title: 'Оценка потенциального клиента', prompt: 'Какого клиента разумнее взять в работу первым?',
    variants: [
      { level: 1, context: 'Сравни бюджет, сроки и объём работы', options: ['900 000 ₽ · 2 месяца · требования понятны', '80 000 ₽ · завтра · очень большой объём', '250 000 ₽ · неделя · требования неясны'], correct: 0 },
      { level: 1, context: 'Выбери наиболее реалистичную сделку', options: ['1 200 000 ₽ · 3 месяца · понятная задача', '150 000 ₽ · 2 дня · корпоративная платформа', '500 000 ₽ · сроки и требования неизвестны'], correct: 0 },
      { level: 2, context: 'Оцени не только бюджет, но и вероятность успешного проекта', options: ['700 000 ₽ · 10 недель · бюджет подтверждён · решение согласовано', '1 000 000 ₽ · 5 дней · объём огромный', '850 000 ₽ · бюджет ещё не одобрен · срок неизвестен'], correct: 0 },
      { level: 2, context: 'Команда может взять только одного нового клиента', options: ['600 000 ₽ · 8 недель · требования ясны · контакт принимает решения', '950 000 ₽ · 2 недели · требования меняются каждый день', '400 000 ₽ · срок нормальный · бюджет не подтверждён'], correct: 0 },
      { level: 3, context: 'Нужно выбрать сделку с лучшим соотношением прибыли и риска', options: ['1 400 000 ₽ · 12 недель · бюджет подтверждён · умеренный объём', '1 700 000 ₽ · 3 недели · высокий технический риск · требования не утверждены', '900 000 ₽ · 8 недель · клиент ещё сравнивает пять подрядчиков'], correct: 0 },
      { level: 3, context: 'Отдел продаж перегружен, важна вероятность закрытия сделки', options: ['1 100 000 ₽ · решение принимает ваш контакт · бюджет подтверждён · 10 недель', '1 500 000 ₽ · нет доступа к принимающему решение · бюджет обсуждается', '800 000 ₽ · требования ясны · клиент попросил вернуться через полгода'], correct: 0 }
    ]
  },
  {
    id: 'client-reply', role: 'sales', title: 'Ответ клиенту', prompt: 'Как лучше ответить клиенту?',
    variants: [
      { level: 1, context: 'После обновления часть сотрудников не может войти. Решение нужно сегодня.', options: ['Ответим на следующей неделе', 'Уточним, кого затронула проблема, и сразу передадим её технической команде', 'Попробуйте перезагрузить компьютеры'], correct: 1 },
      { level: 1, context: 'Клиент просит оценить новую интеграцию.', options: ['Сразу пообещать срок без оценки', 'Уточнить требования и передать задачу команде на оценку', 'Не отвечать до следующего контракта'], correct: 1 },
      { level: 2, context: 'Клиент сообщает о периодических ошибках, которые команда пока не воспроизвела.', options: ['Попросить примеры, время возникновения и данные для проверки', 'Ответить, что у нас всё работает', 'Предложить более дорогой тариф'], correct: 0 },
      { level: 2, context: 'Клиент хочет новую функцию к завтра, но команда ещё не оценивала работу.', options: ['Пообещать сделать к завтра', 'Объяснить, что сначала нужна быстрая оценка объёма и после неё подтвердить срок', 'Сразу отказать без обсуждения'], correct: 1 },
      { level: 3, context: 'Крупный клиент требует срочно изменить систему, но изменение может повлиять на других пользователей.', options: ['Сразу внести изменение в рабочую систему', 'Уточнить критичность, оценить влияние и предложить безопасный план внедрения', 'Сказать, что любые изменения невозможны'], correct: 1 },
      { level: 3, context: 'Клиент недоволен задержкой проекта и просит точную новую дату.', options: ['Назвать ближайшую дату, чтобы успокоить клиента', 'Проверить оставшийся объём с командой и дать реалистичный обновлённый план', 'Не отвечать до полного завершения проекта'], correct: 1 }
    ]
  }
];

const pick = list => list[Math.floor(Math.random() * list.length)];
const randomBetween = (min, max) => min + Math.random() * (max - min);

function shuffledVariant(source) {
  const entries = source.options.map((text, index) => ({ text, correct: index === source.correct }));
  for (let i = entries.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  return {
    ...source,
    options: entries.map(entry => entry.text),
    correct: entries.findIndex(entry => entry.correct)
  };
}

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
  const isTaskOpen = () => Boolean(activeTaskId && taskById(activeTaskId));

  function setTaskOpen(value) {
    panel.dataset.companyTaskActive = value ? 'true' : 'false';
  }

  function difficultyForRole(role) {
    const level = state.departments?.[role] || 1;
    if (level >= 4) return Math.random() < 0.65 ? 3 : 2;
    if (level >= 3) return Math.random() < 0.7 ? 2 : 3;
    if (level >= 2) return Math.random() < 0.7 ? 2 : 1;
    return 1;
  }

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
    tasksButton.innerHTML = `<span>Задачи${tasks.length ? ` (${tasks.length})` : ''}${urgent ? ' !' : ''}</span>`;
  }

  function setActiveNav() {
    document.querySelectorAll('.bottom-nav button').forEach(button => button.classList.toggle('active', button === tasksButton));
  }

  function createTask() {
    if (state.stage !== 'company' || tasks.length >= MAX_TASKS) return false;
    let candidates = TASKS.filter(template => template.id !== lastTemplateId);
    if (!candidates.length) candidates = TASKS;
    const template = pick(candidates);
    const difficulty = difficultyForRole(template.role);
    let variants = template.variants.filter(variant => variant.level === difficulty);
    if (!variants.length) variants = template.variants;
    const variant = shuffledVariant(pick(variants));
    const urgent = Math.random() < URGENT_CHANCE;
    tasks.push({
      uid: `company-task-${++sequence}`,
      template,
      variant,
      difficulty,
      urgent,
      createdAt: Date.now(),
      expiresAt: urgent ? Date.now() + URGENT_MS : Infinity
    });
    lastTemplateId = template.id;
    updateButton();
    if (!isTaskOpen() && !panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) renderList();
    return true;
  }

  function removeExpired() {
    const now = Date.now();
    let changed = false;
    for (let i = tasks.length - 1; i >= 0; i -= 1) {
      if (tasks[i].urgent && tasks[i].expiresAt <= now) {
        if (activeTaskId === tasks[i].uid) {
          activeTaskId = null;
          setTaskOpen(false);
        }
        tasks.splice(i, 1);
        changed = true;
      }
    }
    if (changed) {
      updateButton();
      if (!isTaskOpen() && !panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) renderList();
    } else if (!panel.classList.contains('hidden') && tasksButton?.classList.contains('active')) {
      updateUrgentLabels();
    }
  }

  function updateUrgentLabels() {
    panelContent.querySelectorAll('[data-task-deadline]').forEach(element => {
      const task = taskById(element.dataset.taskDeadline);
      if (!task || !task.urgent) return;
      const seconds = Math.max(0, Math.ceil((task.expiresAt - Date.now()) / 1000));
      const label=element.querySelector('.task-status-label');if(label&&label.textContent!==`Срочная · ${seconds} сек`)label.textContent=`Срочная · ${seconds} сек`;
    });
  }

  function rewardText(role, quality) {
    if (role === 'engineering') return quality === 'full' ? '−8 сек к текущему/следующему контракту' : '−3 сек к текущему/следующему контракту';
    if (role === 'sales') return quality === 'full' ? '+3% к награде текущего/следующего контракта' : '+1% к награде текущего/следующего контракта';
    return quality === 'full' ? '−8% расходов на 90 сек' : '−3% расходов на 90 сек';
  }

  function grantReward(task, correct) {
    const quality = correct ? 'full' : 'partial';
    if (task.template.role !== 'operations') {
      window.dispatchEvent(new CustomEvent('company-task-reward', { detail: { role: task.template.role, correct } }));
    }
    return rewardText(task.template.role, quality);
  }

  function resolveTask(uid, optionIndex) {
    const task = taskById(uid);
    if (!task) return;
    const correct = optionIndex === task.variant.correct;
    if (!state.completeCompanyTask(task.template.role, correct)) return;
    const reward = grantReward(task, correct);
    const category = CATEGORY[task.template.role];
    tasks.splice(tasks.indexOf(task), 1);
    activeTaskId = null;
    setTaskOpen(false);
    updateButton();
    panelTitle.textContent = 'Задача выполнена';
    panelContent.innerHTML = `<div class="task-result ${correct ? 'success' : 'partial'}"><div class="task-result-icon">${freelancerIcon(correct?'check':'warning')}</div><h3>${correct ? 'Решение верное' : 'Решение неидеальное'}</h3><p>${correct ? 'Команда получила полный эффект.' : 'Компания всё равно получила уменьшенный бонус.'}</p><div class="task-reward">${companyIcon(category.icon)} <span>${reward}</span></div><button class="primary" id="back-to-company-tasks">К списку задач</button></div>`;
    document.querySelector('#back-to-company-tasks')?.addEventListener('click', renderList);
  }

  function renderTask(uid) {
    const task = taskById(uid);
    if (!task) return renderList();
    activeTaskId = uid;
    setTaskOpen(true);
    setActiveNav();
    panel.classList.remove('hidden');
    panelTitle.textContent = task.template.title;
    const category = CATEGORY[task.template.role];
    panelContent.innerHTML = `<div class="goal-hero"><span>${companyIcon(category.icon)}</span><div><small>${category.name}${task.urgent ? ' · срочная задача' : ''}</small><h3>${task.template.title}</h3></div></div><div class="task-difficulty">Сложность: <b>${DIFFICULTY_NAME[task.difficulty]}</b></div><p class="panel-note">${task.variant.context}</p><div class="task-question"><strong>${task.template.prompt}</strong><div class="task-options">${task.variant.options.map((option, index) => `<button data-task-answer="${index}">${option}</button>`).join('')}</div></div><button class="task-back" id="task-back">← Назад к очереди</button>`;
    panelContent.querySelectorAll('[data-task-answer]').forEach(button => button.addEventListener('click', () => resolveTask(uid, Number(button.dataset.taskAnswer))));
    document.querySelector('#task-back')?.addEventListener('click', renderList);
  }

  function renderList() {
    if (state.stage !== 'company') return;
    activeTaskId = null;
    setTaskOpen(false);
    setActiveNav();
    panel.classList.remove('hidden');
    panelTitle.textContent = 'Задачи';
    panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('pm')}</span><div><small>Рабочая очередь · ${tasks.length}/${MAX_TASKS}</small><h3>Текущие дела компании</h3></div></div><p class="panel-note">Задачи появляются сами и не останавливают контракты. Сложность растёт вместе с уровнем соответствующего отдела.</p>${tasks.length ? `<div class="card-list">${tasks.map(task => {
      const category = CATEGORY[task.template.role];
      const urgency = task.urgent ? `<small data-task-deadline="${task.uid}">${freelancerIcon('status-dot')}<span class="task-status-label">Срочная</span></small>` : `<small class="task-normal">${freelancerIcon('status-dot')}<span>Обычная</span></small>`;
      return `<div class="item-card company-task-card"><div class="item-main"><div class="item-icon">${companyIcon(category.icon)}</div><div><strong>${task.template.title}</strong><small>${category.name} · ${DIFFICULTY_NAME[task.difficulty]}</small>${urgency}</div></div><div class="item-actions"><button data-open-task="${task.uid}">Решить</button></div></div>`;
    }).join('')}</div>` : `<div class="task-empty"><span>${freelancerIcon('coffee')}</span><strong>Сейчас очередь пуста</strong><small>Новые задачи появятся автоматически.</small></div>`}`;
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
    activeTaskId = null;
    setTaskOpen(false);
    tasksButton?.classList.add('hidden');
  }

  document.addEventListener('click', event => {
    if (state.stage !== 'company') return;

    const navButton = event.target.closest?.('.bottom-nav button');
    if (navButton && navButton !== tasksButton && isTaskOpen()) {
      activeTaskId = null;
      setTaskOpen(false);
    }
    if (event.target.closest?.('#close-panel') && isTaskOpen()) {
      activeTaskId = null;
      setTaskOpen(false);
    }

    if(!import.meta.env.DEV)return;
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
      setTaskOpen(false);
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