import { companyIcon } from './companyVisualIcons.js';
import { freelancerIcon } from './freelancerIcons.js';
import { cashReason, setActionAvailability } from './actionAvailability.js';
const COMPANY_EVENTS = [
  { id:'company-big-client',icon:'🏢',title:'Крупный корпоративный клиент',type:'positive',text:'Международная компания готова быстро заключить крупный контракт с вашей IT-компанией.',choices:[{label:'Заключить контракт',project:{id:'event-company-big-client',name:'🏢 Международный корпоративный контракт',duration:150000,reward:1800000,rep:4}},{label:'Отказаться',result:'Компания сохранила ресурсы для текущих задач.'}] },
  { id:'company-outage',icon:'🚨',title:'Сбой инфраструктуры',type:'negative',text:'Часть корпоративной инфраструктуры вышла из строя. Нужно решить, как реагировать.',choices:[{label:'Срочное восстановление · 350 000 ₽',cost:350000,result:'−350 000 ₽ · репутация без изменений'},{label:'Переждать сбой',delta:-700000,rep:-4,confirm:true,result:'−700 000 ₽ · −4% репутации'}] },
  { id:'company-poaching',icon:'🧑‍💼',title:'Конкурент переманивает специалистов',type:'negative',text:'Конкурент предложил ключевым сотрудникам повышенные условия. Компания рискует потерять деньги на замене команды.',choices:[{label:'Удержать команду · 450 000 ₽',cost:450000,result:'−450 000 ₽ · репутация без изменений'},{label:'Не вмешиваться',delta:-900000,rep:-3,confirm:true,result:'−900 000 ₽ · −3% репутации'}] },
  { id:'company-rating',icon:'🏆',title:'Отраслевой рейтинг',type:'positive',text:'Компания вошла в отраслевой рейтинг. Внимание рынка привело премиального заказчика.',choices:[{label:'Принять премиальный заказ',project:{id:'event-company-rating',name:'🏆 Премиальный проект после рейтинга',duration:135000,reward:1500000,rep:4}},{label:'Не отвлекаться',result:'Компания продолжила работать в обычном режиме.'}] },
  { id:'company-tender',icon:'📑',title:'Крупный тендер',type:'warning',text:'Компания получила шанс на особенно крупный тендер. Контракт долгий, но его оплата значительно выше обычной.',choices:[{label:'Взяться за тендер',project:{id:'event-company-tender',name:'📑 Крупный отраслевой тендер',duration:260000,reward:3500000,rep:6}},{label:'Пропустить тендер',result:'Компания отказалась от крупного тендера.'}] },
  { id:'company-vulnerability',icon:'🛡️',title:'Критическая уязвимость',type:'negative',text:'Аудит обнаружил серьёзную уязвимость в корпоративной системе. Исправление дорогое, но инцидент может обойтись ещё дороже.',choices:[{label:'Закрыть уязвимость · 500 000 ₽',cost:500000,result:'−500 000 ₽ · репутация без изменений'},{label:'Отложить исправление',delta:-1200000,rep:-6,confirm:true,result:'−1 200 000 ₽ · −6% репутации'}] },
  { id:'company-partnership',icon:'🤝',title:'Стратегическое партнёрство',type:'positive',text:'Крупный технологический партнёр предлагает совместный проект с высокой стоимостью контракта.',choices:[{label:'Запустить совместный проект',project:{id:'event-company-partnership',name:'🤝 Совместный проект с технологическим партнёром',duration:180000,reward:2400000,rep:5}},{label:'Отказаться',result:'Компания сохранила независимость.'}] }
];

const FIRST_MIN=120000,FIRST_MAX=180000,NEXT_MIN=90000,NEXT_MAX=180000,EVENT_DURATION=15000;

