const SPECIAL_UPGRADES = [
  { id:'company-rnd-lab', icon:'🧪', name:'R&D лаборатория', role:'engineering', price:1_500_000, text:'Усиливает Продукт в Центре развития на 12%.' },
  { id:'company-promotion-department', icon:'📣', name:'Отдел продвижения', role:'sales', price:1_500_000, text:'Усиливает Рекламу в Центре развития на 12%.' },
  { id:'company-capacity-reserve', icon:'🖥️', name:'Резерв мощностей', role:'operations', price:1_500_000, text:'Усиливает Мощности в Центре развития на 12%.' }
];

export function bindCompanyV3(state) {
  const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content');
  if(!panel||!title||!content)return;
  const fmt=value=>Math.round(value).toLocaleString('ru-RU');
  if(!Number.isFinite(state.companyCompletedTasks))state.companyCompletedTasks=0;
  if(typeof state.companyBusinessTutorialSeen!=='boolean')state.companyBusinessTutorialSeen=false;
  if(typeof state.companyCorporationCreated!=='boolean')state.companyCorporationCreated=false;

  const style=document.createElement('style');
  style.textContent=`.company-special-upgrades{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}.company-special-upgrades-title{margin-bottom:8px;color:#9db2c9;font-size:11px;font-weight:900;letter-spacing:.08em}`;
  document.head.appendChild(style);
  const eventWindowOpen=()=>panel.classList.contains('company-event-window')&&!panel.classList.contains('hidden');
  const specialBoughtCount=()=>SPECIAL_UPGRADES.filter(upgrade=>state.purchases.has(upgrade.id)).length;

  function refreshSpecialAvailability(){
    const section=content.querySelector('#company-special-upgrades');if(!section)return;
    section.querySelectorAll('[data-company-special-upgrade]').forEach(button=>{const upgrade=SPECIAL_UPGRADES.find(item=>item.id===button.dataset.companySpecialUpgrade);if(!upgrade)return;const bought=state.purchases.has(upgrade.id);button.disabled=bought||state.money<upgrade.price;button.textContent=bought?'✓':'Улучшить';const price=button.closest('.item-card')?.querySelector('[data-special-price]');if(price)price.textContent=bought?'Куплено':`${fmt(upgrade.price)} ₽`;});
  }

  function injectSpecialUpgrades(){
    if(state.stage!=='company'||!state.companyBusinessCenterUnlocked||eventWindowOpen())return;
    if(panel.classList.contains('hidden')||title.textContent!=='Отделы')return;
    let section=content.querySelector('#company-special-upgrades');
    if(!section){
      section=document.createElement('div');section.id='company-special-upgrades';section.className='company-special-upgrades';
      section.innerHTML=`<div class="company-special-upgrades-title">СПЕЦИАЛИЗАЦИЯ ОТДЕЛОВ · ${specialBoughtCount()}/3</div><div class="card-list">${SPECIAL_UPGRADES.map(upgrade=>{const bought=state.purchases.has(upgrade.id);return `<div class="item-card"><div class="item-main"><div class="item-icon">${upgrade.icon}</div><div><strong>${upgrade.name}</strong><small>${upgrade.text}</small></div></div><div class="item-actions"><b data-special-price>${bought?'Куплено':`${fmt(upgrade.price)} ₽`}</b><button data-company-special-upgrade="${upgrade.id}" ${(bought||state.money<upgrade.price)?'disabled':''}>${bought?'✓':'Улучшить'}</button></div></div>`;}).join('')}</div>`;
      content.appendChild(section);
      section.querySelectorAll('[data-company-special-upgrade]').forEach(button=>button.addEventListener('click',()=>{const upgrade=SPECIAL_UPGRADES.find(item=>item.id===button.dataset.companySpecialUpgrade);if(!upgrade||state.purchases.has(upgrade.id))return;if(state.buy(upgrade.id,upgrade.price,()=>{})){const heading=content.querySelector('.company-special-upgrades-title');if(heading)heading.textContent=`СПЕЦИАЛИЗАЦИЯ ОТДЕЛОВ · ${specialBoughtCount()}/3`;refreshSpecialAvailability();}}));
    }
    refreshSpecialAvailability();
  }

  function applySpecialScoringBoostForCurrentClick(){
    const original={...state.departments};let changed=false;
    SPECIAL_UPGRADES.forEach(upgrade=>{if(!state.purchases.has(upgrade.id))return;state.departments[upgrade.role]+=6;changed=true;});
    if(!changed)return;
    queueMicrotask(()=>{state.departments.engineering=original.engineering;state.departments.sales=original.sales;state.departments.operations=original.operations;});
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='company')return;
    const devAction=event.target?.dataset?.dev;
    if(eventWindowOpen()&&(devAction==='money'||devAction==='rep')){event.preventDefault();event.stopImmediatePropagation();if(devAction==='money')state.addMoney(100_000);else{state.reputation+=100;state.emitChange();}return;}
    const taskAnswer=event.target.closest?.('[data-task-answer]');
    if(taskAnswer&&panel.dataset.companyTaskActive==='true'&&taskAnswer.dataset.companyCounted!=='true'){taskAnswer.dataset.companyCounted='true';state.companyCompletedTasks+=1;state.emitChange();}
    if(event.target.closest?.('#business-submit'))applySpecialScoringBoostForCurrentClick();
    const navButton=event.target.closest?.('.bottom-nav button');
    if(navButton?.dataset?.tab==='team'||event.target.closest?.('[data-department]'))setTimeout(injectSpecialUpgrades,0);
  },true);

  state.addEventListener('change',()=>{if(state.stage==='company')refreshSpecialAvailability();});
  window.addEventListener('company-business-center-unlocked',()=>setTimeout(injectSpecialUpgrades,0));
}
