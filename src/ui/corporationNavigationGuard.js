import './corporationPanels.css';
import { setCorporationNav } from './corporationIcons.js';
export function bindCorporationNavigationGuard(state){
  const nav=document.querySelector('.bottom-nav');
  if(!nav)return;

  const style=document.createElement('style');
  style.textContent=`
    .bottom-nav.corporation-nav button:not(.hidden){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;font-size:12px}
    .bottom-nav.corporation-nav button::before,.bottom-nav.corporation-nav button::after{content:none}
    .bottom-nav.corporation-nav button>.corp-vector-icon{display:block;width:21px;height:21px;color:#93acb6}
    .bottom-nav.corporation-nav button.active>.corp-vector-icon{color:#8ed4bd}
    .bottom-nav.corporation-nav button>span{display:block;margin:0;font-size:12px;line-height:1.15}
    @media(max-width:600px){.bottom-nav.corporation-nav{gap:4px}.bottom-nav.corporation-nav button{flex:1;padding-inline:3px}}
  `;
  document.head.appendChild(style);

  function syncNavMode(){
    const active=state.stage==='corporation';
    nav.classList.toggle('corporation-nav',active);
    if(active){
      nav.querySelector('button[data-tab="team"]')?.classList.remove('hidden');
      const pending=state.corporationDeals?.pendingOffers?.length||0;
      nav.querySelectorAll('button').forEach(button=>setCorporationNav(button,pending));
    }
  }

  function campaignActive(){
    return Boolean(state.corporationEuropeCampaign);
  }

  function regionZoomed(){return Boolean(document.querySelector('#corporation-screen .corp-world.region-zoomed'));}
  function requestRegion(region){window.dispatchEvent(new CustomEvent('corporation-request-region',{detail:region}));}

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;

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
      if(!campaignActive())requestRegion('europe');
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
