const FREELANCER_PROJECTS=[
{id:'bug',name:'Исправить баг',duration:5000,reward:300,rep:1,unlock:0,icon:'🐛'},
{id:'landing',name:'Лендинг для пиццерии',duration:10000,reward:500,rep:2,unlock:1,icon:'🍕'},
{id:'card',name:'Сайт-визитка',duration:15000,reward:800,rep:3,unlock:2,icon:'🌐'},
{id:'corporate',name:'Корпоративный сайт',duration:25000,reward:1500,rep:5,unlock:5,icon:'🏢'},
{id:'shop',name:'Интернет-магазин',duration:40000,reward:3000,rep:8,unlock:8,icon:'🛒'}];
const STUDIO_PROJECTS=[
{id:'small-business',name:'Сайт для малого бизнеса',duration:20000,reward:8000,rep:8,icon:'🏪'},
{id:'studio-shop',name:'Интернет-магазин',duration:30000,reward:15000,rep:12,icon:'🛒'},
{id:'company-service',name:'Сервис для компании',duration:45000,reward:25000,rep:18,icon:'⚙️'},
{id:'enterprise-system',name:'Корпоративная система',duration:60000,reward:40000,rep:25,icon:'🏢'}];
const STARTUP_PROJECTS=[
{id:'startup-audit',name:'Аудит продукта для стартапа',duration:35000,reward:70000,rep:30,icon:'🔎',minProductLevel:1},
{id:'api-integration',name:'API-интеграция для сервиса',duration:50000,reward:120000,rep:45,icon:'🔌',minProductLevel:2},
{id:'corporate-migration',name:'Миграция корпоративной системы',duration:65000,reward:200000,rep:65,icon:'☁️',minProductLevel:2},
{id:'cloud-platform',name:'Облачная платформа для бизнеса',duration:85000,reward:320000,rep:90,icon:'🛰️',minProductLevel:3},
{id:'enterprise-rollout',name:'Enterprise-внедрение',duration:110000,reward:500000,rep:130,icon:'🏙️',minProductLevel:4}];
const FREELANCER_UPGRADES=[
{id:'laptop2',icon:'💻',name:'Подержанный ноутбук',price:1500,text:'+25% скорости',effect:s=>s.speedMultiplier*=1.25},
{id:'dev1',icon:'⚡',name:'Навык разработки',price:1000,text:'+10% скорости',effect:s=>s.speedMultiplier*=1.10},
{id:'experience1',icon:'🧠',name:'Опыт',price:1500,text:'+10% награды',effect:s=>s.rewardMultiplier*=1.10},
{id:'monitor',icon:'🖥️',name:'Второй монитор',price:2500,text:'+15% скорости',effect:s=>s.speedMultiplier*=1.15},
{id:'automation',icon:'🤖',name:'Автоматизация',price:7500,text:'+50 ₽/сек, пока нет активного заказа',effect:s=>s.automation=true}];
const STUDIO_UPGRADES=[
{id:'studio-crm',icon:'📊',name:'CRM для клиентов',price:20000,text:'+10% к награде за контракты',effect:s=>s.rewardMultiplier*=1.10},
{id:'studio-hotkeys',icon:'⌨️',name:'Горячие клавиши',price:25000,text:'Сила клика: 0,3 → 0,4 сек',effect:s=>s.clickPowerMs=Math.max(s.clickPowerMs,400)},
{id:'studio-ads',icon:'📣',name:'Реклама студии',price:30000,text:'+200 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=200},
{id:'studio-processes',icon:'⚙️',name:'Процессы разработки',price:45000,text:'+15% к скорости контрактов',effect:s=>s.speedMultiplier*=1.15},
{id:'studio-cloud',icon:'☁️',name:'Облачные серверы',price:60000,text:'+300 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=300},
{id:'studio-sales',icon:'🤖',name:'Автоматизация отдела продаж',price:100000,text:'+500 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=500}];
const STAFF=[
{role:'junior',icon:'👨‍💻',name:'Junior-разработчик',basePrice:10000,income:100,unlockRep:0,stages:['studio','startup'],text:'+100 ₽/сек'},
{role:'middle',icon:'🧑‍💻',name:'Middle-разработчик',basePrice:35000,income:300,unlockRep:80,stages:['studio','startup'],text:'+300 ₽/сек'},
{role:'pm',icon:'📋',name:'Project Manager',basePrice:90000,income:100,rewardBonus:.05,unlockRep:180,stages:['studio','startup'],text:'+100 ₽/сек и +5% награды'},
{role:'senior',icon:'🧠',name:'Senior-разработчик',basePrice:80000,income:600,speedBonus:.05,unlockRep:150,stages:['startup'],text:'+600 ₽/сек и +5% скорости'},
{role:'marketer',icon:'📣',name:'Маркетолог',basePrice:70000,income:400,unlockRep:120,stages:['startup'],text:'+400 ₽/сек'}];
const PRODUCT_LEVELS={2:{price:80000,users:250,income:200,name:'Командные проекты'},3:{price:160000,users:500,income:400,name:'Интеграции'},4:{price:280000,users:750,income:600,name:'Бизнес-тариф'},5:{price:450000,users:1100,income:900,name:'Enterprise-версия'}};
const SERVER_LEVELS={2:{price:120000,capacity:2000},3:{price:220000,capacity:2000},4:{price:350000,capacity:2000}};
const MARKETING_LEVELS={1:{price:60000,users:400,income:150,name:'Таргетированная реклама'},2:{price:120000,users:800,income:300,name:'Партнёрские интеграции'},3:{price:210000,users:1200,income:450,name:'Большая рекламная кампания'},4:{price:340000,users:1600,income:650,name:'Международное продвижение'}};
const STARTUP_CLICK_UPGRADES=[{id:'startup-click-1',icon:'⚡',name:'Инструменты команды',price:100000,from:400,to:500},{id:'startup-click-2',icon:'🚀',name:'Автоматизация разработки',price:220000,from:500,to:650}];
const STUDIO_PRICE=15000,STARTUP_PRICE=300000,SEVERANCE_RATE=.25;
const RANDOM_EVENTS={freelancer:[],studio:[],startup:[]};
export function bindUI(state){
const $=s=>document.querySelector(s),money=$('#money'),rep=$('#reputation'),income=$('#income'),progress=$('#project-progress'),projectName=$('#project-name'),projectPercent=$('#project-percent'),projectMeta=$('#project-meta'),projectCard=$('#project-card'),idleBadge=$('#idle-badge'),panel=$('#panel'),panelTitle=$('#panel-title'),panelContent=$('#panel-content'),goalsShort=$('#goals-short');
const FIRST_EVENT_MIN_DELAY=120000,FIRST_EVENT_MAX_DELAY=180000;
let running=false,clickBoost=0,activeTab='office',passiveCarry=0,eventOpen=false,lastEventAt=Date.now(),nextEventDelay=firstEventDelay();
const lastEventByStage={freelancer:null,studio:null,startup:null};
const seenEventsByStage={freelancer:new Set(),studio:new Set(),startup:new Set()};
const hasSeenEventByStage={freelancer:false,studio:false,startup:false};
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const currentProjects=()=>state.stage==='freelancer'?FREELANCER_PROJECTS:state.stage==='studio'?STUDIO_PROJECTS:STARTUP_PROJECTS;
const projectUnlocked=p=>state.completedProjects>=(p.unlock??0)&&state.productLevel>=(p.minProductLevel??0);
const projectRequirement=p=>p.minProductLevel?` · нужен CodeFlow v${p.minProductLevel}`:p.unlock?` · нужно ${p.unlock} проектов`:'';
const availableStaff=()=>STAFF.filter(m=>m.stages.includes(state.stage));
const freelancerGoals=()=>[{ok:state.completedProjects>=10,text:`Выполнить 10 проектов (${Math.min(state.completedProjects,10)}/10)`},{ok:state.automation,text:'Настроить автоматизацию'},{ok:state.money>=STUDIO_PRICE,text:`Накопить ${fmt(STUDIO_PRICE)} ₽ (${fmt(state.money)}/${fmt(STUDIO_PRICE)})`}];
const studioGoals=()=>[{ok:state.juniors>=3,text:`Нанять 3 Junior-разработчиков (${state.juniors}/3)`},{ok:state.reputation>=250,text:`Получить 250 репутации (${state.reputation}/250)`},{ok:state.money>=500000,text:`Накопить 500 000 ₽ (${fmt(state.money)}/500 000)`},{ok:state.purchases.has('studio-sales'),text:'Автоматизировать отдел продаж'}];
const startupGoals=()=>[{ok:state.productLevel>=4,text:`Развить продукт до версии 4 (${state.productLevel}/4)`},{ok:state.productUsers>=3000,text:`Привлечь 3 000 пользователей (${fmt(state.productUsers)}/3 000)`},{ok:state.serverCapacity>=5000,text:`Поднять серверы до 5 000 мест (${fmt(state.serverCapacity)}/5 000)`},{ok:state.productIncomePerSecond>=2000,text:`Доход продукта 2 000 ₽/сек (+${fmt(state.productIncomePerSecond)})`}];
const goals=()=>state.stage==='freelancer'?freelancerGoals():state.stage==='studio'?studioGoals():startupGoals();
const card=html=>`<div class="item-card">${html}</div>`;
function randomEventDelay(){return 90000+Math.random()*90000}
function firstEventDelay(){return FIRST_EVENT_MIN_DELAY+Math.random()*(FIRST_EVENT_MAX_DELAY-FIRST_EVENT_MIN_DELAY)}
function resetEventTimer(firstForStage=false){lastEventAt=Date.now();nextEventDelay=firstForStage?firstEventDelay():randomEventDelay()}
function enterStageEventCooldown(){resetEventTimer(!hasSeenEventByStage[state.stage])}
function pickRandomEvent(){const stage=state.stage,pool=RANDOM_EVENTS[stage]||[];if(!pool.length)return null;const seen=seenEventsByStage[stage];if(seen.size>=pool.length)seen.clear();let candidates=pool.filter(e=>!seen.has(e.id));if(candidates.length>1&&lastEventByStage[stage])candidates=candidates.filter(e=>e.id!==lastEventByStage[stage]);if(!candidates.length)candidates=pool.filter(e=>e.id!==lastEventByStage[stage]);const event=candidates[Math.floor(Math.random()*candidates.length)];seen.add(event.id);lastEventByStage[stage]=event.id;return event}
function renderHud(){money.textContent=`💰 ${fmt(state.money)} ₽`;rep.textContent=`⭐ ${state.reputation}`;const gs=goals();goalsShort.textContent=`${gs.filter(g=>g.ok).length}/${gs.length}`;income.classList.toggle('hidden',state.stage==='freelancer');income.textContent=`💵 +${fmt(state.stage==='startup'?state.totalIncomePerSecond:state.totalStudioIncomePerSecond)} ₽/сек`;idleBadge.classList.toggle('hidden',!(state.stage==='freelancer'&&state.automation&&!running));document.querySelectorAll('.stage-only').forEach(x=>x.classList.toggle('hidden',state.stage==='freelancer'))}
function renderUpgradeList(upgrades,intro,studio=false){const hero=studio?'<div class="goal-hero"><span>🏢</span><div><small>Развитие студии</small><h3>Строй бизнес, а не только команду</h3></div></div>':'';panelContent.innerHTML=`${hero}<p class="panel-note">${intro}</p><div class="card-list">${upgrades.map(u=>{const bought=state.purchases.has(u.id);return card(`<div class="item-main"><div class="item-icon">${u.icon}</div><div><strong>${u.name}</strong><small>${u.text}</small></div></div><div class="item-actions"><b>${bought?'Куплено':fmt(u.price)+' ₽'}</b><button data-upgrade="${u.id}" ${(bought||state.money<u.price)?'disabled':''}>${bought?'✓':'Купить'}</button></div>`)}).join('')}</div>`;panelContent.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{const u=upgrades.find(x=>x.id===b.dataset.upgrade);if(u&&state.buy(u.id,u.price,u.effect)){window.dispatchEvent(new CustomEvent('office-upgrade',{detail:u.id}));renderHud();renderPanel('growth')}})}
function renderTeam(){panelTitle.textContent='Команда';panelContent.innerHTML='<p class="panel-note">Команда работает как раньше.</p>'}
function renderStartupGrowth(){panelTitle.textContent='Развитие стартапа';const nextClick=STARTUP_CLICK_UPGRADES.find(u=>!state.purchases.has(u.id));const clickCard=nextClick?card(`<div class="item-main"><div class="item-icon">${nextClick.icon}</div><div><strong>${nextClick.name}</strong><small>Сила клика: ${(state.clickPowerMs/1000).toLocaleString('ru-RU')} → ${(nextClick.to/1000).toLocaleString('ru-RU')} сек</small></div></div><div class="item-actions"><b>${fmt(nextClick.price)} ₽</b><button id="startup-click-upgrade" ${state.money<nextClick.price?'disabled':''}>Улучшить</button></div>`):card(`<div class="item-main"><div class="item-icon">⚡</div><div><strong>Инструменты разработки</strong><small>Сила клика: ${(state.clickPowerMs/1000).toLocaleString('ru-RU')} сек</small></div></div><div class="item-actions"><b>MAX</b><button disabled>Готово</button></div>`);panelContent.innerHTML=`<div class="goal-hero"><span>🚀</span><div><small>Собственный SaaS-продукт</small><h3>CodeFlow v${state.productLevel}</h3></div></div>${clickCard}<p class="panel-note">Прокачка клика сохраняется между главами.</p>`;const b=$('#startup-click-upgrade');if(b&&nextClick)b.onclick=()=>{if(state.buy(nextClick.id,nextClick.price,s=>s.clickPowerMs=Math.max(s.clickPowerMs,nextClick.to)))renderStartupGrowth()}}
function renderWork(){panelTitle.textContent='Работа';panelContent.innerHTML='<p class="panel-note">Выбери контракт.</p>'}
function renderPanel(tab){activeTab=tab;document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));panel.classList.remove('hidden');if(tab==='work')renderWork();else if(tab==='growth'){if(state.stage==='startup')renderStartupGrowth();else{panelTitle.textContent='Развитие';state.stage==='freelancer'?renderUpgradeList(FREELANCER_UPGRADES,'Улучшай личную эффективность и подготовься к открытию студии.'):renderUpgradeList(STUDIO_UPGRADES,'Инвестируй в инфраструктуру.',true)}}else if(tab==='team')renderTeam()}
function closePanel(){panel.classList.add('hidden');activeTab='office';document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='office'))}
function beginProject(p){if(running)return;running=true;clickBoost=0;projectCard.classList.remove('hidden');projectName.textContent=p.name;projectMeta.textContent=`${fmt(p.reward)} ₽ · +${p.rep} ⭐`;progress.style.width='0%';projectPercent.textContent='0%';const duration=p.duration/state.speedMultiplier,startedAt=performance.now();const frame=now=>{const v=Math.min(1,(now-startedAt+clickBoost)/duration);progress.style.width=`${v*100}%`;projectPercent.textContent=`${Math.floor(v*100)}%`;if(v<1)return requestAnimationFrame(frame);state.completeProject(p.reward,p.rep);running=false;projectName.textContent=`✅ ${p.name}`;projectPercent.textContent='100%';setTimeout(()=>projectCard.classList.add('hidden'),1100)};requestAnimationFrame(frame)}
window.addEventListener('laptop-click',()=>{if(running){clickBoost+=state.clickPowerMs;window.dispatchEvent(new CustomEvent('laptop-feedback'))}});
state.addEventListener('change',renderHud);
document.querySelectorAll('.bottom-nav button').forEach(b=>b.onclick=()=>b.dataset.tab==='office'?closePanel():renderPanel(b.dataset.tab));
$('#close-panel').onclick=closePanel;
setInterval(()=>{let rate=0;if(state.stage==='freelancer'&&state.automation&&!running)rate=50;else if(state.stage==='studio')rate=state.totalStudioIncomePerSecond;else if(state.stage==='startup')rate=state.totalIncomePerSecond;if(rate>0){passiveCarry+=rate/4;if(passiveCarry>=1){const whole=Math.floor(passiveCarry);passiveCarry-=whole;state.addMoney(whole)}}},250);
renderHud();
}