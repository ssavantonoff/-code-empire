import { STAFF, STARTUP_PRICE, STUDIO_PRICE, staffOffer, startupOffer, FREELANCER_PROJECTS, STUDIO_PROJECTS, STARTUP_PROJECTS, FREELANCER_UPGRADES, STUDIO_UPGRADES, STARTUP_GOALS, projectRequirements, earlyPassiveIncomeRate } from '../game/earlyActions.js';
import { cashReason, formatAmount as fmt, hireReasons, serverReason, setActionAvailability } from './actionAvailability.js';
import { freelancerIcon } from './freelancerIcons.js';

export const RANDOM_EVENTS={
freelancer:[
{id:'urgent-fix',icon:'🔥',title:'Срочный заказ',text:'Постоянному клиенту нужно быстро исправить критический баг.',choices:[{label:'Взяться за заказ',project:{id:'event-urgent-fix',name:'🔥 Срочный критический баг',duration:18000,reward:1800,rep:4}},{label:'Отказаться',effect:()=>{},result:'Без последствий'}]},
{id:'referral-job',icon:'🤝',title:'Рекомендация клиента',text:'Довольный клиент посоветовал тебя знакомому.',choices:[{label:'Принять заказ',project:{id:'event-referral',name:'🤝 Заказ по рекомендации',duration:22000,reward:1200,rep:5}},{label:'Отказаться',effect:()=>{},result:'Ты решил не брать дополнительную работу.'}]},
{id:'laptop-heat',icon:'💻',title:'Проблема с ноутбуком',text:'Ноутбук начал перегреваться перед дедлайном.',choices:[{label:'Отнести в сервис · 800 ₽',cost:800,effect:s=>s.changeReputation(2,false),result:'−800 ₽ · +2% репутации'},{label:'Работать как есть',confirm:true,effect:s=>s.changeReputation(-3,false),result:'−3% репутации'}]},
{id:'premium-client',icon:'💎',title:'Щедрый клиент',text:'Клиенту понравилась предыдущая работа, и он предлагает хорошо оплачиваемую доработку.',choices:[{label:'Взяться',project:{id:'event-premium-client',name:'💎 Премиальная доработка',duration:30000,reward:3500,rep:6}},{label:'Пропустить',effect:()=>{},result:'Ты оставил время на другие проекты.'}]},
{id:'bad-review',icon:'⭐',title:'Негативный отзыв',text:'Клиент оставил резкий отзыв после недопонимания по задаче.',choices:[{label:'Вернуть часть оплаты · 500 ₽',cost:500,effect:s=>s.changeReputation(2,false),result:'−500 ₽ · +2% репутации'},{label:'Не отвечать',confirm:true,effect:s=>s.changeReputation(-5,false),result:'−5% репутации'}]},
{id:'community-help',icon:'🧑‍💻',title:'Помощь сообществу',text:'Тебя попросили бесплатно помочь новичку разобраться с кодом.',choices:[{label:'Помочь',effect:s=>s.changeReputation(5,false),result:'+5% репутации'},{label:'Нет времени',effect:()=>{},result:'Без последствий'}]},
{id:'license-sale',icon:'🧩',title:'Продажа старого шаблона',text:'Кто-то нашёл твой старый шаблон сайта и предлагает купить лицензию.',choices:[{label:'Продать лицензию',effect:s=>{s.money+=2200},result:'+2 200 ₽'},{label:'Оставить себе',effect:()=>{},result:'Шаблон остался у тебя.'}]}
],
studio:[
{id:'big-client',icon:'🏢',title:'Крупный клиент',text:'Компания хочет срочно заказать большой пакет работ у студии.',choices:[{label:'Принять контракт',project:{id:'event-big-client',name:'🏢 Срочный пакет для крупного клиента',duration:50000,reward:45000,rep:3}},{label:'Отказаться',effect:()=>{},result:'Студия сохранила свободные ресурсы.'}]},
{id:'angry-client',icon:'😬',title:'Клиент недоволен',text:'Заказчик требует компенсацию за задержку проекта.',choices:[{label:'Вернуть 20 000 ₽',cost:20000,effect:s=>s.changeReputation(2,false),result:'−20 000 ₽ · +2% репутации'},{label:'Отказать',confirm:true,effect:s=>s.changeReputation(-5,false),result:'−5% репутации'}]},
{id:'blog-feature',icon:'📰',title:'Студию заметили',text:'О вашем проекте написал отраслевой блог.',choices:[{label:'Использовать момент',effect:s=>{s.changeReputation(5,false);s.money+=15000},result:'+15 000 ₽ · +5% репутации'}]},
{id:'agency-partner',icon:'🤝',title:'Партнёрское агентство',text:'Дизайн-агентство предлагает регулярно передавать вам техническую часть своих заказов.',choices:[{label:'Взять первый контракт',project:{id:'event-agency-partner',name:'🤝 Проект от партнёрского агентства',duration:55000,reward:55000,rep:4}},{label:'Отказаться',effect:()=>{},result:'Студия не стала брать дополнительную нагрузку.'}]},
{id:'office-equipment',icon:'🖥️',title:'Сломалось оборудование',text:'В офисе вышла из строя важная техника.',choices:[{label:'Заменить · 25 000 ₽',cost:25000,effect:s=>s.changeReputation(1,false),result:'−25 000 ₽ · +1% репутации'},{label:'Отложить замену',confirm:true,effect:s=>s.changeReputation(-3,false),result:'−3% репутации'}]},
{id:'industry-award',icon:'🏆',title:'Номинация на премию',text:'Один из проектов студии попал в подборку лучших работ месяца.',choices:[{label:'Поехать на церемонию · 10 000 ₽',cost:10000,effect:s=>s.changeReputation(6,false),result:'−10 000 ₽ · +6% репутации'},{label:'Пропустить',effect:s=>s.changeReputation(2,false),result:'+2% репутации'}]},
{id:'repeat-client',icon:'🔁',title:'Вернулся старый клиент',text:'Давний заказчик хочет снова поработать со студией.',choices:[{label:'Принять контракт',project:{id:'event-repeat-client',name:'🔁 Новый проект старого клиента',duration:45000,reward:38000,rep:3}},{label:'Отказаться',effect:()=>{},result:'Клиент продолжит поиск подрядчика.'}]}
],
startup:[
{id:'viral-growth',icon:'📈',title:'Вирусный рост CodeFlow',text:'Пользователи начали активно делиться продуктом.',choices:[{label:'Масштабироваться',users:300,effect:s=>{s.productUsers+=300;s.productIncomePerSecond+=100},result:'+300 пользователей · +100 ₽/сек'},{label:'Не рисковать',effect:()=>{},result:'Рост отложен'}]},
{id:'server-outage',icon:'🚨',title:'Сбой серверов',text:'Нагрузка резко выросла. Можно срочно оплатить резервные мощности или переждать сбой.',choices:[{label:'Подключить резерв · 60 000 ₽',cost:60000,effect:s=>s.changeReputation(2,false),result:'−60 000 ₽ · +2% репутации'},{label:'Переждать',confirm:true,effect:s=>s.changeReputation(-6,false),result:'−6% репутации'}]},
{id:'corporate-lead',icon:'💼',title:'Корпоративный лид',text:'Крупная компания заинтересовалась CodeFlow и готова оплатить пилот.',choices:[{label:'Запустить пилот',project:{id:'event-corporate-lead',name:'💼 Корпоративный пилот CodeFlow',duration:70000,reward:180000,rep:4}},{label:'Отказаться',effect:()=>{},result:'Команда решила сфокусироваться на продукте.'}]},
{id:'tech-blog',icon:'📣',title:'Обзор CodeFlow',text:'Популярный техноблог хочет сделать материал о вашем продукте.',choices:[{label:'Дать интервью',effect:s=>{s.changeReputation(5,false);s.productUsers=Math.min(s.serverCapacity,s.productUsers+250)},result:'+5% репутации · до +250 пользователей'},{label:'Отказаться',effect:()=>{},result:'Команда сохранила фокус на разработке.'}]},
{id:'security-hole',icon:'🔐',title:'Найдена уязвимость',text:'Исследователь сообщил о серьёзной уязвимости в CodeFlow.',choices:[{label:'Срочно исправить · 90 000 ₽',cost:90000,effect:s=>s.changeReputation(2,false),result:'−90 000 ₽ · +2% репутации'},{label:'Скрыть проблему',confirm:true,effect:s=>s.changeReputation(-9,false),result:'−9% репутации'}]},
{id:'enterprise-demo',icon:'🎤',title:'Приглашение на демо',text:'Организаторы крупной конференции предлагают показать CodeFlow аудитории.',choices:[{label:'Участвовать · 50 000 ₽',cost:50000,users:400,effect:s=>{s.productUsers+=400;s.productIncomePerSecond+=120;s.changeReputation(4,false)},result:'−50 000 ₽ · +400 пользователей · +120 ₽/сек · +4% репутации'},{label:'Пропустить',effect:()=>{},result:'Команда не стала отвлекаться от продукта.'}]},
{id:'integration-request',icon:'🔌',title:'Запрос на интеграцию',text:'Крупный сервис готов заплатить за специальную интеграцию с CodeFlow.',choices:[{label:'Взять проект',project:{id:'event-integration-request',name:'🔌 Специальная интеграция CodeFlow',duration:85000,reward:260000,rep:6}},{label:'Отказаться',effect:()=>{},result:'Разработка продолжилась по плану.'}]}
]};
// Every two-choice early event has an explicit no-action/decline fallback at
// index 1. Single-choice events keep their original only outcome. Never spend
// money on behalf of an idle player if a future fallback becomes unavailable.
export function timedOutEventChoice(choices, reasons = () => []) {
  const choice = choices[Math.min(1,choices.length-1)];
  return choice && !choice.cost && !choice.project && !reasons(choice).some(Boolean) ? choice : null;
}

