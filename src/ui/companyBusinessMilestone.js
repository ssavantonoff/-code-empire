import { freelancerIcon } from './freelancerIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';

const PROFIT_TARGET = 6_000;
const FINAL_PROFIT_TARGET = 20_000;
const FINAL_TASK_TARGET = 30;
const CORPORATION_PRICE = 15_000_000;
const CORPORATION_STARTING_CAPITAL = 5_000_000;

const SPECIAL_UPGRADES = ['company-rnd-lab','company-promotion-department','company-capacity-reserve'];

export function bindCompanyBusinessMilestone(state) {
  const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content'),goalsShort=document.querySelector('#goals-short');
  if(!panel||!title||!content||!goalsShort)return;
  const fmt=value=>Math.round(value).toLocaleString('ru-RU');
  if(!Number.isFinite(state.companyCompletedTasks))state.companyCompletedTasks=0;
  if(typeof state.companyCorporationCreated!=='boolean')state.companyCorporationCreated=false;

  const centerProgress=()=>{const businesses=Object.values(state.companyBusinesses||{});return{launched:businesses.filter(b=>b.level>0).length,stages:businesses.reduce((sum,b)=>sum+b.level,0)}};
  const specialProgress=()=>SPECIAL_UPGRADES.filter(id=>state.purchases.has(id)).length;
  const beforeUnlockGoals=()=>[
    {ok:state.departments.engineering>=3,text:`Разработка Lv.3 (${state.departments.engineering}/3)`},
    {ok:state.departments.sales>=3,text:`Продажи Lv.3 (${state.departments.sales}/3)`},
    {ok:state.departments.operations>=3,text:`Инфраструктура Lv.3 (${state.departments.operations}/3)`},
    {ok:state.companyNetIncomePerSecond>=PROFIT_TARGET,text:`Чистая прибыль 6 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})`}
  ];
  const afterUnlockGoals=()=>{const progress=centerProgress(),lv5=['engineering','sales','operations'].filter(r=>state.departments[r]>=5).length,special=specialProgress();return[
    {ok:progress.stages>=12,text:`Центр развития 12/12 (${Math.min(progress.stages,12)}/12)`},
    {ok:state.companyNetIncomePerSecond>=FINAL_PROFIT_TARGET,text:`Чистая прибыль 20 000 ₽/сек (+${fmt(state.companyNetIncomePerSecond)})`},
    {ok:lv5===3&&special===3,text:`Компания полностью развита · отделы Lv.5 ${lv5}/3 · специализации ${special}/3`},
    {ok:state.companyCompletedTasks>=FINAL_TASK_TARGET,text:`Выполнить 30 задач (${Math.min(state.companyCompletedTasks,FINAL_TASK_TARGET)}/${FINAL_TASK_TARGET})`},
    {ok:state.reputation>=75,text:`Репутация ${state.reputation}% / 75%`}
  ];};
  const activeGoals=()=>state.companyBusinessCenterUnlocked?afterUnlockGoals():beforeUnlockGoals();
  const finalGoalsReady=()=>state.canCreateCorporation;

  function corporationMarkup(){
    if(!state.companyBusinessCenterUnlocked||!finalGoalsReady())return'';
    return `<div class="item-card" id="corporation-transition-card"><div class="item-main"><div class="item-icon">${freelancerIcon('globe')}</div><div><strong>Создать корпорацию</strong><small>Все требования Company выполнены. После создания корпорация получает 5 000 000 ₽ стартового капитала для первого выхода на мировой рынок.</small></div></div><div class="item-actions"><b>${fmt(CORPORATION_PRICE)} ₽</b><button id="create-corporation" ${state.money<CORPORATION_PRICE?'disabled':''}>Создать</button></div></div>`;
  }
  function bindCorporationButton(){content.querySelector('#create-corporation')?.addEventListener('click',()=>{
    if(!finalGoalsReady()||state.companyCorporationCreated||state.money<CORPORATION_PRICE)return;
    if(!state.createCorporation(CORPORATION_PRICE,CORPORATION_STARTING_CAPITAL))return;
    panel.classList.add('hidden');
    window.dispatchEvent(new CustomEvent('corporation-transition-start'));
  });}
  function renderGoalsPanel(){const goals=activeGoals(),second=state.companyBusinessCenterUnlocked;title.textContent='Цель главы';content.innerHTML=`<div class="goal-hero"><span>${freelancerIcon(second?'studio-cloud':'corporate')}</span><div><small>IT-компания</small><h3>${second?'Подготовить IT-компанию к Corporation':'Подготовить компанию к Центру развития'}</h3></div></div><div class="goal-list">${goals.map((g,i)=>`<div class="goal ${g.ok?'done':''}" data-company-milestone-goal="${i}"><i>${freelancerIcon(g.ok?'check':'unchecked')}</i> <span>${g.text}</span></div>`).join('')}</div><p class="panel-note">${second?'15 000 000 ₽ не входят в цели: после выполнения требований это отдельная инвестиция в переход к Corporation.':'Выполни эти условия, затем вручную открой Центр развития.'}</p>${corporationMarkup()}`;bindCorporationButton();}
  function refreshOpenGoalsPanel(goals){
    if(panel.classList.contains('hidden')||title.textContent!=='Цель главы'||panel.classList.contains('company-event-window'))return;
    const rows=content.querySelectorAll('[data-company-milestone-goal]');
    if(rows.length!==goals.length||Boolean(content.querySelector('#corporation-transition-card'))!==finalGoalsReady())renderGoalsPanel();
    content.querySelectorAll('[data-company-milestone-goal]').forEach((row,index)=>{
      const goal=goals[index],icon=goal.ok?'check':'unchecked';
      row.classList.toggle('done',goal.ok);
      if(row.firstElementChild.dataset.ceIcon!==icon){row.firstElementChild.innerHTML=freelancerIcon(icon);row.firstElementChild.dataset.ceIcon=icon;}
      if(row.lastElementChild.textContent!==goal.text)row.lastElementChild.textContent=goal.text;
    });
    const button=content.querySelector('#create-corporation');
    if(button)setActionAvailability(button,cashReason(state,CORPORATION_PRICE));
  }
  function sync(){if(state.stage!=='company')return;const goals=activeGoals();goalsShort.textContent=`${goals.filter(g=>g.ok).length}/${goals.length}`;refreshOpenGoalsPanel(goals);}
  state.addEventListener('change',sync);
  window.addEventListener('company-goals-open',()=>{renderGoalsPanel();sync();});
  sync();
}
