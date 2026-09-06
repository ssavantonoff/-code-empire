const ACTIVITIES=[
  {icon:'💼',title:'Срочный заказ',text:'Крупный клиент на домашнем рынке готов быстро заключить дополнительную сделку.',choices:[{label:'Принять заказ',money:350_000,note:'+350 000 ₽'},{label:'Пропустить',note:'Без изменений'}]},
  {icon:'📣',title:'Свободное рекламное место',text:'Появилось выгодное рекламное окно для Code Empire.',choices:[{label:'Купить · 250 000 ₽',cost:250_000,money:450_000,note:'+200 000 ₽ чистой выгоды'},{label:'Пропустить',note:'Без изменений'}]},
  {icon:'🤝',title:'Предложение партнёра',text:'Местный партнёр предлагает короткую совместную акцию.',choices:[{label:'Согласиться · 300 000 ₽',cost:300_000,money:550_000,note:'+250 000 ₽ чистой выгоды'},{label:'Отказаться',note:'Без изменений'}]},
  {icon:'⚡',title:'Быстрая возможность',text:'Команда заметила способ заработать на внезапном росте спроса.',choices:[{label:'Использовать',money:250_000,note:'+250 000 ₽'},{label:'Не отвлекаться',note:'Без изменений'}]},
  {icon:'🛠️',title:'Проблема у клиента',text:'Важному клиенту нужна срочная помощь. Быстрое решение укрепит отношения.',choices:[{label:'Помочь · 150 000 ₽',cost:150_000,money:300_000,note:'+150 000 ₽ чистой выгоды'},{label:'Не вмешиваться',note:'Без изменений'}]},
  {icon:'📦',title:'Дополнительная поставка',text:'Освободились мощности для небольшого дополнительного заказа.',choices:[{label:'Выполнить',money:300_000,note:'+300 000 ₽'},{label:'Пропустить',note:'Без изменений'}]}
];

export function bindCorporationMapActivities(state){
  let active=null,nextAt=0,lastId=-1,watchTimer=null;
  const rand=(a,b)=>a+Math.random()*(b-a);
  const screen=()=>document.querySelector('#corporation-screen');
  const campaignRunning=()=>state.stage==='corporation'&&Boolean(screen()?.querySelector('.corp-campaign-progress'));

  const style=document.createElement('style');
  style.textContent=`
    .corp-map-activity{position:absolute;z-index:15;transform:translate(-50%,-50%);width:48px;height:48px;min-width:48px;padding:0;border-radius:50%;font-size:21px;background:#153d5d;border:2px solid #6fc4ff;box-shadow:0 0 0 7px rgba(76,176,244,.10),0 0 28px rgba(76,176,244,.55);animation:corpActivityPulse 1.4s ease-in-out infinite;cursor:pointer}
    .corp-map-activity:after{content:'!';position:absolute;right:-5px;top:-7px;display:grid;place-items:center;width:19px;height:19px;border-radius:50%;font-size:11px;font-weight:900;background:#ffc45e;color:#14202b;border:2px solid #071321}
    .corp-map-activity:hover{transform:translate(-50%,-50%) scale(1.08)}
    .corp-map-activity-card{position:absolute;z-index:19;left:20px;bottom:78px;width:min(330px,calc(100% - 40px));padding:15px;border:1px solid rgba(111,196,255,.32);border-radius:16px;background:rgba(6,20,34,.96);box-shadow:0 18px 45px rgba(0,0,0,.48);backdrop-filter:blur(12px)}
    .corp-map-activity-card h3{margin:0 0 6px;font-size:17px}.corp-map-activity-card p{margin:0 0 12px;color:#9eb2c5;font-size:12px;line-height:1.45}.corp-map-activity-actions{display:grid;gap:7px}.corp-map-activity-actions button{width:100%;text-align:left;padding:10px 12px}.corp-map-activity-hint{position:absolute;z-index:8;left:24px;bottom:25px;padding:8px 11px;border-radius:11px;background:rgba(5,18,31,.8);border:1px solid rgba(111,196,255,.16);color:#88a7bf;font-size:11px;pointer-events:none}
    @keyframes corpActivityPulse{0%,100%{box-shadow:0 0 0 5px rgba(76,176,244,.08),0 0 20px rgba(76,176,244,.4)}50%{box-shadow:0 0 0 11px rgba(76,176,244,.02),0 0 34px rgba(76,176,244,.7)}}
  `;
  document.head.appendChild(style);

  function clear(){screen()?.querySelectorAll('.corp-map-activity,.corp-map-activity-card,.corp-map-activity-hint').forEach(x=>x.remove());active=null;}
  function schedule(){nextAt=performance.now()+rand(8_000,14_000);}
  function ensureHint(){const root=screen()?.querySelector('.corp-world');if(!root||root.querySelector('.corp-map-activity-hint'))return;const hint=document.createElement('div');hint.className='corp-map-activity-hint';hint.textContent='Во время кампании следи за светящимися точками на карте';root.appendChild(hint);}
  function spawn(){
    const root=screen()?.querySelector('.corp-world');if(!root||active)return;
    let id=Math.floor(Math.random()*ACTIVITIES.length);if(id===lastId)id=(id+1+Math.floor(Math.random()*(ACTIVITIES.length-1)))%ACTIVITIES.length;lastId=id;
    const activity=ACTIVITIES[id];
    const spots=[[52,52],[61,43],[48,66],[68,58],[35,61],[62,72]];const spot=spots[Math.floor(Math.random()*spots.length)];
    const button=document.createElement('button');button.className='corp-map-activity';button.style.left=`${spot[0]}%`;button.style.top=`${spot[1]}%`;button.textContent=activity.icon;button.title=activity.title;root.appendChild(button);
    active={activity,button};button.addEventListener('click',openCard);
  }
  function openCard(){
    if(!active)return;screen()?.querySelector('.corp-map-activity-card')?.remove();const {activity,button}=active;button.style.display='none';
    const card=document.createElement('div');card.className='corp-map-activity-card';card.innerHTML=`<h3>${activity.icon} ${activity.title}</h3><p>${activity.text}</p><div class="corp-map-activity-actions">${activity.choices.map((c,i)=>`<button data-map-choice="${i}" ${c.cost&&state.money<c.cost?'disabled':''}>${c.label}</button>`).join('')}</div>`;screen()?.querySelector('.corp-world')?.appendChild(card);
    card.querySelectorAll('[data-map-choice]').forEach(b=>b.addEventListener('click',()=>resolve(Number(b.dataset.mapChoice))));
  }
  function resolve(index){
    if(!active)return;const choice=active.activity.choices[index];if(!choice)return;if(choice.cost&&!state.spendMoney(choice.cost))return;if(choice.money){state.money+=choice.money;state.emitChange();}
    const card=screen()?.querySelector('.corp-map-activity-card');if(card)card.innerHTML=`<h3>✓ Решено</h3><p>${choice.note}</p>`;
    active.button.remove();active=null;setTimeout(()=>card?.remove(),1200);schedule();
  }
  function tick(){
    if(!campaignRunning()){if(active||screen()?.querySelector('.corp-map-activity-card'))clear();nextAt=0;return;}
    ensureHint();if(!nextAt)schedule();if(!active&&performance.now()>=nextAt)spawn();
  }
  watchTimer=setInterval(tick,500);
  window.addEventListener('stage-change',e=>{if(e.detail!=='corporation'){clear();nextAt=0;}else schedule();});
}