export function bindUI(state){
const $=s=>document.querySelector(s),money=$('#money'),rep=$('#reputation'),income=$('#income'),progress=$('#project-progress'),projectName=$('#project-name'),projectPercent=$('#project-percent'),projectMeta=$('#project-meta'),projectCard=$('#project-card'),idleBadge=$('#idle-badge'),panel=$('#panel'),panelTitle=$('#panel-title'),panelContent=$('#panel-content'),goalsShort=$('#goals-short');
const FIRST_EVENT_MIN_DELAY=120000,FIRST_EVENT_MAX_DELAY=180000;
let running=false,clickBoost=0,activeTab='office',passiveCarry=0,lastEventAt=Date.now(),nextEventDelay=firstEventDelay();
const lastEventByStage={freelancer:null,studio:null,startup:null};
const seenEventsByStage={freelancer:new Set(),studio:new Set(),startup:new Set()};
const hasSeenEventByStage={freelancer:false,studio:false,startup:false};
let refreshPanel = () => {};
let activeEvent = null, projectSession = null;
const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const illustrated = stage => stage === 'freelancer' || stage === 'studio' || stage === 'startup' || stage === 'company';
const icon = (id, fallback) => illustrated(state.stage) ? freelancerIcon(id) : fallback;
const setHudIcon = (node, id, label) => { if(node.dataset.ceIcon !== id||!node.querySelector('.ce-vector-icon')||!node.lastElementChild){node.innerHTML=freelancerIcon(id)+'<span></span>';node.dataset.ceIcon=id;}setText(node.lastElementChild,label); };
// Decorative emoji are detached, not just drawn at font-size zero, in Freelancer.
const navLabels = {office:'🏠',work:'📋',growth:'⬆️',team:'👥'};
function syncFreelancerNavigation() {
  const freelancer=illustrated(state.stage);
  for(const button of document.querySelectorAll('.bottom-nav button')){
    const leading=button.firstChild;
    if(freelancer && leading?.nodeType===3 && leading.textContent.trim())leading.remove();
    else if(!freelancer && button.firstChild?.nodeType!==3 && navLabels[button.dataset.tab])button.insertAdjacentText('afterbegin',navLabels[button.dataset.tab]);
  }
}
const stripLeadingIcon = name => name.replace(/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D\s]+/u,'');
const currentProjects=()=>state.stage==='freelancer'?FREELANCER_PROJECTS:state.stage==='studio'?STUDIO_PROJECTS:STARTUP_PROJECTS;
const availableStaff=()=>STAFF.filter(m=>m.stages.includes(state.stage));
const freelancerGoals=()=>[{ok:state.completedProjects>=10,text:`Выполнить 10 проектов (${Math.min(state.completedProjects,10)}/10)`},{ok:state.automation,text:'Настроить автоматизацию'},{ok:state.reputation>=60,text:`Репутация ${state.reputation}% / 60%`},{ok:state.money>=STUDIO_PRICE,text:`Накопить ${fmt(STUDIO_PRICE)} ₽ (${fmt(state.money)}/${fmt(STUDIO_PRICE)})`}];
const studioGoals=()=>[{ok:state.juniors>=3,text:`Нанять 3 Junior-разработчиков (${state.juniors}/3)`},{ok:state.reputation>=65,text:`Репутация ${state.reputation}% / 65%`},{ok:state.money>=500000,text:`Накопить 500 000 ₽ (${fmt(state.money)}/500 000)`},{ok:state.purchases.has('studio-sales'),text:'Автоматизировать отдел продаж'}];
const startupGoals=()=>[
  {ok:state.productLevel>=STARTUP_GOALS.productLevel,text:`Развить продукт до версии ${STARTUP_GOALS.productLevel} (${state.productLevel}/${STARTUP_GOALS.productLevel})`},
  {ok:state.productUsers>=STARTUP_GOALS.productUsers,text:`Привлечь ${fmt(STARTUP_GOALS.productUsers)} пользователей (${fmt(state.productUsers)}/${fmt(STARTUP_GOALS.productUsers)})`},
  {ok:state.serverCapacity>=STARTUP_GOALS.serverCapacity,text:`Поднять серверы до ${fmt(STARTUP_GOALS.serverCapacity)} мест (${fmt(state.serverCapacity)}/${fmt(STARTUP_GOALS.serverCapacity)})`},
  {ok:state.productIncomePerSecond>=STARTUP_GOALS.productIncomePerSecond,text:`Доход продукта ${fmt(STARTUP_GOALS.productIncomePerSecond)} ₽/сек (+${fmt(state.productIncomePerSecond)})`},
  {ok:state.reputation>=STARTUP_GOALS.reputation,text:`Репутация ${state.reputation}% / ${STARTUP_GOALS.reputation}%`}
];
const goals=()=>state.stage==='freelancer'?freelancerGoals():state.stage==='studio'?studioGoals():startupGoals();
const card=html=>`<div class="item-card">${html}</div>`;
function randomEventDelay(){return 90000+Math.random()*90000}
function firstEventDelay(){return FIRST_EVENT_MIN_DELAY+Math.random()*(FIRST_EVENT_MAX_DELAY-FIRST_EVENT_MIN_DELAY)}
function resetEventTimer(firstForStage=false){lastEventAt=Date.now();nextEventDelay=firstForStage?firstEventDelay():randomEventDelay()}
function enterStageEventCooldown(){resetEventTimer(!hasSeenEventByStage[state.stage])}
function pickRandomEvent(){const stage=state.stage,pool=RANDOM_EVENTS[stage]||[];if(!pool.length)return null;const seen=seenEventsByStage[stage];if(seen.size>=pool.length)seen.clear();let candidates=pool.filter(e=>!seen.has(e.id));if(candidates.length>1&&lastEventByStage[stage])candidates=candidates.filter(e=>e.id!==lastEventByStage[stage]);if(!candidates.length)candidates=pool.filter(e=>e.id!==lastEventByStage[stage]);const event=candidates[Math.floor(Math.random()*candidates.length)];seen.add(event.id);lastEventByStage[stage]=event.id;return event}
function renderHud() {
  syncFreelancerNavigation();
  if(illustrated(state.stage)){setHudIcon(money,'wallet',`${fmt(state.money)} ₽`);setHudIcon(rep,'reputation',`${state.reputation}%`);}
  else {delete money.dataset.ceIcon;delete rep.dataset.ceIcon;setText(money, `💰 ${fmt(state.money)} ₽`);setText(rep, `⭐ ${state.reputation}%`);}
  const chapter=document.querySelector('.freelancer-chapter');
  if(chapter&&illustrated(state.stage)){
    const labels={freelancer:['Фрилансер','Домашний офис'],studio:['Студия','Небольшая IT-студия'],startup:['Стартап','CodeFlow · собственный продукт'],company:['IT-компания','Отделы · Центр развития']};
    const [title,subtitle]=labels[state.stage];setText(chapter.querySelector('strong'),title);setText(chapter.querySelector('span'),subtitle);
    const button=$('#goals-button');if(!button.querySelector('.ce-vector-icon')){button.firstChild?.remove();button.insertAdjacentHTML('afterbegin',freelancerIcon('target'));}
  }
  if (state.stage === 'corporation') {const button=$('#goals-button'),old=button.querySelector('.ce-vector-icon');if(old){old.remove();button.insertAdjacentText('afterbegin','🎯 ');}return;}
  if (state.stage === 'company') {idleBadge.classList.add('hidden');return;}
  const currentGoals = goals();
  setText(goalsShort, `${currentGoals.filter(goal => goal.ok).length}/${currentGoals.length}`);
  const goalsButton=$('#goals-button');if(illustrated(state.stage)){if(!goalsButton.querySelector('.ce-vector-icon')){goalsButton.firstChild?.remove();goalsButton.insertAdjacentHTML('afterbegin',freelancerIcon('target'));}setHudIcon(idleBadge,'automation','Автоматизация · +50 ₽/сек');}else {const old=goalsButton.querySelector('.ce-vector-icon');if(old){old.remove();goalsButton.insertAdjacentText('afterbegin','🎯 ');}}
  income.classList.toggle('hidden', state.stage === 'freelancer');
  const rate = state.stage === 'startup' ? state.totalIncomePerSecond : state.totalStudioIncomePerSecond;
  if(illustrated(state.stage))setHudIcon(income,'income',`+${fmt(rate)} ₽/сек`);else{delete income.dataset.ceIcon;setText(income, `💵 +${fmt(rate)} ₽/сек`);}
  idleBadge.classList.toggle('hidden', !(state.stage === 'freelancer' && state.automation));
  document.querySelectorAll('.stage-only').forEach(node => node.classList.toggle('hidden', state.stage === 'freelancer'));
}
function watchPanel(refresh) {
  const root = panelContent.firstElementChild;
  const stage = state.stage;
  refreshPanel = () => {
    if (state.stage === stage && !panel.classList.contains('hidden') && panelContent.contains(root)) refresh();
  };
  refreshPanel();
}

