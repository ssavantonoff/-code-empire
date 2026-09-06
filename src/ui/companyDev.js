const STARTUP_PRICE=300_000,COMPANY_PRICE=1_500_000,CORPORATION_PRICE=15_000_000;
const SPECIAL=['company-rnd-lab','company-promotion-department','company-capacity-reserve'];

export function bindCompanyDev(state){
  function ensureCompanyButton(){
    const panel=document.querySelector('#dev-panel');if(!panel)return;const reset=panel.querySelector('[data-dev="reset"]');
    const add=(selector,dataset,text)=>{if(panel.querySelector(selector))return;const b=document.createElement('button');b.type='button';Object.assign(b.dataset,dataset);b.textContent=text;if(reset?.parentElement)reset.parentElement.insertBefore(b,reset);else panel.appendChild(b);};
    add('[data-company-dev="company"]',{companyDev:'company'},'Открыть IT-компанию');
    add('[data-dev="company-goals"]',{dev:'company-goals'},'✓ Все цели Company');
    add('[data-dev="company-task"]',{dev:'company-task'},'+ Mini Task');
    add('[data-dev="company-task-clear"]',{dev:'company-task-clear'},'Clear Tasks');
  }
  function openCompanyFromDev(){
    if(state.stage==='company'||state.stage==='corporation')return;
    if(state.stage==='freelancer')state.openStudio();
    if(state.stage==='studio'){state.money+=STARTUP_PRICE;state.fundStartup(STARTUP_PRICE);}
    if(state.stage!=='startup')return;
    state.productLevel=Math.max(state.productLevel,4);state.productUsers=Math.max(state.productUsers,3000);state.productIncomePerSecond=Math.max(state.productIncomePerSecond,2000);state.serverCapacity=Math.max(state.serverCapacity,5000);state.money+=COMPANY_PRICE;
    if(!state.openCompany(COMPANY_PRICE))return;
    document.querySelector('#panel')?.classList.add('hidden');document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab==='office'));
    window.dispatchEvent(new CustomEvent('stage-change',{detail:'company'}));window.dispatchEvent(new CustomEvent('team-change',{detail:0}));
  }
  function completeCompanyGoals(){
    if(state.stage!=='company')return;
    state.departments.engineering=5;state.departments.sales=5;state.departments.operations=5;
    if(!state.companyBusinessCenterUnlocked)state.companyBusinessCenterUnlocked=true;
    const maxIncome={cloud:[1000,1800,3200],analytics:[1100,2000,3500],security:[1200,2200,3800],hosting:[850,1600,2900]};
    Object.entries(state.companyBusinesses).forEach(([id,business])=>{business.level=3;business.efficiencies=[100,100,100];business.incomes=[...maxIncome[id]];});
    SPECIAL.forEach(id=>state.purchases.add(id));
    state.purchases.add('company-analytics');state.purchases.add('company-service-desk');state.purchases.add('company-key-accounts');
    state.companyCompletedTasks=30;
    state.money=Math.max(state.money,CORPORATION_PRICE);
    state.emitChange();
    window.dispatchEvent(new CustomEvent('company-business-center-unlocked'));
  }
  window.addEventListener('keydown',event=>{if(event.key.toLowerCase()!=='d'||event.repeat)return;const target=event.target;if(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement)return;queueMicrotask(ensureCompanyButton);});
  document.addEventListener('click',event=>{
    const company=event.target.closest?.('[data-company-dev="company"]');if(company){event.preventDefault();event.stopImmediatePropagation();openCompanyFromDev();return;}
    const goals=event.target.closest?.('[data-dev="company-goals"]');if(goals){event.preventDefault();event.stopImmediatePropagation();completeCompanyGoals();}
  },true);
}