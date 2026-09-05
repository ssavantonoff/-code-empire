const EVENT_TYPES={
'Срочный заказ':'warning','Рекомендация клиента':'positive','Проблема с ноутбуком':'negative','Щедрый клиент':'positive','Негативный отзыв':'negative','Помощь сообществу':'warning','Продажа старого шаблона':'positive',
'Крупный клиент':'positive','Клиент недоволен':'negative','Студию заметили':'positive','Партнёрское агентство':'positive','Сломалось оборудование':'negative','Номинация на премию':'positive','Вернулся старый клиент':'positive',
'Вирусный рост CodeFlow':'positive','Сбой серверов':'negative','Корпоративный лид':'positive','Обзор CodeFlow':'positive','Найдена уязвимость':'negative','Приглашение на демо':'warning','Запрос на интеграцию':'positive'
};
const TIMEOUT_CHOICE={negative:1,positive:1,warning:1};
export function bindEventWindow(){
const panel=document.querySelector('#panel'),title=document.querySelector('#panel-title'),content=document.querySelector('#panel-content');if(!panel||!title||!content)return;
const style=document.createElement('style');style.textContent=`
#panel.event-window{left:16px;right:auto;border-color:var(--event-accent);box-shadow:0 24px 70px rgba(0,0,0,.38),inset 4px 0 0 var(--event-accent)}
#panel.event-window.hidden{transform:translateX(-20px)}
#panel.event-window.event-positive{--event-accent:#46c978}#panel.event-window.event-negative{--event-accent:#ef6262}#panel.event-window.event-warning{--event-accent:#e4b84b}
#panel.event-window .panel-head{border-bottom-color:color-mix(in srgb,var(--event-accent) 35%,transparent)}
#panel.event-window #panel-title{color:var(--event-accent)}
.event-countdown{margin:14px 0 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--event-accent) 12%,#132238);color:#dce5ef;font-weight:800}.event-countdown b{color:var(--event-accent);font-variant-numeric:tabular-nums}.event-countdown-track{height:4px;margin-top:8px;border-radius:999px;background:#26364b;overflow:hidden}.event-countdown-bar{height:100%;width:100%;background:var(--event-accent);transform-origin:left}
@media(max-width:640px){#panel.event-window{left:8px;right:8px;top:auto;bottom:8px;width:auto}}
`;document.head.appendChild(style);
let active=null,mutating=false;
function clearTimer(){if(!active)return;clearInterval(active.timer);active=null}
function cleanup(){clearTimer();panel.classList.remove('event-window','event-positive','event-negative','event-warning')}
function finishIfClosed(){if(active&&panel.classList.contains('hidden'))cleanup()}
function timeout(){if(!active)return;const buttons=[...content.querySelectorAll('[data-event-choice]')];const index=Math.min(TIMEOUT_CHOICE[active.type]??1,Math.max(0,buttons.length-1));const button=buttons[index];clearTimer();if(button&&!button.disabled){button.click();const confirm=content.querySelector('#confirm-event-choice');if(confirm)confirm.click()}else{const fallback=buttons.find(b=>!b.disabled);fallback?.click()}queueMicrotask(()=>{const cont=content.querySelector('#event-continue');if(cont)cont.click();cleanup()})}
function start(card){const eventTitle=card.querySelector('h3')?.textContent?.trim();if(!eventTitle)return;cleanup();const type=EVENT_TYPES[eventTitle]||'warning';panel.classList.add('event-window',`event-${type}`);let box=card.querySelector('.event-countdown');if(!box){box=document.createElement('div');box.className='event-countdown';box.innerHTML='Решение нужно принять за <b>15</b> сек<div class="event-countdown-track"><div class="event-countdown-bar"></div></div>';card.insertBefore(box,card.querySelector('.event-actions'))}
const number=box.querySelector('b'),bar=box.querySelector('.event-countdown-bar'),started=performance.now();const timer=setInterval(()=>{const left=Math.max(0,15000-(performance.now()-started));number.textContent=Math.ceil(left/1000);bar.style.transform=`scaleX(${left/15000})`;if(left<=0)timeout()},100);active={timer,type,eventTitle};
content.querySelectorAll('[data-event-choice]').forEach(button=>button.addEventListener('click',()=>{setTimeout(()=>{const confirm=content.querySelector('#confirm-event-choice');if(confirm){confirm.addEventListener('click',()=>setTimeout(()=>{content.querySelector('#event-continue')?.click();cleanup()},0),{once:true});return}content.querySelector('#event-continue')?.click();cleanup()},0)},{once:true}))}
function inspect(){if(mutating)return;const card=content.querySelector('.event-card:not(.result)');if(title.textContent.trim()==='Событие'&&card&&!active){mutating=true;start(card);mutating=false}else finishIfClosed()}
new MutationObserver(()=>queueMicrotask(inspect)).observe(content,{childList:true,subtree:true});new MutationObserver(finishIfClosed).observe(panel,{attributes:true,attributeFilter:['class']});
window.addEventListener('stage-change',cleanup);
}