function bindAction(button, requirements, perform) {
  button.onclick = event => {
    if (event.detail > 1 || !panelContent.contains(button) || requirements().some(Boolean)) return;
    perform();
  };
  return () => setActionAvailability(button, ...requirements());
}

function renderUpgradeList(upgrades, intro, studio = false) {
  const hero = studio ? `<div class="goal-hero"><span>${icon('corporate','🏢')}</span><div><small>Развитие студии</small><h3>Строй бизнес, а не только команду</h3></div></div>` : '';
  const stage = state.stage;
  panelContent.innerHTML = `${hero}<p class="panel-note">${intro}</p><div class="card-list">${upgrades.map(u =>
    card(`<div class="item-main"><div class="item-icon">${icon(u.id,u.icon)}</div><div><strong>${u.name}</strong><small>${u.text}</small></div></div><div class="item-actions"><b data-price></b><button data-upgrade="${u.id}"></button></div>`)
  ).join('')}</div>`;
  const refresh = upgrades.map(u => {
    const button = panelContent.querySelector(`[data-upgrade="${u.id}"]`);
    const price = button.previousElementSibling;
    const bought = () => state.purchases.has(u.id);
    const update = bindAction(button, () => [state.stage !== stage && 'Другая глава.', bought() ? 'Улучшение уже куплено.' : cashReason(state, u.price)], () => {
      if (state.buy(u.id, u.price, u.effect)) window.dispatchEvent(new CustomEvent('office-upgrade', { detail: u.id }));
    });
    return () => {
      setText(button, bought() ? '✓' : 'Купить');
      setText(price, bought() ? 'Куплено' : `${fmt(u.price)} ₽`);
      update();
    };
  });
  watchPanel(() => refresh.forEach(update => update()));
}

