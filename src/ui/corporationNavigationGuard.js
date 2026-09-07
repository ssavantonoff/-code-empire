export function bindCorporationNavigationGuard(state){
  const nav=document.querySelector('.bottom-nav');
  if(!nav)return;

  const style=document.createElement('style');
  style.textContent=`
    .bottom-nav.corporation-nav button{font-size:0}
    .bottom-nav.corporation-nav button span{display:none!important}
    .bottom-nav.corporation-nav button::before{display:block;font-size:18px;line-height:1.1;color:inherit}
    .bottom-nav.corporation-nav button::after{display:block;margin-top:3px;font-size:12px;line-height:1.15;color:inherit}
    .bottom-nav.corporation-nav button[data-tab="office"]::before{content:'🌍'}
    .bottom-nav.corporation-nav button[data-tab="office"]::after{content:'Мир'}
    .bottom-nav.corporation-nav button[data-tab="work"]::before{content:'📍'}
    .bottom-nav.corporation-nav button[data-tab="work"]::after{content:'Рынки'}
    .bottom-nav.corporation-nav button[data-tab="growth"]::before{content:'🏆'}
    .bottom-nav.corporation-nav button[data-tab="growth"]::after{content:'Сделки'}
    .bottom-nav.corporation-nav button[data-tab="team"]::before{content:'🏢'}
    .bottom-nav.corporation-nav button[data-tab="team"]::after{content:'Активы'}
  `;
  document.head.appendChild(style);

  function syncNavMode(){
    const active=state.stage==='corporation';
    nav.classList.toggle('corporation-nav',active);
    if(active)nav.querySelector('button[data-tab="team"]')?.classList.remove('hidden');
  }

  function campaignActive(){
    const screen=document.querySelector('#corporation-screen');
    if(!screen)return false;
    return Boolean(screen.querySelector('.corp-campaign-progress,.corp-abort-confirm'));
  }

  function regionZoomed(){return Boolean(document.querySelector('#corporation-screen .corp-world.region-zoomed'));}
  function prepareEurope(){window.dispatchEvent(new CustomEvent('corporation-prepare-region',{detail:'europe'}));}

  function openEuropeFromMarkets(){
    prepareEurope();
    nav.querySelector('button[data-tab="office"]')?.click();
    window.dispatchEvent(new CustomEvent('corporation-open-region',{detail:'europe'}));
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;

    const campaignReturn=event.target.closest?.('#corp-result-ok,#corp-abort-ok');
    if(campaignReturn)prepareEurope();

    const close=event.target.closest?.('.corp-close');
    if(close&&regionZoomed()&&!campaignActive()){
      event.preventDefault();
      event.stopImmediatePropagation();
      window.dispatchEvent(new CustomEvent('corporation-world-overview'));
      return;
    }

    const openEurope=event.target.closest?.('[data-corp-open-world]');
    if(openEurope){
      event.preventDefault();
      event.stopImmediatePropagation();
      if(!campaignActive())openEuropeFromMarkets();
      return;
    }

    const button=event.target.closest?.('.bottom-nav button');
    if(button?.dataset.tab==='office'&&regionZoomed()&&!campaignActive()){
      event.preventDefault();
      event.stopImmediatePropagation();
      window.dispatchEvent(new CustomEvent('corporation-world-overview'));
      return;
    }

    if(button&&campaignActive()&&button.dataset.tab!=='office'){
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },true);

  window.addEventListener('stage-change',syncNavMode);
  syncNavMode();
}
