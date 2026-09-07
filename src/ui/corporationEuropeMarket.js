const EUROPE_BRANCHES={
  product:{icon:'📦',name:'Товар',effect:'+8% к подготовке кампаний за уровень',prices:[2_000_000,5_000_000,9_000_000]},
  promotion:{icon:'📣',name:'Продвижение',effect:'+6% к силе продвижения за уровень',prices:[1_800_000,4_500_000,8_000_000]},
  presence:{icon:'🏪',name:'Присутствие',effect:'+12% к доходу Европы за уровень',prices:[2_500_000,6_000_000,10_000_000]}
};

export function bindCorporationEuropeMarket(state){
  const fmt=value=>Math.round(Number(value)||0).toLocaleString('ru-RU');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let lastShare=Number(state.corporationEuropeShare||0);
  let applyingOutcome=false;
  let pendingSuccessResult=null;

  const style=document.createElement('style');
  style.textContent=`
    .corp-eu-market-warning{margin:10px 0;padding:9px 10px;border-radius:11px;border:1px solid rgba(255,177,92,.2);background:rgba(255,177,92,.06);color:#d7b784;font-size:10px;line-height:1.45}
    .corp-eu-outcome-note{margin:12px 0;padding:11px;border-radius:12px;border:1px solid rgba(111,175,231,.17);background:rgba(50,106,157,.08);color:#a8bfd3;font-size:11px;line-height:1.5}.corp-eu-outcome-note b{color:#edf5ff}
    .corp-eu-dashboard{display:grid;grid-template-columns:.9fr 1.1fr;gap:12px}.corp-eu-dashboard-card{padding:17px;border:1px solid rgba(132,180,220,.16);border-radius:17px;background:rgba(255,255,255,.028);box-shadow:0 15px 34px rgba(0,0,0,.18)}
    .corp-eu-dashboard-card h3{margin:0 0 6px;font-size:19px}.corp-eu-dashboard-card p{margin:0 0 12px;color:#94a9bd;font-size:12px;line-height:1.5}.corp-eu-factor{display:flex;align-items:baseline;gap:8px;margin:12px 0}.corp-eu-factor b{font-size:30px}.corp-eu-factor small{color:#839bb0}
    .corp-eu-condition-list{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0}.corp-eu-condition{padding:9px;border-radius:10px;background:rgba(255,255,255,.03)}.corp-eu-condition small{display:block;color:#839bb0;font-size:9px}.corp-eu-condition b{display:block;margin-top:3px;font-size:11px}
    .corp-eu-open-campaign{width:100%;padding:11px;font-weight:900}.corp-eu-inline-dev{display:grid;gap:7px}.corp-eu-inline-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 10px;border-radius:11px;background:rgba(255,255,255,.025)}.corp-eu-inline-row small{display:block;margin-top:2px;color:#839bb0;font-size:9px}.corp-eu-inline-row button{min-width:112px;padding:8px;font-size:10px;font-weight:900}.corp-eu-inline-row button:disabled{opacity:.45}
    @media(max-width:760px){.corp-eu-dashboard{grid-template-columns:1fr}.corp-eu-condition-list{grid-template-columns:1fr}}
    @media(max-width:520px){.corp-eu-inline-row{grid-template-columns:1fr}.corp-eu-inline-row button{width:100%}}
  `;
  document.head.appendChild(style);

  function ensureDefaults(){
    if(!Number.isFinite(state.corporationEuropeReputation))state.corporationEuropeReputation=20;
    if(!Number.isFinite(state.corporationEuropeProspects))state.corporationEuropeProspects=80;
    if(!Number.isFinite(state.corporationEuropeCompetition))state.corporationEuropeCompetition=70;
    if(!Number.isFinite(state.corporationEuropeSetback))state.corporationEuropeSetback=0;
    if(!state.corporationEuropeLastOutcome)state.corporationEuropeLastOutcome='none';
  }

  function prospectsLabel(){return state.corporationEuropeProspectsLabel||(state.corporationEuropeProspects>=75?'Высокие':state.corporationEuropeProspects>=50?'Средние':'Низкие');}
  function competitionLabel(){return state.corporationEuropeCompetitionLabel||(state.corporationEuropeCompetition>=85?'Очень высокая':state.corporationEuropeCompetition>=65?'Высокая':state.corporationEuropeCompetition>=45?'Средняя':'Низкая');}
  function setText(element,text){if(element&&element.textContent!==text)element.textContent=text;}
  function campaignFactor(){
    ensureDefaults();
    const prospectsDelta=(Number(state.corporationEuropeProspects)-80)*0.015;
    const competitionDelta=(Number(state.corporationEuropeCompetition)-70)*0.015;
    const setbackPenalty=Math.max(0,Number(state.corporationEuropeSetback||0))*0.15;
    return clamp(1+prospectsDelta-competitionDelta-setbackPenalty,.35,1.15);
  }
  function factorLabel(factor=campaignFactor()){
    if(factor>=1.08)return 'Благоприятные условия';
    if(factor>=.92)return 'Нормальные условия';
    if(factor>=.7)return 'Сложные условия';
    return 'Тяжёлые условия';
  }

  function syncWorldPanel(){
    if(state.stage!=='corporation')return;
    ensureDefaults();
    const root=document.querySelector('#corporation-screen');
    const marker=root?.querySelector('.corp-marker.europe .corp-marker-card');
    if(marker)setText(marker.querySelector('small'),`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`);

    const start=root?.querySelector('#corp-start-europe');
    if(!start||!start.isConnected)return;
    const host=start.parentElement;if(!host)return;
    setText(host.querySelector('.corp-side-head small'),`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`);

    const infos=[...host.querySelectorAll('.corp-info-grid .corp-info')];
    if(infos.length>=4){
      const values=[
        ['Перспективы',`${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}/100`],
        ['Конкуренция',`${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100`],
        [state.corporationEuropeShare>0?'Доход региона':'Стоимость входа',state.corporationEuropeShare>0?`+${fmt(state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond)} ₽/сек`:'5 000 000 ₽'],
        ['Эффективность кампании',`${Math.round(campaignFactor()*100)}%`]
      ];
      infos.slice(0,4).forEach((item,index)=>{setText(item.querySelector('small'),values[index][0]);setText(item.querySelector('b'),values[index][1]);});
    }

    const note=host.querySelector('.corp-note');
    setText(note,'За кампанию произойдут три ситуации на рынке. Перспективы, конкуренция и последствия напрямую влияют на итоговый прирост доли.');
    host.querySelector('.corp-eu-market-state')?.remove();
    host.querySelector('.corp-eu-market-warning')?.remove();
    const setback=Math.max(0,Number(state.corporationEuropeSetback||0));
    if(setback>0)start.insertAdjacentHTML('beforebegin',`<div class="corp-eu-market-warning">⚠️ Последствия ${setback}/3. Рынок ещё не восстановился после неудачной кампании, поэтому следующая попытка будет слабее.</div>`);
  }

  function developmentMarkup(){
    const levels=state.corporationEuropeDevelopment||{product:0,promotion:0,presence:0};
    return Object.entries(EUROPE_BRANCHES).map(([id,branch])=>{
      const level=Number(levels[id]||0),price=branch.prices[level];
      const action=level>=3?'<button disabled>✓ Максимум</button>':`<button data-eu-inline-buy="${id}" ${state.money<price?'disabled':''}>${fmt(price)} ₽</button>`;
      return `<div class="corp-eu-inline-row"><div><b>${branch.icon} ${branch.name} · ${level}/3</b><small>${branch.effect}</small></div>${action}</div>`;
    }).join('');
  }

  function syncMarketsDetail(){
    if(state.stage!=='corporation')return;
    const section=document.querySelector('#corporation-screen .corp-section');
    const title=section?.querySelector('h1');
    if(!section||!title?.textContent?.includes('Европа'))return;
    const grid=section.querySelector('.corp-section-grid');
    if(!grid)return;
    const factor=campaignFactor(),setback=Math.max(0,Number(state.corporationEuropeSetback||0));
    const signature=[state.money,state.corporationEuropeReputation,state.corporationEuropeProspects,state.corporationEuropeCompetition,setback,state.corporationEuropeDevelopment?.product,state.corporationEuropeDevelopment?.promotion,state.corporationEuropeDevelopment?.presence].join('|');
    if(grid.dataset.euSignature===signature)return;
    grid.dataset.euSignature=signature;
    grid.className='corp-eu-dashboard';
    grid.innerHTML=`<article class="corp-eu-dashboard-card"><h3>🚀 Следующая кампания</h3><p>${factorLabel(factor)}. Здесь сразу видно, насколько текущая ситуация в Европе усилит или ослабит следующую попытку.</p><div class="corp-eu-factor"><b>${Math.round(factor*100)}%</b><small>эффективности рынка</small></div><div class="corp-eu-condition-list"><div class="corp-eu-condition"><small>Репутация</small><b>${fmt(state.corporationEuropeReputation)}/100 ⭐</b></div><div class="corp-eu-condition"><small>Перспективы</small><b>${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}</b></div><div class="corp-eu-condition"><small>Конкуренция</small><b>${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}</b></div></div>${setback>0?`<div class="corp-eu-market-warning">⚠️ Последствия ${setback}/3 снижают эффективность следующей кампании.</div>`:''}<button class="corp-eu-open-campaign" data-eu-open-campaign>Открыть Европу на карте</button></article><article class="corp-eu-dashboard-card"><h3>📦 Развитие Европы</h3><p>Постоянные улучшения рынка покупаются здесь. Не нужно открывать карту и искать их в боковой панели.</p><div class="corp-eu-inline-dev">${developmentMarkup()}</div></article>`;
  }

  function patchSuccessResult(){
    const data=pendingSuccessResult;if(!data)return;
    const result=document.querySelector('#corporation-screen .corp-result');
    if(!result)return;
    setText(result.querySelector('.big'),`+${data.adjustedGain.toFixed(1)}%`);
    let note=result.querySelector('.corp-eu-outcome-note');
    if(!note){const button=result.querySelector('button');if(button)button.insertAdjacentHTML('beforebegin','<div class="corp-eu-outcome-note"></div>');note=result.querySelector('.corp-eu-outcome-note');}
    if(note)note.innerHTML=`<b>Условия Европы повлияли на кампанию:</b> базовый результат +${data.rawGain.toFixed(1)}% был скорректирован до +${data.adjustedGain.toFixed(1)}% (${Math.round(data.factor*100)}% эффективности). После успеха рынок начал восстанавливаться.`;
    pendingSuccessResult=null;
  }

  function addAbortNote(){
    const result=document.querySelector('#corporation-screen .corp-result');if(!result)return;
    let note=result.querySelector('.corp-eu-outcome-note');
    if(!note){const button=result.querySelector('button');if(button)button.insertAdjacentHTML('beforebegin','<div class="corp-eu-outcome-note"></div>');note=result.querySelector('.corp-eu-outcome-note');}
    if(note)note.innerHTML=`<b>Рынок отреагировал на уход:</b> репутация Европы — ${fmt(state.corporationEuropeReputation)}/100, перспективы — ${fmt(state.corporationEuropeProspects)}/100, конкуренция — ${fmt(state.corporationEuropeCompetition)}/100. Эффективность следующей кампании: ${Math.round(campaignFactor()*100)}%.`;
  }

  function applyOutcome(type){
    if(applyingOutcome)return;
    applyingOutcome=true;
    try{state.applyCorporationEuropeOutcome?.(type);}finally{applyingOutcome=false;}
  }

  function applyMarketToSuccessfulCampaign(rawShare){
    const previous=lastShare,rawGain=Math.max(0,rawShare-previous);if(rawGain<=.01)return null;
    const factor=campaignFactor(),adjustedGain=Math.max(1.5,Math.round(rawGain*factor*10)/10),adjustedShare=Math.min(60,Math.round((previous+adjustedGain)*10)/10);
    const incomePerShare=rawShare>0?Number(state.corporationEuropeIncomePerSecond||0)/rawShare:0;
    state.corporationEuropeShare=adjustedShare;
    state.corporationEuropeIncomePerSecond=Math.round(adjustedShare*incomePerShare);
    return {rawGain,adjustedGain:Math.round((adjustedShare-previous)*10)/10,factor};
  }

  function openEuropeOnMap(){
    const world=document.querySelector('.bottom-nav button[data-tab="office"]');
    world?.click();
    document.querySelector('#corporation-screen [data-corp-region="europe"]')?.click();
    queueMicrotask(syncWorldPanel);
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const abort=event.target.closest?.('#corp-abort-confirm');
    if(abort&&!abort.dataset.euMarketApplied){abort.dataset.euMarketApplied='1';applyOutcome('abort');queueMicrotask(addAbortNote);return;}
    const open=event.target.closest?.('[data-eu-open-campaign]');
    if(open){event.preventDefault();event.stopImmediatePropagation();openEuropeOnMap();return;}
    const buy=event.target.closest?.('[data-eu-inline-buy]');
    if(buy){event.preventDefault();event.stopImmediatePropagation();const id=buy.dataset.euInlineBuy,level=Number(state.corporationEuropeDevelopment?.[id]||0),price=EUROPE_BRANCHES[id]?.prices[level];if(price!=null&&state.upgradeCorporationEurope(id,price))queueMicrotask(syncMarketsDetail);return;}
    if(event.target.closest?.('.bottom-nav button[data-tab="office"],[data-corp-region="europe"],#corp-abort-ok'))queueMicrotask(syncWorldPanel);
    if(event.target.closest?.('[data-corp-market="europe"]'))queueMicrotask(syncMarketsDetail);
  },true);

  state.addEventListener('change',()=>{
    ensureDefaults();
    const rawShare=Number(state.corporationEuropeShare||0);
    if(state.stage==='corporation'&&!applyingOutcome&&rawShare>lastShare+.01){pendingSuccessResult=applyMarketToSuccessfulCampaign(rawShare);lastShare=Number(state.corporationEuropeShare||0);applyOutcome('success');queueMicrotask(patchSuccessResult);}else lastShare=rawShare;
    queueMicrotask(()=>{syncWorldPanel();syncMarketsDetail();});
  });

  const screen=document.querySelector('#corporation-screen');
  if(screen){
    const observer=new MutationObserver(()=>queueMicrotask(()=>{syncWorldPanel();syncMarketsDetail();patchSuccessResult();}));
    observer.observe(screen,{childList:true,subtree:true});
  }
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation'){lastShare=Number(state.corporationEuropeShare||0);queueMicrotask(()=>{syncWorldPanel();syncMarketsDetail();});}});

  ensureDefaults();
  syncWorldPanel();
  syncMarketsDetail();
}
