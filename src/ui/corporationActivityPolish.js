export function bindCorporationActivityPolish(state){
  const style=document.createElement('style');
  style.textContent=`
    .corp-map-activity-card{width:min(540px,calc(100% - 44px))!important;padding:24px!important;border-radius:20px!important}
    .corp-map-activity-card h3{font-size:21px!important}.corp-map-activity-card p{font-size:14px!important}
    .corp-mini-arena{height:190px!important}.corp-route-arena{height:225px!important}.corp-memory-key{height:84px!important;font-size:32px!important}
    .corp-mini-runner{width:4px!important;transform:translateX(-50%);box-shadow:none!important}
    .corp-memory-wrap{position:relative;overflow:hidden;border-radius:16px;isolation:isolate}.corp-memory-ready{position:absolute;z-index:20;inset:0;display:grid;place-items:center;border-radius:16px;background:#05121f;text-align:center;pointer-events:auto}.corp-memory-ready b{display:block;font-size:52px;line-height:1;color:#edf6ff}.corp-memory-ready span{display:block;margin-top:8px;font-size:13px;color:#9eb2c5}.corp-memory-ready.go b{font-size:25px;color:#76dca0}
  `;
  document.head.appendChild(style);

  let processed=null;

  function polishMemory(card){
    if(card===processed)return;
    const board=card.querySelector('.corp-memory-board'),caption=card.querySelector('.corp-memory-caption');
    if(!board||!caption)return;
    processed=card;
    const keys=[...board.querySelectorAll('.corp-memory-key')];
    if(!keys.length)return;

    const wrap=document.createElement('div');wrap.className='corp-memory-wrap';
    board.parentNode.insertBefore(wrap,board);wrap.appendChild(board);wrap.appendChild(caption);
    const overlay=document.createElement('div');overlay.className='corp-memory-ready';overlay.innerHTML='<div><b>3</b><span>Приготовься</span></div>';wrap.appendChild(overlay);

    let recorded=[],capturing=true,replaying=false,readySeen=false,count=3;
    keys.forEach(key=>{key.disabled=true;key.classList.remove('show');});

    const keyObserver=new MutationObserver(records=>{
      if(!capturing||replaying)return;
      for(const record of records){
        const key=record.target;
        if(key.classList.contains('show')){
          const index=keys.indexOf(key);
          if(index>=0&&(recorded.length===0||recorded[recorded.length-1]!==index||!keys[index].dataset.recordedShow)){
            recorded.push(index);keys[index].dataset.recordedShow='1';setTimeout(()=>delete keys[index].dataset.recordedShow,300);
          }
        }
      }
    });
    keys.forEach(key=>keyObserver.observe(key,{attributes:true,attributeFilter:['class']}));

    const captionObserver=new MutationObserver(()=>{
      if(!caption.textContent.includes('Повтори сигнал')||readySeen)return;
      readySeen=true;capturing=false;keyObserver.disconnect();
      keys.forEach(key=>{key.disabled=true;key.classList.remove('show');});
      startReplay();
    });
    captionObserver.observe(caption,{childList:true,subtree:true,characterData:true});

    const countdown=setInterval(()=>{
      count--;
      const b=overlay.querySelector('b');
      if(count>0)b.textContent=String(count);
      else{clearInterval(countdown);overlay.classList.add('go');overlay.innerHTML='<div><b>Смотри внимательно</b><span>Сейчас появится последовательность</span></div>';}
    },700);

    function startReplay(){
      if(!card.isConnected)return;
      replaying=true;
      if(recorded.length===0){overlay.remove();keys.forEach(key=>key.disabled=false);captionObserver.disconnect();return;}
      overlay.classList.add('go');overlay.innerHTML='<div><b>Запоминай</b><span>Повтори сигнал после показа</span></div>';
      setTimeout(()=>overlay.remove(),450);
      caption.textContent='Запоминай последовательность…';
      recorded.forEach((index,i)=>{
        setTimeout(()=>keys[index]?.classList.add('show'),500+i*650);
        setTimeout(()=>keys[index]?.classList.remove('show'),850+i*650);
      });
      setTimeout(()=>{
        replaying=false;keys.forEach(key=>key.disabled=false);caption.textContent=`Повтори сигнал · 0/${recorded.length}`;captionObserver.disconnect();
      },500+recorded.length*650);
    }
  }

  const observer=new MutationObserver(()=>{
    if(state.stage!=='corporation')return;
    const card=document.querySelector('#corporation-screen .corp-map-activity-card');
    if(card?.querySelector('.corp-memory-board'))polishMemory(card);
    if(!card)processed=null;
  });
  observer.observe(document.body,{childList:true,subtree:true});
}
