const EVENT_TYPES={
'Срочный заказ':'warning','Рекомендация клиента':'positive','Проблема с ноутбуком':'negative','Щедрый клиент':'positive','Негативный отзыв':'negative','Помощь сообществу':'warning','Продажа старого шаблона':'positive',
'Крупный клиент':'positive','Клиент недоволен':'negative','Студию заметили':'positive','Партнёрское агентство':'positive','Сломалось оборудование':'negative','Номинация на премию':'positive','Вернулся старый клиент':'positive',
'Вирусный рост CodeFlow':'positive','Сбой серверов':'negative','Корпоративный лид':'positive','Обзор CodeFlow':'positive','Найдена уязвимость':'negative','Приглашение на демо':'warning','Запрос на интеграцию':'positive',
'Крупный корпоративный клиент':'positive','Сбой инфраструктуры':'negative','Конкурент переманивает специалистов':'negative','Отраслевой рейтинг':'positive','Крупный тендер':'warning','Критическая уязвимость':'negative','Стратегическое партнёрство':'positive'
};
const TIMEOUT_CHOICE={negative:1,positive:1,warning:1};
const EVENT_DURATION=15000;

export function bindEventWindow(){
const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content');if(!panel||!title||!content)return;
const style=document.createElement('style');style.textContent=`
#panel.event-window{left:16px;right:auto;border-color:var(--event-accent);box-shadow:0 24px 70px rgba(0,0,0,.38),inset 4px 0 0 var(--event-accent)}
#panel.event-window.hidden{transform:translateX(-20px)}
#panel.event-window.event-closing{visibility:hidden!important;transition:none!important}
#panel.event-window.event-positive{--event-accent:#46c978}#panel.event-window.event-negative{--event-accent:#ef6262}#panel.event-window.event-warning{--event-accent:#e4b84b}
#panel.event-window .panel-head{border-bottom-color:color-mix(in srgb,var(--event-accent) 35%,transparent)}
#panel.event-window #panel-title{color:var(--event-accent)}
.event-countdown{margin:14px 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--event-accent) 12%,#132238);color:#dce5ef;font-weight:800}.event-countdown b{color:var(--event-accent);font-variant-numeric:tabular-nums}.event-countdown-track{height:4px;margin-top:8px;border-radius:999px;background:#26364b;overflow:hidden}.event-countdown-bar{height:100%;width:100%;background:var(--event-accent);transform-origin:left}.event-confirm-text{color:#cbd8e5;line-height:1.5}
@media(max-width:640px){#panel.event-window{left:8px;right:8px;top:auto;bottom:8px;width:auto}}
`;document.head.appendChild(style);

let active=null,mutating=false,bypassDeclineConfirm=false;
function clearTimer(){if(active?.timer)clearInterval(active.timer);if(active)active.timer=null}
function restoreNormalPanelPosition(){panel.style.removeProperty('left');panel.style.removeProperty('right');panel.style.removeProperty('visibility');panel.style.removeProperty('transition')}
function cleanup(){clearTimer();active=null;panel.classList.remove('event-window','event-positive','event-negative','event-warning','event-closing');restoreNormalPanelPosition()}
function beginClosing(){if(!active||active.closing)return;active.closing=true;clearTimer();panel.classList.add('event-closing');setTimeout(cleanup,50)}
function countdownMarkup(){return '<div class="event-countdown">Решение нужно принять за <b>15</b> сек<div class="event-countdown-track"><div class="event-countdown-bar"></div></div></div>'}
function attachCountdown(container){if(!active||!container||container.querySelector('.event-countdown'))return;const holder=document.createElement('div');holder.innerHTML=countdownMarkup();const box=holder.firstElementChild;const actions=container.querySelector('.event-actions,.confirm-actions');actions?container.insertBefore(box,actions):container.appendChild(box)}
function updateCountdown(){if(!active)return;const left=Math.max(0,active.deadline-performance.now()),seconds=Math.ceil(left/1000);content.querySelectorAll('.event-countdown').forEach(box=>{const num=box.querySelector('b'),bar=box.querySelector('.event-countdown-bar');if(num&&num.textContent!==String(seconds))num.textContent=seconds;if(bar)bar.style.transform=`scaleX(${left/EVENT_DURATION})`});if(left<=0)timeout()}
function ensureTimer(){if(!active||active.timer)return;active.timer=setInterval(updateCountdown,100);updateCountdown()}
function closeResultImmediately(){const cont=content.querySelector('#event-continue');if(!cont)return false;beginClosing();panel.classList.add('hidden');cont.click();return true}

function showDeclineConfirm(button){
if(!active)return;const originalCard=content.querySelector('.event-card:not(.result)');if(!originalCard)return;const label=button.textContent.trim();const neutral=active.type==='warning';
const confirm=document.createElement('div');confirm.className='confirm-card';confirm.innerHTML=`<div class="confirm-icon">⚠️</div><h3>${neutral?'Отказаться от события?':'Отказаться от возможности?'}</h3><p class="event-confirm-text">${label}</p>${countdownMarkup()}<small>${neutral?'После подтверждения этот вариант события будет выбран.':'После подтверждения возможность будет упущена.'}</small><div class="confirm-actions"><button id="event-decline-back">Назад</button><button id="event-decline-confirm" class="danger-action">Подтвердить отказ</button></div>`;
content.replaceChildren(confirm);
confirm.querySelector('#event-decline-back').onclick=()=>{content.replaceChildren(originalCard);attachCountdown(originalCard);wireEventButtons(originalCard);updateCountdown()};
confirm.querySelector('#event-decline-confirm').onclick=()=>{bypassDeclineConfirm=true;button.click();bypassDeclineConfirm=false};
}

function wireEventButtons(card){const buttons=[...card.querySelectorAll('[data-event-choice]')];buttons.forEach((button,index)=>{if(button.dataset.eventWindowBound==='1')return;button.dataset.eventWindowBound='1';button.addEventListener('click',event=>{const needsConfirm=(active?.type==='positive'||active?.type==='warning')&&index>0&&!bypassDeclineConfirm;if(needsConfirm){event.preventDefault();event.stopImmediatePropagation();showDeclineConfirm(button)}},true)})}
function timeout(){if(!active||active.expiring)return;active.expiring=true;clearTimer();const eventCard=content.querySelector('.event-card:not(.result)');if(eventCard){const buttons=[...eventCard.querySelectorAll('[data-event-choice]')],index=Math.min(TIMEOUT_CHOICE[active.type]??1,Math.max(0,buttons.length-1)),button=buttons[index]||buttons.find(b=>!b.disabled);if(button&&!button.disabled){bypassDeclineConfirm=true;button.click();bypassDeclineConfirm=false}}else{content.querySelector('#confirm-event-choice,#event-decline-confirm')?.click()}queueMicrotask(()=>{if(closeResultImmediately())return;if(panel.classList.contains('hidden'))beginClosing()})}
function start(card){const eventTitle=card.querySelector('h3')?.textContent?.trim();if(!eventTitle)return;cleanup();const type=EVENT_TYPES[eventTitle]||'warning';panel.classList.add('event-window',`event-${type}`);active={type,eventTitle,deadline:performance.now()+EVENT_DURATION,timer:null,expiring:false,closing:false};attachCountdown(card);wireEventButtons(card);ensureTimer()}
function inspect(){if(mutating)return;if(panel.classList.contains('hidden')){if(active)beginClosing();return}const result=content.querySelector('.event-card.result');if(active&&result){mutating=true;closeResultImmediately();mutating=false;return}const card=content.querySelector('.event-card:not(.result)');if(title.textContent.trim()==='Событие'&&card){if(!active){mutating=true;start(card);mutating=false}else{attachCountdown(card);wireEventButtons(card);ensureTimer()}return}const confirm=content.querySelector('.confirm-card');if(active&&confirm){attachCountdown(confirm);ensureTimer()}}
new MutationObserver(()=>queueMicrotask(inspect)).observe(content,{childList:true,subtree:true});
new MutationObserver(()=>queueMicrotask(inspect)).observe(panel,{attributes:true,attributeFilter:['class']});
window.addEventListener('stage-change',cleanup);
}