function showFireConfirm(member, offer) {
  const lost = [member.income ? `−${fmt(member.income)} ₽/сек` : null, member.speedBonus ? `−${Math.round(member.speedBonus * 100)}% скорости` : null, member.rewardBonus ? `−${Math.round(member.rewardBonus * 100)}% награды` : null].filter(Boolean).join(' · ');
  panelContent.innerHTML = `<div class="confirm-card"><div class="confirm-icon">${icon('warning','⚠️')}</div><h3>Уволить ${member.name}?</h3><p>Сотруднику нужно выплатить выходное пособие <b>${fmt(offer.price)} ₽</b>.</p><small>${lost ? `После увольнения: ${lost}` : 'Рабочее место освободится.'}</small><div class="confirm-actions"><button id="cancel-fire">Отмена</button><button id="confirm-fire" class="danger-action">Уволить</button></div></div>`;
  $('#cancel-fire').onclick = renderTeam;
  const refresh = bindAction($('#confirm-fire'), () => [
    staffOffer(state, member.role, true)?.count !== offer.count && 'Состав команды изменился.',
    cashReason(state, offer.price),
  ], () => {
    if (state.changeEarlyTeam(member.role, offer.count, true)) {
      window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
      renderTeam();
    }
  });
  watchPanel(refresh);
}

