const EUROPE_ENTRY_PRICE=5_000_000;
const CAMPAIGN_DURATION=90_000;

export function bindCorporationUI(state){
  const shell=document.querySelector('.game-shell'),game=document.querySelector('#game'),panel=document.querySelector('#panel'),goalsButton=document.querySelector('#goals-button'),projectCard=document.querySelector('#project-card'),idleBadge=document.querySelector('#idle-badge'),income=document.querySelector('#income'),goalsShort=document.querySelector('#goals-short');
  if(!shell||!panel)return;
  const fmt=v=>Math.round(v).toLocaleString('ru-RU');
  let campaign=null,timer=null,eventShown=false,passiveCarry=0,lastPassive=performance.now(),introSeen=false,panelMode='europe';

  const screen=document.createElement('section');
  screen.id='corporation-screen';
  screen.className='corporation-screen hidden';
  shell.appendChild(screen);

  const style=document.createElement('style');
  style.textContent=`
    .corporation-screen{position:absolute;inset:0;z-index:18;overflow:hidden;background:#071321;color:#edf5ff}
    .corporation-screen.hidden{display:none}
    .corp-world{position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 48% 42%,rgba(33,79,115,.35),transparent 30%),linear-gradient(180deg,#071522,#06101a 68%,#08131f)}
    .corp-world:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at center,transparent 38%,rgba(1,6,12,.34) 100%),linear-gradient(180deg,rgba(255,255,255,.02),transparent 18%)}
    .corp-map-svg{position:absolute;inset:0;width:100%;height:100%;opacity:.98;filter:drop-shadow(0 18px 30px rgba(0,0,0,.45))}
    .corp-ocean-grid{position:absolute;inset:0;opacity:.12;background-image:linear-gradient(rgba(111,172,215,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(111,172,215,.18) 1px,transparent 1px);background-size:72px 72px;mask-image:linear-gradient(to bottom,transparent 4%,#000 18%,#000 80%,transparent)}
    .corp-map-label{position:absolute;color:#447aa8;font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase;opacity:.75;text-shadow:0 2px 8px #04101d}
    .corp-map-label.atlantic{left:22%;top:50%}.corp-map-label.indian{left:64%;top:64%}
    .corp-fog{position:absolute;border-radius:45%;pointer-events:none;background:radial-gradient(ellipse at center,rgba(178,194,207,.48),rgba(97,121,142,.34) 38%,rgba(20,37,52,.14) 65%,transparent 75%);filter:blur(9px);opacity:.88;mix-blend-mode:screen}
    .corp-fog.america{left:-7%;top:15%;width:40%;height:65%;transform:rotate(-10deg)}
    .corp-fog.asia{right:-6%;top:12%;width:47%;height:62%;transform:rotate(5deg)}
    .corp-fog.south{left:25%;bottom:-12%;width:60%;height:43%}
    .corp-world-top{position:absolute;z-index:4;left:24px;top:22px;max-width:360px;pointer-events:none}.corp-world-top small{font-weight:900;letter-spacing:.12em;color:#6f91b2}.corp-world-top h1{margin:3px 0 7px;font-size:25px}.corp-world-top p{margin:0;color:#8fa6bd;font-size:13px;line-height:1.45}
    .corp-marker{position:absolute;z-index:6;transform:translate(-50%,-50%);border:0;background:transparent;color:#fff;padding:0;min-width:0;cursor:pointer;box-shadow:none;text-align:left}
    .corp-marker:hover:not(:disabled){transform:translate(-50%,-50%) scale(1.04)}
    .corp-marker-card{display:flex;align-items:center;gap:10px;padding:10px 13px;border:1px solid rgba(113,170,222,.32);border-radius:14px;background:rgba(5,18,31,.88);box-shadow:0 12px 30px rgba(0,0,0,.34);backdrop-filter:blur(7px)}
    .corp-marker-card .icon{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;font-size:18px;background:rgba(80,148,219,.14);border:1px solid rgba(114,180,243,.45)}
    .corp-marker-card b{display:block;font-size:14px}.corp-marker-card small{display:block;margin-top:2px;color:#90aac2;font-size:11px}.corp-marker.home{left:58%;top:30%}.corp-marker.europe{left:42%;top:38%}.corp-marker.europe .corp-marker-card{border-color:rgba(67,156,255,.85);box-shadow:0 0 0 1px rgba(61,145,255,.2),0 0 34px rgba(46,132,255,.33)}
    .corp-marker.europe .icon{background:#0e4f91;border-color:#50a8ff;box-shadow:0 0 18px rgba(61,157,255,.5)}
    .corp-lock{position:absolute;z-index:5;transform:translate(-50%,-50%);text-align:center;color:#9ab0c4;text-shadow:0 3px 12px #02070c;pointer-events:none}.corp-lock b{display:grid;place-items:center;margin:auto;width:42px;height:42px;border-radius:50%;font-size:21px;background:rgba(5,14,24,.78);border:1px solid rgba(183,207,229,.25)}.corp-lock small{display:block;margin-top:7px;font-weight:800}.corp-lock.na{left:17%;top:38%}.corp-lock.asia{left:76%;top:43%}.corp-lock.south{left:57%;top:76%}
    .corp-side{position:absolute;z-index:20;right:18px;top:18px;bottom:18px;width:min(420px,calc(100% - 36px));overflow:auto;padding:20px;border:1px solid rgba(132,180,220,.2);border-radius:20px;background:linear-gradient(180deg,rgba(8,22,38,.96),rgba(6,16,28,.97));box-shadow:0 22px 55px rgba(0,0,0,.48);backdrop-filter:blur(14px)}
    .corp-side.hidden{display:none}.corp-side-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:16px}.corp-side-head h2{margin:3px 0 2px;font-size:27px}.corp-side-head small{color:#93a9bf}.corp-close{width:38px;height:38px;min-width:38px;border-radius:11px;padding:0;background:#132940}
    .corp-region-hero{padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:15px;background:linear-gradient(135deg,rgba(35,87,132,.25),rgba(10,30,48,.35));margin-bottom:14px}.corp-region-hero strong{font-size:15px}.corp-region-hero p{margin:6px 0 0;color:#99afc4;font-size:12px;line-height:1.45}
    .corp-share-box{padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:15px;background:rgba(255,255,255,.025);margin-bottom:12px}.corp-share-row{display:grid;grid-template-columns:105px 1fr 44px;align-items:center;gap:8px;margin:8px 0;font-size:12px}.corp-share-row b{text-align:right}.corp-bar{height:8px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden}.corp-bar i{display:block;height:100%;background:#4e9cff}.corp-share-row.nexora .corp-bar i{background:#df5960}.corp-share-row.other .corp-bar i{background:#64788d}
    .corp-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0}.corp-info{padding:12px;border:1px solid rgba(255,255,255,.07);border-radius:13px;background:rgba(255,255,255,.025)}.corp-info small{display:block;color:#91a6ba;font-size:11px}.corp-info b{display:block;margin-top:5px;font-size:14px}.corp-info .good{color:#70db95}.corp-info .bad{color:#ff7676}
    .corp-primary{width:100%;margin-top:12px;padding:14px;font-weight:900;font-size:15px}.corp-note{color:#94abc0;font-size:12px;line-height:1.5}.corp-kicker{font-size:11px;font-weight:900;letter-spacing:.12em;color:#7897b4;text-transform:uppercase}
    .corp-strategies{display:grid;gap:9px}.corp-strategy{width:100%;text-align:left;padding:13px 14px}.corp-strategy small{color:#91a5ba}.corp-campaign-progress{height:10px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden;margin:16px 0}.corp-campaign-progress i{display:block;height:100%;background:#61d08c;transition:width .2s linear}.corp-event{margin-top:14px;padding:13px;border:1px solid rgba(255,192,79,.25);border-radius:14px;background:rgba(255,192,79,.06)}.corp-event p{color:#b7c5d4;font-size:12px}.corp-result{text-align:center}.corp-result .big{font-size:35px;font-weight:900;margin:12px 0}.corp-result-icon{font-size:48px}
    .corp-intro{position:absolute;z-index:30;left:50%;top:48%;transform:translate(-50%,-50%);width:min(620px,calc(100% - 40px));padding:28px;text-align:center;border:1px solid rgba(102,163,224,.28);border-radius:22px;background:radial-gradient(circle at top,rgba(48,109,171,.28),rgba(5,17,29,.97) 63%);box-shadow:0 30px 80px rgba(0,0,0,.55)}.corp-intro .corp-globe{font-size:58px}.corp-intro h1{font-size:32px;margin:7px 0 10px}.corp-intro p{color:#a3b5c6;line-height:1.5}.corp-intro-bonus{margin:18px auto;padding:12px 16px;max-width:370px;border-radius:14px;background:rgba(92,211,137,.07);border:1px solid rgba(92,211,137,.2)}.corp-intro-bonus b{display:block;font-size:21px;color:#78dea0}.corp-intro-bonus small{color:#a5b9ca}
    .corp-locked-panel{text-align:center;padding-top:14px}.corp-locked-panel .lock{font-size:44px}.corp-locked-panel p{color:#91a6bb;line-height:1.5}
    @media(max-width:820px){.corp-side{right:10px;top:10px;bottom:10px}.corp-world-top{left:14px;top:14px;max-width:260px}.corp-world-top p{display:none}.corp-marker.home{left:64%;top:29%}.corp-marker.europe{left:43%;top:40%}.corp-marker-card{padding:8px 10px}.corp-marker-card small{display:none}.corp-lock small{display:none}}
  `;
  document.head.appendChild(style);

  function setNavigation(){
    const labels={office:['🌍','Мир'],work:['📍','Рынки'],growth:['🏆','Сделки'],team:['🏢','Активы']};
    document.querySelectorAll('.bottom-nav button').forEach(button=>{const x=labels[button.dataset.tab];if(!x)return;button.innerHTML=`${x[0]}<span>${x[1]}</span>`;button.classList.toggle('active',button.dataset.tab==='office');});
  }
  function enterCorporationView(){game?.classList.add('hidden');goalsButton?.classList.add('hidden');projectCard?.classList.add('hidden');idleBadge?.classList.add('hidden');panel.classList.add('hidden');screen.classList.remove('hidden');}
  function updateHud(){
    if(state.stage!=='corporation')return;
    if(income){income.classList.remove('hidden');income.textContent=`💵 +${fmt(state.corporationIncomePerSecond)} ₽/сек`;}
    if(goalsShort)goalsShort.textContent='🌍';
    const start=screen.querySelector('#corp-start-europe');if(start)start.disabled=state.money<EUROPE_ENTRY_PRICE||Boolean(campaign);
    const paid=screen.querySelector('[data-corp-response="ads"]');if(paid)paid.disabled=state.money<1_500_000;
  }

  function worldMarkup(){
    return `<div class="corp-world"><div class="corp-ocean-grid"></div>
      <svg class="corp-map-svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#294b53"/><stop offset="1" stop-color="#17323d"/></linearGradient><linearGradient id="home" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#335d3f"/><stop offset="1" stop-color="#1b3e31"/></linearGradient><linearGradient id="eu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d79bb"/><stop offset="1" stop-color="#174b73"/></linearGradient></defs>
        <path fill="url(#land)" stroke="#355867" stroke-width="2" d="M76 150l78-54 101 2 66 38 53 67-30 50-71 20-28 57-71-4-43-55-65-28zM197 338l65 24 48 57-9 80-37 90-29-20-10-73-39-74z"/>
        <path fill="url(#land)" stroke="#355867" stroke-width="2" d="M510 230l55-43 71-8 42 22 34-18 74 9 52 40-18 45-69 20-57 58-42 8-20 84-38 85-44-13-11-70-48-72-28-53 22-51z"/>
        <path fill="url(#home)" stroke="#4d785d" stroke-width="2" d="M646 172l101-58 160 5 110 42 81 70-29 53-108 14-90-31-88 25-78-19-63-43z"/>
        <path fill="url(#eu)" stroke="#57b7ff" stroke-width="3" d="M503 213l42-35 62-9 36 28-10 39-29 10-14 43-38 4-19-34-35-12z"/>
        <path fill="url(#land)" stroke="#355867" stroke-width="2" d="M950 514l82-22 59 27 25 57-54 35-85-17z"/>
        <g fill="#d99e55" opacity=".65">${Array.from({length:54},(_,i)=>{const x=90+(i*83)%1000,y=130+(i*47)%430,r=1+(i%3)*.45;return `<circle cx="${x}" cy="${y}" r="${r}"/>`;}).join('')}</g>
      </svg>
      <div class="corp-map-label atlantic">Атлантический океан</div><div class="corp-map-label indian">Индийский океан</div>
      <div class="corp-fog america"></div><div class="corp-fog asia"></div><div class="corp-fog south"></div>
      <div class="corp-world-top"><small>CODE EMPIRE · CORPORATION</small><h1>Мировой рынок</h1><p>Выбирай регионы на карте и постепенно превращай Code Empire в глобальную компанию.</p></div>
      <button class="corp-marker home" data-corp-region="home"><span class="corp-marker-card"><span class="icon">🏠</span><span><b>Домашний рынок · 100%</b><small>+${fmt(state.corporationBaseIncomePerSecond)} ₽/сек</small></span></span></button>
      <button class="corp-marker europe" data-corp-region="europe"><span class="corp-marker-card"><span class="icon">🇪🇺</span><span><b>Европа · ${state.corporationEuropeShare.toFixed(1)}%</b><small>Высокий потенциал</small></span></span></button>
      <div class="corp-lock na"><b>🔒</b><small>Северная Америка</small></div><div class="corp-lock asia"><b>🔒</b><small>Азия</small></div><div class="corp-lock south"><b>🔒</b><small>Новые рынки</small></div>
      <aside id="corp-side" class="corp-side hidden"></aside>
    </div>`;
  }

  function renderWorld(open='europe'){
    if(state.stage!=='corporation')return;
    enterCorporationView();screen.innerHTML=worldMarkup();
    screen.querySelectorAll('[data-corp-region]').forEach(button=>button.addEventListener('click',()=>openRegion(button.dataset.corpRegion)));
    panelMode=open;if(open)openRegion(open);updateHud();
  }
  function side(){return screen.querySelector('#corp-side');}
  function closeSide(){side()?.classList.add('hidden');panelMode=null;}
  function bindClose(){side()?.querySelector('.corp-close')?.addEventListener('click',closeSide);}

  function openRegion(region){
    if(region==='home'){openHome();return;}
    if(region==='europe'){openEurope();return;}
  }
  function openHome(){
    panelMode='home';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Основа корпорации</div><h2>🏠 Домашний рынок</h2><small>Полностью освоен</small></div><button class="corp-close">✕</button></div><div class="corp-region-hero"><strong>Code Empire · 100%</strong><p>Вся инфраструктура и бизнес, построенные в IT Company, продолжают работать и финансируют мировой рост.</p></div><div class="corp-info-grid"><div class="corp-info"><small>Доля рынка</small><b>100%</b></div><div class="corp-info"><small>Доход</small><b class="good">+${fmt(state.corporationBaseIncomePerSecond)} ₽/сек</b></div></div><p class="corp-note">Домашний рынок не требует дополнительных действий. Выбирай новые регионы прямо на карте.</p>`;bindClose();
  }
  function openEurope(){
    panelMode='europe';const host=side();if(!host)return;host.classList.remove('hidden');
    const share=state.corporationEuropeShare,nexora=Math.max(20,45-share*.35),others=Math.max(0,100-share-nexora);
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Первый международный рынок</div><h2>🇪🇺 Европа</h2><small>Высокий потенциал</small></div><button class="corp-close">✕</button></div><div class="corp-region-hero"><strong>${share>0?'Code Empire уже закрепилась в регионе':'Новый рынок для Code Empire'}</strong><p>Nexora занимает сильную позицию, но значительная часть рынка всё ещё распределена между другими компаниями.</p></div><div class="corp-share-box"><b>Доля рынка</b><div class="corp-share-row nexora"><span>Nexora</span><div class="corp-bar"><i style="width:${nexora}%"></i></div><b>${nexora.toFixed(1)}%</b></div><div class="corp-share-row other"><span>Другие</span><div class="corp-bar"><i style="width:${others}%"></i></div><b>${others.toFixed(1)}%</b></div><div class="corp-share-row"><span>Code Empire</span><div class="corp-bar"><i style="width:${share}%"></i></div><b>${share.toFixed(1)}%</b></div></div><div class="corp-info-grid"><div class="corp-info"><small>Потенциал</small><b class="good">Высокий</b></div><div class="corp-info"><small>Конкуренция</small><b class="bad">Высокая</b></div><div class="corp-info"><small>${share>0?'Доход региона':'Стоимость входа'}</small><b>${share>0?`+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек`:`${fmt(EUROPE_ENTRY_PRICE)} ₽`}</b></div><div class="corp-info"><small>Кампания</small><b>90 секунд</b></div></div><p class="corp-note">Выбери способ выхода на рынок. Во время кампании конкурент может отреагировать, и тебе придётся принять решение.</p><button class="corp-primary" id="corp-start-europe" ${state.money<EUROPE_ENTRY_PRICE?'disabled':''}>🚀 ${share>0?'Укрепить позиции':'Выйти на рынок'} · ${fmt(EUROPE_ENTRY_PRICE)} ₽</button>`;
    host.querySelector('#corp-start-europe')?.addEventListener('click',showStrategies);bindClose();updateHud();
  }
  function showStrategies(){
    if(campaign||state.money<EUROPE_ENTRY_PRICE)return;panelMode='strategy';const host=side();if(!host)return;host.classList.remove('hidden');
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">🇪🇺 Выход в Европу</div><h2>Выбери подход</h2><small>Как привлечь первых покупателей?</small></div><button class="corp-close">✕</button></div><p class="corp-note">Решение повлияет на рост доли рынка и будущий доход.</p><div class="corp-strategies"><button class="corp-strategy" data-corp-strategy="quality">📦 <b>Сильный товар</b><br><small>Стабильный рост и высокая доходность.</small></button><button class="corp-strategy" data-corp-strategy="ads">📣 <b>Агрессивная реклама</b><br><small>Быстро привлекает покупателей.</small></button><button class="corp-strategy" data-corp-strategy="price">💰 <b>Низкие цены</b><br><small>Быстрее растёт доля, но ниже доход.</small></button></div><p class="corp-note">Стоимость кампании: <b>${fmt(EUROPE_ENTRY_PRICE)} ₽</b></p>`;
    host.querySelectorAll('[data-corp-strategy]').forEach(b=>b.addEventListener('click',()=>startCampaign(b.dataset.corpStrategy)));bindClose();
  }
  function startCampaign(strategy){
    if(campaign||!state.spendMoney(EUROPE_ENTRY_PRICE))return;
    const config={quality:{name:'📦 Сильный товар',base:9,income:1},ads:{name:'📣 Агрессивная реклама',base:8.5,income:1.05},price:{name:'💰 Низкие цены',base:10,income:.8}}[strategy];
    campaign={strategy,...config,start:performance.now(),bonus:0};eventShown=false;renderCampaign();timer=setInterval(tickCampaign,200);
  }
  function renderCampaign(){
    panelMode='campaign';const host=side();if(!host||!campaign)return;host.classList.remove('hidden');
    const elapsed=performance.now()-campaign.start,remaining=Math.max(0,CAMPAIGN_DURATION-elapsed),progress=Math.min(1,elapsed/CAMPAIGN_DURATION),sec=Math.ceil(remaining/1000);
    host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">🇪🇺 Выход на рынок</div><h2>${campaign.name}</h2><small>Кампания идёт</small></div></div><p class="corp-note">Code Empire закрепляется в Европе. Карта остаётся доступной, но до завершения кампании новая кампания недоступна.</p><div class="corp-campaign-progress"><i id="corp-campaign-bar" style="width:${progress*100}%"></i></div><div class="corp-info-grid"><div class="corp-info"><small>До результата</small><b id="corp-campaign-time">${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</b></div><div class="corp-info"><small>Конкурент</small><b>Nexora</b></div></div><div id="corp-campaign-event">${eventShown?'<p class="corp-note">Ожидается решение по действиям конкурента.</p>':'<p class="corp-note">Следи за рынком — конкурент может отреагировать.</p>'}</div>`;
    if(eventShown)showCompetitorEvent();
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
    const host=screen.querySelector('#corp-campaign-event');if(!host||!campaign)return;
    host.innerHTML=`<div class="corp-event"><strong>⚔️ Nexora снижает цены</strong><p>Конкурент пытается остановить Code Empire. Как ответить?</p><div class="corp-strategies"><button data-corp-response="ads">📣 Усилить рекламу · 1 500 000 ₽</button><button data-corp-response="price">💰 Тоже снизить цены</button><button data-corp-response="ignore">Не реагировать</button></div></div>`;
    host.querySelectorAll('[data-corp-response]').forEach(b=>b.addEventListener('click',()=>respond(b.dataset.corpResponse)));updateHud();
  }
  function respond(choice){
    if(!campaign)return;
    if(choice==='ads'){if(!state.spendMoney(1_500_000))return;campaign.bonus+=2.5;}
    if(choice==='price'){campaign.bonus+=1.5;campaign.income*=.9;}
    if(choice==='ignore')campaign.bonus-=1.5;
    const host=screen.querySelector('#corp-campaign-event');if(host)host.innerHTML='<p class="corp-note">✓ Решение принято. Выход на рынок продолжается.</p>';
  }
  function finishCampaign(){
    clearInterval(timer);timer=null;if(!campaign)return;
    const gain=Math.max(3,Math.min(14,campaign.base+campaign.bonus));
    state.corporationEuropeShare=Math.min(60,Math.round((state.corporationEuropeShare+gain)*10)/10);
    state.corporationEuropeIncomePerSecond=Math.round(state.corporationEuropeShare*1400*campaign.income);
    state.corporationInternationalReputation+=10;const resultGain=gain;campaign=null;state.emitChange();
    panelMode='result';const host=side();if(!host)return;host.classList.remove('hidden');host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Результат кампании</div><h2>Европа</h2></div></div><div class="corp-result"><div class="corp-result-icon">🇪🇺</div><h3>Code Empire укрепила позиции</h3><div class="big">+${resultGain.toFixed(1)}%</div><p>Доля рынка: <b>${state.corporationEuropeShare.toFixed(1)}%</b></p><p>Доход Европы: <b>+${fmt(state.corporationEuropeIncomePerSecond)} ₽/сек</b></p><p>Международная репутация: <b>+10 ⭐</b></p><button id="corp-result-ok">Продолжить</button></div>`;host.querySelector('#corp-result-ok')?.addEventListener('click',()=>renderWorld('europe'));
  }
  function renderIntro(){
    enterCorporationView();screen.innerHTML=worldMarkup()+`<div class="corp-intro"><div class="corp-globe">🌍</div><div class="corp-kicker">Глава 5 · Corporation</div><h1>Code Empire стала корпорацией</h1><p>Теперь перед тобой не офис, а весь мировой рынок. Выбирай регионы на карте и шаг за шагом расширяй присутствие компании.</p><div class="corp-intro-bonus"><small>Стартовый капитал корпорации</small><b>+5 000 000 ₽</b><small>Для первого выхода на новый рынок.</small></div><button id="corp-enter-world">Открыть карту</button></div>`;
    screen.querySelector('#corp-side')?.classList.add('hidden');screen.querySelector('#corp-enter-world')?.addEventListener('click',()=>{introSeen=true;renderWorld('europe');});
  }
  function renderLocked(titleText,icon){
    renderWorld(null);const host=side();if(!host)return;host.classList.remove('hidden');host.innerHTML=`<div class="corp-side-head"><div><div class="corp-kicker">Corporation</div><h2>${icon} ${titleText}</h2></div><button class="corp-close">✕</button></div><div class="corp-locked-panel"><div class="lock">🔒</div><p>Этот раздел откроется позже. Сейчас проверяем основу Corporation — карту мира и выход в Европу.</p></div>`;bindClose();
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;const nav=event.target.closest?.('.bottom-nav button');if(!nav)return;
    event.preventDefault();event.stopImmediatePropagation();document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b===nav));
    if(campaign){renderCampaign();return;}
    if(nav.dataset.tab==='office'||nav.dataset.tab==='work')renderWorld('europe');else if(nav.dataset.tab==='growth')renderLocked('Мегасделки','🏆');else renderLocked('Активы','🏢');
  },true);
  window.addEventListener('stage-change',event=>{if(event.detail!=='corporation')return;setNavigation();enterCorporationView();updateHud();setTimeout(()=>introSeen?renderWorld('europe'):renderIntro(),0);});
  state.addEventListener('change',updateHud);
  setInterval(()=>{
    const now=performance.now(),dt=(now-lastPassive)/1000;lastPassive=now;if(state.stage!=='corporation')return;
    passiveCarry+=state.corporationIncomePerSecond*dt;const whole=Math.floor(passiveCarry);if(whole>0){passiveCarry-=whole;state.money+=whole;state.emitChange();}
  },250);
  if(state.stage==='corporation'){setNavigation();enterCorporationView();introSeen=true;renderWorld('europe');updateHud();}
}
