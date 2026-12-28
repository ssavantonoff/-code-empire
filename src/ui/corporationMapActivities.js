import { corpIcon } from './corporationIcons.js';
const ACTIVITIES=[
  {icon:'🚚',title:'Срочная поставка',text:'Поймай момент, когда бегунок окажется как можно ближе к центру зоны.',game:'timing',reward:320_000,speed:[1.8,3.1],good:[34,66],perfect:[45,55]},
  {icon:'📦',title:'Срочный заказ',text:'Останови бегунок как можно точнее в центре зоны.',game:'timing',reward:280_000,speed:[2.1,3.4],good:[35,65],perfect:[46,54]},
  {icon:'📺',title:'Окно для рекламы',text:'Поймай короткий момент максимального внимания аудитории.',game:'timing',reward:350_000,speed:[2.4,3.7],good:[37,63],perfect:[47,53]},
  {icon:'🏭',title:'Свободное производство',text:'Запусти дополнительную партию в самый выгодный момент.',game:'timing',reward:330_000,speed:[1.7,3],good:[32,68],perfect:[44,56]},
  {icon:'💰',title:'Выгодная закупка',text:'Зафиксируй цену, когда предложение окажется в лучшей зоне.',game:'timing',reward:370_000,speed:[2.2,3.5],good:[36,64],perfect:[46,54]},

  {icon:'📣',title:'Рекламная волна',text:'Быстро нажми на все рекламные точки, пока не вышло время.',game:'targets',reward:300_000,targets:4,time:8},
  {icon:'📱',title:'Всплеск интереса',text:'Собери появляющиеся точки внимания, пока интерес не исчез.',game:'targets',reward:260_000,targets:5,time:8},
  {icon:'👥',title:'Новые покупатели',text:'Перехвати поток новых покупателей, пока они выбирают компанию.',game:'targets',reward:340_000,targets:5,time:7},
  {icon:'⭐',title:'Волна отзывов',text:'Собери положительные отклики и усили интерес к компании.',game:'targets',reward:310_000,targets:6,time:9},
  {icon:'📍',title:'Новые точки продаж',text:'Быстро отметь подходящие места для расширения присутствия.',game:'targets',reward:360_000,targets:6,time:8},

  {icon:'🛠️',title:'Проблема у клиента',text:'Собери правильную последовательность действий в пустых ячейках.',game:'sequence',reward:340_000,steps:['Проверить проблему','Исправить ошибку','Сообщить клиенту'],decoy:'Перезапустить всё'},
  {icon:'🤝',title:'Важный клиент',text:'Собери правильный порядок работы с крупным клиентом.',game:'sequence',reward:360_000,steps:['Уточнить запрос','Подготовить предложение','Подтвердить сделку'],decoy:'Сразу дать скидку'},
  {icon:'🚛',title:'Сбой поставки',text:'Быстро восстанови поставку, выбрав правильный порядок действий.',game:'sequence',reward:350_000,steps:['Найти причину задержки','Выбрать новый маршрут','Предупредить покупателя'],decoy:'Отменить все поставки'},
  {icon:'🚀',title:'Подготовка запуска',text:'Подготовь запуск предложения в регионе без лишних действий.',game:'sequence',reward:380_000,steps:['Проверить готовность','Запустить рекламу','Открыть продажи'],decoy:'Снизить цену заранее'},
  {icon:'💬',title:'Сложные переговоры',text:'Выстрой разговор так, чтобы довести переговоры до сделки.',game:'sequence',reward:390_000,steps:['Выслушать условия','Предложить решение','Закрепить договорённость'],decoy:'Сразу отказаться'},

  {icon:'📡',title:'Сигнал от команды',text:'Запомни показанную последовательность и повтори её.',game:'memory',reward:360_000,memory:4},
  {icon:'🧠',title:'Код подтверждения',text:'Запомни короткий сигнал и нажми кнопки в том же порядке.',game:'memory',reward:390_000,memory:5},

  {icon:'🗺️',title:'Новый маршрут',text:'Зажми точку 1 и проведи линию через остальные точки по порядку.',game:'route',reward:370_000},
  {icon:'🚚',title:'Маршрут доставки',text:'Не отпуская кнопку, проведи маршрут от 1 до последней точки.',game:'route',reward:400_000}
];

