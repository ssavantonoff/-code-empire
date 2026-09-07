export function bindCorporationMapZoom(state){
  const REGIONS=['home','europe','north-america','asia','south'];
  const REGION_LABELS={home:'Code Empire',europe:'Европа','north-america':'Северная Америка',asia:'Азия',south:'Новые рынки'};
  const REGION_VIEW={
    europe:{x:.475,y:.34,scale:2.15,screenY:.55},
    home:{x:.735,y:.30,scale:2.35,screenY:.55},
    'north-america':{x:.19,y:.34,scale:2.28,screenY:.54},
    asia:{x:.79,y:.37,scale:2.25,screenY:.54},
    south:{x:.57,y:.71,scale:2.12,screenY:.55}
  };

  const style=document.createElement('style');
  style.textContent=`
    #corporation-screen.corp-direct-region-open .corp-world{visibility:hidden}
    #corporation-screen.corp-direct-region-open .corp-map-stage{transition:none!important}
    .corp-map-stage{position:absolute;inset:0;transform-origin:0 0;transform:translate3d(0,0,0) scale(1);transition:transform 1.8s cubic-bezier(.52,0,.18,1);will-change:transform}
    .corp-marker.europe{left:47.5%;top:34%}.corp-marker.home{left:73.5%;top:30%}
    .corp-marker-card{transition:transform 1.25s cubic-bezier(.45,0,.2,1)!important;transform:scale(1);transform-origin:center}
    .corp-side{transition:opacity .35s ease,transform .35s ease}.corp-side.corp-region-exiting{opacity:0;transform:translateX(18px);pointer-events:none}
    .corp-world.region-zoomed .corp-world-top,.corp-world.region-zoomed .corp-map-label{opacity:0;transition:opacity .8s ease;pointer-events:none}
    .corp-world.region-zoomed .corp-marker{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .65s ease,visibility 0s linear .65s}
    .corp-world.region-zoomed .corp-marker.is-selected-region{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .8s ease .32s}
    .corp-world.region-zoomed .corp-marker.is-selected-region .corp-marker-card{transform:scale(.42);white-space:nowrap}
    .corp-world.region-zoomed .corp-lock{opacity:0;transition:opacity .65s ease;pointer-events:none}
    .corp-world.region-zoomed .corp-lock.is-selected-lock{opacity:1;transition:opacity .85s ease .35s}
    .corp-world.region-zoomed .corp-fog{opacity:.14;transition:opacity 1s ease}
    .corp-world.zoom-north-america .corp-fog.america,.corp-world.zoom-asia .corp-fog.asia,.corp-world.zoom-south .corp-fog.south{opacity:.98;filter:blur(7px);transition:opacity .9s ease .3s,filter .9s ease}
    .corp-region-switcher{position:absolute;z-index:26;left:50%;top:18px;transform:translate(-50%,-14px);display:flex;align-items:center;justify-content:center;gap:12px;padding:8px 12px;border-radius:18px;border:1px solid rgba(111,196,255,.18);background:rgba(5,18,31,.86);box-shadow:0 10px 30px rgba(0,0,0,.3);backdrop-filter:blur(10px);opacity:0;pointer-events:none;transition:opacity .75s ease .45s,transform 1s cubic-bezier(.45,0,.2,1) .35s}
    .corp-region-switcher.visible{opacity:1;pointer-events:auto;transform:translate(-50%,0)}
    .corp-region-arrow{display:grid;place-items:center;width:30px;height:30px;min-width:30px;padding:0;border:0;border-radius:50%;background:transparent;color:#9db4c8;font-size:23px;line-height:1;box-shadow:none;cursor:pointer}.corp-region-arrow:hover{background:rgba(111,196,255,.09);color:#fff}
    .corp-region-arrow:disabled,.corp-region-dot:disabled{cursor:not-allowed;opacity:.35;pointer-events:none}
    .corp-region-dots{display:flex;align-items:center;gap:11px}.corp-region-dot{position:relative;width:10px;height:10px;min-width:10px;padding:0;border:0;border-radius:50%;background:#4b6072;box-shadow:0 0 0 3px rgba(75,96,114,.12);cursor:pointer;transition:transform .25s ease,background .25s ease,box-shadow .25s ease}.corp-region-dot:hover{transform:scale(1.22);background:#7894aa}.corp-region-dot.active{transform:scale(1.35);background:#65bfff;box-shadow:0 0 0 4px rgba(101,191,255,.13),0 0 13px rgba(101,191,255,.7)}.corp-region-dot.locked{background:#71808c}.corp-region-dot.locked:after{content:'🔒';position:absolute;left:50%;top:17px;transform:translateX(-50%);font-size:9px;opacity:.78}
    .corp-locked-region-card{position:absolute;z-index:22;left:50%;top:54%;transform:translate(-50%,-50%);width:min(310px,70%);padding:18px;text-align:center;border:1px solid rgba(185,205,220,.2);border-radius:18px;background:rgba(5,16,27,.82);box-shadow:0 18px 45px rgba(0,0,0,.42);backdrop-filter:blur(9px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .7s ease .45s,visibility 0s linear .45s}.corp-locked-region-card.visible{opacity:1;visibility:visible}.corp-locked-region-card b{display:grid;place-items:center;margin:0 auto 9px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.06);font-size:19px}.corp-locked-region-card strong{display:block;font-size:16px}.corp-locked-region-card small{display:block;margin-top:6px;color:#91a7ba;line-height:1.4}
    @media(max-width:820px){.corp-map-stage{transition-duration:1.65s}.corp-region-switcher{top:12px;gap:9px;padding:7px 10px}.corp-region-dots{gap:9px}}
  `;
  document.head.appendChild(style);

  const screen=()=>document.querySelector('#corporation-screen');
  let currentWorld=null,observer=null,currentRegion=null,resizeTimer=null,pendingRegion=null,exitTimer=null;
  const initializedWorlds=new WeakSet();
  function isLocked(region){return Boolean(region)&&region!=='home'&&region!=='europe';}
  function regionIndex(region){const i=REGIONS.indexOf(region);return i>=0?i:0;}
  function isCampaignActive(){return Boolean(currentWorld?.querySelector('#corp-side .corp-campaign-progress,.corp-abort-confirm'));}
  function revealDirectRegion(){const root=screen();if(!root?.classList.contains('corp-direct-region-open'))return;requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('corp-direct-region-open')));}
  function makeSwitcher(world){let switcher=world.querySelector(':scope > .corp-region-switcher');if(switcher)return switcher;switcher=document.createElement('div');switcher.className='corp-region-switcher';switcher.innerHTML=`<button class="corp-region-arrow" data-region-step="-1" aria-label="Предыдущий регион">‹</button><div class="corp-region-dots">${REGIONS.map(region=>`<button class="corp-region-dot ${isLocked(region)?'locked':''}" data-region-switch="${region}" aria-label="${REGION_LABELS[region]}"></button>`).join('')}</div><button class="corp-region-arrow" data-region-step="1" aria-label="Следующий регион">›</button>`;world.appendChild(switcher);switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();selectRegion(button.dataset.regionSwitch);}));switcher.querySelectorAll('[data-region-step]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const next=(regionIndex(currentRegion)+Number(button.dataset.regionStep)+REGIONS.length)%REGIONS.length;selectRegion(REGIONS[next]);}));return switcher;}
  function makeLockedCard(world){let card=world.querySelector(':scope > .corp-locked-region-card');if(card)return card;card=document.createElement('div');card.className='corp-locked-region-card';world.appendChild(card);return card;}
  function updateSwitcher(){const world=currentWorld;if(!world)return;const switcher=makeSwitcher(world),campaignActive=isCampaignActive();switcher.classList.toggle('visible',Boolean(currentRegion));switcher.querySelectorAll('[data-region-switch]').forEach(button=>{button.classList.toggle('active',button.dataset.regionSwitch===currentRegion);button.disabled=campaignActive;});switcher.querySelectorAll('[data-region-step]').forEach(button=>button.disabled=campaignActive);}
  function updateRegionVisuals(){const world=currentWorld;if(!world)return;world.querySelectorAll('.corp-marker').forEach(marker=>marker.classList.remove('is-selected-region'));world.querySelectorAll('.corp-lock').forEach(lock=>lock.classList.remove('is-selected-lock'));if(currentRegion==='europe')world.querySelector('.corp-marker.europe')?.classList.add('is-selected-region');if(currentRegion==='home')world.querySelector('.corp-marker.home')?.classList.add('is-selected-region');const lockClass=currentRegion==='north-america'?'na':currentRegion==='asia'?'asia':currentRegion==='south'?'south':null;if(lockClass)world.querySelector(`.corp-lock.${lockClass}`)?.classList.add('is-selected-lock');const card=makeLockedCard(world),locked=isLocked(currentRegion);card.classList.toggle('visible',locked);if(locked)card.innerHTML=`<b>🔒</b><strong>${REGION_LABELS[currentRegion]}</strong><small>Регион пока закрыт.<br>Условия открытия добавим вместе с прогрессией.</small>`;else card.innerHTML='';}
  function applyTransform(region){const world=currentWorld,stage=world?.querySelector(':scope > .corp-map-stage');if(!world||!stage)return;if(!region){stage.style.transform='translate3d(0px,0px,0) scale(1)';return;}const cfg=REGION_VIEW[region];if(!cfg)return;const w=world.clientWidth,h=world.clientHeight,side=world.querySelector('#corp-side');let rightEdge=w;if(side&&!side.classList.contains('hidden')&&!isLocked(region)){const wr=world.getBoundingClientRect(),sr=side.getBoundingClientRect();rightEdge=Math.max(w*.48,sr.left-wr.left-18);}const targetX=cfg.x*w,targetY=cfg.y*h,desiredX=rightEdge*.5,desiredY=h*cfg.screenY;const scale=window.innerWidth<=820?Math.max(1.68,cfg.scale*.82):cfg.scale;const tx=desiredX-targetX*scale,ty=desiredY-targetY*scale;stage.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${scale})`;}
  function setZoom(region){const world=currentWorld||screen()?.querySelector('.corp-world');if(!world)return;currentRegion=region||null;world.classList.remove('region-zoomed',...REGIONS.map(x=>`zoom-${x}`));if(currentRegion)world.classList.add('region-zoomed',`zoom-${currentRegion}`);updateSwitcher();updateRegionVisuals();requestAnimationFrame(()=>applyTransform(currentRegion));}
  function selectRegion(region){
    if(!REGIONS.includes(region))return;
    if(isCampaignActive()){if(currentRegion!=='europe')setZoom('europe');revealDirectRegion();return;}
    setZoom(region);
    if(isLocked(region)){currentWorld?.querySelector('#corp-side')?.classList.add('hidden');requestAnimationFrame(()=>applyTransform(region));revealDirectRegion();return;}
    const marker=currentWorld?.querySelector(`[data-corp-region="${region}"]`),side=currentWorld?.querySelector('#corp-side');
    if(marker){
      marker.click();
      queueMicrotask(()=>{
        const expected=region==='europe'?'Европа':'Code Empire';
        const title=side?.querySelector('h2')?.textContent||'';
        if(side?.classList.contains('hidden')||!title.includes(expected))marker.click();
        applyTransform(region);
        revealDirectRegion();
      });
    }else revealDirectRegion();
  }
  function smoothExit(){if(!currentWorld||!currentRegion||isCampaignActive())return;clearTimeout(exitTimer);const side=currentWorld.querySelector('#corp-side');side?.classList.add('corp-region-exiting');setZoom(null);exitTimer=setTimeout(()=>{side?.classList.add('hidden');side?.classList.remove('corp-region-exiting');},380);}
  function ensureStage(){if(state.stage!=='corporation')return;const world=screen()?.querySelector('.corp-world');if(!world)return;if(world!==currentWorld){currentWorld=world;currentRegion=null;observer?.disconnect();let stage=world.querySelector(':scope > .corp-map-stage');if(!stage){stage=document.createElement('div');stage.className='corp-map-stage';const movable=[...world.children].filter(el=>el.id!=='corp-side'&&!el.classList.contains('corp-map-activity-card')&&!el.classList.contains('corp-map-activity-hint')&&!el.classList.contains('corp-region-switcher')&&!el.classList.contains('corp-locked-region-card'));world.insertBefore(stage,world.firstChild);movable.forEach(el=>stage.appendChild(el));}stage.style.transform='translate3d(0px,0px,0) scale(1)';makeSwitcher(world);makeLockedCard(world);updateRegionVisuals();observer=new MutationObserver(records=>{const target=world.querySelector(':scope > .corp-map-stage');if(!target)return;records.forEach(record=>record.addedNodes.forEach(node=>{if(!(node instanceof HTMLElement)||node===target)return;if(node.id==='corp-side'||node.classList.contains('corp-map-activity-card')||node.classList.contains('corp-map-activity-hint')||node.classList.contains('corp-region-switcher')||node.classList.contains('corp-locked-region-card'))return;if(node.classList.contains('corp-map-activity'))target.appendChild(node);}));});observer.observe(world,{childList:true});if(!initializedWorlds.has(world)){initializedWorlds.add(world);requestAnimationFrame(()=>{const requested=pendingRegion;pendingRegion=null;if(requested){selectRegion(requested);return;}const side=world.querySelector('#corp-side'),campaignOpen=Boolean(side?.querySelector('.corp-campaign-progress'));if(side&&!campaignOpen){side.classList.add('hidden');setZoom(null);}else syncFromPanel();});}}else if(pendingRegion){const requested=pendingRegion;pendingRegion=null;selectRegion(requested);}}
  function syncFromPanel(){const world=currentWorld;if(!world)return;const side=world.querySelector('#corp-side');if(!side||side.classList.contains('hidden'))return;const title=side.querySelector('h2')?.textContent||'';if(side.querySelector('.corp-campaign-progress')){if(currentRegion!=='europe')setZoom('europe');else{updateSwitcher();applyTransform('europe');}return;}if(title.includes('Code Empire')||title.includes('Домашний рынок')){if(currentRegion!=='home')setZoom('home');else applyTransform('home');}else if(title.includes('Европа')||title.includes('Выбери подход')){if(currentRegion!=='europe')setZoom('europe');else applyTransform('europe');}}
  document.addEventListener('click',event=>{if(state.stage!=='corporation')return;if(event.target.closest?.('[data-region-switch],[data-region-step]'))return;const region=event.target.closest?.('[data-corp-region]')?.dataset.corpRegion;if((region==='europe'||region==='home')&&(!isCampaignActive()||region==='europe')){setZoom(region);requestAnimationFrame(()=>requestAnimationFrame(()=>applyTransform(region)));}},true);
  window.addEventListener('corporation-prepare-region',event=>{if(state.stage!=='corporation'||!REGIONS.includes(event.detail))return;pendingRegion=event.detail;screen()?.classList.add('corp-direct-region-open');});
  window.addEventListener('corporation-open-region',event=>{if(state.stage!=='corporation'||!REGIONS.includes(event.detail))return;pendingRegion=event.detail;ensureStage();});
  window.addEventListener('corporation-world-overview',()=>{if(state.stage==='corporation')smoothExit();});
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>applyTransform(currentRegion),120);});
  const rootObserver=new MutationObserver(()=>ensureStage());rootObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')setTimeout(ensureStage,0);else{observer?.disconnect();observer=null;currentWorld=null;currentRegion=null;pendingRegion=null;screen()?.classList.remove('corp-direct-region-open');}});
  setInterval(()=>{if(state.stage==='corporation'){ensureStage();if(isCampaignActive())updateSwitcher();}},500);ensureStage();
}