function renderTeam() {
  panelTitle.textContent = 'Команда';
  const members = availableStaff();
  const stageNote = state.stage === 'studio'
    ? 'Senior и маркетолог откроются после запуска стартапа.'
    : 'В стартапе доступны 12 рабочих мест и специализированные роли.';
  panelContent.innerHTML = `<div class="team-summary"><span>${icon('team','👥')} Сотрудники: <b data-team-count></b></span><span>${icon('income','💵')} Команда: <b data-team-income></b></span></div><p class="panel-note">${stageNote}</p><div class="card-list">${members.map(member =>
    card(`<div class="item-main"><div class="item-icon">${icon(member.role,member.icon)}</div><div><strong data-role-name></strong><small>${member.text}</small><small data-severance></small></div></div><div class="item-actions"><b data-price></b><button data-hire-role="${member.role}">Нанять</button><button class="danger-action" data-fire-role="${member.role}">Уволить</button></div>`)
  ).join('')}</div>`;
  const count = panelContent.querySelector('[data-team-count]');
  const incomeLabel = panelContent.querySelector('[data-team-income]');
  const refreshRoles = members.map(member => {
    const { role } = member;
    const hire = panelContent.querySelector(`[data-hire-role="${role}"]`);
    const fire = panelContent.querySelector(`[data-fire-role="${role}"]`);
    const item = hire.closest('.item-card');
    const name = item.querySelector('[data-role-name]');
    const severance = item.querySelector('[data-severance]');
    const price = item.querySelector('[data-price]');
    let shownCount = state.staff[role];
    const refreshHire = bindAction(hire, () => hireReasons(state, role, shownCount), () => {
      if (state.changeEarlyTeam(role, shownCount)) window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
    });
    const refreshFire = bindAction(fire, () => {
      const offer = staffOffer(state, role, true);
      return [offer?.count ? cashReason(state, offer.price) : 'Эта роль пока не нанята.'];
    }, () => showFireConfirm(member, staffOffer(state, role, true)));
    return () => {
      const offer = staffOffer(state, role);
      shownCount = offer.count;
      setText(name, shownCount ? `${member.name} ×${shownCount}` : member.name);
      setText(price, `${fmt(offer.price)} ₽`);
      setText(severance, shownCount ? `Выходное пособие: ${fmt(staffOffer(state, role, true).price)} ₽` : '');
      fire.classList.toggle('hidden', !shownCount);
      refreshHire();
      if (shownCount) refreshFire();
      else setActionAvailability(fire);
    };
  });
  watchPanel(() => {
    setText(count, `${state.employeeCount}/${state.employeeLimit}`);
    setText(incomeLabel, `+${fmt(state.teamIncomePerSecond)} ₽/сек`);
    refreshRoles.forEach(update => update());
  });
}

function renderStartupGrowth() {
  panelTitle.textContent = 'Развитие стартапа';
  const tracks = [
    { kind: 'product', icon: freelancerIcon('product'), label: 'Разработать', name: offer => `CodeFlow v${offer?.level ?? state.productLevel}`, details: offer => offer.name },
    { kind: 'servers', icon: freelancerIcon('servers'), label: 'Расширить', name: offer => `Серверный кластер Lv.${offer?.level ?? state.serverLevel}`, details: offer => `+${fmt(offer.capacity)} мест для пользователей` },
    { kind: 'marketing', icon: freelancerIcon('marketing'), label: 'Запустить', name: offer => offer?.name ?? `Маркетинг Lv.${state.marketingLevel}`, details: offer => `Маркетинг Lv.${offer.level}` },
  ];
  panelContent.innerHTML = `<div class="goal-hero"><span>${freelancerIcon('product')}</span><div><small>Собственный SaaS-продукт</small><h3 data-product-title></h3></div></div><div class="startup-stats"><span>${freelancerIcon('team')} <b data-users></b><small>пользователей</small></span><span>${freelancerIcon('servers')} <b data-capacity></b><small>мест на серверах</small></span><span>${freelancerIcon('income')} <b data-product-income></b><small>₽/сек с продукта</small></span></div><div class="card-list">${tracks.map(track =>
    card(`<div class="item-main"><div class="item-icon">${track.icon}</div><div><strong data-track-title></strong><small data-track-detail></small></div></div><div class="item-actions"><b data-price></b><button data-growth-track="${track.kind}"></button></div>`)
  ).join('')}</div>`;
  const refreshTracks = tracks.map(track => {
    const button = panelContent.querySelector(`[data-growth-track="${track.kind}"]`);
    const item = button.closest('.item-card');
    const name = item.querySelector('[data-track-title]');
    const details = item.querySelector('[data-track-detail]');
    const price = item.querySelector('[data-price]');
    let shownLevel;
    const refresh = bindAction(button, () => {
      const offer = startupOffer(state, track.kind);
      if (!offer) return ['Достигнут максимальный уровень.'];
      if (offer.level !== shownLevel) return ['Следующий уровень изменился.'];
      return [cashReason(state, offer.price), serverReason(state, offer.users), state.reputation < (offer.requiredReputation || 0) && `Требуется ${offer.requiredReputation}% репутации.`];
    }, () => state.buyStartupGrowth(track.kind, shownLevel));
    return () => {
      const offer = startupOffer(state, track.kind);
      shownLevel = offer?.level;
      setText(name, track.name(offer));
      const benefit = offer?.users != null ? ` · +${fmt(offer.users)} пользователей · +${fmt(offer.income)} ₽/сек${offer.users < offer.nominalUsers ? ' · рост ограничен вместимостью' : ''}` : '';
      setText(details, offer ? track.details(offer) + benefit : '');
      setText(price, offer ? `${fmt(offer.price)} ₽` : 'MAX');
      setText(button, offer ? track.label : 'Готово');
      refresh();
    };
  });
  const stats = [
    ['[data-product-title]', () => `CodeFlow v${state.productLevel}`],
    ['[data-users]', () => fmt(state.productUsers)],
    ['[data-capacity]', () => fmt(state.serverCapacity)],
    ['[data-product-income]', () => `+${fmt(state.productIncomePerSecond)}`],
  ].map(([selector, label]) => [panelContent.querySelector(selector), label]);
  watchPanel(() => {
    stats.forEach(([node, label]) => setText(node, label()));
    refreshTracks.forEach(update => update());
  });
}

