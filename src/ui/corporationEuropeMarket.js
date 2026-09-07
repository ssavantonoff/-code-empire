export function bindCorporationEuropeMarket(state){
  const fmt=value=>Math.round(Number(value)||0).toLocaleString('ru-RU');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let lastShare=Number(state.corporationEuropeShare||0);
  let applyingOutcome=false;
  let pendingSuccessResult=null;

  const style=document.createElement('style');
  style.textContent=`
    .corp-eu-outcome-note{margin:12px 0;padding:11px;border-radius:12px;border:1px solid rgba(111,175,231,.17);background:rgba(50,106,157,.08);color:#a8bfd3;font-size:11px;line-height:1.5}.corp-eu-outcome-note b{color:#edf5ff}
  `;
  document.head.appendChild(style);

  function ensureDefaults(){
    if(!Number.isFinite(state.corporationEuropeReputation))state.corporationEuropeReputation=20;
    if(!Number.isFinite(state.corporationEuropeProspects))state.corporationEuropeProspects=80;
    if(!Number.isFinite(state.corporationEuropeCompetition))state.corporationEuropeCompetition=70;
    if(!Number.isFinite(state.corporationEuropeSetback))state.corporationEuropeSetback=0;
    if(!state.corporationEuropeLastOutcome)state.corporationEuropeLastOutcome='none';
  }

  function campaignFactor(){
    ensureDefaults();
    return clamp(1+(Number(state.corporationEuropeProspects)-80)*.015-(Number(state.corporationEuropeCompetition)-70)*.015-Math.max(0,Number(state.corporationEuropeSetback||0))*.15,.35,1.15);
  }

  function applyOutcome(type){
    if(applyingOutcome)return;
    applyingOutcome=true;
    try{state.applyCorporationEuropeOutcome?.(type);}finally{applyingOutcome=false;}
  }

  function adjustSuccessfulCampaign(rawShare){
    const previous=lastShare,rawGain=Math.max(0,rawShare-previous);
    if(rawGain<=.01)return null;
    const factor=campaignFactor(),adjustedGain=Math.max(1.5,Math.round(rawGain*factor*10)/10),adjustedShare=Math.min(60,Math.round((previous+adjustedGain)*10)/10);
    const incomePerShare=rawShare>0?Number(state.corporationEuropeIncomePerSecond||0)/rawShare:0;
    state.corporationEuropeShare=adjustedShare;
    state.corporationEuropeIncomePerSecond=Math.round(adjustedShare*incomePerShare);
    return {rawGain,adjustedGain:Math.round((adjustedShare-previous)*10)/10,factor};
  }

  function addAbortNote(){
    const result=document.querySelector('#corporation-screen .corp-result');if(!result)return;
    let note=result.querySelector('.corp-eu-outcome-note');
    if(!note){const button=result.querySelector('button');if(button)button.insertAdjacentHTML('beforebegin','<div class="corp-eu-outcome-note"></div>');note=result.querySelector('.corp-eu-outcome-note');}
    if(note)note.innerHTML=`<b>Рынок отреагировал на уход:</b> репутация Европы — ${fmt(state.corporationEuropeReputation)}/100, перспективы — ${fmt(state.corporationEuropeProspects)}/100, конкуренция — ${fmt(state.corporationEuropeCompetition)}/100. Эффективность следующей кампании: ${Math.round(campaignFactor()*100)}%.`;
  }

  function patchSuccessResult(){
    const data=pendingSuccessResult;if(!data)return;
    const result=document.querySelector('#corporation-screen .corp-result');if(!result)return;
    const big=result.querySelector('.big');if(big)big.textContent=`+${data.adjustedGain.toFixed(1)}%`;
    let note=result.querySelector('.corp-eu-outcome-note');
    if(!note){const button=result.querySelector('button');if(button)button.insertAdjacentHTML('beforebegin','<div class="corp-eu-outcome-note"></div>');note=result.querySelector('.corp-eu-outcome-note');}
    if(note)note.innerHTML=`<b>Условия Европы повлияли на кампанию:</b> базовый результат +${data.rawGain.toFixed(1)}% скорректирован до +${data.adjustedGain.toFixed(1)}% (${Math.round(data.factor*100)}% эффективности). После успеха рынок начал восстанавливаться.`;
    pendingSuccessResult=null;
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const abort=event.target.closest?.('#corp-abort-confirm');
    if(abort&&!abort.dataset.euMarketApplied){abort.dataset.euMarketApplied='1';applyOutcome('abort');queueMicrotask(addAbortNote);}
  },true);

  state.addEventListener('change',()=>{
    ensureDefaults();
    const rawShare=Number(state.corporationEuropeShare||0);
    if(state.stage==='corporation'&&!applyingOutcome&&rawShare>lastShare+.01){
      pendingSuccessResult=adjustSuccessfulCampaign(rawShare);
      lastShare=Number(state.corporationEuropeShare||0);
      applyOutcome('success');
      queueMicrotask(patchSuccessResult);
    }else if(!applyingOutcome)lastShare=rawShare;
  });

  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')lastShare=Number(state.corporationEuropeShare||0);});
  ensureDefaults();
}