export function bindCorporationMapActivities(state){
  let active=null,miniTimer=null,miniTimeouts=[];
  const rand=(a,b)=>a+Math.random()*(b-a),screen=()=>document.querySelector('#corporation-screen');
  const campaignRunning=()=>state.stage==='corporation'&&Boolean(state.corporationEuropeCampaign);
  const EUROPE_SPOTS=[[39.8,34.5],[42.2,35.5],[44.1,37.2],[40.8,39.4],[43.1,40.5],[45.0,38.8],[41.4,37.1]];
  const GAME_TYPES=['timing','targets','sequence','memory','route'];

  const style=document.createElement('style');style.textContent=`
    .corp-map-activity{position:absolute;z-index:15;transform:translate(-50%,-50%);width:46px;height:46px;min-width:46px;padding:0;border-radius:50%;font-size:20px;background:#153d5d;border:2px solid #6fc4ff;box-shadow:0 0 0 7px rgba(76,176,244,.10),0 0 28px rgba(76,176,244,.55);animation:corpActivityPulse 1.4s ease-in-out infinite;cursor:pointer}.corp-map-activity:after{content:'!';position:absolute;right:-5px;top:-7px;display:grid;place-items:center;width:19px;height:19px;border-radius:50%;font-size:11px;font-weight:900;background:#ffc45e;color:#14202b;border:2px solid #071321}.corp-map-activity:hover{transform:translate(-50%,-50%) scale(1.08)}
    .corp-map-activity-card{position:absolute;z-index:24;left:20px;bottom:72px;width:min(430px,calc(100% - 40px));padding:19px;border:1px solid rgba(111,196,255,.32);border-radius:18px;background:rgba(6,20,34,.97);box-shadow:0 18px 45px rgba(0,0,0,.48);backdrop-filter:blur(12px)}.corp-map-activity-card h3{margin:0 0 7px;font-size:19px}.corp-map-activity-card p{margin:0 0 14px;color:#9eb2c5;font-size:13px;line-height:1.5}.corp-map-activity-hint{position:absolute;z-index:8;left:24px;bottom:25px;padding:8px 11px;border-radius:11px;background:rgba(5,18,31,.8);border:1px solid rgba(111,196,255,.16);color:#88a7bf;font-size:11px;pointer-events:none}
    .corp-mini-timing{position:relative;height:30px;margin:17px 0;border-radius:15px;background:#172b3c;overflow:hidden;border:1px solid rgba(255,255,255,.06)}.corp-mini-zone-good{position:absolute;top:0;bottom:0;background:rgba(225,185,80,.25);border-left:1px solid rgba(245,205,97,.6);border-right:1px solid rgba(245,205,97,.6)}.corp-mini-zone-perfect{position:absolute;top:0;bottom:0;background:rgba(97,208,140,.62);border-left:1px solid #78e5a0;border-right:1px solid #78e5a0;box-shadow:0 0 16px rgba(84,220,135,.25)}.corp-mini-runner{position:absolute;top:3px;bottom:3px;width:6px;border-radius:5px;background:#fff;box-shadow:0 0 10px #fff}.corp-mini-legend{display:flex;gap:14px;margin-top:-7px;margin-bottom:12px;color:#91a9bd;font-size:11px}.corp-mini-legend span:before{content:'';display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px}.corp-mini-legend .perfect:before{background:#63cf89}.corp-mini-legend .good:before{background:#d4ad4f}.corp-mini-button{width:100%;padding:11px;font-weight:900}.corp-mini-arena{position:relative;height:160px;margin-top:8px;border-radius:13px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);overflow:hidden}.corp-mini-target{position:absolute;width:36px;height:36px;min-width:36px;padding:0;border-radius:50%;background:#16558a;border:2px solid #7bc8ff;box-shadow:0 0 14px rgba(75,171,244,.55);font-size:15px}.corp-mini-status{display:flex;justify-content:space-between;margin-top:9px;color:#9eb2c5;font-size:11px}
    .corp-sequence-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:13px 0}.corp-sequence-slot{min-height:62px;padding:8px;border:1px dashed rgba(118,180,224,.35);border-radius:12px;background:rgba(255,255,255,.025);display:flex;align-items:center;justify-content:center;text-align:center;color:#6f8aa0;font-size:12px;transition:.15s}.corp-sequence-slot.over{border-color:#6fc4ff;background:rgba(75,162,222,.10)}.corp-sequence-slot.filled{border-style:solid;color:#eaf5ff;background:rgba(51,112,157,.16)}.corp-sequence-pool{display:flex;flex-wrap:wrap;gap:8px}.corp-sequence-chip{flex:1 1 calc(50% - 8px);min-width:150px;padding:10px 12px;border-radius:11px;background:#132f48;border:1px solid rgba(111,196,255,.22);color:#edf6ff;cursor:grab;text-align:left;touch-action:none;user-select:none}.corp-sequence-chip:active{cursor:grabbing}.corp-sequence-chip.used{opacity:.35;pointer-events:none}.corp-sequence-ghost{position:fixed;z-index:9999;pointer-events:none;margin:0;transform:translate(-50%,-50%) scale(1.03);min-width:150px;max-width:220px;padding:10px 12px;border-radius:11px;background:#1b4263;border:1px solid #6fc4ff;color:#edf6ff;box-shadow:0 12px 30px rgba(0,0,0,.45);opacity:.96}.corp-sequence-actions{display:flex;gap:8px;margin-top:12px}.corp-sequence-actions button{flex:1;padding:10px}
    .corp-memory-board{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}.corp-memory-key{height:72px;border-radius:14px;font-size:28px;background:#102b42;border:1px solid rgba(111,196,255,.24);transition:.12s}.corp-memory-key.show{transform:scale(1.04);background:#226a9e;border-color:#9bd7ff;box-shadow:0 0 22px rgba(98,194,255,.42)}.corp-memory-key:disabled{opacity:.7}.corp-memory-caption{text-align:center;margin:10px 0 0;color:#91a9bd;font-size:12px}
    .corp-route-arena{position:relative;height:205px;margin-top:12px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);overflow:hidden;touch-action:none;user-select:none}.corp-route-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.corp-route-line{fill:none;stroke:#6fc4ff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px rgba(111,196,255,.5))}.corp-route-point{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#112e47;border:2px solid #75c8ff;font-weight:900;z-index:2;pointer-events:none}.corp-route-point.done{background:#236b48;border-color:#7ce2a3}.corp-route-point.next{box-shadow:0 0 0 6px rgba(111,196,255,.10),0 0 18px rgba(111,196,255,.55)}.corp-route-help{text-align:center;margin-top:9px;color:#91a9bd;font-size:11px}.corp-mini-result{text-align:center;padding:10px 0}.corp-mini-result b{display:block;font-size:21px;margin-bottom:5px}.corp-mini-result.perfect b{color:#70db95}.corp-mini-result.good b{color:#ffd36e}.corp-mini-result.bad b{color:#ff8585}
    #corp-campaign-map-slot:empty{display:none}
    @media(max-width:820px){#corp-campaign-map-slot .corp-map-activity{position:relative;left:auto!important;top:auto!important;transform:none;width:100%;height:auto;min-height:44px;padding:8px 12px;border-radius:12px;text-align:left;font-size:13px;animation:none;box-shadow:none}.corp-map-activity-card{max-height:calc(100% - 24px);overflow:auto;bottom:12px!important}.corp-map-activity-hint{display:none}}
    @keyframes corpActivityPulse{0%,100%{box-shadow:0 0 0 5px rgba(76,176,244,.08),0 0 20px rgba(76,176,244,.4)}50%{box-shadow:0 0 0 11px rgba(76,176,244,.02),0 0 34px rgba(76,176,244,.7)}}
  `;document.head.appendChild(style);

  function stopMini(){if(miniTimer){clearInterval(miniTimer);miniTimer=null;}miniTimeouts.forEach(clearTimeout);miniTimeouts=[];}
  function later(fn,ms){const id=setTimeout(fn,ms);miniTimeouts.push(id);return id;}
  function clear(){stopMini();document.querySelector('.corp-sequence-ghost')?.remove();screen()?.querySelectorAll('.corp-map-activity,.corp-map-activity-card,.corp-map-activity-hint').forEach(x=>x.remove());active=null;}
  function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
  function ensureHint(){const root=screen()?.querySelector('.corp-world');if(!root||root.querySelector('.corp-map-activity-hint'))return;const hint=document.createElement('div');hint.className='corp-map-activity-hint';hint.textContent='Во время кампании следи за заданиями внутри активного региона';root.appendChild(hint);}
  function spawn(){
    const root=screen()?.querySelector('.corp-world');if(!root||active)return;
    const campaign=state.corporationEuropeCampaign;
    if(!campaign.mapActivity){
      if(campaign.elapsedMs<campaign.mapNextAtMs)return;
      const gameBag=campaign.mapGameBag.length?[...campaign.mapGameBag]:shuffle([...GAME_TYPES]);
      const game=gameBag.pop();let pool=ACTIVITIES.map((activity,id)=>({activity,id})).filter(x=>x.activity.game===game&&x.id!==campaign.mapLastId);
      if(!pool.length)pool=ACTIVITIES.map((activity,id)=>({activity,id})).filter(x=>x.activity.game===game);
      const picked=pool[Math.floor(Math.random()*pool.length)];if(!picked||!state.spawnEuropeMapActivity(picked.id,Math.floor(Math.random()*EUROPE_SPOTS.length),gameBag))return;
    }
    const saved=state.corporationEuropeCampaign.mapActivity,activity=ACTIVITIES[saved.id],spot=EUROPE_SPOTS[saved.spot],button=document.createElement('button');button.className='corp-map-activity';button.style.left=`${spot[0]}%`;button.style.top=`${spot[1]}%`;button.title=activity.title;active={activity,button,sequence:saved.sequence};attachMarker();button.addEventListener('click',openGame);
  }
  function attachMarker(){
    if(!active)return;
    const root=screen()?.querySelector('.corp-world'),slot=screen()?.querySelector('#corp-campaign-map-slot');
    const inline=window.innerWidth<=820 && slot;
    const parent=inline?slot:root;
    if(!parent)return;
    if(active.button.parentElement!==parent)parent.appendChild(active.button);
    const mode=inline?'inline':'map';
    if(active.button.dataset.presentation!==mode){
      active.button.innerHTML=corpIcon(active.activity.icon);
      if(inline)active.button.append(document.createTextNode(' Задание: '+active.activity.title));
      active.button.setAttribute('aria-label','Задание: '+active.activity.title);
      active.button.dataset.presentation=mode;
    }
  }
  function cardBase(){screen()?.querySelector('.corp-map-activity-card')?.remove();const card=document.createElement('div');card.className='corp-map-activity-card';screen()?.querySelector('.corp-world')?.appendChild(card);return card;}
  function openGame(){if(!active)return;active.button.style.display='none';const game=active.activity.game;if(game==='timing')timingGame();else if(game==='targets')targetsGame();else if(game==='sequence')sequenceGame();else if(game==='memory')memoryGame();else routeGame();}

  function timingGame(){
    const card=cardBase(),a=active.activity,good=a.good||[34,66],perfect=a.perfect||[45,55],speedRange=a.speed||[1.8,3.1];card.innerHTML=`<h3>${corpIcon(a.icon)} ${a.title}</h3><p>${a.text}</p><div class="corp-mini-timing"><i class="corp-mini-zone-good" style="left:${good[0]}%;width:${good[1]-good[0]}%"></i><i class="corp-mini-zone-perfect" style="left:${perfect[0]}%;width:${perfect[1]-perfect[0]}%"></i><i class="corp-mini-runner"></i></div><div class="corp-mini-legend"><span class="perfect">Идеально</span><span class="good">Хорошо</span></div><button class="corp-mini-button">Остановить</button>`;
    const runner=card.querySelector('.corp-mini-runner'),stopButton=card.querySelector('.corp-mini-button');let pos=0,dir=1,speed=rand(...speedRange),ticks=0,stopped=false;
    miniTimer=setInterval(()=>{ticks++;if(ticks%28===0)speed=rand(...speedRange);pos+=dir*speed;if(pos>=98){pos=98;dir=-1}if(pos<=0){pos=0;dir=1}runner.style.left=`${pos}%`;},25);
    const stopNow=e=>{e.preventDefault();if(stopped)return;stopped=true;stopMini();if(pos>=perfect[0]&&pos<=perfect[1])finish('perfect',a.reward,'Идеальное попадание.');else if(pos>=good[0]&&pos<=good[1])finish('good',Math.round(a.reward*.6),'Хороший момент.');else finish('bad',Math.round(a.reward*.2),'Момент выбран неудачно, но часть результата сохранена.');};
    stopButton.addEventListener('pointerdown',stopNow);
  }

  function targetsGame(){const card=cardBase(),a=active.activity,total=a.targets||4,duration=a.time||8;card.innerHTML=`<h3>${corpIcon(a.icon)} ${a.title}</h3><p>${a.text}</p><div class="corp-mini-arena"></div><div class="corp-mini-status"><span>Найдено: <b>0/${total}</b></span><span>Время: <b>${duration}</b> сек</span></div>`;const arena=card.querySelector('.corp-mini-arena'),foundEl=card.querySelector('.corp-mini-status span:first-child b'),timeEl=card.querySelector('.corp-mini-status span:last-child b');let found=0,left=duration;function target(){arena.innerHTML='';const b=document.createElement('button');b.className='corp-mini-target';b.textContent='●';b.style.left=`${rand(5,84)}%`;b.style.top=`${rand(8,70)}%`;arena.appendChild(b);b.addEventListener('click',()=>{found++;foundEl.textContent=`${found}/${total}`;if(found>=total){stopMini();finish('perfect',a.reward,'Все точки собраны вовремя.');}else target();});}target();miniTimer=setInterval(()=>{left--;timeEl.textContent=left;if(left<=0){stopMini();const ratio=found/total;finish(ratio>=.7?'good':'bad',Math.round(a.reward*ratio*.6),`Успели собрать ${found} из ${total} точек.`);}},1000);}

  function sequenceGame(){
    const card=cardBase(),a=active.activity,options=[...a.steps,a.decoy].sort(()=>Math.random()-.5);let placed=[null,null,null],suppressClick=false;
    card.innerHTML=`<h3>${corpIcon(a.icon)} ${a.title}</h3><p>${a.text}</p><div class="corp-sequence-slots">${[0,1,2].map(i=>`<div class="corp-sequence-slot" data-slot="${i}">${i+1}</div>`).join('')}</div><div class="corp-sequence-pool">${options.map((x,i)=>`<button class="corp-sequence-chip" data-choice="${i}" data-value="${x}">${x}</button>`).join('')}</div><div class="corp-sequence-actions"><button data-seq-reset>Очистить</button><button data-seq-check disabled>Проверить</button></div>`;
    const slots=[...card.querySelectorAll('.corp-sequence-slot')],chips=[...card.querySelectorAll('.corp-sequence-chip')],check=card.querySelector('[data-seq-check]');
    function render(){slots.forEach((s,i)=>{s.textContent=placed[i]||String(i+1);s.classList.toggle('filled',Boolean(placed[i]));});chips.forEach(c=>c.classList.toggle('used',placed.includes(c.dataset.value)));check.disabled=placed.some(x=>!x);}
    function place(value,index){const old=placed.indexOf(value);if(old>=0)placed[old]=null;placed[index]=value;render();}
    chips.forEach(c=>{
      c.addEventListener('pointerdown',e=>{
        if(c.classList.contains('used'))return;e.preventDefault();const value=c.dataset.value,startX=e.clientX,startY=e.clientY;let moved=false,ghost=null;
        const move=ev=>{const distance=Math.hypot(ev.clientX-startX,ev.clientY-startY);if(!moved&&distance>5){moved=true;suppressClick=true;ghost=document.createElement('div');ghost.className='corp-sequence-ghost';ghost.textContent=value;document.body.appendChild(ghost);}if(!moved)return;ghost.style.left=`${ev.clientX}px`;ghost.style.top=`${ev.clientY}px`;slots.forEach(s=>s.classList.remove('over'));const under=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.corp-sequence-slot');if(under&&card.contains(under))under.classList.add('over');};
        const up=ev=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);slots.forEach(s=>s.classList.remove('over'));if(moved){const under=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.corp-sequence-slot');if(under&&card.contains(under))place(value,Number(under.dataset.slot));ghost?.remove();setTimeout(()=>{suppressClick=false;},0);}};
        document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
      });
      c.addEventListener('click',()=>{if(suppressClick)return;const empty=placed.findIndex(x=>!x);if(empty>=0)place(c.dataset.value,empty);});
    });
    slots.forEach(s=>s.addEventListener('click',()=>{const i=Number(s.dataset.slot);if(placed[i]){placed[i]=null;render();}}));
    card.querySelector('[data-seq-reset]').addEventListener('click',()=>{placed=[null,null,null];render();});
    check.addEventListener('click',()=>{let correct=0;placed.forEach((x,i)=>{if(x===a.steps[i])correct++;});if(correct===3)finish('perfect',a.reward,'Последовательность собрана идеально.');else if(correct===2)finish('good',Math.round(a.reward*.6),'Почти правильно: два шага стоят на своих местах.');else finish('bad',Math.round(a.reward*.2),'Последовательность собрана неудачно.');});
    render();
  }

  function memoryGame(){
    const card=cardBase(),a=active.activity,length=a.memory||4,symbols=['●','▲','■','◆'],pattern=Array.from({length},()=>Math.floor(Math.random()*4));let input=[],ready=false;
    card.innerHTML=`<h3>${corpIcon(a.icon)} ${a.title}</h3><p>${a.text}</p><div class="corp-memory-board">${symbols.map((s,i)=>`<button class="corp-memory-key" data-memory="${i}" disabled>${s}</button>`).join('')}</div><div class="corp-memory-caption">Смотри внимательно…</div>`;
    const keys=[...card.querySelectorAll('.corp-memory-key')],caption=card.querySelector('.corp-memory-caption');
    pattern.forEach((value,i)=>{later(()=>keys[value]?.classList.add('show'),500+i*650);later(()=>keys[value]?.classList.remove('show'),850+i*650);});
    later(()=>{ready=true;keys.forEach(k=>k.disabled=false);caption.textContent=`Повтори сигнал · 0/${length}`;},500+length*650);
    keys.forEach(k=>k.addEventListener('pointerdown',e=>{e.preventDefault();if(!ready)return;const value=Number(k.dataset.memory);k.classList.add('show');later(()=>k.classList.remove('show'),140);const index=input.length;if(value!==pattern[index]){ready=false;keys.forEach(x=>x.disabled=true);const correct=input.length;finish(correct>=length-1?'good':'bad',Math.round(a.reward*(correct>=length-1?.6:.2)),`Верно повторено ${correct} из ${length} сигналов.`);return;}input.push(value);caption.textContent=`Повтори сигнал · ${input.length}/${length}`;if(input.length===length){ready=false;finish('perfect',a.reward,'Сигнал повторён без ошибок.');}}));
  }

  function routeGame(){
    const card=cardBase(),a=active.activity,count=Math.floor(rand(5,8));
    const templates=[
      [[10,72],[24,24],[41,68],[57,19],[70,73],[85,34],[92,68]],
      [[11,30],[25,72],[39,20],[53,66],[68,27],[82,76],[91,39]],
      [[9,66],[22,31],[37,77],[51,27],[65,63],[79,18],[92,58]],
      [[12,22],[27,68],[43,34],[56,78],[70,29],[84,66],[92,25]]
    ];
    let points=templates[Math.floor(Math.random()*templates.length)].slice(0,count).map(p=>[...p]);
    if(Math.random()>.5)points=points.map(([x,y])=>[100-x,y]);
    if(Math.random()>.5)points=points.map(([x,y])=>[x,100-y]);
    let reached=0,drawing=false,current=null;
    card.innerHTML=`<h3>${corpIcon(a.icon)} ${a.title}</h3><p>${a.text}</p><div class="corp-route-arena"><svg class="corp-route-svg"><polyline class="corp-route-line" points=""></polyline></svg>${points.map(([x,y],i)=>`<span class="corp-route-point ${i===0?'next':''}" data-route="${i}" style="left:${x}%;top:${y}%">${i+1}</span>`).join('')}</div><div class="corp-route-help">Зажми 1 и веди курсор через 2 → ${count}. Не отпускай линию.</div>`;
    const arena=card.querySelector('.corp-route-arena'),line=card.querySelector('.corp-route-line'),dots=[...card.querySelectorAll('.corp-route-point')];
    const local=ev=>{const r=arena.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top,r];};
    const redraw=(mouse=null)=>{const r=arena.getBoundingClientRect(),coords=[];for(let i=0;i<reached;i++)coords.push(`${points[i][0]/100*r.width},${points[i][1]/100*r.height}`);if(mouse&&drawing)coords.push(`${mouse[0]},${mouse[1]}`);line.setAttribute('points',coords.join(' '));dots.forEach((d,i)=>{d.classList.toggle('done',i<reached);d.classList.toggle('next',i===reached);});};
    const move=ev=>{if(!drawing)return;ev.preventDefault();const [x,y,r]=local(ev);current=[x,y];const next=points[reached];if(next){const px=next[0]/100*r.width,py=next[1]/100*r.height;if(Math.hypot(x-px,y-py)<=20){reached++;if(reached>=count){drawing=false;cleanup();redraw();finish('perfect',a.reward,'Маршрут проведён точно по всем точкам.');return;}}}redraw(current);};
    const end=()=>{if(!drawing)return;drawing=false;cleanup();redraw();if(reached>=count)return;const ratio=reached/count;finish(ratio>=.6?'good':'bad',Math.round(a.reward*(ratio>=.6?.6:.2)),`Пройдено ${reached} из ${count} точек маршрута.`);};
    const cleanup=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',end);document.removeEventListener('pointercancel',end);};
    arena.addEventListener('pointerdown',ev=>{if(drawing||reached>0)return;const [x,y,r]=local(ev),first=points[0],px=first[0]/100*r.width,py=first[1]/100*r.height;if(Math.hypot(x-px,y-py)>24)return;ev.preventDefault();drawing=true;reached=1;redraw([x,y]);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);});
  }

  function finish(level,reward,note){stopMini();document.querySelector('.corp-sequence-ghost')?.remove();if(!active)return;if(!state.completeEuropeMapActivity(active.sequence,reward,rand(8000,14000))){clear();return;}const card=screen()?.querySelector('.corp-map-activity-card');const title=level==='perfect'?corpIcon('check')+' Идеально':level==='good'?corpIcon('check')+' Хорошо':corpIcon('clock')+' Неудачно';if(card)card.innerHTML=`<div class="corp-mini-result ${level}"><b>${title}</b><p>${note}</p><strong>+${Math.round(reward).toLocaleString('ru-RU')} ₽</strong></div>`;active.button.remove();active=null;setTimeout(()=>card?.remove(),1500);}

  function tick(){if(!campaignRunning()){if(active||screen()?.querySelector('.corp-map-activity-card,.corp-map-activity-hint'))clear();return;}if(document.hidden)return;ensureHint();if(active)attachMarker();else spawn();}
  setInterval(tick,500);window.addEventListener('corporation-campaign-state-changed',()=>{if(!campaignRunning())clear();});window.addEventListener('stage-change',()=>{if(!campaignRunning())clear();});
}