function projectReasons(project) { return projectRequirements(state, project); }

function renderWork() {
  panelTitle.textContent = state.stage === 'freelancer' ? 'Работа' : state.stage === 'startup' ? 'Контракты стартапа' : 'Контракты студии';
  if (running) {
    panelContent.innerHTML = `<div class="goal-hero"><span>${icon('laptop2','💻')}</span><div><small>Проект уже выполняется</small><h3>Сначала заверши текущий заказ</h3></div></div><p class="panel-note">Нажимай на любой ноутбук в офисе, чтобы ускорять текущий проект.</p>${illustrated(state.stage) ? '<p class="panel-note ce-active-progress">Прогресс: <b data-active-progress></b></p>' : ''}`;
    const activeProgress=panelContent.querySelector('[data-active-progress]');if(activeProgress)setText(activeProgress,projectPercent.textContent);
    return;
  }
  const stage = state.stage;
  const projects = currentProjects();
  panelContent.innerHTML = `<div class="card-list">${projects.map(project =>
    card(`<div class="item-main"><div class="item-icon">${icon(project.id,project.icon)}</div><div><strong>${project.name}</strong><small>${project.duration / 1000} сек · +${project.rep}% репутации</small></div></div><div class="item-actions"><b>${fmt(project.reward)} ₽</b><button data-project="${project.id}">Взять</button></div>`)
  ).join('')}</div>`;
  const refresh = projects.map(project => bindAction(panelContent.querySelector(`[data-project="${project.id}"]`), () => [
    state.stage !== stage && 'Контракт из другой главы.',
    running && 'Сначала заверши текущий заказ.',
    ...projectReasons(project),
  ], () => {
    closePanel();
    beginProject(project);
  }));
  watchPanel(() => refresh.forEach(update => update()));
}

function renderGoals() {
  panelTitle.textContent = 'Цель главы';
  const stage = state.stage;
  const transition = stage === 'freelancer'
    ? { icon: '🏢', title: 'Открыть студию', price: STUDIO_PRICE, label: 'Открыть', next: 'studio', buy: () => state.openStudio(STUDIO_PRICE) }
    : stage === 'studio'
      ? { icon: '🚀', title: 'Создать стартап', price: STARTUP_PRICE, label: 'Создать', next: 'startup', buy: () => state.fundStartup(STARTUP_PRICE) }
      : null;
  panelContent.innerHTML = `<div class="goal-hero"><span>${icon('corporate',transition?.icon ?? '📈')}</span><div><small>${transition ? 'Следующий этап' : 'Стартап'}</small><h3>${transition?.title ?? 'Масштабировать стартап'}</h3></div></div><div class="goal-list">${goals().map(() => '<div class="goal"><i></i> <span></span></div>').join('')}</div>${transition ? card(`<div class="item-main"><strong>${transition.title}</strong></div><div class="item-actions"><b>${fmt(transition.price)} ₽</b><button data-stage-transition>${transition.label}</button></div>`) : '<p class="panel-note" data-startup-goals-note></p>'}`;
  const rows = [...panelContent.querySelectorAll('.goal')];
  const note = panelContent.querySelector('[data-startup-goals-note]');
  const refreshButton = transition && bindAction(panelContent.querySelector('[data-stage-transition]'), () => [
    state.stage !== stage && 'Глава уже завершена.',
    state.activeContract && 'Сначала заверши текущий заказ.',
    goals().some(goal => !goal.ok) && 'Выполни условия выше.',
  ], () => {
    if (!transition.buy()) return;
    closePanel();
    window.dispatchEvent(new CustomEvent('stage-change', { detail: transition.next }));
    window.dispatchEvent(new CustomEvent('team-change', { detail: state.employeeCount }));
    enterStageEventCooldown();
  });
  watchPanel(() => {
    const current = goals();
    rows.forEach((row, index) => {
      row.classList.toggle('done', current[index].ok);
      if(illustrated(stage)){const key=current[index].ok?'check':'unchecked';if(row.firstElementChild.dataset.ceIcon!==key){row.firstElementChild.innerHTML=freelancerIcon(key);row.firstElementChild.dataset.ceIcon=key;}}else setText(row.firstElementChild, current[index].ok ? '✅' : '⬜');
      setText(row.lastElementChild, current[index].text);
    });
    if (note) setText(note, current.every(goal => goal.ok) ? 'Базовые цели стартапа выполнены.' : 'Развивай продукт, инфраструктуру и аудиторию.');
    refreshButton?.();
  });
}