export function bindCompanyEvents(state){
  const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content'),projectCard=document.querySelector('#project-card');
  if(!panel||!title||!content)return;

  const style=document.createElement('style');
  style.textContent=`
#panel.company-event-window{left:16px;right:auto;border-color:var(--company-event-accent);box-shadow:0 24px 70px rgba(0,0,0,.38),inset 4px 0 0 var(--company-event-accent)}
#panel.company-event-positive{--company-event-accent:#46c978}#panel.company-event-negative{--company-event-accent:#ef6262}#panel.company-event-warning{--company-event-accent:#e4b84b}
#panel.company-event-window .panel-head{border-bottom-color:color-mix(in srgb,var(--company-event-accent) 35%,transparent)}
#panel.company-event-window #panel-title{color:var(--company-event-accent)}
#panel.company-event-closing{visibility:hidden!important;transition:none!important}
.company-event-countdown{margin:14px 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--company-event-accent) 12%,#132238);color:#dce5ef;font-weight:800}.company-event-countdown b{color:var(--company-event-accent);font-variant-numeric:tabular-nums}.company-event-countdown-track{height:4px;margin-top:8px;border-radius:999px;background:#26364b;overflow:hidden}.company-event-countdown-bar{height:100%;width:100%;background:var(--company-event-accent);transform-origin:left}
@media(max-width:640px){#panel.company-event-window{left:8px;right:8px;top:auto;bottom:8px;width:auto}}
`;
  document.head.appendChild(style);

  let timer=null,countdownTimer=null,current=null,deadline=0,deck=[],lastId=null,firstInStage=true,confirmedChoice=null;
  const randomDelay=(min,max)=>Math.round(min+Math.random()*(max-min));
  const projectRunning=()=>projectCard&&!projectCard.classList.contains('hidden');
  const taskBeingSolved=()=>panel.dataset.companyTaskActive==='true';
  const busy=()=>current||projectRunning()||taskBeingSolved();
  const money=value=>`${Math.abs(value).toLocaleString('ru-RU')} ₽`;

  function clearCountdown(){if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null}
  function clearEventClasses(){panel.classList.remove('company-event-window','company-event-positive','company-event-negative','company-event-warning','company-event-closing')}
  function closeWindow(){panel.classList.add('company-event-closing');panel.classList.add('hidden');setTimeout(clearEventClasses,60)}
  function shuffle(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}if(lastId&&copy.length>1&&copy[0].id===lastId)[copy[0],copy[1]]=[copy[1],copy[0]];return copy}
  function nextEvent(){if(!deck.length)deck=shuffle(COMPANY_EVENTS);const event=deck.shift();lastId=event.id;return event}
  function schedule(){clearTimeout(timer);if(state.stage!=='company')return;timer=setTimeout(attemptOpen,firstInStage?randomDelay(FIRST_MIN,FIRST_MAX):randomDelay(NEXT_MIN,NEXT_MAX))}
  function attemptOpen(){if(state.stage!=='company')return;if(busy()){timer=setTimeout(attemptOpen,5000);return}firstInStage=false;openEvent(nextEvent())}
  function countdownMarkup(){return '<div class="company-event-countdown">Решение нужно принять за <b>15</b> сек<div class="company-event-countdown-track"><div class="company-event-countdown-bar"></div></div></div>'}
  function updateCountdown(){if(!current)return;const left=Math.max(0,deadline-performance.now()),seconds=Math.ceil(left/1000);content.querySelectorAll('.company-event-countdown').forEach(box=>{const num=box.querySelector('b'),bar=box.querySelector('.company-event-countdown-bar');if(num)num.textContent=String(seconds);if(bar)bar.style.transform=`scaleX(${left/EVENT_DURATION})`});if(left<=0)choose(Math.min(1,current.choices.length-1),true)}
  function startCountdown(){clearCountdown();countdownTimer=setInterval(updateCountdown,100);updateCountdown()}
  function refreshChoiceAvailability(){
    if(!current)return;
    const confirm=content.querySelector('#confirm-event-choice');
    if(confirmedChoice&&confirm) setActionAvailability(confirm,cashReason(state,confirmedChoice.cost));
    content.querySelectorAll('[data-event-choice]').forEach(button=>{
      const choice=current.choices[Number(button.dataset.eventChoice)];
      if(choice) setActionAvailability(button,cashReason(state,choice.cost));
    });
  }
  function finishEvent(){clearCountdown();confirmedChoice=null;current=null;closeWindow();schedule()}
  function applyChoice(choice){if(!current?.choices.includes(choice)||cashReason(state,choice.cost))return;if(choice.project){const project={...choice.project};clearCountdown();confirmedChoice=null;current=null;closeWindow();setTimeout(()=>window.dispatchEvent(new CustomEvent('company-event-project',{detail:project})),65);schedule();return}if(!state.commitAction(choice.cost||0,()=>{if(choice.delta)state.money=Math.max(0,state.money+choice.delta);if(choice.rep)state.changeReputation(choice.rep,false);}))return;finishEvent()}
  function showConfirm(choice,decline=false){confirmedChoice=choice;const loss=choice.delta<0?`Это решение приведёт к потере ${money(choice.delta)}.`:decline?'После подтверждения возможность будет упущена.':'Подтверди выбранное решение.';content.innerHTML=`<div class="confirm-card"><div class="confirm-icon">${freelancerIcon('warning')}</div><h3>${decline?'Отказаться от возможности?':'Подтвердить решение?'}</h3><p>${choice.label}</p>${countdownMarkup()}<small>${loss}</small><div class="confirm-actions"><button id="event-confirm-back">Назад</button><button id="confirm-event-choice" class="danger-action">Подтвердить</button></div></div>`;content.querySelector('#event-confirm-back')?.addEventListener('click',()=>{confirmedChoice=null;renderCurrent()},{once:true});const button=content.querySelector('#confirm-event-choice');button.onclick=()=>{if(content.contains(button))applyChoice(choice);};refreshChoiceAvailability();updateCountdown()}
  function choose(index,bypass=false){const choice=current?.choices[index];if(!choice||cashReason(state,choice.cost))return;const decline=!bypass&&index>0&&(current.type==='positive'||current.type==='warning');if(choice.confirm&&!bypass)showConfirm(choice,false);else if(decline)showConfirm(choice,true);else applyChoice(choice)}
  function renderCurrent(){if(!current)return;confirmedChoice=null;title.textContent='Событие';content.innerHTML=`<div class="event-card"><div class="event-icon">${companyIcon(current.icon)}</div><small>СЛУЧАЙНОЕ СОБЫТИЕ</small><h3>${current.title}</h3><p>${current.text}</p>${countdownMarkup()}<div class="event-actions">${current.choices.map((choice,index)=>`<button data-event-choice="${index}" ${(choice.cost&&state.money<choice.cost)?'disabled':''}>${choice.label}</button>`).join('')}</div></div>`;content.querySelectorAll('[data-event-choice]').forEach(button=>button.addEventListener('click',()=>{if(content.contains(button))choose(Number(button.dataset.eventChoice));}));refreshChoiceAvailability();updateCountdown()}
  function openEvent(event){if(state.stage!=='company'||!event||busy())return;current=event;deadline=performance.now()+EVENT_DURATION;clearEventClasses();panel.classList.add('company-event-window',`company-event-${event.type}`);panel.classList.remove('hidden');renderCurrent();startCountdown()}

  document.addEventListener('click',event=>{
    if(state.stage!=='company'||!current)return;
    if(event.target.closest?.('.bottom-nav button,#goals-button,#close-panel')){
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },true);

  document.addEventListener('click',event=>{if(state.stage!=='company'||event.target?.dataset?.dev!=='event')return;event.preventDefault();event.stopImmediatePropagation();if(!busy())openEvent(nextEvent())},true);
  state.addEventListener('change',refreshChoiceAvailability);
  window.addEventListener('stage-change',event=>{clearTimeout(timer);clearCountdown();current=null;confirmedChoice=null;deck=[];lastId=null;firstInStage=true;panel.classList.add('hidden');clearEventClasses();if(event.detail==='company')schedule()});
  if(state.stage==='company')schedule();
}
