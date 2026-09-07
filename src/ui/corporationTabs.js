export function bindCorporationTabs(state){
  const labels={office:['🌍','Мир'],work:['📍','Рынки'],growth:['🏆','Сделки'],team:['🏢','Активы']};
  const fmt=value=>Math.round(value||0).toLocaleString('ru-RU');
  const prospectsLabel=()=>state.corporationEuropeProspectsLabel||(state.corporationEuropeProspects>=75?'Высокие':state.corporationEuropeProspects>=50?'Средние':'Низкие');
  const competitionLabel=()=>state.corporationEuropeCompetitionLabel||(state.corporationEuropeCompetition>=85?'Очень высокая':state.corporationEuropeCompetition>=65?'Высокая':state.corporationEuropeCompetition>=45?'Средняя':'Низкая');
  let styleAdded=false;

  function addStyles(){
    if(styleAdded)return;
    styleAdded=true;
    const style=document.createElement('style');
    style.textContent=`
      .corp-section{position:absolute;inset:0;z-index:19;overflow:auto;padding:28px 28px 110px;background:radial-gradient(circle at 72% 10%,rgba(40,91,137,.22),transparent 28%),linear-gradient(180deg,#071522,#06101a 68%,#08131f);color:#edf5ff}
      .corp-section-shell{width:min(1050px,100%);margin:0 auto}.corp-section-kicker{font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#7897b4}.corp-section h1{margin:5px 0 7px;font-size:30px}.corp-section-lead{max-width:700px;margin:0 0 22px;color:#93a9bf;font-size:13px;line-height:1.55}
      .corp-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px}.corp-summary-card,.corp-region-card,.corp-feature-card{border:1px solid rgba(132,180,220,.16);border-radius:17px;background:rgba(255,255,255,.028);box-shadow:0 15px 34px rgba(0,0,0,.18)}.corp-summary-card{padding:14px}.corp-summary-card small{display:block;color:#8fa6bd;font-size:11px}.corp-summary-card b{display:block;margin-top:5px;font-size:17px}
      .corp-section-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.corp-region-card,.corp-feature-card{padding:17px}.corp-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.corp-card-head h3{margin:0;font-size:19px}.corp-card-head span{padding:5px 8px;border-radius:9px;background:rgba(97,208,140,.09);color:#78dea0;font-size:10px;font-weight:900}.corp-card-head span.locked{background:rgba(255,255,255,.05);color:#8ea3b7}.corp-region-card p,.corp-feature-card p{color:#94a9bd;font-size:12px;line-height:1.5}.corp-card-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:13px 0}.corp-card-stat{padding:10px;border-radius:11px;background:rgba(255,255,255,.03)}.corp-card-stat small{display:block;color:#849db4;font-size:10px}.corp-card-stat b{display:block;margin-top:4px;font-size:13px}.corp-card-action{width:100%;margin-top:4px;padding:11px;font-weight:900}.corp-card-action:disabled{opacity:.45;cursor:not-allowed}
      .corp-section-note{margin-top:15px;padding:12px 14px;border:1px solid rgba(94,156,215,.16);border-radius:13px;background:rgba(49,111,167,.07);color:#91abc2;font-size:12px;line-height:1.5}.corp-section-note.warning{border-color:rgba(255,177,92,.2);background:rgba(255,177,92,.06);color:#d7b784}.corp-feature-icon{font-size:28px;margin-bottom:9px}.corp-empty-step{color:#7897b4;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.1em}.corp-market-back{margin:0 0 18px;padding:9px 13px;background:rgba(255,255,255,.04)}.corp-market-hero{padding:20px;margin-bottom:14px;border:1px solid rgba(132,180,220,.18);border-radius:18px;background:linear-gradient(135deg,rgba(34,89,137,.2),rgba(255,255,255,.02))}.corp-market-hero h2{margin:0 0 7px}.corp-market-hero p{margin:0;color:#94a9bd;font-size:12px;line-height:1.5}
      @media(max-width:760px){.corp-section{padding:18px 14px 100px}.corp-summary,.corp-section-grid{grid-template-columns:1fr}.corp-section h1{font-size:25px}}
    `;
    document.head.appendChild(style);
  }

  function setActive(tab){
    document.querySelectorAll('.bottom-nav button').forEach(button=>{
      const item=labels[button.dataset.tab];
      if(item)button.innerHTML=`${item[0]}<span>${item[1]}</span>`;
      button.classList.toggle('active',button.dataset.tab===tab);
      if(button.dataset.tab==='team')button.classList.remove('hidden');
    });
  }

  function screen(){return document.querySelector('#corporation-screen');}

  function renderMarkets(){
    const host=screen();if(!host)return;
    addStyles();setActive('work');
    const share=Number(state.corporationEuropeShare||0);
    const europeIncome=state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond;
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><div class="corp-section-kicker">Corporation · управление рынками</div><h1>📍 Рынки</h1><p class="corp-section-lead">Здесь собраны все регионы Code Empire. Выбирай рынок и управляй им прямо в этом разделе — без возврата на общую карту.</p><div class="corp-summary"><div class="corp-summary-card"><small>Освоено регионов</small><b>${share>0?'2':'1'}</b></div><div class="corp-summary-card"><small>Международный доход</small><b>+${fmt(europeIncome)} ₽/сек</b></div><div class="corp-summary-card"><small>Международная репутация</small><b>${fmt(state.corporationInternationalReputation)} ⭐</b></div></div><div class="corp-section-grid"><article class="corp-region-card"><div class="corp-card-head"><h3>🏢 Code Empire</h3><span>ОСВОЕН</span></div><p>Главная компания и фундамент корпорации. Она финансирует международную экспансию и глобальные активы.</p><div class="corp-card-stats"><div class="corp-card-stat"><small>Доля</small><b>100%</b></div><div class="corp-card-stat"><small>Доход</small><b>+${fmt(state.corporationHomeIncomePerSecond)} ₽/сек</b></div></div><button class="corp-card-action" data-corp-market="home">Управлять Code Empire</button></article><article class="corp-region-card"><div class="corp-card-head"><h3>🇪🇺 Европа</h3><span>${share>0?'АКТИВЕН':'НОВЫЙ РЫНОК'}</span></div><p>${share>0?'Рынок запоминает результаты кампаний: репутация, перспективы и давление конкурентов меняются после решений.':'Первый международный рынок. Для начала нужно провести кампанию выхода.'}</p><div class="corp-card-stats"><div class="corp-card-stat"><small>Доля</small><b>${share.toFixed(1)}%</b></div><div class="corp-card-stat"><small>Доход</small><b>+${fmt(europeIncome)} ₽/сек</b></div><div class="corp-card-stat"><small>Репутация</small><b>${fmt(state.corporationEuropeReputation)}/100 ⭐</b></div><div class="corp-card-stat"><small>Условия</small><b>${prospectsLabel()} · ${competitionLabel()}</b></div></div><button class="corp-card-action" data-corp-market="europe">${share>0?'Управлять Европой':'Подготовить выход'}</button></article><article class="corp-region-card"><div class="corp-card-head"><h3>🌎 Северная Америка</h3><span class="locked">🔒 ЗАКРЫТО</span></div><p>Следующий международный рынок. Условия открытия появятся после завершения европейского цикла.</p></article><article class="corp-region-card"><div class="corp-card-head"><h3>🌏 Азия</h3><span class="locked">🔒 ЗАКРЫТО</span></div><p>Крупный поздний рынок со своими конкурентами и механиками.</p></article></div></div></section>`;
    host.querySelectorAll('[data-corp-market]').forEach(button=>button.addEventListener('click',()=>renderMarket(button.dataset.corpMarket)));
  }

  function renderMarket(region){
    const host=screen();if(!host)return;
    addStyles();setActive('work');
    const isEurope=region==='europe';
    const share=isEurope?Number(state.corporationEuropeShare||0):100;
    const income=isEurope?(state.corporationEuropeCurrentIncomePerSecond??state.corporationEuropeIncomePerSecond):state.corporationHomeIncomePerSecond;
    const dev=state.corporationEuropeDevelopment||{product:0,promotion:0,presence:0};
    const setback=Math.max(0,Number(state.corporationEuropeSetback||0));
    const summary=isEurope
      ? `<div class="corp-summary"><div class="corp-summary-card"><small>Доля рынка</small><b>${share.toFixed(1)}%</b></div><div class="corp-summary-card"><small>Доход</small><b>+${fmt(income)} ₽/сек</b></div><div class="corp-summary-card"><small>Репутация Европы</small><b>${fmt(state.corporationEuropeReputation)}/100 ⭐</b></div><div class="corp-summary-card"><small>Перспективы</small><b>${prospectsLabel()} · ${fmt(state.corporationEuropeProspects)}/100</b></div><div class="corp-summary-card"><small>Конкуренция</small><b>${competitionLabel()} · ${fmt(state.corporationEuropeCompetition)}/100</b></div><div class="corp-summary-card"><small>Последствия</small><b>${setback>0?`${setback}/3`:'Нет'}</b></div></div>`
      : `<div class="corp-summary"><div class="corp-summary-card"><small>Доля рынка</small><b>100%</b></div><div class="corp-summary-card"><small>Доход</small><b>+${fmt(income)} ₽/сек</b></div><div class="corp-summary-card"><small>Роль</small><b>Фундамент</b></div></div>`;
    const warning=isEurope&&setback>0?`<div class="corp-section-note warning"><b>⚠️ Рынок насторожен.</b> После прерванной кампании перспективы снизились, а давление конкурентов выросло. Успешные кампании постепенно восстановят условия.</div>`:'';
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><button class="corp-market-back" data-corp-market-back>← Все рынки</button><div class="corp-section-kicker">Corporation · ${isEurope?'международный рынок':'главная компания'}</div><h1>${isEurope?'🇪🇺 Европа':'🏢 Code Empire'}</h1><div class="corp-market-hero"><h2>${isEurope?(share>0?'Code Empire закрепилась в Европе':'Подготовка к выходу в Европу'):'Главный рынок Code Empire'}</h2><p>${isEurope?'Это постоянное состояние европейского рынка. Кампании меняют не только долю, но и отношение рынка к Code Empire.':'Code Empire уже полностью освоила базовый рынок. Её задача — давать устойчивый доход и поддерживать международное расширение.'}</p></div>${summary}${warning}${isEurope?`<div class="corp-section-grid"><article class="corp-feature-card"><div class="corp-feature-icon">📦</div><div class="corp-card-head"><h3>Развитие рынка</h3><span>${share>0?'ДОСТУПНО':'ПОСЛЕ ВЫХОДА'}</span></div><p>Текущая подготовка: Товар ${dev.product||0}/3 · Продвижение ${dev.promotion||0}/3 · Присутствие ${dev.presence||0}/3. Покупка улучшений пока остаётся в региональном окне Европы.</p><button class="corp-card-action" data-corp-open-world>${share>0?'Открыть развитие Европы':'Открыть Европу на карте'}</button></article><article class="corp-feature-card"><div class="corp-feature-icon">🚀</div><div class="corp-card-head"><h3>Кампании</h3><span>КАРТА</span></div><p>Новая кампания укрепляет рынок: повышает региональную репутацию и постепенно улучшает условия. Прерывание теперь оставляет последствия.</p><button class="corp-card-action" data-corp-open-world>Открыть Европу на карте</button></article></div>`:`<div class="corp-section-note">Code Empire — базовый рынок корпорации. Здесь позже останутся только глобальные показатели и управление тем, что действительно относится ко всей компании.</div>`}</div></section>`;
    host.querySelector('[data-corp-market-back]')?.addEventListener('click',renderMarkets);
    host.querySelectorAll('[data-corp-open-world]').forEach(button=>button.addEventListener('click',()=>document.querySelector('.bottom-nav button[data-tab="office"]')?.click()));
  }

  function renderDeals(){
    const host=screen();if(!host)return;
    addStyles();setActive('growth');
    const unlocked=Number(state.corporationEuropeShare||0)>0;
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><div class="corp-section-kicker">Corporation · активная работа</div><h1>🏆 Сделки</h1><p class="corp-section-lead">Сделки станут постоянной активностью между крупными кампаниями. Они будут привязаны к конкретным регионам и давать деньги, репутацию, долю или временные преимущества.</p><div class="corp-section-grid"><article class="corp-feature-card"><div class="corp-feature-icon">🤝</div><div class="corp-card-head"><h3>Региональные партнёры</h3><span class="${unlocked?'':'locked'}">${unlocked?'ЕВРОПА':'🔒 НУЖНА ЕВРОПА'}</span></div><p>Контракты с местными компаниями и дистрибьюторами. Это будет первый тип сделок Европы.</p><button class="corp-card-action" disabled>${unlocked?'Система сделок — следующий этап':'Сначала закрепись в Европе'}</button></article><article class="corp-feature-card"><div class="corp-feature-icon">💼</div><div class="corp-card-head"><h3>Крупные клиенты</h3><span class="locked">СКОРО</span></div><p>Более редкие предложения с высокими требованиями и заметными наградами.</p></article></div><div class="corp-section-note"><b>Роль раздела:</b> убрать пустое ожидание после кампании. Здесь появится то, чем игрок занимается, пока готовит следующий большой рывок на рынке.</div></div></section>`;
  }

  function renderAssets(){
    const host=screen();if(!host)return;
    addStyles();setActive('team');
    host.innerHTML=`<section class="corp-section"><div class="corp-section-shell"><div class="corp-section-kicker">Corporation · глобальная инфраструктура</div><h1>🏢 Активы</h1><p class="corp-section-lead">Активы усиливают не отдельную кампанию, а всю корпорацию. Их эффект будет распространяться на несколько рынков и создавать долгосрочную стратегию развития.</p><div class="corp-section-grid"><article class="corp-feature-card"><div class="corp-feature-icon">🚚</div><div class="corp-card-head"><h3>Международная логистика</h3><span class="locked">ПРОЕКТ</span></div><p>Будущий глобальный актив для усиления доходности и присутствия на иностранных рынках.</p></article><article class="corp-feature-card"><div class="corp-feature-icon">📣</div><div class="corp-card-head"><h3>Глобальный маркетинг</h3><span class="locked">ПРОЕКТ</span></div><p>Усилит узнаваемость Code Empire и свяжется с региональной репутацией.</p></article><article class="corp-feature-card"><div class="corp-feature-icon">🔬</div><div class="corp-card-head"><h3>Исследовательский центр</h3><span class="locked">ПРОЕКТ</span></div><p>Долгосрочные улучшения товара и новые преимущества для кампаний.</p></article><article class="corp-feature-card"><div class="corp-feature-icon">🏙️</div><div class="corp-card-head"><h3>Международный штаб</h3><span class="locked">ПРОЕКТ</span></div><p>Поздний актив, который станет символом масштаба глобальной корпорации.</p></article></div><div class="corp-section-note">Пока активы показаны как структура будущей системы — покупать их ещё нельзя. Сначала свяжем с игровым циклом сделки Европы, затем дадим активам реальные цены и эффекты.</div></div></section>`;
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const nav=event.target.closest?.('.bottom-nav button');
    if(!nav||nav.dataset.tab==='office')return;
    event.preventDefault();event.stopImmediatePropagation();
    if(nav.dataset.tab==='work')renderMarkets();
    else if(nav.dataset.tab==='growth')renderDeals();
    else if(nav.dataset.tab==='team')renderAssets();
  },true);
}