function renderPanel(tab) {
  activeTab = tab;
  document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  if (tab === 'work') renderWork();
  else if (tab === 'team') renderTeam();
  else if (tab === 'goals') renderGoals();
  else if (tab === 'growth') {
    if (state.stage === 'startup') renderStartupGrowth();
    else {
      panelTitle.textContent = 'Развитие';
      if (state.stage === 'freelancer') renderUpgradeList(FREELANCER_UPGRADES, 'Улучшай личную эффективность и подготовься к открытию студии.');
      else renderUpgradeList(STUDIO_UPGRADES, 'Инвестируй в инфраструктуру.', true);
    }
  }
}
function eventChoiceReasons(choice) {
  return [cashReason(state, choice.cost), serverReason(state, choice.users)];
}

function renderEvent(session) {
  const { event } = session;
  panelTitle.textContent = 'Событие';
  panelContent.innerHTML = `<div class="event-card" data-event-id="${event.id}"><div class="event-icon">${icon(event.id,event.icon)}</div><small>СЛУЧАЙНОЕ СОБЫТИЕ</small><h3>${event.title}</h3><p>${event.text}</p><div class="event-actions">${event.choices.map((choice, index) => `<button data-event-choice="${index}">${choice.label}</button>`).join('')}</div></div>`;
  const refresh = [...panelContent.querySelectorAll('[data-event-choice]')].map(button => {
    const choice = event.choices[Number(button.dataset.eventChoice)];
    button.onclick = () => {
      if (activeEvent !== session || session.resolved || eventChoiceReasons(choice).some(Boolean)) return;
      if (choice.confirm) confirmChoice(session, choice);
      else applyEventChoice(session, choice);
    };
    return () => setActionAvailability(button, ...eventChoiceReasons(choice));
  });
  watchPanel(() => refresh.forEach(update => update()));
}

function confirmChoice(session, choice) {
  panelContent.innerHTML = `<div class="confirm-card"><div class="confirm-icon">${icon("warning","⚠️")}</div><h3>Подтвердить решение?</h3><p>${choice.label}</p><small>Этот вариант несёт негативные последствия. Ты можешь вернуться и выбрать другой.</small><div class="confirm-actions"><button id="cancel-event-choice">Назад</button><button id="confirm-event-choice" class="danger-action">Подтвердить</button></div></div>`;
  $('#cancel-event-choice').onclick = () => renderEvent(session);
  watchPanel(bindAction($('#confirm-event-choice'), () => eventChoiceReasons(choice), () => applyEventChoice(session, choice)));
}

function closeEvent() {
  activeEvent = null;
  closePanel();
  resetEventTimer();
}

function applyEventChoice(session, choice) {
  if (activeEvent !== session || session.resolved || eventChoiceReasons(choice).some(Boolean)) return false;
  session.resolved = true;
  if (choice.project) {
    hasSeenEventByStage[state.stage] = true;
    closeEvent();
    beginProject({ ...choice.project, eventProject: true });
    return true;
  }
  if (!state.commitAction(choice.cost || 0, () => { choice.effect?.(state); })) {
    session.resolved = false;
    return false;
  }
  hasSeenEventByStage[state.stage] = true;
  panelContent.innerHTML = `<div class="event-card result"><div class="event-icon">${icon("check","✓")}</div><small>РЕШЕНИЕ ПРИНЯТО</small><h3>${session.event.title}</h3><p>${choice.result}</p><button id="event-continue" class="primary">Продолжить</button></div>`;
  $('#event-continue').onclick = () => { if (activeEvent === session) closeEvent(); };
  return true;
}

window.addEventListener('early-event-timeout', ({detail}) => {
  const session=activeEvent;
  if(!session||session.resolved||session.event.title!==detail?.eventTitle)return;
  const fallback=timedOutEventChoice(session.event.choices,eventChoiceReasons);
  // An expired choice never opens a confirmation. If the save is blocked,
  // discard this transient event rather than trapping the player at zero.
  if(!fallback||!applyEventChoice(session,fallback))closeEvent();
});

