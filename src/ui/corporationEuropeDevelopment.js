const BRANCHES={
  product:{icon:'📦',name:'Товар',desc:'Улучшает предложение Code Empire на европейском рынке.',effect:'+8% к подготовке кампаний за уровень',prices:[2_000_000,5_000_000,9_000_000]},
  promotion:{icon:'📣',name:'Продвижение',desc:'Помогает быстрее привлекать покупателей и наращивать долю.',effect:'+6% к силе продвижения за уровень',prices:[1_800_000,4_500_000,8_000_000]},
  presence:{icon:'🏪',name:'Присутствие',desc:'Расширяет продажи, партнёров и местную инфраструктуру.',effect:'+12% к доходу Европы за уровень',prices:[2_500_000,6_000_000,10_000_000]}
};

export function bindCorporationEuropeDevelopment(state){
  const fmt=value=>Math.round(value).toLocaleString('ru-RU');
  document.getElementById('corp-eu-dev-diagnostic')?.remove();

  const style=document.createElement('style');
  style.textContent=`
    .corp-eu-dev{margin:11px 0 10px;padding:11px;border:1px solid rgba(91,165,235,.18);border-radius:14px;background:rgba(28,73,112,.12)}
    .corp-eu-dev-head{display:flex;align-items:end;justify-content:space-between;gap:10px;margin-bottom:8px}.corp-eu-dev-head b{font-size:14px}.corp-eu-dev-head small{color:#8199af;font-size:10px}
    .corp-eu-dev-list{display:grid;gap:6px}.corp-eu-dev-card{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:8px 9px;border:1px solid rgba(255,255,255,.07);border-radius:11px;background:rgba(255,255,255,.025)}
    .corp-eu-dev-main{min-width:0}.corp-eu-dev-top{display:flex;align-items:center;gap:7px}.corp-eu-dev-top .icon{font-size:16px}.corp-eu-dev-name{font-size:12px}.corp-eu-dev-level{margin-left:auto;color:#7fbaff;font-size:9px;font-weight:900;white-space:nowrap}
    .corp-eu-dev-effect{margin-top:3px;color:#70db95;font-size:9.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .corp-eu-dev-bars{display:flex;gap:3px;margin-top:5px}.corp-eu-dev-bars i{height:3px;flex:1;border-radius:4px;background:rgba(255,255,255,.08)}.corp-eu-dev-bars i.on{background:#58a8f4;box-shadow:0 0 7px rgba(88,168,244,.2)}
    .corp-eu-dev-buy{min-width:112px;padding:7px 8px;font-size:9.5px;font-weight:900}.corp-eu-dev-max{min-width:112px;text-align:center;color:#70db95;font-size:9.5px;font-weight:900}
    .corp-eu-prep{margin:7px 0 0;color:#91a9bd;font-size:9.5px}.corp-eu-prep b{color:#dcecff}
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
        ? `<button class="corp-eu-dev-buy" data-corp-eu-buy="${id}" ${state.money<price?'disabled':''}>${fmt(price)} ₽</button>`
        : '<div class="corp-eu-dev-max">✓ Максимум</div>';
      return `<div class="corp-eu-dev-card"><div class="corp-eu-dev-main"><div class="corp-eu-dev-top"><span class="icon">${branch.icon}</span><b class="corp-eu-dev-name">${branch.name}</b><span class="corp-eu-dev-level">${level}/3</span></div><div class="corp-eu-dev-effect">${branch.effect}</div><div class="corp-eu-dev-bars">${bars}</div></div>${action}</div>`;
    }).join('');
    return `<div class="corp-eu-dev"><div class="corp-eu-dev-head"><b>Развитие Европы</b><small>Подготовка к следующим кампаниям</small></div><div class="corp-eu-dev-list">${cards}</div><div class="corp-eu-prep"><b>Подготовка:</b> Товар ${current.product}/3 · Продвижение ${current.promotion}/3 · Присутствие ${current.presence}/3</div></div>`;
  }

  function getStartButton(){return document.getElementById('corp-start-europe');}

  function updateMarker(){
    const card=document.querySelector('#corporation-screen .corp-marker.europe .corp-marker-card');
    if(!card)return;
    const share=Number(state.corporationEuropeShare||0).toFixed(1);
    const title=card.querySelector('b');
    if(title)title.textContent=`Европа · ${share}%`;
  }

  function render(){
    if(state.stage!=='corporation'||state.corporationEuropeShare<=0)return;
    const start=getStartButton();
    if(!start||!start.isConnected)return;
    const host=start.parentElement;if(!host)return;
    host.querySelector('.corp-eu-dev')?.remove();
    const info=host.querySelector('.corp-info-grid');
    if(info)info.insertAdjacentHTML('afterend',markup());
    else start.insertAdjacentHTML('beforebegin',markup());
    refreshAvailability();
    updateMarker();
  }

  function refreshAvailability(){
    if(state.stage!=='corporation')return;
    updateMarker();
    const start=getStartButton();
    if(!start||!start.isConnected)return;
    const host=start.parentElement;if(!host)return;
    if(state.corporationEuropeShare>0&&!host.querySelector('.corp-eu-dev')){render();return;}
    host.querySelectorAll('[data-corp-eu-buy]').forEach(button=>{
      const id=button.dataset.corpEuBuy,level=levels()[id]||0,price=BRANCHES[id]?.prices[level];
      button.disabled=price==null||state.money<price;
    });
    if(state.corporationEuropeShare>0){
      const regionIncome=host.querySelectorAll('.corp-info-grid .corp-info')[2]?.querySelector('b');
      if(regionIncome)regionIncome.textContent=`+${fmt(state.corporationEuropeCurrentIncomePerSecond)} ₽/сек`;
    }
  }

  document.addEventListener('click',event=>{
    const buy=event.target.closest?.('[data-corp-eu-buy]');
    if(buy){
      event.preventDefault();event.stopPropagation();
      const id=buy.dataset.corpEuBuy,level=levels()[id]||0,price=BRANCHES[id]?.prices[level];
      if(price!=null&&state.upgradeCorporationEurope(id,price))render();
      return;
    }

    const resultOk=event.target.closest?.('#corp-result-ok');
    if(resultOk&&state.stage==='corporation'&&state.corporationEuropeShare>0){
      event.preventDefault();event.stopImmediatePropagation();
      updateMarker();
      const europe=document.querySelector('#corporation-screen [data-corp-region="europe"]');
      if(europe){
        europe.click();
        setTimeout(()=>{render();document.querySelector('#corporation-screen #corp-side')?.scrollTo({top:0,behavior:'smooth'});},80);
      }
      return;
    }

    if(state.stage==='corporation'&&event.target.closest?.('[data-corp-region="europe"]'))setTimeout(render,60);
  },true);

  state.addEventListener('change',refreshAvailability);
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')setTimeout(()=>{updateMarker();render();},100);});
}