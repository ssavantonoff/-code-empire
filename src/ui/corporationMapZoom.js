export function bindCorporationMapZoom(state){
  const style=document.createElement('style');
  style.textContent=`
    .corp-map-stage{position:absolute;inset:0;transform-origin:50% 50%;transition:transform .65s cubic-bezier(.2,.8,.2,1),filter .45s ease;will-change:transform}
    .corp-world.zoom-europe .corp-map-stage{transform-origin:42% 38%;transform:scale(2.05)}
    .corp-world.zoom-home .corp-map-stage{transform-origin:58% 30%;transform:translate(-9%,7%) scale(1.9)}
    .corp-world.zoom-europe .corp-world-top,.corp-world.zoom-home .corp-world-top,.corp-world.zoom-europe .corp-lock,.corp-world.zoom-home .corp-lock{opacity:.22;transition:opacity .35s ease}
    .corp-world.zoom-europe .corp-marker:not(.europe),.corp-world.zoom-home .corp-marker:not(.home){opacity:.28;transition:opacity .35s ease}
    @media(max-width:820px){.corp-world.zoom-europe .corp-map-stage{transform:scale(1.75)}.corp-world.zoom-home .corp-map-stage{transform:translate(-7%,6%) scale(1.65)}}
  `;
  document.head.appendChild(style);

  const screen=()=>document.querySelector('#corporation-screen');
  let currentWorld=null,observer=null;

  function ensureStage(){
    if(state.stage!=='corporation')return;
    const world=screen()?.querySelector('.corp-world');
    if(!world)return;
    if(world!==currentWorld){
      currentWorld=world;
      observer?.disconnect();
      let stage=world.querySelector(':scope > .corp-map-stage');
      if(!stage){
        stage=document.createElement('div');
        stage.className='corp-map-stage';
        const movable=[...world.children].filter(el=>el.id!=='corp-side'&&!el.classList.contains('corp-map-activity-card')&&!el.classList.contains('corp-map-activity-hint'));
        world.insertBefore(stage,world.firstChild);
        movable.forEach(el=>stage.appendChild(el));
      }
      observer=new MutationObserver(records=>{
        const target=world.querySelector(':scope > .corp-map-stage');
        if(!target)return;
        records.forEach(record=>record.addedNodes.forEach(node=>{
          if(!(node instanceof HTMLElement)||node===target)return;
          if(node.id==='corp-side'||node.classList.contains('corp-map-activity-card')||node.classList.contains('corp-map-activity-hint'))return;
          if(node.classList.contains('corp-map-activity'))target.appendChild(node);
        }));
      });
      observer.observe(world,{childList:true});
    }
    syncFromPanel();
  }

  function setZoom(region){
    const world=currentWorld||screen()?.querySelector('.corp-world');
    if(!world)return;
    world.classList.remove('zoom-europe','zoom-home');
    if(region==='europe')world.classList.add('zoom-europe');
    if(region==='home')world.classList.add('zoom-home');
  }

  function syncFromPanel(){
    const world=currentWorld;if(!world)return;
    const side=world.querySelector('#corp-side');
    if(!side||side.classList.contains('hidden')){setZoom(null);return;}
    const title=side.querySelector('h2')?.textContent||'';
    if(title.includes('Домашний рынок'))setZoom('home');
    else if(title.includes('Европа')||side.querySelector('.corp-campaign-progress'))setZoom('europe');
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    const region=event.target.closest?.('[data-corp-region]')?.dataset.corpRegion;
    if(region==='europe'||region==='home')setTimeout(()=>setZoom(region),0);
    if(event.target.closest?.('.corp-close'))setZoom(null);
  },true);

  const rootObserver=new MutationObserver(()=>ensureStage());
  rootObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')setTimeout(ensureStage,0);else{observer?.disconnect();observer=null;currentWorld=null;}});
  setInterval(()=>{if(state.stage==='corporation')ensureStage();},500);
  ensureStage();
}
