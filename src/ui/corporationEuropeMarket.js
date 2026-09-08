const STRATEGY_PRESSURE = {
  quality: { nexora: .60, veltrix: .15, other: .25 },
  ads: { nexora: .35, veltrix: .35, other: .30 },
  price: { nexora: .15, veltrix: .60, other: .25 }
};

export function bindCorporationEuropeMarket(state){
  const fmt=value=>Math.round(Number(value)||0).toLocaleString('ru-RU');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const round1=value=>Math.round(value*10)/10;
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
    if(!Number.isFinite(state.corporationEuropeCampaignsWon))state.corporationEuropeCampaignsWon=Number(state.corporationEuropeShare||0)>0?1:0;
    if(!state.corporationEuropeLastCampaignStrategy)state.corporationEuropeLastCampaignStrategy='none';
    const rivals=[state.corporationEuropeNexoraShare,state.corporationEuropeVeltrixShare,state.corporationEuropeOtherShare];
    if(rivals.some(value=>!Number.isFinite(value))){
      const remaining=Math.max(0,100-Number(state.corporationEuropeShare||0));
      state.corporationEuropeNexoraShare=round1(remaining*.45);
      state.corporationEuropeVeltrixShare=round1(remaining*.30);
      state.corporationEuropeOtherShare=round1(remaining-state.corporationEuropeNexoraShare-state.corporationEuropeVeltrixShare);
    }
    if(!state.corporationEuropeLastShareLosses)state.corporationEuropeLastShareLosses={nexora:0,veltrix:0,other:0};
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

  function takeShareFromRivals(gain,strategy){
    const weights=STRATEGY_PRESSURE[strategy]||STRATEGY_PRESSURE.ads;
    const before={nexora:Number(state.corporationEuropeNexoraShare||0),veltrix:Number(state.corporationEuropeVeltrixShare||0),other:Number(state.corporationEuropeOtherShare||0)};
    const next={
      nexora:round1(Math.max(0,before.nexora-gain*weights.nexora)),
      veltrix:round1(Math.max(0,before.veltrix-gain*weights.veltrix)),
      other:round1(Math.max(0,before.other-gain*weights.other))
    };
    const target=round1(100-Number(state.corporationEuropeShare||0));
    const total=round1(next.nexora+next.veltrix+next.other);
    next.other=round1(Math.max(0,next.other+(target-total)));
    state.corporationEuropeNexoraShare=next.nexora;
    state.corporationEuropeVeltrixShare=next.veltrix;
    state.corporationEuropeOtherShare=next.other;
    const losses={nexora:round1(before.nexora-next.nexora),veltrix:round1(before.veltrix-next.veltrix),other:round1(before.other-next.other)};
    state.corporationEuropeLastShareLosses=losses;
    return losses;
  }

  function adjustSuccessfulCampaign(rawShare){
    const previous=lastShare,rawGain=Math.max(0,rawShare-previous);
    if(rawGain<=.01)return null;
    const factor=campaignFactor(),adjustedGain=Math.max(1.5,round1(rawGain*factor)),adjustedShare=Math.min(60,round1(previous+adjustedGain));
    const incomePerShare=rawShare>0?Number(state.corporationEuropeIncomePerSecond||0)/rawShare:0;
    state.corporationEuropeShare=adjustedShare;
    state.corporationEuropeIncomePerSecond=Math.round(adjustedShare*incomePerShare);
    const actualGain=round1(adjustedShare-previous);
    const firstWin=Number(state.corporationEuropeCampaignsWon||0)===0;
    const strategy=state.corporationEuropeLastCampaignStrategy||'ads';
    const losses=takeShareFromRivals(actualGain,strategy);
    state.corporationEuropeCampaignsWon=Number(state.corporationEuropeCampaignsWon||0)+1;
    return {rawGain,adjustedGain:actualGain,factor,losses,firstWin};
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
    const reveal=data.firstWin?' <b>Открыт новый конкурент: Veltrix.</b>':'';
    if(note)note.innerHTML=`<b>Условия Европы повлияли на кампанию:</b> базовый результат +${data.rawGain.toFixed(1)}% скорректирован до +${data.adjustedGain.toFixed(1)}%. Потери рынка: Nexora −${data.losses.nexora.toFixed(1)}%, Veltrix −${data.losses.veltrix.toFixed(1)}%, другие −${data.losses.other.toFixed(1)}%.${reveal}`;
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

  window.addEventListener('corporation-dev-first-win',()=>{
    if(state.stage!=='corporation'||Number(state.corporationEuropeCampaignsWon||0)>0)return;
    state.corporationEuropeLastCampaignStrategy='quality';
    state.corporationEuropeShare=9;
    state.corporationEuropeIncomePerSecond=9*1400;
    adjustSuccessfulCampaign(9);
    lastShare=Number(state.corporationEuropeShare||0);
    state.corporationInternationalReputation=Number(state.corporationInternationalReputation||0)+10;
    applyOutcome('success');
    queueMicrotask(()=>window.dispatchEvent(new CustomEvent('corporation-request-region',{detail:'europe'})));
  });

  window.addEventListener('corporation-dev-north-america-ready',()=>{
    if(state.stage!=='corporation')return;
    state.corporationEuropeShare=30;
    state.corporationEuropeNexoraShare=28;
    state.corporationEuropeVeltrixShare=23;
    state.corporationEuropeOtherShare=19;
    state.corporationEuropeIncomePerSecond=42_000;
    state.corporationEuropeCampaignsWon=Math.max(3,Number(state.corporationEuropeCampaignsWon||0));
    state.corporationEuropeReputation=Math.max(50,Number(state.corporationEuropeReputation||0));
    state.corporationEuropeProspects=Math.max(90,Number(state.corporationEuropeProspects||0));
    state.corporationEuropeCompetition=Math.min(60,Number(state.corporationEuropeCompetition||70));
    state.corporationEuropeDevelopment={product:Math.max(1,Number(state.corporationEuropeDevelopment?.product||0)),promotion:Math.max(1,Number(state.corporationEuropeDevelopment?.promotion||0)),presence:Math.max(1,Number(state.corporationEuropeDevelopment?.presence||0))};
    lastShare=30;
    state.emitChange();
    queueMicrotask(()=>window.dispatchEvent(new CustomEvent('corporation-request-region',{detail:'north-america'})));
  });

  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')lastShare=Number(state.corporationEuropeShare||0);});
  ensureDefaults();
}
