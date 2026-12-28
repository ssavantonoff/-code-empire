import { freelancerIcon } from './freelancerIcons.js';
import { companyIcon, setCompanyIcon } from './companyVisualIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
import { companyBusinessScoringLevel } from './companyV3.js';

const UNLOCK_PROFIT = 6_000;
const POINTS = 10;
const SPECIALTY_BONUS = .25;

const BUSINESSES = [
  {id:'cloud',icon:'☁️',name:'Облачная платформа',costs:[300_000,750_000,1_500_000],income:[1_000,1_800,3_200],specialty:'capacity',specialtyLabel:'Мощности'},
  {id:'analytics',icon:'📊',name:'Бизнес-аналитика',costs:[350_000,850_000,1_650_000],income:[1_100,2_000,3_500],specialty:'product',specialtyLabel:'Продукт'},
  {id:'security',icon:'🛡️',name:'Защита бизнеса',costs:[400_000,950_000,1_800_000],income:[1_200,2_200,3_800],specialty:'service',specialtyLabel:'Сервис'},
  {id:'hosting',icon:'🌐',name:'Хостинг',costs:[250_000,650_000,1_350_000],income:[850,1_600,2_900],specialty:'ads',specialtyLabel:'Реклама'}
];
const STAGES=['Запуск','Масштабирование','Лидер рынка'];
const ALLOCATION=[['product','📦','Продукт'],['capacity','🖥️','Мощности'],['ads','📣','Реклама'],['service','🎧','Сервис']];
const CONDITIONS={
 demand:{title:'Спрос',values:[{label:'Низкий',hint:'Клиентов мало — бизнесу сложнее расти.',impact:{ads:3,product:1}},{label:'Средний',hint:'Клиенты приходят стабильно, без резкого роста.',impact:{ads:1,capacity:1}},{label:'Высокий',hint:'Клиентов становится много, система должна выдержать рост.',impact:{capacity:3,product:1}}]},
 competition:{title:'Конкуренция',values:[{label:'Слабая',hint:'На рынке мало сильных альтернатив.',impact:{product:1}},{label:'Средняя',hint:'За внимание клиентов приходится конкурировать.',impact:{product:2,ads:1}},{label:'Сильная',hint:'Сильные продукты активно борются за тех же клиентов.',impact:{product:3,ads:2}}]},
 load:{title:'Нагрузка',values:[{label:'Низкая',hint:'Инфраструктура работает с большим запасом.',impact:{capacity:1}},{label:'Средняя',hint:'Нагрузка заметна, но система пока справляется.',impact:{capacity:2,service:1}},{label:'Высокая',hint:'Инфраструктура работает близко к пределу.',impact:{capacity:3,service:1}}]},
 clients:{title:'Клиенты',values:[{label:'Обычные',hint:'Большинству достаточно базового качества обслуживания.',impact:{service:1}},{label:'Требовательные',hint:'Клиенты ждут качественный продукт и хорошую поддержку.',impact:{service:2,product:1}},{label:'Корпоративные',hint:'Крупным клиентам особенно важны качество и обслуживание.',impact:{service:3,product:2}}]}
};

