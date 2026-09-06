const EUROPE_ENTRY_PRICE=5_000_000;
const CAMPAIGN_DURATION=90_000;

export function bindCorporationUI(state){
  const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content'),income=document.querySelector('#income'),goalsShort=document.querySelector('#goals-short');
  if(!panel||!title||!content)return;
  const fmt=v=>Math.round(v).toLocaleString('ru-RU');
  let campaign=null,timer=null,eventShown=false,passiveCarry=0,lastPassive=performance.now();

  const style=document.createElement('style');
  style.textContent=`.corp-map{display:grid;gap:12px}.corp-region{padding:16px;border:1px solid rgba(255,255,255,.1);border-radius:16px;background:rgba(255,255,255,.035)}.corp-region.locked{opacity:.5}.corp-region-head{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:10px}.corp-share{font-size:22px;font-weight:900}.corp-bars{display:grid;gap:7px;margin:12px 0}.corp-bar{height:7px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden}.corp-bar>i{display:block;height:100%;background:currentColor}.corp-strategies{display:grid;gap:10px}.corp-strategy{width:100%;text-align:left;padding:14px}.corp-campaign-progress{height:10px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden;margin:16px 0}.corp-campaign-progress>i{display:block;height:100%;background:#67d391;transition:width .2s linear}.corp-event{margin-top:16px;padding:14px;border:1px solid rgba(255,193,87,.28);border-radius:14px;background:rgba(255,193,87,.06)}.corp-result{text-align:center;padding:8px 0}.corp-result .big{font-size:34px;font-weight:900;margin:12px 0}`;
  document.head.appendChild(style);

  function setNavigation(){
    const labels={office:['🌍','Мир'],work:['📈','Экспансия'],growth:['🏆','Сделки'],team:['🏢','Активы']};
    document.querySelectorAll('.bottom-nav button').forEach(button=>{const x=labels[button.dataset.tab];if(!x)return;button.innerHTML=`${x[0]}<span>${x[1]}</span>`;button.classList.toggle('active',button.dataset.tab==='office');});
  }
  function updateHud(){
    if(state.stage!=='corporation')return;
    if(income){income.classList.remove('hidden');income.textContent=`💵 +${fmt(state.corporationIncomePerSecond)} ₽/сек`;}
    if(goalsShort)goalsShort.textContent='🌍';
    const start=content.querySelector('#corp-start-europe');if(start)start.disabled=state.money<EUROPE_ENTRY_PRICE||Boolean(campaign);
  }
  function renderMap(){
    if(state.stage!=='corporation')return;
    panel.classList.remove('hidden');panel.classList.remove('company-event-window');title.textContent='Мировой рынок';
    const share=state.corporationEuropeShare,nexora=Math.max(20,45-share*.35),others=Math.max(0,100-share-nexora);
    content.innerHTML=`<div class="goal-hero"><span>🌍</span><div><small>Глава 5 · Corporation</small><h3>Code Empire выходит на мировой рынок</h3></div></div><p class="panel-note">Компания, которую ты построил, остаётся фундаментом корпорации. Теперь цель — расширять присутствие Code Empire по миру.</p><div class="startup-stats"><span>🏠 <b>+${fmt(state.corporationBaseIncomePerSecond)}</b><small>домашний рынок ₽/сек</small></span><span>🌍 <b>${share.toFixed(1)}%</b><small>Европа</small></span><span>⭐ <b>${state.corporationInternationalReputation}</b><small>международная репутация</small></span></div><div class="corp-map"><div class="corp-region"><div class="corp-region-head"><div><strong>🏠 Домашний рынок</strong><small>Основа Code Empire</small></div><b class="corp-share">100%</b></div><small>Всё, что было построено в IT Company, продолжает приносить доход.</small></div><div class="corp-region"><div class="corp-region-head"><div><strong>🇪🇺 Европа</strong><small>Первый международный рынок · высокий потенциал</small></div><b class="corp-share">${share.toFixed(1)}%</b></div><div class="corp-bars"><small>Code Empire · ${share.toFixed(1)}%</small><div class="corp-bar"><i style="width:${share}%"></i></div><small>Nexora · ${nexora.toFixed(1)}%</small><div class="corp-bar"><i style="width:${nexora}%"></i></div><small>Другие · ${others.toFixed(1)}%</small></div><div class="item-actions"><b>${share>0?`+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек`:`${fmt(EUROPE_ENTRY_PRICE)} ₽`}</b><button id="corp-start-europe" ${state.money<EUROPE_ENTRY_PRICE?'disabled':''}>${share>0?'Продолжить экспансию':'Начать экспансию'}</button></div></div><div class="corp-region locked"><div class="corp-region-head"><strong>🇺🇸 Северная Америка</strong><b>🔒</b></div><small>Откроется позже · прототип первой части Corporation</small></div><div class="corp-region locked"><div class="corp-region-head"><strong>🌏 Азия</strong><b>🔒</b></div><small>Откроется позже · прототип первой части Corporation</small></div></div>`;
    content.querySelector('#corp-start-europe')?.addEventListener('click',showStrategies);updateHud();
  }
  function showStrategies(){
    if(campaign||state.money<EUROPE_ENTRY_PRICE)return;
    title.textContent='Экспансия в Европу';
    content.innerHTML=`<div class="goal-hero"><span>🇪🇺</span><div><small>Стратегия выхода</small><h3>Как Code Empire будет завоёвывать рынок?</h3></div></div><p class="panel-note">Каждый подход даёт другой баланс между долей рынка, затратами и будущим доходом.</p><div class="corp-strategies"><button class="corp-strategy" data-corp-strategy="quality">📦 <b>Сильный товар</b><br><small>Ставка на качество · стабильный рост и высокая доходность.</small></button><button class="corp-strategy" data-corp-strategy="ads">📣 <b>Агрессивная реклама</b><br><small>Быстро привлекает покупателей · сильнее реагирует на действия конкурента.</small></button><button class="corp-strategy" data-corp-strategy="price">💰 <b>Низкие цены</b><br><small>Быстрее набирает долю · каждый процент рынка приносит меньше денег.</small></button></div><p class="panel-note">Запуск кампании: ${fmt(EUROPE_ENTRY_PRICE)} ₽</p>`;
    content.querySelectorAll('[data-corp-strategy]').forEach(b=>b.addEventListener('click',()=>startCampaign(b.dataset.corpStrategy)));
  }
  function startCampaign(strategy){
    if(campaign||!state.spendMoney(EUROPE_ENTRY_PRICE))return;
    const config={quality:{name:'📦 Сильный товар',base:9,income:1},ads:{name:'📣 Агрессивная реклама',base:8.5,income:1.05},price:{name:'💰 Низкие цены',base:10,income:.8}}[strategy];
    campaign={strategy,...config,start:performance.now(),bonus:0};eventShown=false;renderCampaign();timer=setInterval(tickCampaign,200);
  }
  function renderCampaign(){
    title.textContent='Экспансия в Европу';
    content.innerHTML=`<div class="goal-hero"><span>🇪🇺</span><div><small>Кампания запущена</small><h3>${campaign.name}</h3></div></div><div class="corp-campaign-progress"><i id="corp-campaign-bar" style="width:0%"></i></div><div class="startup-stats"><span>⏱️ <b id="corp-campaign-time">1:30</b><small>до результата</small></span><span>⚔️ <b>Nexora</b><small>главный конкурент</small></span></div><p class="panel-note" id="corp-campaign-status">Команда закрепляется на новом рынке. Компания продолжает приносить пассивный доход.</p><div id="corp-campaign-event"></div>`;
  }
  function tickCampaign(){
    if(!campaign||state.stage!=='corporation'){clearInterval(timer);timer=null;return;}
    const elapsed=performance.now()-campaign.start,remaining=Math.max(0,CAMPAIGN_DURATION-elapsed),progress=Math.min(1,elapsed/CAMPAIGN_DURATION);
    const bar=content.querySelector('#corp-campaign-bar');if(bar)bar.style.width=`${progress*100}%`;
    const clock=content.querySelector('#corp-campaign-time');if(clock){const sec=Math.ceil(remaining/1000);clock.textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}
    if(!eventShown&&elapsed>=35_000){eventShown=true;showCompetitorEvent();}
    if(remaining<=0)finishCampaign();
  }
  function showCompetitorEvent(){
    const host=content.querySelector('#corp-campaign-event');if(!host)return;
    host.innerHTML=`<div class="corp-event"><strong>⚔️ Nexora снижает цены</strong><p>Конкурент пытается остановить выход Code Empire в Европу. Как ответить?</p><div class="corp-strategies"><button data-corp-response="ads">📣 Усилить рекламу · 1 500 000 ₽</button><button data-corp-response="price">💰 Ответить снижением цен</button><button data-corp-response="ignore">Не реагировать</button></div></div>`;
    host.querySelectorAll('[data-corp-response]').forEach(b=>b.addEventListener('click',()=>respond(b.dataset.corpResponse)));
    const paid=host.querySelector('[data-corp-response="ads"]');if(paid)paid.disabled=state.money<1_500_000;
  }
  function respond(choice){
    if(!campaign)return;
    if(choice==='ads'){if(!state.spendMoney(1_500_000))return;campaign.bonus+=2.5;}
    if(choice==='price'){campaign.bonus+=1.5;campaign.income*=.9;}
    if(choice==='ignore')campaign.bonus-=1.5;
    const host=content.querySelector('#corp-campaign-event');if(host)host.innerHTML=`<p class="panel-note">Решение принято. Кампания продолжается.</p>`;
  }
  function finishCampaign(){
    clearInterval(timer);timer=null;
    const gain=Math.max(3,Math.min(14,campaign.base+campaign.bonus));
    state.corporationEuropeShare=Math.min(60,Math.round((state.corporationEuropeShare+gain)*10)/10);
    state.corporationEuropeIncomePerSecond=Math.round(state.corporationEuropeShare*1400*campaign.income);
    state.corporationInternationalReputation+=10;const resultGain=gain;campaign=null;state.emitChange();
    title.textContent='Экспансия завершена';content.innerHTML=`<div class="corp-result"><div style="font-size:48px">🇪🇺</div><h3>Code Empire закрепилась в Европе</h3><div class="big">+${resultGain.toFixed(1)}% рынка</div><p>Доля Code Empire: <b>${state.corporationEuropeShare.toFixed(1)}%</b></p><p>Доход Европы: <b>+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек</b></p><p>Международная репутация: <b>+10 ⭐</b></p><button id="corp-back-map">Вернуться к карте</button></div>`;
    content.querySelector('#corp-back-map')?.addEventListener('click',renderMap);
  }
  function renderLocked(titleText,icon){panel.classList.remove('hidden');title.textContent=titleText;content.innerHTML=`<div class="goal-hero"><span>${icon}</span><div><small>Corporation</small><h3>Откроется позже</h3></div></div><p class="panel-note">Сначала проверяем основу главы — мировой рынок и экспансию в Европу. Следующие системы добавим только после теста.</p>`;}

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;const nav=event.target.closest?.('.bottom-nav button');if(!nav)return;
    event.preventDefault();event.stopImmediatePropagation();document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b===nav));
    if(campaign){renderCampaign();return;}
    if(nav.dataset.tab==='office'||nav.dataset.tab==='work')renderMap();else if(nav.dataset.tab==='growth')renderLocked('Мегасделки','🏆');else renderLocked('Активы','🏢');
  },true);
  window.addEventListener('stage-change',event=>{if(event.detail!=='corporation')return;setNavigation();setTimeout(renderMap,0);updateHud();});
  state.addEventListener('change',updateHud);
  setInterval(()=>{
    const now=performance.now(),dt=(now-lastPassive)/1000;lastPassive=now;if(state.stage!=='corporation')return;
    passiveCarry+=state.corporationIncomePerSecond*dt;const whole=Math.floor(passiveCarry);if(whole>0){passiveCarry-=whole;state.money+=whole;state.emitChange();}
  },250);
  if(state.stage==='corporation'){setNavigation();renderMap();updateHud();}
}