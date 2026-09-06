const EUROPE_ENTRY_PRICE=5_000_000;
const CAMPAIGN_DURATION=90_000;

export function bindCorporationUI(state){
  const shell=document.querySelector('.game-shell'),game=document.querySelector('#game'),panel=document.querySelector('#panel'),goalsButton=document.querySelector('#goals-button'),projectCard=document.querySelector('#project-card'),idleBadge=document.querySelector('#idle-badge'),income=document.querySelector('#income'),goalsShort=document.querySelector('#goals-short');
  if(!shell||!panel)return;
  const fmt=v=>Math.round(v).toLocaleString('ru-RU');
  let campaign=null,timer=null,eventShown=false,passiveCarry=0,lastPassive=performance.now(),introSeen=false;

  const screen=document.createElement('section');
  screen.id='corporation-screen';
  screen.className='corporation-screen hidden';
  shell.appendChild(screen);

  const style=document.createElement('style');
  style.textContent=`
    .corporation-screen{position:absolute;inset:0;z-index:18;overflow:auto;padding:26px 28px 34px;background:linear-gradient(180deg,#0e1929 0%,#101d30 100%)}
    .corporation-screen.hidden{display:none}
    .corp-wrap{max-width:1180px;margin:0 auto}
    .corp-kicker{font-size:12px;font-weight:900;letter-spacing:.12em;color:#8fa6c2;text-transform:uppercase}
    .corp-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:18px}
    .corp-heading h1{margin:4px 0 0;font-size:30px;line-height:1.05}
    .corp-heading p{margin:0;max-width:620px;color:#9fb1c8}
    .corp-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:18px}
    .corp-stat{padding:15px 16px;border:1px solid rgba(255,255,255,.09);border-radius:16px;background:rgba(255,255,255,.04)}
    .corp-stat b{display:block;font-size:22px;margin-top:4px}.corp-stat small{color:#91a7c0}
    .corp-map{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .corp-region{padding:18px;border:1px solid rgba(255,255,255,.1);border-radius:18px;background:rgba(255,255,255,.035)}
    .corp-region.primary{border-color:rgba(93,157,255,.35);background:rgba(68,120,200,.08)}
    .corp-region.locked{opacity:.48}.corp-region-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:10px}
    .corp-region strong{font-size:18px}.corp-region small{display:block;color:#98abc2}.corp-share{font-size:26px;font-weight:900}
    .corp-bars{display:grid;gap:7px;margin:15px 0}.corp-bar{height:8px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden}.corp-bar>i{display:block;height:100%;background:#6aa7ff}
    .corp-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px}.corp-actions button{min-width:180px}
    .corp-card{max-width:760px;margin:34px auto;padding:24px;border:1px solid rgba(255,255,255,.1);border-radius:22px;background:rgba(255,255,255,.04)}
    .corp-card h2{font-size:28px;margin:8px 0}.corp-card p{color:#9fb1c8;line-height:1.5}
    .corp-intro{text-align:center;max-width:720px;margin:8vh auto 0;padding:30px;border:1px solid rgba(105,165,255,.24);border-radius:24px;background:radial-gradient(circle at top,rgba(76,132,211,.18),rgba(255,255,255,.035))}
    .corp-intro .corp-globe{font-size:64px}.corp-intro h1{font-size:36px;margin:8px 0 12px}.corp-intro p{font-size:16px;line-height:1.55;color:#a9bbcf}.corp-intro-bonus{margin:22px auto;padding:14px 18px;max-width:420px;border-radius:16px;background:rgba(99,211,145,.08);border:1px solid rgba(99,211,145,.22)}
    .corp-intro-bonus b{font-size:22px}.corp-intro button{min-width:220px;margin-top:8px}
    .corp-strategies{display:grid;gap:10px}.corp-strategy{width:100%;text-align:left;padding:15px 16px}.corp-strategy small{color:#95a9c1}
    .corp-campaign-progress{height:11px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden;margin:18px 0}.corp-campaign-progress>i{display:block;height:100%;background:#67d391;transition:width .2s linear}
    .corp-event{margin-top:18px;padding:16px;border:1px solid rgba(255,193,87,.28);border-radius:16px;background:rgba(255,193,87,.06)}
    .corp-result{text-align:center}.corp-result .big{font-size:38px;font-weight:900;margin:14px 0}
    @media(max-width:760px){.corporation-screen{padding:18px 14px 26px}.corp-map,.corp-stats{grid-template-columns:1fr}.corp-heading{display:block}.corp-heading p{margin-top:8px}.corp-actions{align-items:stretch;flex-direction:column}.corp-actions button{width:100%}}
  `;
  document.head.appendChild(style);

  function setNavigation(){
    const labels={office:['🌍','Мир'],work:['📍','Рынки'],growth:['🏆','Сделки'],team:['🏢','Активы']};
    document.querySelectorAll('.bottom-nav button').forEach(button=>{const x=labels[button.dataset.tab];if(!x)return;button.innerHTML=`${x[0]}<span>${x[1]}</span>`;button.classList.toggle('active',button.dataset.tab==='office');});
  }
  function enterCorporationView(){
    game?.classList.add('hidden');goalsButton?.classList.add('hidden');projectCard?.classList.add('hidden');idleBadge?.classList.add('hidden');panel.classList.add('hidden');screen.classList.remove('hidden');
  }
  function updateHud(){
    if(state.stage!=='corporation')return;
    if(income){income.classList.remove('hidden');income.textContent=`💵 +${fmt(state.corporationIncomePerSecond)} ₽/сек`;}
    if(goalsShort)goalsShort.textContent='🌍';
    const start=screen.querySelector('#corp-start-europe');if(start)start.disabled=state.money<EUROPE_ENTRY_PRICE||Boolean(campaign);
  }
  function renderIntro(){
    enterCorporationView();
    screen.innerHTML=`<div class="corp-intro"><div class="corp-globe">🌍</div><div class="corp-kicker">Глава 5 · Corporation</div><h1>Code Empire стала корпорацией</h1><p>Ты больше не управляешь только одной IT-компанией. Теперь Code Empire выходит за пределы домашнего рынка и начинает борьбу за место среди крупнейших компаний мира.</p><div class="corp-intro-bonus"><small>Стартовый капитал корпорации</small><b>+5 000 000 ₽</b><small>Эти деньги предназначены для первого выхода на новый рынок.</small></div><button id="corp-enter-world">Открыть мировой рынок</button></div>`;
    screen.querySelector('#corp-enter-world')?.addEventListener('click',()=>{introSeen=true;renderMap();});
  }
  function renderMap(){
    if(state.stage!=='corporation')return;
    enterCorporationView();
    const share=state.corporationEuropeShare,nexora=Math.max(20,45-share*.35),others=Math.max(0,100-share-nexora);
    screen.innerHTML=`<div class="corp-wrap"><div class="corp-heading"><div><div class="corp-kicker">Code Empire · мировой рынок</div><h1>Карта рынков</h1></div><p>Домашний бизнес продолжает работать. Следующая задача — закрепиться в Европе и постепенно открыть новые регионы.</p></div><div class="corp-stats"><div class="corp-stat"><small>🏠 Домашний рынок</small><b>+${fmt(state.corporationBaseIncomePerSecond)} ₽/сек</b><small>доход построенной Company</small></div><div class="corp-stat"><small>🇪🇺 Европа</small><b>${share.toFixed(1)}%</b><small>доля Code Empire</small></div><div class="corp-stat"><small>⭐ Международная репутация</small><b>${state.corporationInternationalReputation}</b><small>известность за пределами домашнего рынка</small></div></div><div class="corp-map"><div class="corp-region"><div class="corp-region-head"><div><strong>🏠 Домашний рынок</strong><small>Основа Code Empire</small></div><b class="corp-share">100%</b></div><p>Всё, что было построено в IT Company, продолжает приносить доход и финансирует международный рост.</p></div><div class="corp-region primary"><div class="corp-region-head"><div><strong>🇪🇺 Европа</strong><small>Первый международный рынок · высокий потенциал</small></div><b class="corp-share">${share.toFixed(1)}%</b></div><div class="corp-bars"><small>Code Empire · ${share.toFixed(1)}%</small><div class="corp-bar"><i style="width:${share}%"></i></div><small>Nexora · ${nexora.toFixed(1)}%</small><div class="corp-bar"><i style="width:${nexora}%"></i></div><small>Другие компании · ${others.toFixed(1)}%</small></div><div class="corp-actions"><b>${share>0?`Доход +${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек`:`Вход ${fmt(EUROPE_ENTRY_PRICE)} ₽`}</b><button id="corp-start-europe" ${state.money<EUROPE_ENTRY_PRICE?'disabled':''}>${share>0?'Укрепить позиции':'Выйти на рынок'}</button></div></div><div class="corp-region locked"><div class="corp-region-head"><div><strong>🇺🇸 Северная Америка</strong><small>Следующий этап мирового роста</small></div><b>🔒</b></div><p>Откроется после развития присутствия Code Empire в Европе.</p></div><div class="corp-region locked"><div class="corp-region-head"><div><strong>🌏 Азия</strong><small>Крупный международный рынок</small></div><b>🔒</b></div><p>Откроется позже по мере роста корпорации.</p></div></div></div>`;
    screen.querySelector('#corp-start-europe')?.addEventListener('click',showStrategies);updateHud();
  }
  function showStrategies(){
    if(campaign||state.money<EUROPE_ENTRY_PRICE)return;
    enterCorporationView();
    screen.innerHTML=`<div class="corp-card"><div class="corp-kicker">🇪🇺 Выход в Европу</div><h2>Как Code Empire привлечёт первых покупателей?</h2><p>Выбери основной подход. Решение повлияет на скорость роста доли рынка и будущий доход.</p><div class="corp-strategies"><button class="corp-strategy" data-corp-strategy="quality">📦 <b>Сильный товар</b><br><small>Ставка на качество · стабильный рост и высокая доходность.</small></button><button class="corp-strategy" data-corp-strategy="ads">📣 <b>Агрессивная реклама</b><br><small>Быстро привлекает покупателей · сильнее зависит от действий конкурента.</small></button><button class="corp-strategy" data-corp-strategy="price">💰 <b>Низкие цены</b><br><small>Быстрее набирает долю · каждый процент рынка приносит меньше денег.</small></button></div><p>Стоимость выхода на рынок: <b>${fmt(EUROPE_ENTRY_PRICE)} ₽</b></p></div>`;
    screen.querySelectorAll('[data-corp-strategy]').forEach(b=>b.addEventListener('click',()=>startCampaign(b.dataset.corpStrategy)));
  }
  function startCampaign(strategy){
    if(campaign||!state.spendMoney(EUROPE_ENTRY_PRICE))return;
    const config={quality:{name:'📦 Сильный товар',base:9,income:1},ads:{name:'📣 Агрессивная реклама',base:8.5,income:1.05},price:{name:'💰 Низкие цены',base:10,income:.8}}[strategy];
    campaign={strategy,...config,start:performance.now(),bonus:0};eventShown=false;renderCampaign();timer=setInterval(tickCampaign,200);
  }
  function renderCampaign(){
    enterCorporationView();
    screen.innerHTML=`<div class="corp-card"><div class="corp-kicker">🇪🇺 Выход на рынок</div><h2>${campaign.name}</h2><p>Code Empire начинает закрепляться в Европе. Nexora уже работает здесь и может отреагировать на нового конкурента.</p><div class="corp-campaign-progress"><i id="corp-campaign-bar" style="width:0%"></i></div><div class="corp-stats"><div class="corp-stat"><small>⏱️ До результата</small><b id="corp-campaign-time">1:30</b></div><div class="corp-stat"><small>⚔️ Главный конкурент</small><b>Nexora</b></div><div class="corp-stat"><small>💵 Доход компании</small><b>+${fmt(state.corporationIncomePerSecond)} ₽/сек</b></div></div><p id="corp-campaign-status">Компания продолжает работать, пока команда выходит на новый рынок.</p><div id="corp-campaign-event"></div></div>`;
  }
  function tickCampaign(){
    if(!campaign||state.stage!=='corporation'){clearInterval(timer);timer=null;return;}
    const elapsed=performance.now()-campaign.start,remaining=Math.max(0,CAMPAIGN_DURATION-elapsed),progress=Math.min(1,elapsed/CAMPAIGN_DURATION);
    const bar=screen.querySelector('#corp-campaign-bar');if(bar)bar.style.width=`${progress*100}%`;
    const clock=screen.querySelector('#corp-campaign-time');if(clock){const sec=Math.ceil(remaining/1000);clock.textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}
    if(!eventShown&&elapsed>=35_000){eventShown=true;showCompetitorEvent();}
    if(remaining<=0)finishCampaign();
  }
  function showCompetitorEvent(){
    const host=screen.querySelector('#corp-campaign-event');if(!host)return;
    host.innerHTML=`<div class="corp-event"><strong>⚔️ Nexora снижает цены</strong><p>Конкурент пытается остановить выход Code Empire в Европе. Как ответить?</p><div class="corp-strategies"><button data-corp-response="ads">📣 Усилить рекламу · 1 500 000 ₽</button><button data-corp-response="price">💰 Тоже снизить цены</button><button data-corp-response="ignore">Не реагировать</button></div></div>`;
    host.querySelectorAll('[data-corp-response]').forEach(b=>b.addEventListener('click',()=>respond(b.dataset.corpResponse)));
    const paid=host.querySelector('[data-corp-response="ads"]');if(paid)paid.disabled=state.money<1_500_000;
  }
  function respond(choice){
    if(!campaign)return;
    if(choice==='ads'){if(!state.spendMoney(1_500_000))return;campaign.bonus+=2.5;}
    if(choice==='price'){campaign.bonus+=1.5;campaign.income*=.9;}
    if(choice==='ignore')campaign.bonus-=1.5;
    const host=screen.querySelector('#corp-campaign-event');if(host)host.innerHTML='<p>Решение принято. Выход на рынок продолжается.</p>';
  }
  function finishCampaign(){
    clearInterval(timer);timer=null;
    const gain=Math.max(3,Math.min(14,campaign.base+campaign.bonus));
    state.corporationEuropeShare=Math.min(60,Math.round((state.corporationEuropeShare+gain)*10)/10);
    state.corporationEuropeIncomePerSecond=Math.round(state.corporationEuropeShare*1400*campaign.income);
    state.corporationInternationalReputation+=10;const resultGain=gain;campaign=null;state.emitChange();
    enterCorporationView();screen.innerHTML=`<div class="corp-card corp-result"><div style="font-size:54px">🇪🇺</div><div class="corp-kicker">Результат выхода на рынок</div><h2>Code Empire закрепилась в Европе</h2><div class="big">+${resultGain.toFixed(1)}% рынка</div><p>Доля Code Empire: <b>${state.corporationEuropeShare.toFixed(1)}%</b></p><p>Доход Европы: <b>+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек</b></p><p>Международная репутация: <b>+10 ⭐</b></p><button id="corp-back-map">Вернуться к карте</button></div>`;
    screen.querySelector('#corp-back-map')?.addEventListener('click',renderMap);
  }
  function renderLocked(titleText,icon){enterCorporationView();screen.innerHTML=`<div class="corp-card"><div class="corp-kicker">Corporation</div><h2>${icon} ${titleText}</h2><p>Этот раздел появится позже. Сейчас проверяем основу главы — мировой рынок, выход в Европу и решения во время кампании.</p><button id="corp-locked-back">Вернуться к карте</button></div>`;screen.querySelector('#corp-locked-back')?.addEventListener('click',renderMap);}

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;const nav=event.target.closest?.('.bottom-nav button');if(!nav)return;
    event.preventDefault();event.stopImmediatePropagation();document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b===nav));
    if(campaign){renderCampaign();return;}
    if(nav.dataset.tab==='office'||nav.dataset.tab==='work')renderMap();else if(nav.dataset.tab==='growth')renderLocked('Мегасделки','🏆');else renderLocked('Активы','🏢');
  },true);
  window.addEventListener('stage-change',event=>{if(event.detail!=='corporation')return;setNavigation();enterCorporationView();updateHud();setTimeout(()=>introSeen?renderMap():renderIntro(),0);});
  state.addEventListener('change',updateHud);
  setInterval(()=>{
    const now=performance.now(),dt=(now-lastPassive)/1000;lastPassive=now;if(state.stage!=='corporation')return;
    passiveCarry+=state.corporationIncomePerSecond*dt;const whole=Math.floor(passiveCarry);if(whole>0){passiveCarry-=whole;state.money+=whole;state.emitChange();}
  },250);
  if(state.stage==='corporation'){setNavigation();enterCorporationView();introSeen=true;renderMap();updateHud();}
}