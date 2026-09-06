const BRANCHES={
  product:{icon:'📦',name:'Товар',desc:'Улучшает предложение Code Empire на европейском рынке.',effect:'+8% к подготовке кампаний за уровень',prices:[2_000_000,5_000_000,9_000_000]},
  promotion:{icon:'📣',name:'Продвижение',desc:'Помогает быстрее привлекать покупателей и наращивать долю.',effect:'+6% к силе продвижения за уровень',prices:[1_800_000,4_500_000,8_000_000]},
  presence:{icon:'🏪',name:'Присутствие',desc:'Расширяет продажи, партнёров и местную инфраструктуру.',effect:'+12% к доходу Европы за уровень',prices:[2_500_000,6_000_000,10_000_000]}
};

export function bindCorporationEuropeDevelopment(state){
  const fmt=value=>Math.round(value).toLocaleString('ru-RU');

  let diagnostic=document.getElementById('corp-eu-dev-diagnostic');
  if(!diagnostic){
    diagnostic=document.createElement('div');
    diagnostic.id='corp-eu-dev-diagnostic';
    diagnostic.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99999;padding:5px 8px;border-radius:7px;background:#153a2a;color:#8dffb2;font:700 10px/1.2 monospace;pointer-events:none;opacity:.9';
    document.body.appendChild(diagnostic);
  }

  const style=document.createElement('style');
  style.textContent=`
    .corp-eu-dev{margin:14px 0}.corp-eu-dev-head{margin-bottom:9px}.corp-eu-dev-head b{display:block;font-size:14px}.corp-eu-dev-head small{display:block;margin-top:3px;color:#8199af;font-size:11px}
    .corp-eu-dev-list{display:grid;gap:8px}.corp-eu-dev-card{padding:11px 12px;border:1px solid rgba(255,255,255,.08);border-radius:13px;background:rgba(255,255,255,.025)}
    .corp-eu-dev-top{display:flex;align-items:center;justify-content:space-between;gap:9px}.corp-eu-dev-name{display:flex;align-items:center;gap:8px}.corp-eu-dev-name span{font-size:19px}.corp-eu-dev-name b{font-size:13px}.corp-eu-dev-level{color:#7fbaff;font-size:10px;font-weight:900;white-space:nowrap}
    .corp-eu-dev-card p{margin:6px 0 4px;color:#94aabd;font-size:10.5px;line-height:1.35}.corp-eu-dev-effect{color:#70db95;font-size:10.5px;font-weight:800}
    .corp-eu-dev-bars{display:flex;gap:4px;margin:8px 0}.corp-eu-dev-bars i{height:4px;flex:1;border-radius:5px;background:rgba(255,255,255,.08)}.corp-eu-dev-bars i.on{background:#58a8f4;box-shadow:0 0 8px rgba(88,168,244,.22)}
    .corp-eu-dev-buy{width:100%;padding:8px 10px;font-size:11px;font-weight:900}.corp-eu-dev-max{text-align:center;color:#70db95;font-size:10px;font-weight:900}
    .corp-eu-prep{margin:10px 0 12px;padding:10px 12px;border-radius:12px;border:1px solid rgba(107,165,218,.13);background:rgba(34,75,108,.13);color:#9fb5c8;font-size:10.5px;line-height:1.45}.corp-eu-prep b{color:#dcecff}
  `;
  document.head.appendChild(style);

  function levels(){
    if(!state.corporationEuropeDevelopment)state.corporationEuropeDevelopment={product:0,promotion:0,presence:0};
    return state.corporationEuropeDevelopment;
  }

  function markup(){
    const current=levels();
    const cards=Object.entries(BRANCHES).map(([id,branch])=>{
      const level=current[id]||0;
      const price=branch.prices[level];
      const bars=[1,2,3].map(n=>`<i class="${n<=level?'on':''}"></i>`).join('');
      const action=level<3
        ? `<button class="corp-eu-dev-buy" data-corp-eu-buy="${id}" ${state.money<price?'disabled':''}>Улучшить · ${fmt(price)} ₽</button>`
        : '<div class="corp-eu-dev-max">✓ Максимальный уровень</div>';
      return `<div class="corp-eu-dev-card"><div class="corp-eu-dev-top"><div class="corp-eu-dev-name"><span>${branch.icon}</span><b>${branch.name}</b></div><div class="corp-eu-dev-level">УРОВЕНЬ ${level}/3</div></div><p>${branch.desc}</p><div class="corp-eu-dev-effect">${branch.effect}</div><div class="corp-eu-dev-bars">${bars}</div>${action}</div>`;
    }).join('');
    return `<div class="corp-eu-dev"><div class="corp-eu-dev-head"><b>Развитие Европы</b><small>Инвестируй в регион перед следующими кампаниями</small></div><div class="corp-eu-dev-list">${cards}</div></div><div class="corp-eu-prep"><b>Текущая подготовка:</b> Товар ${current.product}/3 · Продвижение ${current.promotion}/3 · Присутствие ${current.presence}/3</div>`;
  }

  function getStartButton(){return document.getElementById('corp-start-europe');}

  function updateDiagnostic(){
    const start=getStartButton();
    const block=Boolean(document.querySelector('.corp-eu-dev'));
    diagnostic.textContent=`EU DEV | stage:${state.stage} | share:${Number(state.corporationEuropeShare||0).toFixed(1)} | button:${start?'yes':'no'} | block:${block?'yes':'no'}`;
  }

  function render(){
    if(state.stage!=='corporation'||state.corporationEuropeShare<=0)return;
    const start=getStartButton();
    if(!start||!start.isConnected)return;
    const host=start.parentElement;
    if(!host)return;
    host.querySelector('.corp-eu-dev')?.remove();
    host.querySelector('.corp-eu-prep')?.remove();
    start.insertAdjacentHTML('beforebegin',markup());
    const incomeBoxes=host.querySelectorAll('.corp-info-grid .corp-info');
    const regionIncome=incomeBoxes[2]?.querySelector('b');
    if(regionIncome)regionIncome.textContent=`+${fmt(state.corporationEuropeCurrentIncomePerSecond)} ₽/сек`;
    updateDiagnostic();
  }

  function refreshAvailability(){
    if(state.stage!=='corporation'){updateDiagnostic();return;}
    const start=getStartButton();
    if(!start||!start.isConnected){updateDiagnostic();return;}
    const host=start.parentElement;
    if(!host){updateDiagnostic();return;}
    if(state.corporationEuropeShare>0&&!host.querySelector('.corp-eu-dev')){render();return;}
    host.querySelectorAll('[data-corp-eu-buy]').forEach(button=>{
      const id=button.dataset.corpEuBuy;
      const level=levels()[id]||0;
      const price=BRANCHES[id]?.prices[level];
      button.disabled=price==null||state.money<price;
    });
    if(state.corporationEuropeShare>0){
      const incomeBoxes=host.querySelectorAll('.corp-info-grid .corp-info');
      const regionIncome=incomeBoxes[2]?.querySelector('b');
      if(regionIncome)regionIncome.textContent=`+${fmt(state.corporationEuropeCurrentIncomePerSecond)} ₽/сек`;
    }
    updateDiagnostic();
  }

  document.addEventListener('click',event=>{
    const buy=event.target.closest?.('[data-corp-eu-buy]');
    if(buy){
      event.preventDefault();event.stopPropagation();
      const id=buy.dataset.corpEuBuy;
      const level=levels()[id]||0;
      const price=BRANCHES[id]?.prices[level];
      if(price!=null&&state.upgradeCorporationEurope(id,price))render();
      return;
    }
    if(state.stage==='corporation'&&event.target.closest?.('[data-corp-region="europe"],#corp-result-ok'))setTimeout(()=>{render();updateDiagnostic();},50);
  },true);

  state.addEventListener('change',refreshAvailability);
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')setTimeout(()=>{render();updateDiagnostic();},100);});
  setInterval(()=>{
    updateDiagnostic();
    if(state.stage!=='corporation')return;
    const start=getStartButton();
    if(start&&state.corporationEuropeShare>0){
      const host=start.parentElement;
      if(host&&!host.querySelector('.corp-eu-dev'))render();
      else refreshAvailability();
    }
  },300);
  updateDiagnostic();
}