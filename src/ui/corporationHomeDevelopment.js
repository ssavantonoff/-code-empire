import { corpIcon } from './corporationIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
const BRANCHES={
  development:{icon:'🧪',name:'Разработка',desc:'Усиливает технологии и основу бизнеса.',effect:'+8% к доходу компании за уровень',prices:[2_000_000,5_000_000,10_000_000]},
  brand:{icon:'📣',name:'Бренд',desc:'Повышает узнаваемость Code Empire.',effect:'+6% к доходу компании за уровень',prices:[1_800_000,4_500_000,9_000_000]},
  scale:{icon:'🏢',name:'Масштаб',desc:'Расширяет возможности всей корпорации.',effect:'+12% к доходу компании и +5% к зарубежному доходу за уровень',prices:[2_500_000,6_000_000,12_000_000]}
};

export function bindCorporationHomeDevelopment(state){
  const fmt=value=>Math.round(value).toLocaleString('ru-RU');

  const style=document.createElement('style');
  style.textContent=`
    .corp-home-summary{padding:14px;border:1px solid rgba(96,176,255,.18);border-radius:15px;background:linear-gradient(135deg,rgba(35,87,132,.22),rgba(10,30,48,.34));margin-bottom:12px}
    .corp-home-summary strong{display:block;font-size:16px}.corp-home-summary p{margin:6px 0 0;color:#99afc4;font-size:12px;line-height:1.45}
    .corp-home-income{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px}.corp-home-stat{padding:12px;border:1px solid rgba(255,255,255,.07);border-radius:13px;background:rgba(255,255,255,.025)}.corp-home-stat small{display:block;color:#91a6ba;font-size:11px}.corp-home-stat b{display:block;margin-top:5px;font-size:14px}.corp-home-stat .good{color:#70db95}
    .corp-home-title{margin:16px 0 9px}.corp-home-title b{font-size:14px}.corp-home-title small{display:block;margin-top:3px;color:#8199af;font-size:11px}
    .corp-home-branches{display:grid;gap:9px}.corp-home-branch{padding:13px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:rgba(255,255,255,.025)}.corp-home-branch-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.corp-home-branch-name{display:flex;gap:9px;align-items:center}.corp-home-branch-name .icon{font-size:22px}.corp-home-branch-name b{display:block;font-size:14px}.corp-home-level{color:#7fbaff;font-size:11px;font-weight:900;white-space:nowrap}.corp-home-branch p{margin:7px 0 5px;color:#98adbf;font-size:11px;line-height:1.4}.corp-home-effect{color:#6fdc99;font-size:11px;font-weight:800}.corp-home-levels{display:flex;gap:5px;margin:10px 0}.corp-home-levels i{height:5px;flex:1;border-radius:6px;background:rgba(255,255,255,.08)}.corp-home-levels i.on{background:#58a8f4;box-shadow:0 0 9px rgba(88,168,244,.25)}.corp-home-buy{width:100%;padding:10px 12px;margin-top:2px;font-size:12px;font-weight:900}.corp-home-max{margin-top:8px;text-align:center;color:#70db95;font-size:11px;font-weight:900}
  `;
  document.head.appendChild(style);

  function levels(){
    if(!state.corporationHomeDevelopment)state.corporationHomeDevelopment={development:0,brand:0,scale:0};
    return state.corporationHomeDevelopment;
  }

  function updateMarker(){
    const marker=document.querySelector('#corporation-screen .corp-marker.home .corp-marker-card');
    if(!marker)return;
    const title=marker.querySelector('b');
    const subtitle=marker.querySelector('small');
    const icon=marker.querySelector('.icon');
    if(icon&&!icon.querySelector('.corp-vector-icon'))icon.innerHTML=corpIcon('corporate');
    if(title&&title.textContent!=='Code Empire')title.textContent='Code Empire';
    const incomeText=`+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек`;
    if(subtitle&&subtitle.textContent!==incomeText)subtitle.textContent=incomeText;
  }

  function isHomePanel(host){
    if(!host||host.classList.contains('hidden'))return false;
    const title=host.querySelector('.corp-side-head h2')?.textContent||'';
    return title.includes('Домашний рынок')||title.includes('Code Empire');
  }

  function renderHome(){
    const host=document.querySelector('#corporation-screen #corp-side');
    if(state.stage!=='corporation'||!isHomePanel(host))return;
    const current=levels();
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Основа корпорации</div><h2>${corpIcon('corporate')} Code Empire</h2><small>Главная компания</small></div><button class="corp-close" aria-label="Закрыть">${corpIcon('close')}</button></div><div class="corp-home-summary"><strong>Развивай саму корпорацию</strong><p>Вложения здесь усиливают основной бизнес. Часть улучшений позже будет влиять и на борьбу за мировые рынки.</p></div><div class="corp-home-income"><div class="corp-home-stat"><small>Доход до развития</small><b>+${fmt(state.corporationBaseIncomePerSecond)} ₽/сек</b></div><div class="corp-home-stat"><small>Текущий доход компании</small><b class="good">+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</b></div></div><div class="corp-home-title"><b>Развитие компании</b><small>Три направления · по 3 уровня</small></div><div class="corp-home-branches">${Object.entries(BRANCHES).map(([id,branch])=>{const level=current[id]||0,price=branch.prices[level];return `<div class="corp-home-branch"><div class="corp-home-branch-head"><div class="corp-home-branch-name"><span class="icon">${corpIcon(branch.icon)}</span><span><b>${branch.name}</b></span></div><span class="corp-home-level">УРОВЕНЬ ${level}/3</span></div><p>${branch.desc}</p><div class="corp-home-effect">${branch.effect}</div><div class="corp-home-levels">${[1,2,3].map(n=>`<i class="${n<=level?'on':''}"></i>`).join('')}</div>${level<3?`<button class="corp-home-buy" data-corp-home-buy="${id}" ${state.money<price?'disabled':''}>${corpIcon('income')} Улучшить · ${fmt(price)} ₽</button>`:`<div class="corp-home-max">${corpIcon('check')} Максимальный уровень</div>`}</div>`;}).join('')}</div>`;
    host.querySelector('.corp-close')?.addEventListener('click',()=>host.classList.add('hidden'));
    host.querySelectorAll('[data-corp-home-buy]').forEach(button=>button.addEventListener('click',event=>{
      if(event.detail>1||!host.contains(button))return;
      const id=button.dataset.corpHomeBuy,level=levels()[id]||0,price=BRANCHES[id]?.prices[level];
      if(price==null||!state.upgradeCorporationHome(id,price))return;
      renderHome();
      updateMarker();
    }));
    refreshHomeAvailability();
    window.dispatchEvent(new CustomEvent('corporation-home-rendered'));
  }

  function refreshHomeAvailability(){
    const host=document.querySelector('#corporation-screen #corp-side');
    if(!isHomePanel(host))return;
    host.querySelectorAll('[data-corp-home-buy]').forEach(button=>{
      const id=button.dataset.corpHomeBuy,level=levels()[id]||0,price=BRANCHES[id]?.prices[level];
      setActionAvailability(button,price==null?'Достигнут максимальный уровень.':cashReason(state,price));
    });
    const currentIncome=host.querySelector('.corp-home-stat .good');
    if(currentIncome){
      const text=`+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек`;
      if(currentIncome.textContent!==text)currentIncome.textContent=text;
    }
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    if(event.target.closest?.('.corp-marker.home'))setTimeout(()=>{
      updateMarker();
      renderHome();
    },0);
  });

  window.addEventListener('corporation-region-opened',event=>{
    if(event.detail!=='home')return;
    requestAnimationFrame(()=>{
      updateMarker();
      renderHome();
    });
  });

  const screen=document.querySelector('#corporation-screen');
  if(screen){
    const markerObserver=new MutationObserver(()=>{
      if(state.stage==='corporation')updateMarker();
    });
    markerObserver.observe(screen,{childList:true,subtree:true});
  }

  state.addEventListener('change',()=>{
    if(state.stage!=='corporation')return;
    updateMarker();
    refreshHomeAvailability();
  });

  window.addEventListener('stage-change',event=>{
    if(event.detail!=='corporation')return;
    queueMicrotask(updateMarker);
  });
}