export function bindCompanyBusinessCenter(state){
 const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content'),nav=document.querySelector('.bottom-nav');if(!panel||!title||!content||!nav)return;
 const fmt=value=>Math.round(value).toLocaleString('ru-RU');let session=null,previousTaskMarker='false';if(typeof state.companyBusinessTutorialSeen!=='boolean')state.companyBusinessTutorialSeen=false;
 const style=document.createElement('style');style.textContent=`
.business-center-summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.business-center-summary>div{padding:12px;border-radius:13px;background:#172a44;text-align:center}.business-center-summary b{display:block;font-size:17px}.business-section-title{margin:18px 0 8px;color:#9db2c9;font-size:11px;font-weight:900;letter-spacing:.08em}.business-stage-list{display:grid;gap:8px}.business-stage{padding:12px;border-radius:13px;background:#132238;border:1px solid rgba(255,255,255,.07)}.business-stage-head{display:flex;justify-content:space-between;gap:10px;align-items:center}.business-stage small{color:#9db2c9}.business-stage-action{display:grid;gap:4px;justify-items:end}.business-stage-action small{font-size:10px}.business-stage button,.business-center-back{border:0;border-radius:9px;padding:8px 10px;background:#3c76dc;color:#fff;font-weight:800;cursor:pointer}.business-stage button:disabled{opacity:.45}.business-center-back{margin-top:12px;background:#263a55}.business-market{display:grid;gap:8px;margin:12px 0}.business-market-item{padding:10px 11px;border-radius:11px;background:#172a44}.business-market-head{display:flex;justify-content:space-between;gap:8px}.business-market-head b{font-size:12px}.business-market-item small{display:block;margin-top:4px;color:#91a6bd;line-height:1.35}.business-specialty{margin:10px 0 12px;padding:10px 11px;border-radius:11px;background:#18345a;border:1px solid rgba(96,165,250,.24)}.business-specialty strong{display:block;font-size:12px}.business-specialty small{display:block;margin-top:3px;color:#a9c5e8;line-height:1.35}.business-points{display:grid;gap:8px}.business-point{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:11px;border-radius:12px;background:#132238}.business-point.specialty{border:1px solid rgba(96,165,250,.35);background:#162b47}.business-point small{display:block;margin-top:2px;color:#91a6bd;font-size:10px;line-height:1.3}.business-point .specialty-note{color:#9bc5ff}.business-point-controls{display:flex;align-items:center;gap:7px}.business-point-controls button{width:30px;height:30px;border:0;border-radius:8px;background:#263a55;color:#fff;font-weight:900;cursor:pointer}.business-point-controls b{min-width:18px;text-align:center}.business-budget{display:flex;justify-content:space-between;margin:12px 0;padding:12px;border-radius:12px;background:#172a44}.business-result-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.business-result-grid div{padding:11px;border-radius:11px;background:#172a44;display:flex;justify-content:space-between}.business-result-score{text-align:center;padding:20px;border-radius:16px;background:#172a44;margin-bottom:12px}.business-result-score strong{display:block;font-size:34px}.company-business-subsection{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.07)}.business-unlock-ready{margin-top:14px}.business-unlock-ready .primary{margin-top:12px}.business-tutorial-list{display:grid;gap:8px;margin:14px 0}.business-tutorial-list div{padding:10px 11px;border-radius:11px;background:#172a44}.business-tutorial-list small{display:block;margin-top:3px;color:#9db2c9;line-height:1.35}
@media(max-width:640px){.business-result-grid{grid-template-columns:1fr}.business-stage-head{align-items:flex-start}.business-stage-action button{font-size:11px}}`;document.head.appendChild(style);
 let navButton=nav.querySelector('[data-company-business-nav]');if(!navButton){navButton=document.createElement('button');navButton.dataset.tab='business';navButton.dataset.companyBusinessNav='true';navButton.className='hidden';const teamButton=nav.querySelector('[data-tab="team"]');teamButton?teamButton.after(navButton):nav.appendChild(navButton);}
 const businessState=id=>state.companyBusinesses?.[id]||{level:0,efficiencies:[0,0,0],incomes:[0,0,0]},unlocked=()=>Boolean(state.companyBusinessCenterUnlocked),unlockReady=()=>state.stage==='company'&&state.departments.engineering>=3&&state.departments.sales>=3&&state.departments.operations>=3&&state.companyNetIncomePerSecond>=UNLOCK_PROFIT;
 function setNavActive(active){if(active)document.querySelectorAll('.bottom-nav button').forEach(button=>button.classList.toggle('active',button===navButton));else navButton.classList.remove('active');}
 function updateNavButton(){
  navButton.classList.toggle('hidden',state.stage!=='company');
  const icon=unlocked()||unlockReady()?'studio-cloud':'lock';
  if(navButton.dataset.centerIcon!==icon){
   navButton.dataset.centerIcon=icon;
   navButton.innerHTML='<span>Центр</span>';
   navButton.dataset.centerLocked=String(icon==='lock');
  }
 }
 function setMiniGameBusy(value){if(value){previousTaskMarker=panel.dataset.companyTaskActive||'false';panel.dataset.companyTaskActive='true';panel.dataset.companyBusinessActive='true';}else{panel.dataset.companyTaskActive=previousTaskMarker;panel.dataset.companyBusinessActive='false';}}
 function refreshLocked() {
  const lock=content.querySelector('[data-business-lock]');
  if(!lock)return;
  const goals=[
   [state.departments.engineering>=3,`Разработка Lv.3 (${state.departments.engineering}/3)`],
   [state.departments.sales>=3,`Продажи Lv.3 (${state.departments.sales}/3)`],
   [state.departments.operations>=3,`Инфраструктура Lv.3 (${state.departments.operations}/3)`],
   [state.companyNetIncomePerSecond>=UNLOCK_PROFIT,`Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})`],
  ];
  const ready=unlockReady();
  const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  setText(lock.querySelector('h3'),ready?'Центр готов к открытию':'Развивай IT-компанию');
  setCompanyIcon(lock.querySelector('.goal-hero > span'),ready?'studio-cloud':'lock');
  lock.querySelectorAll('.goal').forEach((row,index)=>{
   const [met,label]=goals[index];
   row.classList.toggle('done',met);
   setCompanyIcon(row.firstElementChild,met?'check':'unchecked');
   setText(row.lastElementChild,label);
  });
  setActionAvailability(lock.querySelector('#unlock-business-center'),!ready&&'Выполни условия выше.');
 }
 function renderLocked() {
  setMiniGameBusy(false);
  setNavActive(true);
  title.textContent='Центр развития';
  content.innerHTML=`<div data-business-lock><div class="goal-hero"><span></span><div><h3></h3></div></div><div class="goal-list">${'<div class="goal"><i></i> <span></span></div>'.repeat(4)}</div><div class="business-unlock-ready"><button class="primary" id="unlock-business-center">Открыть центр развития</button></div></div>`;
  panel.classList.remove('hidden');
  const button=content.querySelector('#unlock-business-center');
  button.onclick=()=>{
   if (!content.contains(button)||!unlockReady()||!state.unlockCompanyBusinessCenter())return;
   window.dispatchEvent(new CustomEvent('company-business-center-unlocked'));
   updateNavButton();
   renderUnlockSuccess();
  };
  refreshLocked();
 }
 function renderUnlockSuccess(){setMiniGameBusy(false);setNavActive(true);title.textContent='Центр развития';content.innerHTML=`<div class="task-result success"><div class="task-result-icon">${freelancerIcon('studio-cloud')}</div><h3>Центр развития открыт</h3><p>Теперь компания может запускать собственные бизнес-направления.</p><div class="task-reward">Новая фаза Company</div><button class="primary big" id="business-unlock-continue">Перейти в Центр</button></div>`;panel.classList.remove('hidden');content.querySelector('#business-unlock-continue').onclick=()=>state.companyBusinessTutorialSeen?renderCenter():renderTutorial();}
 function renderTutorial(){setMiniGameBusy(true);setNavActive(true);title.textContent='Центр развития';content.innerHTML=`<div class="goal-hero"><span>${freelancerIcon('studio-cloud')}</span><div><small>Перед первым запуском</small><h3>Как работает Центр развития</h3></div></div><p class="panel-note">Перед запуском бизнеса ты увидишь ситуацию на рынке. Она показывает, что сейчас особенно важно для бизнеса. У тебя есть только <b>10 очков управления</b>, поэтому одинаково хорошо развить всё не получится.</p><div class="business-tutorial-list"><div><strong>${freelancerIcon('product')} Продукт</strong><small>Помогает выделяться среди конкурентов и соответствовать ожиданиям клиентов.</small></div><div><strong>${freelancerIcon('monitor')} Мощности</strong><small>Позволяют выдерживать рост и высокую нагрузку.</small></div><div><strong>${freelancerIcon('marketing')} Реклама</strong><small>Помогает привлекать клиентов, особенно когда спрос недостаточный.</small></div><div><strong>${freelancerIcon('headset')} Сервис</strong><small>Важен для работы с требовательными и крупными клиентами.</small></div></div><div class="goal"><span>Каждое направление имеет <b>свою специализацию</b>: очки в одном ресурсе работают на 25% эффективнее. Учитывай её вместе с ситуацией на рынке.</span></div><button class="primary big" id="business-tutorial-continue">Понятно</button>`;panel.classList.remove('hidden');content.querySelector('#business-tutorial-continue').onclick=()=>{if(!state.markCompanyBusinessTutorialSeen())return;setMiniGameBusy(false);renderCenter();};}
 function specialtyMarkup(business){return `<div class="business-specialty"><strong>Особенность: ${business.specialtyLabel} +25%</strong><small>Каждое вложенное очко в «${business.specialtyLabel}» работает на 25% эффективнее.</small></div>`;}
 function renderCenter(){if(!unlocked())return renderLocked();setMiniGameBusy(false);setNavActive(true);session=null;title.textContent='Центр развития';content.innerHTML=`<div class="goal-hero"><span>${freelancerIcon('studio-cloud')}</span><div><small>Собственный бизнес</small><h3>Создавай постоянный доход</h3></div></div><div class="business-center-summary"><div><b>+${fmt(state.companyBusinessIncomePerSecond)} ₽/с</b><small>доход Центра</small></div><div><b>${BUSINESSES.reduce((sum,b)=>sum+businessState(b.id).level,0)}/12</b><small>этапов развития</small></div></div><div class="card-list">${BUSINESSES.map(business=>{const data=businessState(business.id),level=data.level;return `<div class="item-card"><div class="item-main"><div class="item-icon">${companyIcon(business.icon)}</div><div><strong>${business.name}</strong><small>${level?`${STAGES[level-1]} · +${fmt(data.incomes.reduce((a,v)=>a+v,0))} ₽/с`:'Не запущено'} · ${business.specialtyLabel} +25%</small></div></div><div class="item-actions"><button data-business="${business.id}">${level?'Открыть':'Запустить'}</button></div></div>`;}).join('')}</div>`;content.querySelectorAll('[data-business]').forEach(button=>button.onclick=()=>renderBusiness(button.dataset.business));panel.classList.remove('hidden');}
 function renderBusiness(id){const business=BUSINESSES.find(item=>item.id===id);if(!business)return;setMiniGameBusy(false);setNavActive(true);const data=businessState(id);title.textContent=business.name;content.innerHTML=`<div class="goal-hero"><span>${companyIcon(business.icon)}</span><div><small>Бизнес-направление</small><h3>${business.name}</h3></div></div>${specialtyMarkup(business)}<div class="business-center-summary"><div><b>Lv.${data.level}/3</b><small>развитие</small></div><div><b>+${fmt(data.incomes.reduce((a,v)=>a+v,0))} ₽/с</b><small>доход</small></div></div><div class="business-stage-list" data-business-id="${id}">${STAGES.map((stageName,index)=>{const completed=index<data.level,next=index===data.level,efficiency=data.efficiencies[index]||0,launchCost=business.costs[index],optimizeCost=Math.round(launchCost*.2);let action=freelancerIcon('lock');if(completed)action=`<span class="business-stage-action"><small>Повторить попытку</small><button data-play-stage="${index}" data-optimize="true" ${state.money<optimizeCost?'disabled':''}>Улучшить · ${fmt(optimizeCost)} ₽</button></span>`;else if(next)action=`<span class="business-stage-action"><small>${stageName}</small><button data-play-stage="${index}" ${state.money<launchCost?'disabled':''}>Запустить · ${fmt(launchCost)} ₽</button></span>`;return `<div class="business-stage"><div class="business-stage-head"><div><strong>${index+1}. ${stageName}</strong><small>${completed?`Лучший результат ${efficiency}% · +${fmt(data.incomes[index]||0)} ₽/с`:next?`Максимум +${fmt(business.income[index])} ₽/с`:'Сначала предыдущий этап'}</small></div>${action}</div></div>`;}).join('')}</div><button class="business-center-back" id="business-center-back">← К направлениям</button>`;content.querySelector('#business-center-back').onclick=renderCenter;content.querySelectorAll('[data-play-stage]').forEach(button=>button.onclick=()=>{if(content.contains(button))beginSession(business,Number(button.dataset.playStage),button.dataset.optimize==='true');});panel.classList.remove('hidden');refreshBusinessOffers();}
 function randomValue(group){return group.values[Math.floor(Math.random()*group.values.length)];}
 function makeScenario(business,stageIndex){const keys=stageIndex===0?['demand','competition','load']:['demand','competition','load','clients'],needs={product:0,capacity:0,ads:0,service:0};const visible=keys.map(key=>{const group=CONDITIONS[key],value=randomValue(group);Object.entries(value.impact).forEach(([field,amount])=>needs[field]+=amount);return{title:group.title,label:value.label,hint:value.hint};});return{visible,needs};}
 function businessOffer(business,stageIndex,optimize) {
  const cost=optimize?Math.round(business.costs[stageIndex]*.2):business.costs[stageIndex];
  const level=businessState(business.id).level;
  const valid=state.stage==='company'&&unlocked()&&(optimize?stageIndex<level:stageIndex===level);
  return {cost,reasons:[!valid&&'Этот этап сейчас недоступен.',cashReason(state,cost)]};
 }
 function refreshBusinessOffers(){
  const list=content.querySelector('[data-business-id]');
  const business=BUSINESSES.find(item=>item.id===list?.dataset.businessId);
  if(!business)return;
  list.querySelectorAll('[data-play-stage]').forEach(button=>{
   const offer=businessOffer(business,Number(button.dataset.playStage),button.dataset.optimize==='true');
   setActionAvailability(button,...offer.reasons);
  });
 }
 function beginSession(business,stageIndex,optimize){const {cost,reasons}=businessOffer(business,stageIndex,optimize);if(reasons.some(Boolean))return;session={business,stageIndex,optimize,cost,allocation:{product:0,capacity:0,ads:0,service:0},scenario:makeScenario(business,stageIndex)};setMiniGameBusy(true);renderMiniGame();}
 function allocated(){return session?Object.values(session.allocation).reduce((sum,value)=>sum+value,0):0;}
 const allocationHint={product:'Конкуренция и ожидания клиентов',capacity:'Рост и нагрузка на систему',ads:'Привлечение клиентов и слабый спрос',service:'Требовательные и крупные клиенты'};
 function renderMiniGame(){if(!session)return;const{business,stageIndex,scenario,optimize,cost}=session;setNavActive(true);title.textContent=`${business.name} · ${STAGES[stageIndex]}`;content.innerHTML=`<div class="goal-hero"><span>${companyIcon(business.icon)}</span><div><small>${STAGES[stageIndex]}</small><h3>Распредели ресурсы</h3></div></div>${specialtyMarkup(business)}<div class="business-market">${scenario.visible.map(item=>`<div class="business-market-item"><div class="business-market-head"><span>${item.title}</span><b>${item.label}</b></div><small>${item.hint}</small></div>`).join('')}</div><div class="business-budget"><span>Очки управления</span><b><span id="business-points-left">${POINTS-allocated()}</span> / ${POINTS}</b></div><div class="business-points">${ALLOCATION.map(([key,icon,label])=>`<div class="business-point ${key===business.specialty?'specialty':''}"><span>${companyIcon(icon)} ${label}<small>${allocationHint[key]}</small>${key===business.specialty?'<small class="specialty-note">Бонус направления: +25% эффективности очков</small>':''}</span><div class="business-point-controls"><button data-point-minus="${key}">−</button><b data-point-value="${key}">${session.allocation[key]}</b><button data-point-plus="${key}">+</button></div></div>`).join('')}</div><button class="primary big" id="business-submit" disabled>${optimize?'Оптимизировать':'Запустить'} · ${fmt(cost)} ₽</button><button class="business-center-back" id="business-cancel">← Назад</button>`;const refresh=()=>{const left=content.querySelector('#business-points-left');if(!left||!session)return;left.textContent=String(POINTS-allocated());ALLOCATION.forEach(([key])=>{content.querySelector(`[data-point-value="${key}"]`).textContent=String(session.allocation[key]);content.querySelector(`[data-point-minus="${key}"]`).disabled=session.allocation[key]<=0;content.querySelector(`[data-point-plus="${key}"]`).disabled=allocated()>=POINTS;});refreshSessionSubmit();};content.querySelectorAll('[data-point-plus]').forEach(button=>button.onclick=()=>{if(allocated()<POINTS)session.allocation[button.dataset.pointPlus]+=1;refresh();});content.querySelectorAll('[data-point-minus]').forEach(button=>button.onclick=()=>{const key=button.dataset.pointMinus;if(session.allocation[key]>0)session.allocation[key]-=1;refresh();});content.querySelector('#business-submit').onclick=finishSession;content.querySelector('#business-cancel').onclick=()=>renderBusiness(business.id);refresh();}
 function refreshSessionSubmit(){
  const button=content.querySelector('#business-submit');
  if(!session||!button)return;
  const {business,stageIndex,optimize}=session;
  setActionAvailability(button,allocated()!==POINTS&&'Распредели все очки управления.',...businessOffer(business,stageIndex,optimize).reasons);
 }
 function scoreSession(){const{business,scenario,allocation}=session,multipliers={product:1+companyBusinessScoringLevel(state,'engineering')*.02,capacity:1+companyBusinessScoringLevel(state,'operations')*.02,ads:1+companyBusinessScoringLevel(state,'sales')*.02,service:state.purchases.has('company-service-desk')?1.10:1};multipliers[business.specialty]*=1+SPECIALTY_BONUS;const needTotal=Object.values(scenario.needs).reduce((sum,value)=>sum+value,0),coverage={};let weighted=0,penalty=0;ALLOCATION.forEach(([key])=>{const need=scenario.needs[key],weight=needTotal>0?need/needTotal:0;if(need<=0){coverage[key]=1;return;}const target=POINTS*weight,effective=allocation[key]*multipliers[key];coverage[key]=Math.min(1.05,effective/target);weighted+=Math.pow(coverage[key],1.12)*weight;if(allocation[key]===0&&weight>=.18)penalty+=.07;});const jitter=Math.random()*.02-.01,efficiency=Math.round(Math.max(.20,Math.min(1,weighted-penalty+jitter))*100);return{efficiency,coverage};}
 function grade(value){if(value>=.90)return'Отлично';if(value>=.70)return'Хорошо';if(value>=.50)return'Слабо';return'Провал';}
 function finishSession(){
  if(!session||session.completed||allocated()!==POINTS)return;
  const {business,stageIndex,optimize,cost}=session;
  if(businessOffer(business,stageIndex,optimize).reasons.some(Boolean))return;
  session.completed=true;
  const result=scoreSession(),income=Math.round(business.income[stageIndex]*result.efficiency/100);
  const saved=state.completeCompanyBusiness(business.id,stageIndex,result.efficiency,income,!optimize,cost);
  if(!saved.ok){session.completed=false;return;}
  const stored=businessState(business.id);
  renderResult(result,stored.efficiencies[stageIndex],stored.incomes[stageIndex],saved.improved);
 }
 function renderResult(result,storedBest,storedIncome,improved){if(!session)return;const{business}=session;title.textContent='Результат';content.innerHTML=`<div class="business-result-score"><small>Эффективность попытки</small><strong>${result.efficiency}%</strong><span>${result.efficiency>=90?'Отлично':result.efficiency>=75?'Успешно':result.efficiency>=55?'Средне':'Слабо'}</span></div><div class="business-result-grid">${ALLOCATION.map(([key,,label])=>`<div><span>${label}${key===business.specialty?freelancerIcon('reputation'):''}</span><b>${grade(result.coverage[key])}</b></div>`).join('')}</div><div class="goal ${improved?'done':''}">${freelancerIcon(improved?'check':'return')} <span>${improved?`Новый лучший результат ${storedBest}% · +${fmt(storedIncome)} ₽/с`:`Лучший результат сохранён: ${storedBest}% · +${fmt(storedIncome)} ₽/с`}</span></div><button class="primary big" id="business-result-continue">Продолжить</button>`;content.querySelector('#business-result-continue').onclick=()=>renderBusiness(business.id);}
 function injectSubsections(){if(!unlocked()||panel.classList.contains('hidden'))return;if(title.textContent==='Финансы'&&!content.querySelector('#company-business-finance')){const section=document.createElement('div');section.id='company-business-finance';section.className='company-business-subsection';section.innerHTML=`<div class="business-section-title">ЦЕНТР РАЗВИТИЯ</div><div class="item-card"><div class="item-main"><div class="item-icon">${freelancerIcon('studio-cloud')}</div><div><strong>Собственные направления</strong><small data-business-finance-income>+${fmt(state.companyBusinessIncomePerSecond)} ₽/сек постоянного дохода</small></div></div><div class="item-actions"><button data-open-business-center>Открыть</button></div></div>`;content.appendChild(section);}if(title.textContent==='Отделы'&&!content.querySelector('#company-business-departments')){const section=document.createElement('div');section.id='company-business-departments';section.className='company-business-subsection';section.innerHTML=`<div class="business-section-title">БОНУСЫ ЦЕНТРА</div><div class="card-list"><div class="item-card"><div class="item-main"><div class="item-icon">${freelancerIcon('product')}</div><div><strong>Продукт</strong><small data-center-department="engineering"></small></div></div></div><div class="item-card"><div class="item-main"><div class="item-icon">${freelancerIcon('marketing')}</div><div><strong>Реклама</strong><small>Продажи Lv.${state.departments.sales} усиливают решения</small></div></div></div><div class="item-card"><div class="item-main"><div class="item-icon">${freelancerIcon('monitor')}</div><div><strong>Мощности</strong><small data-center-department="operations"></small></div></div></div></div>`;content.appendChild(section);}const button=content.querySelector('[data-open-business-center]');if(button&&button.onclick!==renderCenter)button.onclick=renderCenter;
  const income=content.querySelector('[data-business-finance-income]'),label=`+${fmt(state.companyBusinessIncomePerSecond)} ₽/сек постоянного дохода`;
  if(income&&income.textContent!==label)income.textContent=label;
  const departmentLabels={engineering:'Разработка',sales:'Продажи',operations:'Инфраструктура'};
  content.querySelectorAll('[data-center-department]').forEach(description=>{
   const role=description.dataset.centerDepartment,text=`${departmentLabels[role]} Lv.${state.departments[role]} усиливает решения`;
   if(description.textContent!==text)description.textContent=text;
  });
 }
 navButton.addEventListener('click',event=>{if(state.stage!=='company')return;event.preventDefault();event.stopImmediatePropagation();if(panel.dataset.companyTaskActive==='true'&&panel.dataset.companyBusinessActive!=='true')return;unlocked()?renderCenter():renderLocked();},true);
 document.addEventListener('click',event=>{if(state.stage!=='company')return;const clickedNav=event.target.closest?.('.bottom-nav button');if(clickedNav&&clickedNav!==navButton){setNavActive(false);if(panel.dataset.companyBusinessActive==='true')setMiniGameBusy(false);session=null;}if(event.target.closest?.('#close-panel')){setNavActive(false);if(panel.dataset.companyBusinessActive==='true')setMiniGameBusy(false);session=null;}},true);
 const panelObserver=new MutationObserver(()=>{if(panel.classList.contains('company-event-window')){setNavActive(false);if(panel.dataset.companyBusinessActive==='true')setMiniGameBusy(false);session=null;}});panelObserver.observe(panel,{attributes:true,attributeFilter:['class']});
 window.addEventListener('company-business-center-open',renderCenter);window.addEventListener('company-business-center-unlocked',updateNavButton);window.addEventListener('stage-change',event=>{if(event.detail!=='company'){setNavActive(false);setMiniGameBusy(false);session=null;}updateNavButton();});
 state.addEventListener('change',()=>{
  updateNavButton();
  injectSubsections();
  if(state.stage!=='company'||panel.classList.contains('hidden')||!navButton.classList.contains('active'))return;
  refreshLocked();
  refreshBusinessOffers();
  refreshSessionSubmit();
 });
 updateNavButton();
}
