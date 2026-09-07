export function bindCorporationNavigationGuard(state){
  const labels={office:['🌍','Мир'],work:['📍','Рынки'],growth:['🏆','Сделки'],team:['🏢','Активы']};
  const nav=document.querySelector('.bottom-nav');
  if(!nav)return;

  function syncLabels(){
    if(state.stage!=='corporation')return;
    nav.querySelectorAll('button').forEach(button=>{
      const item=labels[button.dataset.tab];
      if(!item)return;
      const html=`${item[0]}<span>${item[1]}</span>`;
      if(button.innerHTML!==html)button.innerHTML=html;
      if(button.dataset.tab==='team')button.classList.remove('hidden');
    });
  }

  function campaignActive(){
    const screen=document.querySelector('#corporation-screen');
    if(!screen)return false;
    return Boolean(screen.querySelector('.corp-campaign-progress,.corp-abort-confirm'));
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const button=event.target.closest?.('.bottom-nav button');
    if(!button)return;
    syncLabels();
    if(campaignActive()&&button.dataset.tab!=='office'){
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },true);

  const observer=new MutationObserver(syncLabels);
  observer.observe(nav,{subtree:true,childList:true,characterData:true});

  window.addEventListener('stage-change',event=>{
    if(event.detail==='corporation')queueMicrotask(syncLabels);
  });
  state.addEventListener('change',syncLabels);

  syncLabels();
}
