import { corpIcon, setCorporationNav } from './corporationIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
import { northAmericaStatusLabel } from './northAmericaPresentation.js';
const EUROPE_BRANCHES={
  product:{icon:'📦',name:'Товар',effect:'+8% к базовому результату кампании за уровень',prices:[2_000_000,5_000_000,9_000_000]},
  promotion:{icon:'📣',name:'Продвижение',effect:'+6% к положительным эффектам решений за уровень',prices:[1_800_000,4_500_000,8_000_000]},
  presence:{icon:'🏪',name:'Присутствие',effect:'+12% к доходу Европы за уровень',prices:[2_500_000,6_000_000,10_000_000]}
};

export function bindCorporationTabs(state){
  const fmt=value=>Math.round(Number(value)||0).toLocaleString('ru-RU');
  const prospectsLabel=()=>state.corporationEuropeProspectsLabel||(state.corporationEuropeProspects>=75?'Высокие':state.corporationEuropeProspects>=50?'Средние':'Низкие');
  const competitionLabel=()=>state.corporationEuropeCompetitionLabel||(state.corporationEuropeCompetition>=85?'Очень высокая':state.corporationEuropeCompetition>=65?'Высокая':state.corporationEuropeCompetition>=45?'Средняя':'Низкая');
  const europeStatus=()=>state.corporationEuropeStatus||'Присутствие';
  const campaignFactor=()=>Math.max(.35,Math.min(1.15,1+(Number(state.corporationEuropeProspects||80)-80)*.015-(Number(state.corporationEuropeCompetition||70)-70)*.015-Math.max(0,Number(state.corporationEuropeSetback||0))*.15));
  let styleAdded=false;

  function addStyles(){
    if(styleAdded)return;styleAdded=true;
    const style=document.createElement('style');style.textContent=`
      .corp-section{position:absolute;inset:0;z-index:19;overflow:auto;padding:28px 28px 110px;background:radial-gradient(circle at 72% 10%,rgba(40,91,137,.22),transparent 28%),linear-gradient(180deg,#071522,#06101a 68%,#08131f);color:#edf5ff}
      .corp-section-shell{width:min(1050px,100%);margin:0 auto}.corp-section-kicker{font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#7897b4}.corp-section h1{margin:5px 0 7px;font-size:30px}.corp-section-lead{max-width:720px;margin:0 0 22px;color:#93a9bf;font-size:13px;line-height:1.55}
      .corp-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px}.corp-summary-card,.corp-region-card,.corp-feature-card,.corp-market-card{border:1px solid rgba(132,180,220,.16);border-radius:17px;background:rgba(255,255,255,.028);box-shadow:0 15px 34px rgba(0,0,0,.18)}.corp-summary-card{padding:14px}.corp-summary-card small{display:block;color:#8fa6bd;font-size:11px}.corp-summary-card b{display:block;margin-top:5px;font-size:17px}
      .corp-section-grid,.corp-market-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.corp-region-card,.corp-feature-card,.corp-market-card{padding:17px}.corp-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.corp-card-head h3{margin:0;font-size:19px}.corp-card-head span{padding:5px 8px;border-radius:9px;background:rgba(97,208,140,.09);color:#78dea0;font-size:10px;font-weight:900}.corp-card-head span.locked{background:rgba(255,255,255,.05);color:#8ea3b7}.corp-region-card p,.corp-feature-card p,.corp-market-card p{color:#94a9bd;font-size:12px;line-height:1.5}.corp-card-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:13px 0}.corp-card-stat{padding:10px;border-radius:11px;background:rgba(255,255,255,.03)}.corp-card-stat small{display:block;color:#849db4;font-size:10px}.corp-card-stat b{display:block;margin-top:4px;font-size:13px}.corp-card-action{width:100%;margin-top:4px;padding:11px;font-weight:900}.corp-card-action:disabled{opacity:.45;cursor:not-allowed}
      .corp-section-note{margin-top:15px;padding:12px 14px;border:1px solid rgba(94,156,215,.16);border-radius:13px;background:rgba(49,111,167,.07);color:#91abc2;font-size:12px;line-height:1.5}.corp-section-note.warning{border-color:rgba(255,177,92,.2);background:rgba(255,177,92,.06);color:#d7b784}.corp-feature-icon{font-size:28px;margin-bottom:9px}.corp-market-back{margin:0 0 18px;padding:9px 13px;background:rgba(255,255,255,.04)}.corp-market-hero{padding:20px;margin-bottom:14px;border:1px solid rgba(132,180,220,.18);border-radius:18px;background:linear-gradient(135deg,rgba(34,89,137,.2),rgba(255,255,255,.02))}.corp-market-hero h2{margin:0 0 7px}.corp-market-hero p{margin:0;color:#94a9bd;font-size:12px;line-height:1.5}
      .corp-market-factor{display:flex;align-items:baseline;gap:8px;margin:12px 0}.corp-market-factor b{font-size:30px}.corp-market-factor small{color:#849db4}.corp-market-conditions{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0}.corp-market-condition{padding:9px;border-radius:10px;background:rgba(255,255,255,.03)}.corp-market-condition small{display:block;color:#849db4;font-size:9px}.corp-market-condition b{display:block;margin-top:3px;font-size:11px}.corp-market-dev{display:grid;gap:7px}.corp-market-dev-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 10px;border-radius:11px;background:rgba(255,255,255,.025)}.corp-market-dev-row small{display:block;margin-top:3px;color:#849db4;font-size:9px}.corp-market-dev-row button{min-width:112px;padding:8px;font-size:10px;font-weight:900}.corp-market-dev-row button:disabled{opacity:.45;cursor:not-allowed}.corp-market-dev-row.locked{opacity:.48;filter:grayscale(.65)}.corp-market-dev-row.locked button{min-width:48px}.corp-market-dev-lock-note{margin:0 0 10px;padding:9px 10px;border-radius:11px;background:rgba(255,255,255,.035);color:#aab9c7;font-size:10px;line-height:1.45}.corp-market-dev-status{margin-left:7px;color:#70db95;font-size:10px}
      @media(max-width:760px){.corp-section{padding:18px 14px 100px}.corp-summary,.corp-section-grid,.corp-market-grid{grid-template-columns:1fr}.corp-section h1{font-size:25px}.corp-market-conditions{grid-template-columns:1fr}}
    `;document.head.appendChild(style);
  }

  function setActive(tab){
    const pending = state.corporationDeals?.pendingOffers?.length || 0;
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      setCorporationNav(button, pending);
      button.classList.toggle('active', button.dataset.tab === tab);
      if (button.dataset.tab === 'team') button.classList.remove('hidden');
    });
  }
  function screen(){return document.querySelector('#corporation-screen');}

  function renderMarkets(){
    const host=screen();if(!host)return;addStyles();setActive('work');
    const share=Number(state.corporationEuropeShare||0),europeIncome=state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond;
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><div class="corp-section-kicker">Corporation · управление рынками</div><h1>${corpIcon('pin')} Рынки</h1><p class="corp-section-lead">Здесь собраны постоянные рынки Code Empire. Карта нужна для крупных кампаний, а развитие и состояние региона управляются здесь.</p><div class="corp-summary"><div class="corp-summary-card"><small>Освоено регионов</small><b>${(share>0?2:1)+(state.corporationNorthAmericaView.total>0?1:0)}</b></div><div class="corp-summary-card"><small>Международный доход</small><b>+${fmt(europeIncome+state.corporationNorthAmericaIncomePerSecond)} ₽/сек</b></div><div class="corp-summary-card"><small>Репутация Code Empire</small><b>${corpIcon('reputation')} ${fmt(state.reputation)}%</b></div></div><div class="corp-section-grid"><article class="corp-region-card"><div class="corp-card-head"><h3>${corpIcon('corporate')} Code Empire</h3><span>ОСВОЕН</span></div><p>Главная компания и фундамент корпорации.</p><div class="corp-card-stats"><div class="corp-card-stat"><small>Доля</small><b>100%</b></div><div class="corp-card-stat"><small>Доход</small><b>+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</b></div></div><button class="corp-card-action" data-corp-market="home">Управлять Code Empire</button></article><article class="corp-region-card"><div class="corp-card-head"><h3>${corpIcon('europe')} Европа</h3><span>${share>0?'АКТИВЕН':'НОВЫЙ РЫНОК'}</span></div><p>${share>0?'Перспективы и конкуренция меняются после каждой кампании.':'Первый международный рынок Code Empire.'}</p><div class="corp-card-stats"><div class="corp-card-stat"><small>Доля</small><b>${share.toFixed(1)}%</b></div><div class="corp-card-stat"><small>Доход</small><b>+${fmt(europeIncome)} ₽/сек</b></div><div class="corp-card-stat"><small>Конкуренция</small><b>${competitionLabel()}</b></div><div class="corp-card-stat"><small>Условия</small><b>${prospectsLabel()} · ${competitionLabel()}</b></div></div><button class="corp-card-action" data-corp-market="europe">${share>0?'Управлять Европой':'Подготовить выход'}</button></article><article class="corp-region-card"><div class="corp-card-head"><h3>${corpIcon('globe')} Северная Америка</h3><span class="locked">${corpIcon('lock')} ЗАКРЫТО</span></div><p>Следующий международный рынок.</p></article><article class="corp-region-card"><div class="corp-card-head"><h3>${corpIcon('globe')} Азия</h3><span class="locked">${corpIcon('lock')} ЗАКРЫТО</span></div><p>Поздний рынок со своими конкурентами и механиками.</p></article></div></div></section>`;
    const regionCards=host.querySelectorAll('.corp-region-card');
    const europeCard=regionCards[1],northAmericaCard=regionCards[2];
    const europeBadge=europeCard?.querySelector('.corp-card-head span');if(europeBadge&&share>0)europeBadge.textContent=state.corporationEuropeStatus.toUpperCase();
    if(northAmericaCard){
      const unlocked=Boolean(state.corporationNorthAmericaUnlocked),badge=northAmericaCard.querySelector('.corp-card-head span');
      if(badge){badge.innerHTML=unlocked?'ДОСТУПЕН':corpIcon('lock')+' ЗАКРЫТО';badge.classList.toggle('locked',!unlocked);}
      if(unlocked){const view=state.corporationNorthAmericaView;northAmericaCard.insertAdjacentHTML('beforeend',`<div class="corp-card-stats"><div class="corp-card-stat"><small>Позиция на рынке</small><b>${view.total} / 300 · ${northAmericaStatusLabel(view.status)}</b></div><div class="corp-card-stat"><small>Доход</small><b>+${fmt(view.income)} ₽/сек</b></div></div><button class="corp-card-action" data-corp-market="north-america">Управлять Северной Америкой</button>`);}
      const text=northAmericaCard.querySelector('p');if(text)text.textContent=unlocked?'Компании, Аудитория и Партнёрства. Пять рыночных решений в каждом квартале.':'Нужно: репутация Code Empire 40% и две успешные кампании в Европе.';
    }
    host.querySelectorAll('[data-corp-market]').forEach(button=>button.addEventListener('click',()=>renderMarket(button.dataset.corpMarket)));
  }

  function developmentRows(){
    const levels=state.corporationEuropeDevelopment||{product:0,promotion:0,presence:0};
    const unlocked=Number(state.corporationEuropeShare||0)>0;
    return Object.entries(EUROPE_BRANCHES).map(([id,branch])=>{const level=Number(levels[id]||0),price=branch.prices[level],action=!unlocked?`<button disabled title="Откроется после первой успешной кампании" aria-label="Заблокировано">${corpIcon('lock')}</button>`:level>=3?`<button disabled>${corpIcon('check')} Максимум</button>`:`<button data-market-eu-buy="${id}" data-market-eu-price="${price}">${fmt(price)} ₽</button>`;return `<div class="corp-market-dev-row ${unlocked?'':'locked'}"><div><b>${corpIcon(branch.icon)} ${branch.name} · ${level}/3</b><small>${branch.effect}</small></div>${action}</div>`;}).join('');
  }

  function refreshDevelopmentAvailability(){
    document.querySelectorAll('#corporation-screen [data-market-eu-buy]').forEach(button=>{
      const id=button.dataset.marketEuBuy,level=Number(state.corporationEuropeDevelopment?.[id]||0),price=EUROPE_BRANCHES[id]?.prices[level];
      setActionAvailability(button,state.corporationEuropeShare<=0&&'Откроется после первой успешной кампании.',price==null?'Достигнут максимальный уровень.':cashReason(state,price));
      if(price!=null){
        const label=`${fmt(price)} ₽`;
        if(button.textContent!==label)button.textContent=label;
      }
    });
  }

  function renderMarket(region){
    const host=screen();if(!host)return;addStyles();setActive('work');
    if(region==='north-america'){window.dispatchEvent(new CustomEvent('corporation-request-region',{detail:region}));return;}
    const isEurope=region==='europe';
    if(!isEurope){host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><button class="corp-market-back" data-corp-market-back>← Все рынки</button><div class="corp-section-kicker">Corporation · главная компания</div><h1>${corpIcon('corporate')} Code Empire</h1><div class="corp-market-hero"><h2>Главный рынок Code Empire</h2><p>Code Empire полностью освоила базовый рынок и финансирует международное расширение.</p></div><div class="corp-summary"><div class="corp-summary-card"><small>Доля рынка</small><b>100%</b></div><div class="corp-summary-card"><small>Доход</small><b>+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</b></div><div class="corp-summary-card"><small>Роль</small><b>Фундамент</b></div></div><div id="corp-code-empire-products"></div></div></section>`;host.querySelector('[data-corp-market-back]')?.addEventListener('click',renderMarkets);window.dispatchEvent(new CustomEvent('corporation-market-rendered',{detail:'home'}));return;}

    const share=Number(state.corporationEuropeShare||0),income=state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond,setback=Math.max(0,Number(state.corporationEuropeSetback||0)),factor=campaignFactor();
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><button class="corp-market-back" data-corp-market-back>← Все рынки</button><div class="corp-section-kicker">Corporation · международный рынок</div><h1>${corpIcon('europe')} Европа</h1><div class="corp-market-hero"><h2>${share>0?'Code Empire закрепилась в Европе':'Подготовка к выходу в Европу'}</h2><p>Это постоянное состояние европейского рынка. Здесь управляются развитие, условия и подготовка следующей кампании.</p></div><div class="corp-summary"><div class="corp-summary-card"><small>Доля рынка</small><b>${share.toFixed(1)}%</b></div><div class="corp-summary-card"><small>Доход</small><b>+${fmt(income)} ₽/сек</b></div><div class="corp-summary-card"><small>Перспективы</small><b>${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}/100</b></div><div class="corp-summary-card"><small>Конкуренция</small><b>${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100</b></div><div class="corp-summary-card"><small>Последствия</small><b>${setback?`${setback}/3`:'Нет'}</b></div></div>${setback?`<div class="corp-section-note warning">${corpIcon('warning')} Рынок ещё восстанавливается после неудачной кампании. Это снижает эффективность следующей попытки.</div>`:''}<div class="corp-market-grid"><article class="corp-market-card"><h3>${corpIcon('launch')} Следующая кампания</h3><p>Текущие условия напрямую меняют итоговый прирост доли.</p><div class="corp-market-factor"><b>${Math.round(factor*100)}%</b><small>эффективности рынка</small></div><div class="corp-market-conditions"><div class="corp-market-condition"><small>Последствия</small><b>${setback?`${setback}/3`:'Нет'}</b></div><div class="corp-market-condition"><small>Перспективы</small><b>${prospectsLabel()}</b></div><div class="corp-market-condition"><small>Конкуренция</small><b>${competitionLabel()}</b></div></div><button class="corp-card-action" data-corp-open-world>Открыть Европу на карте</button></article><article class="corp-market-card"><h3>${corpIcon('product')} Развитие Европы</h3><p>Это те же улучшения, что и на карте. Оба интерфейса используют одно состояние.</p><div class="corp-market-dev">${developmentRows()}</div></article></div></div></section>`;
    const revealed=Number(state.corporationEuropeCampaignsWon||0)>0,nexora=Number(state.corporationEuropeNexoraShare||0),veltrix=Number(state.corporationEuropeVeltrixShare||0),other=Number(state.corporationEuropeOtherShare||0),visibleOther=revealed?other:veltrix+other;
    host.querySelector('.corp-market-hero')?.insertAdjacentHTML('afterend',`<div class="corp-share-box"><b>Конкуренты · ${europeStatus()}</b><div class="corp-share-row nexora"><span>Nexora</span><div class="corp-bar"><i style="width:${nexora}%"></i></div><b>${nexora.toFixed(1)}%</b></div>${revealed?`<div class="corp-share-row veltrix"><span>Veltrix</span><div class="corp-bar"><i style="width:${veltrix}%"></i></div><b>${veltrix.toFixed(1)}%</b></div>`:''}<div class="corp-share-row other"><span>Другие</span><div class="corp-bar"><i style="width:${visibleOther}%"></i></div><b>${visibleOther.toFixed(1)}%</b></div><div class="corp-share-row"><span>Code Empire</span><div class="corp-bar"><i style="width:${share}%"></i></div><b>${share.toFixed(1)}%</b></div></div><div class="corp-section-note"><b>${state.corporationNorthAmericaUnlocked?corpIcon('check')+' Северная Америка открыта':'Цель: Северная Америка'}</b><br>${corpIcon(state.corporationNorthAmericaReputationReady?'check':'unchecked')} Репутация Code Empire 40% · ${corpIcon(state.corporationNorthAmericaEuropeReady?'check':'unchecked')} Две успешные кампании в Европе</div>`);
    const developmentCard=host.querySelector('.corp-market-grid .corp-market-card:nth-child(2)');
    if(developmentCard){
      const heading=developmentCard.querySelector('h3'),description=developmentCard.querySelector('p'),list=developmentCard.querySelector('.corp-market-dev');
      if(share>0){heading?.insertAdjacentHTML('beforeend',`<span class="corp-market-dev-status">${corpIcon('check')} ДОСТУПНО</span>`);if(description)description.textContent='Улучшения усиливают следующие кампании и постоянный доход региона.';}
      else{if(description)description.textContent='Улучшения откроются после первой успешной кампании в Европе.';list?.insertAdjacentHTML('beforebegin',`<div class="corp-market-dev-lock-note">${corpIcon('lock')} Сначала закрепись на рынке и получи первую долю Европы.</div>`);}
    }
    host.querySelector('[data-corp-market-back]')?.addEventListener('click',renderMarkets);
    host.querySelectorAll('[data-market-eu-buy]').forEach(button=>button.addEventListener('click',event=>{
      if(event.detail>1||!host.contains(button))return;
      const id=button.dataset.marketEuBuy,level=Number(state.corporationEuropeDevelopment?.[id]||0),price=EUROPE_BRANCHES[id]?.prices[level],scrollTop=host.querySelector('.corp-section')?.scrollTop||0;
      if(price!=null&&state.upgradeCorporationEurope(id,price)){
        renderMarket('europe');
        const nextSection=host.querySelector('.corp-section');if(nextSection){nextSection.scrollTop=scrollTop;requestAnimationFrame(()=>{nextSection.scrollTop=scrollTop;});}
      }
    }));
    refreshDevelopmentAvailability();
  }

  function renderDeals(){if(!screen())return;addStyles();setActive('growth');window.dispatchEvent(new CustomEvent('corporation-deals-open'));}
  function renderAssets(){if(!screen())return;addStyles();setActive('team');window.dispatchEvent(new CustomEvent('corporation-assets-open'));}

  document.addEventListener('click',event=>{if(state.stage!=='corporation')return;const nav=event.target.closest?.('.bottom-nav button');if(!nav||nav.dataset.tab==='office')return;event.preventDefault();event.stopImmediatePropagation();if(nav.dataset.tab==='work')renderMarkets();else if(nav.dataset.tab==='growth')renderDeals();else if(nav.dataset.tab==='team')renderAssets();},true);
  state.addEventListener('change',refreshDevelopmentAvailability);
}
