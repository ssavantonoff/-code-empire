export function bindCorporationEuropeMarket(state){
  const fmt=value=>Math.round(Number(value)||0).toLocaleString('ru-RU');
  let lastShare=Number(state.corporationEuropeShare||0);
  let applyingOutcome=false;

  const style=document.createElement('style');
  style.textContent=`
    .corp-eu-market-state{margin:11px 0;padding:12px;border:1px solid rgba(103,169,228,.18);border-radius:14px;background:rgba(32,82,126,.1)}
    .corp-eu-market-state-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.corp-eu-market-state-head b{font-size:13px}.corp-eu-market-state-head small{color:#8199af;font-size:10px}
    .corp-eu-market-state-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.corp-eu-market-state-item{padding:9px;border-radius:10px;background:rgba(255,255,255,.025)}.corp-eu-market-state-item small{display:block;color:#879fb5;font-size:9px}.corp-eu-market-state-item b{display:block;margin-top:4px;font-size:11px}
    .corp-eu-market-warning{margin-top:8px;padding:8px 9px;border-radius:10px;border:1px solid rgba(255,177,92,.18);background:rgba(255,177,92,.06);color:#d7b784;font-size:10px;line-height:1.4}.corp-eu-market-warning.hidden{display:none}
    .corp-eu-outcome-note{margin:12px 0;padding:11px;border-radius:12px;border:1px solid rgba(111,175,231,.17);background:rgba(50,106,157,.08);color:#a8bfd3;font-size:11px;line-height:1.5}.corp-eu-outcome-note b{color:#edf5ff}
    @media(max-width:520px){.corp-eu-market-state-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  function ensureDefaults(){
    if(!Number.isFinite(state.corporationEuropeReputation))state.corporationEuropeReputation=20;
    if(!Number.isFinite(state.corporationEuropeProspects))state.corporationEuropeProspects=80;
    if(!Number.isFinite(state.corporationEuropeCompetition))state.corporationEuropeCompetition=70;
    if(!Number.isFinite(state.corporationEuropeSetback))state.corporationEuropeSetback=0;
    if(!state.corporationEuropeLastOutcome)state.corporationEuropeLastOutcome='none';
  }

  function prospectsLabel(){
    return state.corporationEuropeProspectsLabel||(
      state.corporationEuropeProspects>=75?'Высокие':state.corporationEuropeProspects>=50?'Средние':'Низкие'
    );
  }

  function competitionLabel(){
    return state.corporationEuropeCompetitionLabel||(
      state.corporationEuropeCompetition>=85?'Очень высокая':state.corporationEuropeCompetition>=65?'Высокая':state.corporationEuropeCompetition>=45?'Средняя':'Низкая'
    );
  }

  function setText(element,text){
    if(element&&element.textContent!==text)element.textContent=text;
  }

  function updateMarker(){
    const card=document.querySelector('#corporation-screen .corp-marker.europe .corp-marker-card');
    if(!card)return;
    const subtitle=card.querySelector('small');
    setText(subtitle,`${prospectsLabel()} перспективы · ${fmt(state.corporationEuropeReputation)}/100 ⭐`);
  }

  function statusMarkup(){
    return `<div class="corp-eu-market-state"><div class="corp-eu-market-state-head"><b>Состояние рынка</b><small>Европа запоминает результаты кампаний</small></div><div class="corp-eu-market-state-grid"><div class="corp-eu-market-state-item"><small>Репутация Европы</small><b data-eu-market-reputation></b></div><div class="corp-eu-market-state-item"><small>Перспективы</small><b data-eu-market-prospects></b></div><div class="corp-eu-market-state-item"><small>Конкуренция</small><b data-eu-market-competition></b></div></div><div class="corp-eu-market-warning hidden" data-eu-market-warning></div></div>`;
  }

  function refreshWorldPanel(){
    if(state.stage!=='corporation')return;
    ensureDefaults();
    updateMarker();
    const start=document.querySelector('#corporation-screen #corp-start-europe');
    if(!start||!start.isConnected)return;
    const host=start.parentElement;if(!host)return;
    const infos=host.querySelectorAll('.corp-info-grid .corp-info');
    const potential=infos[0]?.querySelector('b');
    const competition=infos[1]?.querySelector('b');
    setText(potential,prospectsLabel());
    setText(competition,competitionLabel());
    if(potential){potential.classList.toggle('good',state.corporationEuropeProspects>=75);potential.classList.toggle('bad',state.corporationEuropeProspects<50);}
    if(competition){competition.classList.toggle('bad',state.corporationEuropeCompetition>=65);competition.classList.toggle('good',state.corporationEuropeCompetition<45);}

    let block=host.querySelector('.corp-eu-market-state');
    if(!block){
      const grid=host.querySelector('.corp-info-grid');
      if(grid){grid.insertAdjacentHTML('afterend',statusMarkup());block=host.querySelector('.corp-eu-market-state');}
    }
    if(!block)return;
    setText(block.querySelector('[data-eu-market-reputation]'),`${fmt(state.corporationEuropeReputation)}/100 ⭐`);
    setText(block.querySelector('[data-eu-market-prospects]'),`${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}/100`);
    setText(block.querySelector('[data-eu-market-competition]'),`${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100`);
    const warning=block.querySelector('[data-eu-market-warning]');
    if(warning){
      const setbacks=Math.max(0,Number(state.corporationEuropeSetback||0));
      warning.classList.toggle('hidden',setbacks===0);
      if(setbacks>0)setText(warning,`⚠️ Рынок насторожен после неудачной кампании. Уровень последствий: ${setbacks}/3. Успешные кампании постепенно восстановят условия.`);
    }
  }

  function addOutcomeNote(type){
    const result=document.querySelector('#corporation-screen .corp-result');
    if(!result||result.querySelector('.corp-eu-outcome-note'))return;
    const text=type==='abort'
      ? `<b>Рынок отреагировал на уход:</b> репутация Европы снизилась до ${fmt(state.corporationEuropeReputation)}/100, международная репутация — до ${fmt(state.corporationInternationalReputation)}. Перспективы: ${prospectsLabel()} · конкуренция: ${competitionLabel()}.`
      : `<b>Европа стала сильнее:</b> репутация региона выросла до ${fmt(state.corporationEuropeReputation)}/100, перспективы улучшились, давление конкурентов снизилось. Текущие условия: ${prospectsLabel()} перспективы · ${competitionLabel()} конкуренция.`;
    const button=result.querySelector('button');
    if(button)button.insertAdjacentHTML('beforebegin',`<div class="corp-eu-outcome-note">${text}</div>`);
    else result.insertAdjacentHTML('beforeend',`<div class="corp-eu-outcome-note">${text}</div>`);
  }

  function applyOutcome(type){
    if(applyingOutcome)return;
    applyingOutcome=true;
    try{
      if(typeof state.applyCorporationEuropeOutcome==='function')state.applyCorporationEuropeOutcome(type);
    }finally{
      applyingOutcome=false;
    }
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const abort=event.target.closest?.('#corp-abort-confirm');
    if(abort&&!abort.dataset.euMarketApplied){
      abort.dataset.euMarketApplied='1';
      applyOutcome('abort');
      queueMicrotask(()=>addOutcomeNote('abort'));
      return;
    }
    if(event.target.closest?.('[data-corp-region="europe"],#corp-abort-ok'))queueMicrotask(refreshWorldPanel);
  },true);

  state.addEventListener('change',()=>{
    ensureDefaults();
    const share=Number(state.corporationEuropeShare||0);
    if(state.stage==='corporation'&&!applyingOutcome&&share>lastShare+0.01){
      lastShare=share;
      applyOutcome('success');
      queueMicrotask(()=>addOutcomeNote('success'));
    }else{
      lastShare=share;
    }
    refreshWorldPanel();
  });

  window.addEventListener('stage-change',event=>{
    if(event.detail==='corporation'){
      lastShare=Number(state.corporationEuropeShare||0);
      queueMicrotask(refreshWorldPanel);
    }
  });

  ensureDefaults();
  refreshWorldPanel();
}
