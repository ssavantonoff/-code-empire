const ACTIVITIES=[
  {icon:'🚚',title:'Срочная поставка',text:'Поймай момент, когда бегунок окажется как можно ближе к центру зоны.',game:'timing',reward:320_000},
  {icon:'📣',title:'Рекламная волна',text:'Быстро нажми на все рекламные точки, пока не вышло время.',game:'targets',reward:300_000},
  {icon:'🛠️',title:'Проблема у клиента',text:'Собери правильную последовательность действий в пустых ячейках.',game:'sequence',reward:340_000,steps:['Проверить проблему','Исправить ошибку','Сообщить клиенту'],decoy:'Перезапустить всё'},
  {icon:'📦',title:'Срочный заказ',text:'Останови бегунок как можно точнее в центре зоны.',game:'timing',reward:280_000},
  {icon:'📱',title:'Всплеск интереса',text:'Собери появляющиеся точки внимания, пока интерес не исчез.',game:'targets',reward:260_000},
  {icon:'🤝',title:'Важный клиент',text:'Перетащи действия снизу в правильном порядке.',game:'sequence',reward:360_000,steps:['Уточнить запрос','Подготовить предложение','Подтвердить сделку'],decoy:'Сразу дать скидку'}
];

export function bindCorporationMapActivities(state){
  let active=null,nextAt=0,lastId=-1,miniTimer=null;
  const rand=(a,b)=>a+Math.random()*(b-a),screen=()=>document.querySelector('#corporation-screen');
  const campaignRunning=()=>state.stage==='corporation'&&Boolean(screen()?.querySelector('.corp-campaign-progress'));
  const EUROPE_SPOTS=[[39.8,34.5],[42.2,35.5],[44.1,37.2],[40.8,39.4],[43.1,40.5],[45.0,38.8],[41.4,37.1]];

  const style=document.createElement('style');style.textContent=`
    .corp-map-activity{position:absolute;z-index:15;transform:translate(-50%,-50%);width:46px;height:46px;min-width:46px;padding:0;border-radius:50%;font-size:20px;background:#153d5d;border:2px solid #6fc4ff;box-shadow:0 0 0 7px rgba(76,176,244,.10),0 0 28px rgba(76,176,244,.55);animation:corpActivityPulse 1.4s ease-in-out infinite;cursor:pointer}.corp-map-activity:after{content:'!';position:absolute;right:-5px;top:-7px;display:grid;place-items:center;width:19px;height:19px;border-radius:50%;font-size:11px;font-weight:900;background:#ffc45e;color:#14202b;border:2px solid #071321}.corp-map-activity:hover{transform:translate(-50%,-50%) scale(1.08)}
    .corp-map-activity-card{position:absolute;z-index:24;left:20px;bottom:72px;width:min(430px,calc(100% - 40px));padding:19px;border:1px solid rgba(111,196,255,.32);border-radius:18px;background:rgba(6,20,34,.97);box-shadow:0 18px 45px rgba(0,0,0,.48);backdrop-filter:blur(12px)}.corp-map-activity-card h3{margin:0 0 7px;font-size:19px}.corp-map-activity-card p{margin:0 0 14px;color:#9eb2c5;font-size:13px;line-height:1.5}.corp-map-activity-hint{position:absolute;z-index:8;left:24px;bottom:25px;padding:8px 11px;border-radius:11px;background:rgba(5,18,31,.8);border:1px solid rgba(111,196,255,.16);color:#88a7bf;font-size:11px;pointer-events:none}
    .corp-mini-timing{position:relative;height:30px;margin:17px 0;border-radius:15px;background:#172b3c;overflow:hidden;border:1px solid rgba(255,255,255,.06)}.corp-mini-zone-good{position:absolute;left:34%;width:32%;top:0;bottom:0;background:rgba(225,185,80,.25);border-left:1px solid rgba(245,205,97,.6);border-right:1px solid rgba(245,205,97,.6)}.corp-mini-zone-perfect{position:absolute;left:45%;width:10%;top:0;bottom:0;background:rgba(97,208,140,.62);border-left:1px solid #78e5a0;border-right:1px solid #78e5a0;box-shadow:0 0 16px rgba(84,220,135,.25)}.corp-mini-runner{position:absolute;top:3px;bottom:3px;width:6px;border-radius:5px;background:#fff;box-shadow:0 0 10px #fff}.corp-mini-legend{display:flex;gap:14px;margin-top:-7px;margin-bottom:12px;color:#91a9bd;font-size:11px}.corp-mini-legend span:before{content:'';display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px}.corp-mini-legend .perfect:before{background:#63cf89}.corp-mini-legend .good:before{background:#d4ad4f}.corp-mini-button{width:100%;padding:11px;font-weight:900}.corp-mini-arena{position:relative;height:160px;margin-top:8px;border-radius:13px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);overflow:hidden}.corp-mini-target{position:absolute;width:36px;height:36px;min-width:36px;padding:0;border-radius:50%;background:#16558a;border:2px solid #7bc8ff;box-shadow:0 0 14px rgba(75,171,244,.55);font-size:15px}.corp-mini-status{display:flex;justify-content:space-between;margin-top:9px;color:#9eb2c5;font-size:11px}
    .corp-sequence-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:13px 0}.corp-sequence-slot{min-height:62px;padding:8px;border:1px dashed rgba(118,180,224,.35);border-radius:12px;background:rgba(255,255,255,.025);display:flex;align-items:center;justify-content:center;text-align:center;color:#6f8aa0;font-size:12px;transition:.15s}.corp-sequence-slot.over{border-color:#6fc4ff;background:rgba(75,162,222,.10)}.corp-sequence-slot.filled{border-style:solid;color:#eaf5ff;background:rgba(51,112,157,.16)}.corp-sequence-pool{display:flex;flex-wrap:wrap;gap:8px}.corp-sequence-chip{flex:1 1 calc(50% - 8px);min-width:150px;padding:10px 12px;border-radius:11px;background:#132f48;border:1px solid rgba(111,196,255,.22);color:#edf6ff;cursor:grab;text-align:left}.corp-sequence-chip:active{cursor:grabbing}.corp-sequence-chip.used{opacity:.35;pointer-events:none}.corp-sequence-actions{display:flex;gap:8px;margin-top:12px}.corp-sequence-actions button{flex:1;padding:10px}.corp-mini-result{text-align:center;padding:10px 0}.corp-mini-result b{display:block;font-size:21px;margin-bottom:5px}.corp-mini-result.perfect b{color:#70db95}.corp-mini-result.good b{color:#ffd36e}.corp-mini-result.bad b{color:#ff8585}
    @keyframes corpActivityPulse{0%,100%{box-shadow:0 0 0 5px rgba(76,176,244,.08),0 0 20px rgba(76,176,244,.4)}50%{box-shadow:0 0 0 11px rgba(76,176,244,.02),0 0 34px rgba(76,176,244,.7)}}
  `;document.head.appendChild(style);

  function stopMini(){if(miniTimer){clearInterval(miniTimer);miniTimer=null;}}
  function clear(){stopMini();screen()?.querySelectorAll('.corp-map-activity,.corp-map-activity-card,.corp-map-activity-hint').forEach(x=>x.remove());active=null;}
  function schedule(){nextAt=performance.now()+rand(8_000,14_000);}
  function ensureHint(){const root=screen()?.querySelector('.corp-world');if(!root||root.querySelector('.corp-map-activity-hint'))return;const hint=document.createElement('div');hint.className='corp-map-activity-hint';hint.textContent='Во время кампании следи за заданиями внутри активного региона';root.appendChild(hint);}
  function spawn(){const root=screen()?.querySelector('.corp-world');if(!root||active)return;let id=Math.floor(Math.random()*ACTIVITIES.length);if(id===lastId)id=(id+1+Math.floor(Math.random()*(ACTIVITIES.length-1)))%ACTIVITIES.length;lastId=id;const activity=ACTIVITIES[id],spot=EUROPE_SPOTS[Math.floor(Math.random()*EUROPE_SPOTS.length)],button=document.createElement('button');button.className='corp-map-activity';button.style.left=`${spot[0]}%`;button.style.top=`${spot[1]}%`;button.textContent=activity.icon;button.title=activity.title;root.appendChild(button);active={activity,button};button.addEventListener('click',openGame);}
  function cardBase(){screen()?.querySelector('.corp-map-activity-card')?.remove();const card=document.createElement('div');card.className='corp-map-activity-card';screen()?.querySelector('.corp-world')?.appendChild(card);return card;}
  function openGame(){if(!active)return;active.button.style.display='none';if(active.activity.game==='timing')timingGame();else if(active.activity.game==='targets')targetsGame();else sequenceGame();}

  function timingGame(){
    const card=cardBase(),a=active.activity;card.innerHTML=`<h3>${a.icon} ${a.title}</h3><p>${a.text}</p><div class="corp-mini-timing"><i class="corp-mini-zone-good"></i><i class="corp-mini-zone-perfect"></i><i class="corp-mini-runner"></i></div><div class="corp-mini-legend"><span class="perfect">Идеально</span><span class="good">Хорошо</span></div><button class="corp-mini-button">Остановить</button>`;
    const runner=card.querySelector('.corp-mini-runner');let pos=0,dir=1,speed=rand(1.8,3.1),ticks=0;
    miniTimer=setInterval(()=>{ticks++;if(ticks%28===0)speed=rand(1.8,3.1);pos+=dir*speed;if(pos>=98){pos=98;dir=-1}if(pos<=0){pos=0;dir=1}runner.style.left=`${pos}%`;},25);
    card.querySelector('.corp-mini-button').addEventListener('click',()=>{stopMini();if(pos>=45&&pos<=55)finish('perfect',a.reward,'Идеальное попадание.');else if(pos>=34&&pos<=66)finish('good',Math.round(a.reward*.6),'Хороший момент.');else finish('bad',Math.round(a.reward*.2),'Момент выбран неудачно, но часть результата сохранена.');});
  }

  function targetsGame(){const card=cardBase(),a=active.activity;card.innerHTML=`<h3>${a.icon} ${a.title}</h3><p>${a.text}</p><div class="corp-mini-arena"></div><div class="corp-mini-status"><span>Найдено: <b>0/4</b></span><span>Время: <b>8</b> сек</span></div>`;const arena=card.querySelector('.corp-mini-arena'),foundEl=card.querySelector('.corp-mini-status span:first-child b'),timeEl=card.querySelector('.corp-mini-status span:last-child b');let found=0,left=8;function target(){arena.innerHTML='';const b=document.createElement('button');b.className='corp-mini-target';b.textContent='●';b.style.left=`${rand(5,84)}%`;b.style.top=`${rand(8,70)}%`;arena.appendChild(b);b.addEventListener('click',()=>{found++;foundEl.textContent=`${found}/4`;if(found>=4){stopMini();finish('perfect',a.reward,'Все точки собраны вовремя.');}else target();});}target();miniTimer=setInterval(()=>{left--;timeEl.textContent=left;if(left<=0){stopMini();const ratio=found/4;finish(ratio>=.75?'good':'bad',Math.round(a.reward*ratio*.6),`Успели собрать ${found} из 4 точек.`);}},1000);}

  function sequenceGame(){
    const card=cardBase(),a=active.activity,options=[...a.steps,a.decoy].sort(()=>Math.random()-.5);let placed=[null,null,null],dragged=null;
    card.innerHTML=`<h3>${a.icon} ${a.title}</h3><p>${a.text}</p><div class="corp-sequence-slots">${[0,1,2].map(i=>`<div class="corp-sequence-slot" data-slot="${i}">${i+1}</div>`).join('')}</div><div class="corp-sequence-pool">${options.map((x,i)=>`<button class="corp-sequence-chip" draggable="true" data-choice="${i}" data-value="${x}">${x}</button>`).join('')}</div><div class="corp-sequence-actions"><button data-seq-reset>Очистить</button><button data-seq-check disabled>Проверить</button></div>`;
    const slots=[...card.querySelectorAll('.corp-sequence-slot')],chips=[...card.querySelectorAll('.corp-sequence-chip')],check=card.querySelector('[data-seq-check]');
    function render(){slots.forEach((s,i)=>{s.textContent=placed[i]||String(i+1);s.classList.toggle('filled',Boolean(placed[i]));});chips.forEach(c=>c.classList.toggle('used',placed.includes(c.dataset.value)));check.disabled=placed.some(x=>!x);}
    function place(value,index){const old=placed.indexOf(value);if(old>=0)placed[old]=null;placed[index]=value;render();}
    chips.forEach(c=>{
      c.addEventListener('dragstart',()=>{dragged=c.dataset.value;});
      c.addEventListener('dragend',()=>{dragged=null;slots.forEach(s=>s.classList.remove('over'));});
      c.addEventListener('click',()=>{const empty=placed.findIndex(x=>!x);if(empty>=0)place(c.dataset.value,empty);});
    });
    slots.forEach(s=>{
      s.addEventListener('dragover',e=>{e.preventDefault();s.classList.add('over');});
      s.addEventListener('dragleave',()=>s.classList.remove('over'));
      s.addEventListener('drop',e=>{e.preventDefault();s.classList.remove('over');if(dragged)place(dragged,Number(s.dataset.slot));});
      s.addEventListener('click',()=>{const i=Number(s.dataset.slot);if(placed[i]){placed[i]=null;render();}});
    });
    card.querySelector('[data-seq-reset]').addEventListener('click',()=>{placed=[null,null,null];render();});
    check.addEventListener('click',()=>{let correct=0;placed.forEach((x,i)=>{if(x===a.steps[i])correct++;});if(correct===3)finish('perfect',a.reward,'Последовательность собрана идеально.');else if(correct===2)finish('good',Math.round(a.reward*.6),'Почти правильно: два шага стоят на своих местах.');else finish('bad',Math.round(a.reward*.2),'Последовательность собрана неудачно.');});
    render();
  }

  function finish(level,reward,note){stopMini();if(!active)return;if(reward>0){state.money+=reward;state.emitChange();}const card=screen()?.querySelector('.corp-map-activity-card');const title=level==='perfect'?'✓ Идеально':level==='good'?'✓ Хорошо':'◔ Неудачно';if(card)card.innerHTML=`<div class="corp-mini-result ${level}"><b>${title}</b><p>${note}</p><strong>+${Math.round(reward).toLocaleString('ru-RU')} ₽</strong></div>`;active.button.remove();active=null;setTimeout(()=>card?.remove(),1500);schedule();}
  function tick(){if(!campaignRunning()){if(active||screen()?.querySelector('.corp-map-activity-card'))clear();nextAt=0;return;}ensureHint();if(!nextAt)schedule();if(!active&&performance.now()>=nextAt)spawn();}
  setInterval(tick,500);window.addEventListener('stage-change',e=>{if(e.detail!=='corporation'){clear();nextAt=0;}else schedule();});
}
