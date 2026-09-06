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
    {ok:state.companyCompletedTasks>=FINAL_TASK_TARGET,text:`Выполнить 30 задач (${Math.min(state.companyCompletedTasks,FINAL_TASK_TARGET)}/${FINAL_TASK_TARGET})`}
  ];};
  const activeGoals=()=>state.companyBusinessCenterUnlocked?afterUnlockGoals():beforeUnlockGoals();
  const finalGoalsReady=()=>state.companyBusinessCenterUnlocked&&afterUnlockGoals().every(g=>g.ok);

  function corporationMarkup(){
    if(!state.companyBusinessCenterUnlocked||!finalGoalsReady())return'';
    return `<div class="item-card" id="corporation-transition-card"><div class="item-main"><div class="item-icon">🌍</div><div><strong>Создать корпорацию</strong><small>Все требования Company выполнены. После создания корпорация получает 5 000 000 ₽ стартового капитала для первого выхода на мировой рынок.</small></div></div><div class="item-actions"><b>${fmt(CORPORATION_PRICE)} ₽</b><button id="create-corporation" ${state.money<CORPORATION_PRICE?'disabled':''}>Создать</button></div></div>`;
  }
  function bindCorporationButton(){content.querySelector('#create-corporation')?.addEventListener('click',()=>{
    if(!finalGoalsReady()||state.companyCorporationCreated||state.money<CORPORATION_PRICE)return;
    const foundationIncome=state.companyNetIncomePerSecond;
    if(!state.spendMoney(CORPORATION_PRICE))return;
    state.companyCorporationCreated=true;
    state.corporationBaseIncomePerSecond=foundationIncome;
    state.money+=CORPORATION_STARTING_CAPITAL;
    state.stage='corporation';
    state.emitChange();
    panel.classList.add('hidden');
    window.dispatchEvent(new CustomEvent('stage-change',{detail:'corporation'}));
  },{once:true});}
  function renderGoalsPanel(){const goals=activeGoals(),second=state.companyBusinessCenterUnlocked;title.textContent='Цель главы';content.innerHTML=`<div class="goal-hero"><span>${second?'📡':'🏙️'}</span><div><small>Глава 4</small><h3>${second?'Подготовить IT-компанию к Corporation':'Подготовить компанию к Центру развития'}</h3></div></div><div class="goal-list">${goals.map((g,i)=>`<div class="goal ${g.ok?'done':''}" data-company-milestone-goal="${i}">${g.ok?'✅':'⬜'} <span>${g.text}</span></div>`).join('')}</div><p class="panel-note">${second?'15 000 000 ₽ не входят в цели: после выполнения требований это отдельная инвестиция в переход к Corporation.':'Выполни эти условия, затем вручную открой Центр развития.'}</p>${corporationMarkup()}`;bindCorporationButton();}
  function refreshOpenGoalsPanel(goals){if(panel.classList.contains('hidden')||title.textContent!=='Цель главы'||panel.classList.contains('company-event-window'))return;goals.forEach((g,i)=>{const row=content.querySelector(`[data-company-milestone-goal="${i}"]`);if(row){row.classList.toggle('done',g.ok);row.innerHTML=`${g.ok?'✅':'⬜'} <span>${g.text}</span>`;}});const card=content.querySelector('#corporation-transition-card');if(Boolean(card)!==finalGoalsReady()){renderGoalsPanel();return;}const button=content.querySelector('#create-corporation');if(button)button.disabled=state.money<CORPORATION_PRICE||!finalGoalsReady();}
  function sync(){if(state.stage!=='company')return;const goals=activeGoals();goalsShort.textContent=`${goals.filter(g=>g.ok).length}/${goals.length}`;refreshOpenGoalsPanel(goals);}
  state.addEventListener('change',sync);
  document.addEventListener('click',event=>{if(state.stage!=='company')return;if(event.target.closest?.('#goals-button'))setTimeout(()=>{if(!panel.classList.contains('company-event-window')){renderGoalsPanel();sync();}},0);},true);
  window.addEventListener('company-business-center-unlocked',()=>setTimeout(()=>{if(!panel.classList.contains('company-event-window')&&title.textContent==='Цель главы')renderGoalsPanel();sync();},0));
  sync();
}