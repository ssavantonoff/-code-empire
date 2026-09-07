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
    #corporation-screen.eu-market-prepaint .corp-marker.europe .corp-marker-card small,
    #corporation-screen.eu-market-prepaint #corp-side .corp-side-head small,
    #corporation-screen.eu-market-prepaint #corp-side .corp-info-grid .corp-info:nth-child(1) b,
    #corporation-screen.eu-market-prepaint #corp-side .corp-info-grid .corp-info:nth-child(2) b{visibility:hidden}
    .corp-eu-market-state{margin:11px 0;padding:12px;border:1px solid rgba(103,169,228,.18);border-radius:14px;background:rgba(32,82,126,.1)}
    .corp-eu-market-state-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.corp-eu-market-state-head b{font-size:13px}.corp-eu-market-state-head small{color:#8199af;font-size:10px}
    .corp-eu-market-state-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.corp-eu-market-state-item{padding:9px;border-radius:10px;background:rgba(255,255,255,.025)}.corp-eu-market-state-item small{display:block;color:#879fb5;font-size:9px}.corp-eu-market-state-item b{display:block;margin-top:4px;font-size:11px}
    .corp-eu-market-warning{margin-top:8px;padding:8px 9px;border-radius:10px;border:1px solid rgba(255,177,92,.18);background:rgba(255,177,92,.06);color:#d7b784;font-size:10px;line-height:1.4}.corp-eu-market-warning.hidden{display:none}
    .corp-eu-outcome-note{margin:12px 0;padding:11px;border-radius:12px;border:1px solid rgba(111,175,231,.17);background:rgba(50,106,157,.08);color:#a8bfd3;font-size:11px;line-height:1.5}.corp-eu-outcome-note b{color:#edf5ff}
    .corp-eu-market-actions{display:grid;grid-template-columns:1.15fr .85fr;gap:12px;margin:14px 0}.corp-eu-action-card{padding:15px;border:1px solid rgba(132,180,220,.16);border-radius:16px;background:rgba(255,255,255,.026)}
    .corp-eu-action-card h3{margin:0 0 5px;font-size:16px}.corp-eu-action-card p{margin:0 0 10px;color:#94a9bd;font-size:11px;line-height:1.45}.corp-eu-action-card .factor{display:flex;align-items:baseline;gap:7px;margin:9px 0 11px}.corp-eu-action-card .factor b{font-size:24px}.corp-eu-action-card .factor small{color:#8199af}
    .corp-eu-inline-dev{display:grid;gap:7px}.corp-eu-inline-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 10px;border-radius:11px;background:rgba(255,255,255,.025)}.corp-eu-inline-row small{display:block;margin-top:2px;color:#839bb0;font-size:9px}.corp-eu-inline-row button{min-width:112px;padding:8px;font-size:10px;font-weight:900}.corp-eu-inline-row button:disabled{opacity:.45}
    .corp-eu-open-campaign{width:100%;padding:11px;font-weight:900}.corp-europe-market-detail>.corp-section-grid{display:none}
    @media(max-width:760px){.corp-eu-market-actions{grid-template-columns:1fr}}
    @media(max-width:520px){.corp-eu-market-state-grid{grid-template-columns:1fr}.corp-eu-inline-row{grid-template-columns:1fr}.corp-eu-inline-row button{width:100%}}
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

  function updateMarker(){
    const card=document.querySelector('#corporation-screen .corp-marker.europe .corp-marker-card');
    if(!card)return;
    setText(card.querySelector('small'),`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`);
  }

  function statusMarkup(){
    return `<div class="corp-eu-market-state"><div class="corp-eu-market-state-head"><b>Состояние рынка</b><small>Европа запоминает результаты кампаний</small></div><div class="corp-eu-market-state-grid"><div class="corp-eu-market-state-item"><small>Репутация Европы</small><b data-eu-market-reputation></b></div><div class="corp-eu-market-state-item"><small>Перспективы</small><b data-eu-market-prospects></b></div><div class="corp-eu-market-state-item"><small>Конкуренция</small><b data-eu-market-competition></b></div></div><div class="corp-eu-market-warning hidden" data-eu-market-warning></div></div>`;
  }

  function refreshWorldPanel(){
    if(state.stage!=='corporation')return;
    ensureDefaults();
    updateMarker();
    const start=document.querySelector('#corporation-screen #corp-start-europe');
    if(!start||!start.isConnected){document.querySelector('#corporation-screen')?.classList.remove('eu-market-prepaint');return;}
    const host=start.parentElement;if(!host)return;
    const headStatus=host.querySelector('.corp-side-head small');
    setText(headStatus,`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`);
    const infos=host.querySelectorAll('.corp-info-grid .corp-info');
    const potential=infos[0]?.querySelector('b');
    const competition=infos[1]?.querySelector('b');
    setText(potential,prospectsLabel());
    setText(competition,competitionLabel());
    if(potential){potential.classList.toggle('good',state.corporationEuropeProspects>=75);potential.classList.toggle('bad',state.corporationEuropeProspects<50);}
    if(competition){competition.classList.toggle('bad',state.corporationEuropeCompetition>=65);competition.classList.toggle('good',state.corporationEuropeCompetition<45);}

    let block=host.querySelector('.corp-eu-market-state');
    if(!block){const grid=host.querySelector('.corp-info-grid');if(grid){grid.insertAdjacentHTML('afterend',statusMarkup());block=host.querySelector('.corp-eu-market-state');}}
    if(block){
      setText(block.querySelector('[data-eu-market-reputation]'),`${fmt(state.corporationEuropeReputation)}/100 ⭐`);
      setText(block.querySelector('[data-eu-market-prospects]'),`${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}/100`);
      setText(block.querySelector('[data-eu-market-competition]'),`${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100`);
      const warning=block.querySelector('[data-eu-market-warning]');
      if(warning){const setbacks=Math.max(0,Number(state.corporationEuropeSetback||0));warning.classList.toggle('hidden',setbacks===0);if(setbacks>0)setText(warning,`⚠️ Последствия ${setbacks}/3: следующая кампания будет слабее, пока рынок не восстановится.`);}
    }
    document.querySelector('#corporation-screen')?.classList.remove('eu-market-prepaint');
  }

  function developmentMarkup(){
    const levels=state.corporationEuropeDevelopment||{product:0,promotion:0,presence:0};
    return Object.entries(EUROPE_BRANCHES).map(([id,branch])=>{
      const level=Number(levels[id]||0),price=branch.prices[level];
      const action=level>=3?'<button disabled>✓ Максимум</button>':`<button data-eu-inline-buy="${id}" ${state.money<price?'disabled':''}>${fmt(price)} ₽</button>`;
      return `<div class="corp-eu-inline-row"><div><b>${branch.icon} ${branch.name} · ${level}/3</b><small>${branch.effect}</small></div>${action}</div>`;
    }).join('');
  }

  function refreshMarketsDetail(){
    if(state.stage!=='corporation')return;
    const section=document.querySelector('#corporation-screen .corp-section');
    const title=section?.querySelector('h1');
    if(!section||!title||!title.textContent?.includes('Европа'))return;
    section.classList.add('corp-europe-market-detail');
    const factor=campaignFactor();
    let dashboard=section.querySelector('.corp-eu-market-actions');
    const html=`<div class="corp-eu-market-actions"><article class="corp-eu-action-card"><h3>🚀 Следующая кампания</h3><p>${factorLabel(factor)}. Перспективы и конкуренция теперь напрямую меняют итоговый прирост доли.</p><div class="factor"><b>${Math.round(factor*100)}%</b><small>эффективности рынка</small></div><button class="corp-eu-open-campaign" data-eu-open-campaign>Открыть кампанию на карте</button></article><article class="corp-eu-action-card"><h3>📦 Развитие Европы</h3><p>Улучшения покупаются прямо здесь — возвращаться на карту ради них больше не нужно.</p><div class="corp-eu-inline-dev">${developmentMarkup()}</div></article></div>`;
    if(!dashboard){
      const hero=section.querySelector('.corp-market-hero');
      if(hero){hero.insertAdjacentHTML('afterend',html);dashboard=section.querySelector('.corp-eu-market-actions');}
    }else dashboard.outerHTML=html;
  }

  function patchSuccessResult(){
    const data=pendingSuccessResult;if(!data)return;
    const result=document.querySelector('#corporation-screen .corp-result');
    if(!result)return;
    setText(result.querySelector('.big'),`+${data.adjustedGain.toFixed(1)}%`);
    const note=result.querySelector('.corp-eu-outcome-note');
    if(note)note.innerHTML=`<b>Условия Европы повлияли на кампанию:</b> базовый результат +${data.rawGain.toFixed(1)}% был скорректирован до +${data.adjustedGain.toFixed(1)}% (${Math.round(data.factor*100)}% эффективности). После успеха рынок начал восстанавливаться.`;
    pendingSuccessResult=null;
  }

  function addOutcomeNote(type){
    const result=document.querySelector('#corporation-screen .corp-result');
    if(!result)return;
    let note=result.querySelector('.corp-eu-outcome-note');
    if(!note){const button=result.querySelector('button');if(button)button.insertAdjacentHTML('beforebegin','<div class="corp-eu-outcome-note"></div>');else result.insertAdjacentHTML('beforeend','<div class="corp-eu-outcome-note"></div>');note=result.querySelector('.corp-eu-outcome-note');}
    if(type==='abort')note.innerHTML=`<b>Рынок отреагировал на уход:</b> репутация Европы снизилась до ${fmt(state.corporationEuropeReputation)}/100, перспективы — ${fmt(state.corporationEuropeProspects)}/100, конкуренция — ${fmt(state.corporationEuropeCompetition)}/100. Эффективность следующей кампании: ${Math.round(campaignFactor()*100)}%.`;
    else patchSuccessResult();
  }

  function applyOutcome(type){
    if(applyingOutcome)return;
    applyingOutcome=true;
    try{if(typeof state.applyCorporationEuropeOutcome==='function')state.applyCorporationEuropeOutcome(type);}finally{applyingOutcome=false;}
  }

  function applyMarketToSuccessfulCampaign(rawShare){
    const previous=lastShare;
    const rawGain=Math.max(0,rawShare-previous);
    if(rawGain<=.01)return null;
    const factor=campaignFactor();
    const adjustedGain=Math.max(1.5,Math.round(rawGain*factor*10)/10);
    const adjustedShare=Math.min(60,Math.round((previous+adjustedGain)*10)/10);
    const incomePerShare=rawShare>0?Number(state.corporationEuropeIncomePerSecond||0)/rawShare:0;
    state.corporationEuropeShare=adjustedShare;
    state.corporationEuropeIncomePerSecond=Math.round(adjustedShare*incomePerShare);
    return {rawGain,adjustedGain:Math.round((adjustedShare-previous)*10)/10,factor};
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const worldNav=event.target.closest?.('.bottom-nav button[data-tab="office"]');
    const europeMarker=event.target.closest?.('[data-corp-region="europe"]');
    if(worldNav||europeMarker){document.querySelector('#corporation-screen')?.classList.add('eu-market-prepaint');queueMicrotask(refreshWorldPanel);}

    const abort=event.target.closest?.('#corp-abort-confirm');
    if(abort&&!abort.dataset.euMarketApplied){abort.dataset.euMarketApplied='1';applyOutcome('abort');queueMicrotask(()=>addOutcomeNote('abort'));return;}

    const openCampaign=event.target.closest?.('[data-eu-open-campaign]');
    if(openCampaign){
      event.preventDefault();event.stopImmediatePropagation();
      document.querySelector('#corporation-screen')?.classList.add('eu-market-prepaint');
      document.querySelector('.bottom-nav button[data-tab="office"]')?.click();
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector('#corporation-screen [data-corp-region="europe"]')?.click()));
      return;
    }

    const buy=event.target.closest?.('[data-eu-inline-buy]');
    if(buy){
      event.preventDefault();event.stopImmediatePropagation();
      const id=buy.dataset.euInlineBuy,level=Number(state.corporationEuropeDevelopment?.[id]||0),price=EUROPE_BRANCHES[id]?.prices[level];
      if(price!=null&&state.upgradeCorporationEurope(id,price))queueMicrotask(refreshMarketsDetail);
      return;
    }

    if(event.target.closest?.('[data-corp-market="europe"]'))queueMicrotask(refreshMarketsDetail);
    if(event.target.closest?.('#corp-abort-ok'))queueMicrotask(refreshWorldPanel);
  },true);

  state.addEventListener('change',()=>{
    ensureDefaults();
    const rawShare=Number(state.corporationEuropeShare||0);
    if(state.stage==='corporation'&&!applyingOutcome&&rawShare>lastShare+.01){
      pendingSuccessResult=applyMarketToSuccessfulCampaign(rawShare);
      lastShare=Number(state.corporationEuropeShare||0);
      applyOutcome('success');
      queueMicrotask(()=>addOutcomeNote('success'));
    }else lastShare=rawShare;
    refreshWorldPanel();
    queueMicrotask(refreshMarketsDetail);
  });

  window.addEventListener('stage-change',event=>{
    if(event.detail==='corporation'){
      lastShare=Number(state.corporationEuropeShare||0);
      document.querySelector('#corporation-screen')?.classList.add('eu-market-prepaint');
      queueMicrotask(()=>{refreshWorldPanel();refreshMarketsDetail();});
    }
  });

  ensureDefaults();
  refreshWorldPanel();
}
