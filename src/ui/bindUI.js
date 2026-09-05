const FREELANCER_PROJECTS = [
  { id:'bug', name:'Исправить баг', duration:5000, reward:300, rep:1, unlock:0, icon:'🐛' },
  { id:'landing', name:'Лендинг для пиццерии', duration:10000, reward:500, rep:2, unlock:1, icon:'🍕' },
  { id:'card', name:'Сайт-визитка', duration:15000, reward:800, rep:3, unlock:2, icon:'🌐' },
  { id:'corporate', name:'Корпоративный сайт', duration:25000, reward:1500, rep:5, unlock:5, icon:'🏢' },
  { id:'shop', name:'Интернет-магазин', duration:40000, reward:3000, rep:8, unlock:8, icon:'🛒' }
];
const STUDIO_PROJECTS = [
  { id:'small-business', name:'Сайт для малого бизнеса', duration:20000, reward:8000, rep:8, icon:'🏪' },
  { id:'studio-shop', name:'Интернет-магазин', duration:30000, reward:15000, rep:12, icon:'🛒' },
  { id:'company-service', name:'Сервис для компании', duration:45000, reward:25000, rep:18, icon:'⚙️' },
  { id:'enterprise-system', name:'Корпоративная система', duration:60000, reward:40000, rep:25, icon:'🏢' }
];
const FREELANCER_UPGRADES = [
  { id:'laptop2',icon:'💻',name:'Подержанный ноутбук',price:1500,text:'+25% скорости',effect:s=>s.speedMultiplier*=1.25 },
  { id:'dev1',icon:'⚡',name:'Навык разработки',price:1000,text:'+10% скорости',effect:s=>s.speedMultiplier*=1.10 },
  { id:'experience1',icon:'🧠',name:'Опыт',price:1500,text:'+10% награды',effect:s=>s.rewardMultiplier*=1.10 },
  { id:'monitor',icon:'🖥️',name:'Второй монитор',price:2500,text:'+15% скорости',effect:s=>s.speedMultiplier*=1.15 },
  { id:'automation',icon:'🤖',name:'Автоматизация',price:7500,text:'+50 ₽/сек, пока нет активного заказа',effect:s=>s.automation=true }
];
const STUDIO_UPGRADES = [
  { id:'studio-crm',icon:'📊',name:'CRM для клиентов',price:20000,text:'+10% к награде за контракты',effect:s=>s.rewardMultiplier*=1.10 },
  { id:'studio-ads',icon:'📣',name:'Реклама студии',price:30000,text:'+200 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=200 },
  { id:'studio-processes',icon:'⚙️',name:'Процессы разработки',price:45000,text:'+15% к скорости контрактов',effect:s=>s.speedMultiplier*=1.15 },
  { id:'studio-cloud',icon:'☁️',name:'Облачные серверы',price:60000,text:'+300 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=300 },
  { id:'studio-sales',icon:'🤖',name:'Автоматизация отдела продаж',price:100000,text:'+500 ₽/сек пассивного дохода',effect:s=>s.studioIncomePerSecond+=500 }
];
const STAFF = [
  {role:'junior',icon:'👨‍💻',name:'Junior-разработчик',basePrice:10000,income:100,unlockRep:0,text:'+100 ₽/сек'},
  {role:'middle',icon:'🧑‍💻',name:'Middle-разработчик',basePrice:35000,income:300,unlockRep:80,text:'+300 ₽/сек'},
  {role:'marketer',icon:'📣',name:'Маркетолог',basePrice:70000,income:400,unlockRep:120,text:'+400 ₽/сек'},
  {role:'senior',icon:'🧠',name:'Senior-разработчик',basePrice:80000,income:600,speedBonus:.05,unlockRep:150,text:'+600 ₽/сек и +5% скорости'},
  {role:'pm',icon:'📋',name:'Project Manager',basePrice:90000,income:100,rewardBonus:.05,unlockRep:180,text:'+100 ₽/сек и +5% награды'}
];
const STUDIO_PRICE=15000, STARTUP_PRICE=300000, SEVERANCE_RATE=.25;

export function bindUI(state){
 const $=s=>document.querySelector(s), money=$('#money'),rep=$('#reputation'),income=$('#income'),progress=$('#project-progress'),projectName=$('#project-name'),projectPercent=$('#project-percent'),projectMeta=$('#project-meta'),projectCard=$('#project-card'),idleBadge=$('#idle-badge'),panel=$('#panel'),panelTitle=$('#panel-title'),panelContent=$('#panel-content'),goalsShort=$('#goals-short');
 let running=false,clickBoost=0,activeTab='office',passiveCarry=0;
 const fmt=n=>Math.round(n).toLocaleString('ru-RU');
 const unlocked=p=>state.completedProjects>=(p.unlock??0);
 const currentProjects=()=>state.stage==='freelancer'?FREELANCER_PROJECTS:STUDIO_PROJECTS;
 const freelancerGoals=()=>[{ok:state.completedProjects>=10,text:`Выполнить 10 проектов (${Math.min(state.completedProjects,10)}/10)`},{ok:state.automation,text:'Настроить автоматизацию'},{ok:state.money>=STUDIO_PRICE,text:`Накопить ${fmt(STUDIO_PRICE)} ₽ (${fmt(state.money)}/${fmt(STUDIO_PRICE)})`}];
 const studioGoals=()=>[{ok:state.juniors>=3,text:`Нанять 3 Junior-разработчиков (${state.juniors}/3)`},{ok:state.reputation>=250,text:`Получить 250 репутации (${state.reputation}/250)`},{ok:state.money>=500000,text:`Накопить 500 000 ₽ (${fmt(state.money)}/500 000)`},{ok:state.purchases.has('studio-sales'),text:'Автоматизировать отдел продаж'}];
 const startupGoals=()=>[{ok:state.productLevel>=4,text:`Развить продукт до версии 4 (${state.productLevel}/4)`},{ok:state.productUsers>=3000,text:`Привлечь 3 000 пользователей (${fmt(state.productUsers)}/3 000)`},{ok:state.serverCapacity>=5000,text:`Поднять серверы до 5 000 мест (${fmt(state.serverCapacity)}/5 000)`},{ok:state.productIncomePerSecond>=2000,text:`Доход продукта 2 000 ₽/сек (+${fmt(state.productIncomePerSecond)})`}];
 const goals=()=>state.stage==='freelancer'?freelancerGoals():state.stage==='studio'?studioGoals():startupGoals();
 const card=html=>`<div class="item-card">${html}</div>`;

 function renderHud(){
  money.textContent=`💰 ${fmt(state.money)} ₽`; rep.textContent=`⭐ ${state.reputation}`;
  const gs=goals(); goalsShort.textContent=`${gs.filter(g=>g.ok).length}/${gs.length}`;
  income.classList.toggle('hidden',state.stage==='freelancer');
  income.textContent=`💵 +${fmt(state.stage==='startup'?state.totalIncomePerSecond:state.totalStudioIncomePerSecond)} ₽/сек`;
  idleBadge.classList.toggle('hidden',!(state.stage==='freelancer'&&state.automation&&!running));
  document.querySelectorAll('.stage-only').forEach(x=>x.classList.toggle('hidden',state.stage==='freelancer'));
 }
 function renderUpgradeList(upgrades,intro,studio=false){
  const hero=studio?'<div class="goal-hero"><span>🏢</span><div><small>Развитие студии</small><h3>Строй бизнес, а не только команду</h3></div></div>':'';
  panelContent.innerHTML=`${hero}<p class="panel-note">${intro}</p><div class="card-list">${upgrades.map(u=>{const bought=state.purchases.has(u.id);return card(`<div class="item-main"><div class="item-icon">${u.icon}</div><div><strong>${u.name}</strong><small>${u.text}</small></div></div><div class="item-actions"><b>${bought?'Куплено':fmt(u.price)+' ₽'}</b><button data-upgrade="${u.id}" ${(bought||state.money<u.price)?'disabled':''}>${bought?'✓':'Купить'}</button></div>`)}).join('')}</div>`;
  panelContent.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{const u=upgrades.find(x=>x.id===b.dataset.upgrade);if(u&&state.buy(u.id,u.price,u.effect)){window.dispatchEvent(new CustomEvent('office-upgrade',{detail:u.id}));renderHud();renderPanel('growth')}});
 }
 function showFireConfirm(member,severance){
  const lost=[member.income?`−${fmt(member.income)} ₽/сек`:null,member.speedBonus?`−${Math.round(member.speedBonus*100)}% скорости`:null,member.rewardBonus?`−${Math.round(member.rewardBonus*100)}% награды`:null].filter(Boolean).join(' · ');
  panelContent.innerHTML=`<div class="confirm-card"><div class="confirm-icon">⚠️</div><h3>Уволить ${member.name}?</h3><p>Сотруднику нужно выплатить выходное пособие <b>${fmt(severance)} ₽</b>.</p><small>${lost?`После увольнения: ${lost}`:'Рабочее место освободится.'}</small><div class="confirm-actions"><button id="cancel-fire">Отмена</button><button id="confirm-fire" class="danger-action">Уволить</button></div></div>`;
  $('#cancel-fire').onclick=renderTeam;
  $('#confirm-fire').onclick=()=>{if(state.fireEmployee({...member,severance})){window.dispatchEvent(new CustomEvent('team-change',{detail:state.employeeCount}));renderHud();renderTeam()}};
 }
 function renderTeam(){
  panelTitle.textContent='Команда'; const full=state.employeeCount>=state.employeeLimit;
  panelContent.innerHTML=`<div class="team-summary"><span>👥 Сотрудники: <b>${state.employeeCount}/${state.employeeLimit}</b></span><span>💵 Команда: <b>+${fmt(state.teamIncomePerSecond)} ₽/сек</b></span></div><p class="panel-note">${full?'Все рабочие места заняты. Освободи место увольнением.':`Доступно рабочих мест: ${state.employeeLimit-state.employeeCount}.`}</p><div class="card-list">${STAFF.map(m=>{const c=state.staff[m.role]??0,hp=Math.round(m.basePrice*Math.pow(1.35,c)),lp=c?Math.round(m.basePrice*Math.pow(1.35,c-1)):0,sev=Math.max(1,Math.round(lp*SEVERANCE_RATE)),locked=state.reputation<m.unlockRep,hd=full||locked||state.money<hp,fd=!c||state.money<sev;return card(`<div class="item-main"><div class="item-icon">${m.icon}</div><div><strong>${m.name}${c?` ×${c}`:''}</strong><small>${m.text}${m.unlockRep?` · нужно ${m.unlockRep} ⭐`:''}</small>${c?`<small>Выходное пособие: ${fmt(sev)} ₽</small>`:''}</div></div><div class="item-actions"><b>${locked?'Закрыто':fmt(hp)+' ₽'}</b><button data-hire-role="${m.role}" ${hd?'disabled':''}>${full?'Нет мест':locked?'🔒':'Нанять'}</button>${c?`<button class="danger-action" data-fire-role="${m.role}" ${fd?'disabled':''}>Уволить</button>`:''}</div>`)}).join('')}</div>`;
  panelContent.querySelectorAll('[data-hire-role]').forEach(b=>b.onclick=()=>{const m=STAFF.find(x=>x.role===b.dataset.hireRole),c=state.staff[m.role]??0,price=Math.round(m.basePrice*Math.pow(1.35,c));if(state.hireEmployee({...m,price})){window.dispatchEvent(new CustomEvent('team-change',{detail:state.employeeCount}));renderHud();renderTeam()}});
  panelContent.querySelectorAll('[data-fire-role]').forEach(b=>b.onclick=()=>{const m=STAFF.find(x=>x.role===b.dataset.fireRole),c=state.staff[m.role]??0;if(!c)return;const lp=Math.round(m.basePrice*Math.pow(1.35,c-1)),sev=Math.max(1,Math.round(lp*SEVERANCE_RATE));showFireConfirm(m,sev)});
 }
 function renderStartup(){
  panelTitle.textContent='Продукт';
  const nextPrice=80000*state.productLevel,nextUsers=250*state.productLevel,nextIncome=200*state.productLevel,productBlocked=state.productUsers+nextUsers>state.serverCapacity;
  const serverPrice=100000+state.serverCapacity*20,marketingPrice=60000*(state.marketingLevel+1),marketingUsers=400*(state.marketingLevel+1),marketingIncome=150*(state.marketingLevel+1),marketingBlocked=state.productUsers+marketingUsers>state.serverCapacity;
  panelContent.innerHTML=`<div class="goal-hero"><span>🚀</span><div><small>Собственный SaaS-продукт</small><h3>CodeFlow v${state.productLevel}</h3></div></div><div class="startup-stats"><span>👥 <b>${fmt(state.productUsers)}</b><small>пользователей</small></span><span>🖥️ <b>${fmt(state.serverCapacity)}</b><small>мест на серверах</small></span><span>💵 <b>+${fmt(state.productIncomePerSecond)}</b><small>₽/сек с продукта</small></span></div><div class="card-list">${card(`<div class="item-main"><div class="item-icon">🧩</div><div><strong>Версия ${state.productLevel+1}</strong><small>Новые функции · +${fmt(nextUsers)} пользователей · +${fmt(nextIncome)} ₽/сек</small></div></div><div class="item-actions"><b>${fmt(nextPrice)} ₽</b><button id="upgrade-product" ${(state.money<nextPrice||productBlocked)?'disabled':''}>Разработать</button></div>`)}${card(`<div class="item-main"><div class="item-icon">🖥️</div><div><strong>Расширить серверы</strong><small>+2 000 мест для пользователей</small></div></div><div class="item-actions"><b>${fmt(serverPrice)} ₽</b><button id="upgrade-servers" ${state.money<serverPrice?'disabled':''}>Расширить</button></div>`)}${card(`<div class="item-main"><div class="item-icon">📣</div><div><strong>Маркетинговая кампания</strong><small>+${fmt(marketingUsers)} пользователей · +${fmt(marketingIncome)} ₽/сек</small></div></div><div class="item-actions"><b>${fmt(marketingPrice)} ₽</b><button id="run-marketing" ${(state.money<marketingPrice||marketingBlocked)?'disabled':''}>Запустить</button></div>`)}</div>${(productBlocked||marketingBlocked)?'<p class="panel-note">⚠️ Для дальнейшего роста сначала увеличь серверную мощность.</p>':''}`;
  $('#upgrade-product').onclick=()=>{if(state.upgradeProduct({price:nextPrice,users:nextUsers,income:nextIncome})){renderHud();renderStartup()}};
  $('#upgrade-servers').onclick=()=>{if(state.upgradeServers(serverPrice,2000)){renderHud();renderStartup()}};
  $('#run-marketing').onclick=()=>{if(state.runMarketing(marketingPrice,marketingUsers,marketingIncome)){renderHud();renderStartup()}};
 }
 function renderPanel(tab){
  activeTab=tab;document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  if(state.stage==='startup'&&(tab==='work'||tab==='growth')){renderStartup();return}
  if(tab==='work'){
   panelTitle.textContent=state.stage==='freelancer'?'Работа':'Контракты студии';
   if(running){panelContent.innerHTML='<div class="goal-hero"><span>💻</span><div><small>Проект уже выполняется</small><h3>Сначала заверши текущий заказ</h3></div></div><p class="panel-note">Нажимай на любой ноутбук в офисе, чтобы ускорять текущий проект.</p>';return}
   const projects=currentProjects(),intro=state.stage==='freelancer'?'Начни с простых задач. Новые заказы открываются по мере выполненных проектов.':'Студия берёт более крупные контракты.';
   panelContent.innerHTML=`<p class="panel-note">${intro}</p><div class="card-list">${projects.map(p=>card(`<div class="item-main"><div class="item-icon">${p.icon}</div><div><strong>${p.name}</strong><small>${p.duration/1000} сек · +${p.rep} ⭐ ${p.unlock?`· нужно ${p.unlock} проектов`:''}</small></div></div><div class="item-actions"><b>${fmt(p.reward)} ₽</b><button data-project="${p.id}" ${!unlocked(p)?'disabled':''}>${unlocked(p)?'Взять':'🔒'}</button></div>`)).join('')}</div>`;
   panelContent.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{const p=projects.find(x=>x.id===b.dataset.project);if(p){closePanel();beginProject(p)}});
  }else if(tab==='growth'){panelTitle.textContent='Развитие';state.stage==='freelancer'?renderUpgradeList(FREELANCER_UPGRADES,'Улучшай личную эффективность и подготовься к открытию студии.'):renderUpgradeList(STUDIO_UPGRADES,'Инвестируй в инфраструктуру.',true)}
  else if(tab==='team')renderTeam();
  else if(tab==='goals'){
   panelTitle.textContent='Цель главы';const gs=goals(),ready=gs.every(g=>g.ok);
   if(state.stage==='freelancer'){
    panelContent.innerHTML=`<div class="goal-hero"><span>🏢</span><div><small>Следующий этап</small><h3>Открыть студию</h3></div></div><div class="goal-list">${gs.map(g=>`<div class="goal ${g.ok?'done':''}">${g.ok?'✅':'⬜'} <span>${g.text}</span></div>`).join('')}</div>${card(`<div class="item-main"><div class="item-icon">🔑</div><div><strong>Открытие студии</strong><small>Аренда офиса, мебель и запуск бизнеса.</small></div></div><div class="item-actions"><b>${fmt(STUDIO_PRICE)} ₽</b><button id="open-studio" ${ready?'':'disabled'}>Открыть</button></div>`)}`;
    const b=$('#open-studio');if(b&&ready)b.onclick=()=>{if(state.openStudio(STUDIO_PRICE)){closePanel();window.dispatchEvent(new CustomEvent('stage-change',{detail:'studio'}));renderHud()}};
   }else if(state.stage==='studio'){
    const can=ready&&state.money>=STARTUP_PRICE&&!state.startupFunded;
    panelContent.innerHTML=`<div class="goal-hero"><span>🚀</span><div><small>Следующий этап</small><h3>Создать стартап</h3></div></div><div class="goal-list">${gs.map(g=>`<div class="goal ${g.ok?'done':''}">${g.ok?'✅':'⬜'} <span>${g.text}</span></div>`).join('')}</div>${card(`<div class="item-main"><div class="item-icon">💸</div><div><strong>Инвестиция в стартап</strong><small>Запуск собственного продукта.</small></div></div><div class="item-actions"><b>${fmt(STARTUP_PRICE)} ₽</b><button id="fund-startup" ${can?'':'disabled'}>Создать</button></div>`)}`;
    const b=$('#fund-startup');if(b&&can)b.onclick=()=>{if(state.fundStartup(STARTUP_PRICE)){closePanel();window.dispatchEvent(new CustomEvent('stage-change',{detail:'startup'}));renderHud()}};
   }else panelContent.innerHTML=`<div class="goal-hero"><span>📈</span><div><small>Глава 3</small><h3>Масштабировать стартап</h3></div></div><div class="goal-list">${gs.map(g=>`<div class="goal ${g.ok?'done':''}">${g.ok?'✅':'⬜'} <span>${g.text}</span></div>`).join('')}</div><p class="panel-note">${ready?'Базовые цели стартапа выполнены. Следующим этапом станет полноценная IT-компания.':'Развивай продукт, инфраструктуру и аудиторию.'}</p>`;
  }
 }
 function openPanel(tab){panel.classList.remove('hidden');renderPanel(tab)}
 function closePanel(){panel.classList.add('hidden');document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='office'));activeTab='office'}
 function beginProject(project){if(running)return;running=true;clickBoost=0;projectCard.classList.remove('hidden');idleBadge.classList.add('hidden');projectName.textContent=project.name;projectMeta.textContent=`${fmt(project.reward)} ₽ · +${project.rep} ⭐`;progress.style.width='0%';projectPercent.textContent='0%';const duration=project.duration/state.speedMultiplier,startedAt=performance.now();const frame=now=>{const v=Math.min(1,(now-startedAt+clickBoost)/duration);progress.style.width=`${v*100}%`;projectPercent.textContent=`${Math.floor(v*100)}%`;if(v<1){requestAnimationFrame(frame);return}const earned=Math.round(project.reward*state.rewardMultiplier);state.completeProject(project.reward,project.rep);running=false;projectPercent.textContent='100%';projectName.textContent=`✅ ${project.name}`;projectMeta.textContent=`+${fmt(earned)} ₽ · +${project.rep} ⭐`;window.dispatchEvent(new CustomEvent('project-complete'));renderHud();if(!panel.classList.contains('hidden')&&activeTab==='work')renderPanel('work');setTimeout(()=>projectCard.classList.add('hidden'),1100)};requestAnimationFrame(frame)}
 function resetStaff(){state.staff={junior:0,middle:0,senior:0,pm:0,marketer:0};state.juniors=0;state.teamIncomePerSecond=0}
 function ensureDevPanel(){let dev=$('#dev-panel');if(dev)return dev;dev=document.createElement('div');dev.id='dev-panel';dev.style.cssText='position:fixed;right:16px;top:76px;z-index:9999;width:260px;padding:14px;border-radius:16px;background:rgba(15,18,28,.96);color:white;display:none';dev.innerHTML='<div><strong>🧪 DEV-панель</strong></div><div style="display:grid;gap:8px;margin-top:10px"><button data-dev="money">+100 000 ₽</button><button data-dev="rep">+100 репутации</button><button data-dev="studio">Открыть студию</button><button data-dev="startup">Открыть стартап</button><button data-dev="reset">Сбросить прогресс</button></div>';dev.addEventListener('click',e=>{const a=e.target?.dataset?.dev;if(a==='money')state.addMoney(100000);else if(a==='rep'){state.reputation+=100;state.emitChange()}else if(a==='studio'&&state.stage==='freelancer'){state.openStudio();window.dispatchEvent(new CustomEvent('stage-change',{detail:'studio'}))}else if(a==='startup'){if(state.stage==='freelancer')state.openStudio();state.money+=STARTUP_PRICE;state.fundStartup(STARTUP_PRICE);window.dispatchEvent(new CustomEvent('stage-change',{detail:'startup'}))}else if(a==='reset'){state.money=0;state.reputation=0;state.completedProjects=0;state.speedMultiplier=1;state.rewardMultiplier=1;state.automation=false;state.purchases.clear();state.stage='freelancer';resetStaff();state.studioIncomePerSecond=0;state.startupFunded=false;state.productLevel=0;state.productUsers=0;state.productIncomePerSecond=0;state.serverCapacity=1000;state.marketingLevel=0;state.employeeLimit=6;state.emitChange();window.dispatchEvent(new CustomEvent('stage-change',{detail:'freelancer'}));closePanel()}renderHud();if(!panel.classList.contains('hidden')&&activeTab!=='office')renderPanel(activeTab)});document.body.appendChild(dev);return dev}
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='d'||e.repeat)return;const dev=ensureDevPanel();dev.style.display=dev.style.display==='none'?'block':'none'});
 window.addEventListener('laptop-click',()=>{if(running)clickBoost+=300});
 state.addEventListener('change',renderHud);
 document.querySelectorAll('.bottom-nav button').forEach(b=>b.onclick=()=>b.dataset.tab==='office'?closePanel():openPanel(b.dataset.tab));
 $('#close-panel').onclick=closePanel;$('#goals-button').onclick=()=>openPanel('goals');
 setInterval(()=>{let rate=0;if(state.stage==='freelancer'&&state.automation&&!running)rate=50;else if(state.stage==='studio')rate=state.totalStudioIncomePerSecond;else if(state.stage==='startup')rate=state.totalIncomePerSecond;if(rate<=0)return;passiveCarry+=rate/4;if(passiveCarry>=1){const whole=Math.floor(passiveCarry);passiveCarry-=whole;state.addMoney(whole)}},250);
 renderHud();
}
