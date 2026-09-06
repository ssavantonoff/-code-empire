export function bindCorporationMapZoom(state){
  const style=document.createElement('style');
  style.textContent=`
    .corp-map-stage{position:absolute;inset:0;transform-origin:50% 50%;transition:transform 1.15s cubic-bezier(.22,.72,.18,1),filter .7s ease;will-change:transform}
    .corp-world.zoom-europe .corp-map-stage{transform-origin:42% 44%;transform:translate(-2%,6%) scale(1.72)}
    .corp-world.zoom-home .corp-map-stage{transform-origin:58% 39%;transform:translate(-15%,7%) scale(1.68)}

    .corp-world.zoom-europe .corp-world-top,.corp-world.zoom-home .corp-world-top,
    .corp-world.zoom-europe .corp-lock,.corp-world.zoom-home .corp-lock,
    .corp-world.zoom-europe .corp-map-label,.corp-world.zoom-home .corp-map-label{opacity:0;transition:opacity .55s ease;pointer-events:none}

    .corp-world.zoom-europe .corp-marker:not(.europe),.corp-world.zoom-home .corp-marker:not(.home){opacity:0;visibility:hidden;pointer-events:none;transition:opacity .45s ease,visibility 0s linear .45s}
    .corp-world.zoom-europe .corp-marker.europe,.corp-world.zoom-home .corp-marker.home{opacity:1;transition:opacity .45s ease}
    .corp-world.zoom-europe .corp-marker.europe .corp-marker-card,.corp-world.zoom-home .corp-marker.home .corp-marker-card{transform:scale(.62);transform-origin:center;transition:transform .8s cubic-bezier(.22,.72,.18,1);white-space:nowrap}

    .corp-region-switcher{position:absolute;z-index:26;left:31%;top:17px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:14px;border:1px solid rgba(111,196,255,.18);background:rgba(5,18,31,.88);box-shadow:0 10px 28px rgba(0,0,0,.28);backdrop-filter:blur(10px);opacity:0;pointer-events:none;transition:opacity .45s ease,transform .65s cubic-bezier(.22,.72,.18,1)}
    .corp-region-switcher.visible{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0)}
    .corp-region-switch{display:flex;align-items:center;gap:7px;padding:7px 9px;border:0;background:transparent;box-shadow:none;color:#8099ae;font-size:12px;font-weight:800;cursor:pointer;min-width:0}
    .corp-region-switch:hover{color:#d5eaff;background:rgba(111,196,255,.06)}
    .corp-region-switch i{display:block;width:8px;height:8px;border-radius:50%;background:#516779;box-shadow:0 0 0 3px rgba(81,103,121,.12);transition:.25s}
    .corp-region-switch.active{color:#eff8ff}
    .corp-region-switch.active i{background:#65bfff;box-shadow:0 0 0 4px rgba(101,191,255,.13),0 0 12px rgba(101,191,255,.65)}
    .corp-region-divider{width:1px;height:18px;background:rgba(255,255,255,.09)}

    @media(max-width:820px){
      .corp-world.zoom-europe .corp-map-stage{transform:translate(-3%,7%) scale(1.55)}
      .corp-world.zoom-home .corp-map-stage{transform:translate(-13%,8%) scale(1.5)}
      .corp-region-switcher{left:34%;top:12px}
      .corp-region-switch{font-size:11px;padding:6px}
    }
  `;
  document.head.appendChild(style);

  const screen=()=>document.querySelector('#corporation-screen');
  let currentWorld=null,observer=null,currentRegion=null;
  const initializedWorlds=new WeakSet();

  function makeSwitcher(world){
    let switcher=world.querySelector(':scope > .corp-region-switcher');
    if(switcher)return switcher;
    switcher=document.createElement('div');
    switcher.className='corp-region-switcher';
    switcher.innerHTML=`<button class="corp-region-switch" data-region-switch="home"><i></i><span>Дом</span></button><span class="corp-region-divider"></span><button class="corp-region-switch" data-region-switch="europe"><i></i><span>Европа</span></button>`;
    world.appendChild(switcher);
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      const region=button.dataset.regionSwitch;
      if(region===currentRegion)return;
      const marker=world.querySelector(`[data-corp-region="${region}"]`);
      if(marker){setZoom(region);marker.click();setTimeout(syncFromPanel,0);}
    }));
    return switcher;
  }

  function updateSwitcher(){
    const world=currentWorld;if(!world)return;
    const switcher=makeSwitcher(world);
    switcher.classList.toggle('visible',Boolean(currentRegion));
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.classList.toggle('active',button.dataset.regionSwitch===currentRegion));
  }

  function ensureStage(){
    if(state.stage!=='corporation')return;
    const world=screen()?.querySelector('.corp-world');
    if(!world)return;
    if(world!==currentWorld){
      currentWorld=world;currentRegion=null;
      observer?.disconnect();
      let stage=world.querySelector(':scope > .corp-map-stage');
      if(!stage){
        stage=document.createElement('div');
        stage.className='corp-map-stage';
        const movable=[...world.children].filter(el=>el.id!=='corp-side'&&!el.classList.contains('corp-map-activity-card')&&!el.classList.contains('corp-map-activity-hint')&&!el.classList.contains('corp-region-switcher'));
        world.insertBefore(stage,world.firstChild);
        movable.forEach(el=>stage.appendChild(el));
      }
      makeSwitcher(world);
      observer=new MutationObserver(records=>{
        const target=world.querySelector(':scope > .corp-map-stage');
        if(!target)return;
        records.forEach(record=>record.addedNodes.forEach(node=>{
          if(!(node instanceof HTMLElement)||node===target)return;
          if(node.id==='corp-side'||node.classList.contains('corp-map-activity-card')||node.classList.contains('corp-map-activity-hint')||node.classList.contains('corp-region-switcher'))return;
          if(node.classList.contains('corp-map-activity'))target.appendChild(node);
        }));
      });
      observer.observe(world,{childList:true});

      if(!initializedWorlds.has(world)){
        initializedWorlds.add(world);
        requestAnimationFrame(()=>{
          const side=world.querySelector('#corp-side');
          const campaignOpen=Boolean(side?.querySelector('.corp-campaign-progress'));
          if(side&&!campaignOpen){side.classList.add('hidden');setZoom(null);}
          else syncFromPanel();
        });
      }
    }else syncFromPanel();
  }

  function setZoom(region){
    const world=currentWorld||screen()?.querySelector('.corp-world');
    if(!world)return;
    currentRegion=region||null;
    world.classList.remove('zoom-europe','zoom-home');
    if(region==='europe')world.classList.add('zoom-europe');
    if(region==='home')world.classList.add('zoom-home');
    updateSwitcher();
  }

  function syncFromPanel(){
    const world=currentWorld;if(!world)return;
    const side=world.querySelector('#corp-side');
    if(!side||side.classList.contains('hidden')){if(currentRegion)setZoom(null);return;}
    const title=side.querySelector('h2')?.textContent||'';
    if(side.querySelector('.corp-campaign-progress')){if(currentRegion!=='europe')setZoom('europe');return;}
    if(title.includes('Домашний рынок')){if(currentRegion!=='home')setZoom('home');}
    else if(title.includes('Европа')||title.includes('Выбери подход')){if(currentRegion!=='europe')setZoom('europe');}
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;
    if(event.target.closest?.('[data-region-switch]'))return;
    const region=event.target.closest?.('[data-corp-region]')?.dataset.corpRegion;
    if(region==='europe'||region==='home')setTimeout(()=>setZoom(region),0);
    if(event.target.closest?.('.corp-close'))setZoom(null);
  },true);

  const rootObserver=new MutationObserver(()=>ensureStage());
  rootObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('stage-change',event=>{
    if(event.detail==='corporation')setTimeout(ensureStage,0);
    else{observer?.disconnect();observer=null;currentWorld=null;currentRegion=null;}
  });
  setInterval(()=>{if(state.stage==='corporation')ensureStage();},500);
  ensureStage();
}