function showRandomEvent(event) {
  if (activeEvent) return;
  activeEvent = { event, resolved: false };
  panel.classList.remove('hidden');
  renderEvent(activeEvent);
}
function tryRandomEvent(){if(activeEvent||running||Date.now()-lastEventAt<nextEventDelay)return;const event=pickRandomEvent();if(!event){resetEventTimer();return}showRandomEvent(event)}
function openPanel(tab){if(activeEvent)return;panel.classList.remove('hidden');renderPanel(tab)}
function closePanel(){if(activeEvent)return;panel.classList.add('hidden');document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='office'));activeTab='office'}
function beginProject(project) {
  if (running || activeEvent || projectReasons(project).some(Boolean)) return;
  const session = {},stage=state.stage;
  projectSession = session;
  running = true;
  if(!state.startTimedContract()){running=false;projectSession=null;return;}
  clickBoost = 0;
  projectCard.classList.remove('hidden');
  idleBadge.classList.toggle('hidden', !(state.stage === 'freelancer' && state.automation));
  const displayName=illustrated(stage)?stripLeadingIcon(project.name):project.name;
  projectName.textContent = displayName;projectName.classList.remove('ce-project-completed');
  projectMeta.textContent = `${fmt(project.reward)} ₽ · +${project.rep}% репутации${project.eventProject ? ' · случайный заказ' : ''}`;
  progress.style.width = '0%';
  projectPercent.textContent = '0%';
  const duration = project.duration / state.speedMultiplier;
  const startedAt = performance.now();
  const frame = now => {
    if (projectSession !== session || !running) return;
    if(state.stage!==stage){running=false;projectSession=null;projectCard.classList.add('hidden');return;}
    const value = Math.min(1, (now - startedAt + clickBoost) / duration);
    progress.style.width = `${value * 100}%`;
    projectPercent.textContent = `${Math.floor(value * 100)}%`;
    if(illustrated(stage)){const activeProgress=panelContent.querySelector('[data-active-progress]');if(activeProgress)setText(activeProgress,projectPercent.textContent);}
    if (value < 1) {
      requestAnimationFrame(frame);
      return;
    }
    const earned = Math.round(project.reward * state.rewardMultiplier);
    if (!state.completeProject(project.reward, project.rep)) {
      setTimeout(() => frame(performance.now()), 500);
      return;
    }
    running = false;
    const completedName=illustrated(stage)?displayName:`✅ ${project.name}`;
    projectName.textContent = completedName;projectName.classList.toggle('ce-project-completed',illustrated(stage));
    projectMeta.textContent = `+${fmt(earned)} ₽ · +${project.rep}% репутации`;
    window.dispatchEvent(new CustomEvent('project-complete', { detail: { earned } }));
    renderHud();
    if (!panel.classList.contains('hidden') && activeTab === 'work' && ['freelancer', 'studio', 'startup'].includes(state.stage)) renderWork();
    setTimeout(() => {
      if (projectSession === session && projectName.textContent === completedName) projectCard.classList.add('hidden');
    }, 1100);
  };
  requestAnimationFrame(frame);
}
function ensureDevPanel(){
let dev=$('#dev-panel');if(dev)return dev;
dev=document.createElement('div');dev.id='dev-panel';
dev.style.cssText='position:fixed;right:16px;top:76px;z-index:9999;width:260px;padding:14px;border-radius:16px;background:rgba(15,18,28,.96);color:white;display:none';
dev.innerHTML='<div><strong>🧪 DEV-панель</strong></div><div style="display:grid;gap:8px;margin-top:10px"><button data-dev="money">+100 000 ₽</button><button data-dev="rep">+10% репутации</button><button data-dev="event">Случайное событие</button><button data-dev="studio">Открыть студию</button><button data-dev="startup">Открыть стартап</button><button data-dev="reset">Сбросить прогресс</button></div>';
dev.addEventListener('click',e=>{
const a=e.target?.dataset?.dev;
if(a==='money')state.addMoney(100000);
else if(a==='rep')state.changeReputation(10);
else if(a==='event'){const event=pickRandomEvent();if(event&&!activeEvent&&!running)showRandomEvent(event)}
else if(a==='studio'&&state.stage==='freelancer'){if(!state.openStudio(0,true))return;window.dispatchEvent(new CustomEvent('stage-change',{detail:'studio'}));enterStageEventCooldown()}
else if(a==='startup'){
if(state.stage==='freelancer')state.openStudio(0,true);
if(state.stage!=='studio'||!state.fundStartup(0,true))return;
window.dispatchEvent(new CustomEvent('stage-change',{detail:'startup'}));window.dispatchEvent(new CustomEvent('team-change',{detail:state.employeeCount}));enterStageEventCooldown()
}else if(a==='reset'){
if(!state.resetProgress())return;
activeEvent = null; projectSession = null; running = false; projectCard.classList.add('hidden');
window.dispatchEvent(new CustomEvent('stage-change',{detail:'freelancer'}));window.dispatchEvent(new CustomEvent('team-change',{detail:0}));lastEventByStage.freelancer=null;lastEventByStage.studio=null;lastEventByStage.startup=null;seenEventsByStage.freelancer.clear();seenEventsByStage.studio.clear();seenEventsByStage.startup.clear();hasSeenEventByStage.freelancer=false;hasSeenEventByStage.studio=false;hasSeenEventByStage.startup=false;panel.classList.add('hidden');activeTab='office';resetEventTimer(true)
}
if (['studio', 'startup'].includes(a) && !panel.classList.contains('hidden') && activeTab !== 'office' && !activeEvent) renderPanel(activeTab);
});
document.body.appendChild(dev);return dev
}
if(import.meta.env.DEV)window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='d'||e.repeat)return;const target=e.target;if(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement)return;const dev=ensureDevPanel();dev.style.display=dev.style.display==='none'?'block':'none'});
window.addEventListener('laptop-click',()=>{if(running){clickBoost+=300;window.dispatchEvent(new CustomEvent('laptop-feedback'))}});
state.addEventListener('change', () => {
  renderHud();
  refreshPanel();
});
document.querySelectorAll('.bottom-nav button').forEach(b=>b.onclick=()=>b.dataset.tab==='office'?closePanel():openPanel(b.dataset.tab));
$('#close-panel').onclick=()=>{if(!activeEvent)closePanel()};$('#goals-button').onclick=()=>openPanel('goals');
setInterval(()=>{const rate=earlyPassiveIncomeRate(state);if(rate>0){passiveCarry+=rate/4;if(passiveCarry>=1){const whole=Math.floor(passiveCarry);passiveCarry-=whole;state.accruePassiveIncome(whole)}}tryRandomEvent()},250);
renderHud();
}
