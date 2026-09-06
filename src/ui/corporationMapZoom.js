export function bindCorporationMapZoom(state){
  const REGIONS=['north-america','europe','home','asia','south'];
  const REGION_LABELS={'north-america':'Северная Америка',europe:'Европа',home:'Домашний рынок',asia:'Азия',south:'Южный рынок'};
  const style=document.createElement('style');
  style.textContent=`
    .corp-map-stage{position:absolute;inset:0;transform-origin:50% 50%;transition:transform 1.65s cubic-bezier(.16,.78,.18,1);will-change:transform}
    .corp-world.zoom-europe .corp-map-stage{transform-origin:42% 42%;transform:translate(4%,12%) scale(2.28)}
    .corp-world.zoom-home .corp-map-stage{transform-origin:58% 35%;transform:translate(-10%,11%) scale(2.08)}
    .corp-world.zoom-north-america .corp-map-stage{transform-origin:17% 39%;transform:translate(24%,10%) scale(2.02)}
    .corp-world.zoom-asia .corp-map-stage{transform-origin:76% 43%;transform:translate(-22%,10%) scale(2.02)}
    .corp-world.zoom-south .corp-map-stage{transform-origin:57% 70%;transform:translate(-6%,-12%) scale(1.92)}

    .corp-world.region-zoomed .corp-world-top,.corp-world.region-zoomed .corp-map-label{opacity:0;transition:opacity .7s ease;pointer-events:none}
    .corp-world.region-zoomed .corp-marker{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .65s ease,visibility 0s linear .65s}
    .corp-world.region-zoomed .corp-marker.is-selected-region{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .75s ease .25s}
    .corp-world.region-zoomed .corp-marker.is-selected-region .corp-marker-card{transform:scale(.48);transform-origin:center;transition:transform 1.15s cubic-bezier(.16,.78,.18,1);white-space:nowrap}
    .corp-world.zoom-europe .corp-marker.europe{left:42%;top:42%}
    .corp-world.zoom-home .corp-marker.home{left:58%;top:35%}

    .corp-world.region-zoomed .corp-lock{opacity:0;transition:opacity .6s ease;pointer-events:none}
    .corp-world.region-zoomed .corp-lock.is-selected-lock{opacity:1;transition:opacity .8s ease .35s}
    .corp-world.region-zoomed .corp-fog{opacity:.16;transition:opacity .9s ease}
    .corp-world.zoom-north-america .corp-fog.america,.corp-world.zoom-asia .corp-fog.asia,.corp-world.zoom-south .corp-fog.south{opacity:.98;filter:blur(7px);transition:opacity .8s ease .2s,filter .8s ease}

    .corp-region-switcher{position:absolute;z-index:26;left:50%;top:18px;transform:translate(-50%,-12px);display:flex;align-items:center;justify-content:center;gap:12px;padding:8px 12px;border-radius:18px;border:1px solid rgba(111,196,255,.18);background:rgba(5,18,31,.86);box-shadow:0 10px 30px rgba(0,0,0,.3);backdrop-filter:blur(10px);opacity:0;pointer-events:none;transition:opacity .7s ease .35s,transform .9s cubic-bezier(.16,.78,.18,1) .25s}
    .corp-region-switcher.visible{opacity:1;pointer-events:auto;transform:translate(-50%,0)}
    .corp-region-arrow{display:grid;place-items:center;width:30px;height:30px;min-width:30px;padding:0;border:0;border-radius:50%;background:transparent;color:#9db4c8;font-size:23px;line-height:1;box-shadow:none;cursor:pointer}.corp-region-arrow:hover{background:rgba(111,196,255,.09);color:#fff}
    .corp-region-dots{display:flex;align-items:center;gap:11px}
    .corp-region-dot{position:relative;width:10px;height:10px;min-width:10px;padding:0;border:0;border-radius:50%;background:#4b6072;box-shadow:0 0 0 3px rgba(75,96,114,.12);cursor:pointer;transition:transform .25s ease,background .25s ease,box-shadow .25s ease}.corp-region-dot:hover{transform:scale(1.22);background:#7894aa}.corp-region-dot.active{transform:scale(1.35);background:#65bfff;box-shadow:0 0 0 4px rgba(101,191,255,.13),0 0 13px rgba(101,191,255,.7)}.corp-region-dot.locked{background:#71808c}.corp-region-dot.locked:after{content:'🔒';position:absolute;left:50%;top:17px;transform:translateX(-50%);font-size:9px;opacity:.78}
    .corp-region-name{position:absolute;left:50%;top:51px;transform:translateX(-50%);padding:4px 8px;border-radius:8px;background:rgba(5,18,31,.7);color:#8fa9bf;font-size:10px;font-weight:800;white-space:nowrap;opacity:0;transition:opacity .25s}.corp-region-switcher:hover .corp-region-name{opacity:1}

    .corp-locked-region-card{position:absolute;z-index:22;left:50%;top:53%;transform:translate(-50%,-50%);width:min(310px,70%);padding:18px;text-align:center;border:1px solid rgba(185,205,220,.2);border-radius:18px;background:rgba(5,16,27,.82);box-shadow:0 18px 45px rgba(0,0,0,.42);backdrop-filter:blur(9px);opacity:0;pointer-events:none;transition:opacity .65s ease .4s}.corp-locked-region-card.visible{opacity:1}.corp-locked-region-card b{display:grid;place-items:center;margin:0 auto 9px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.06);font-size:19px}.corp-locked-region-card strong{display:block;font-size:16px}.corp-locked-region-card small{display:block;margin-top:6px;color:#91a7ba;line-height:1.4}

    @media(max-width:820px){
      .corp-world.zoom-europe .corp-map-stage{transform:translate(3%,11%) scale(1.92)}
      .corp-world.zoom-home .corp-map-stage{transform:translate(-9%,10%) scale(1.78)}
      .corp-world.zoom-north-america .corp-map-stage{transform:translate(20%,9%) scale(1.75)}
      .corp-world.zoom-asia .corp-map-stage{transform:translate(-19%,9%) scale(1.75)}
      .corp-world.zoom-south .corp-map-stage{transform:translate(-5%,-9%) scale(1.68)}
      .corp-region-switcher{top:12px;gap:9px;padding:7px 10px}.corp-region-dots{gap:9px}
    }
  `;
  document.head.appendChild(style);

  const screen=()=>document.querySelector('#corporation-screen');
  let currentWorld=null,observer=null,currentRegion=null;
  const initializedWorlds=new WeakSet();

  function isLocked(region){return region!=='home'&&region!=='europe';}
  function regionIndex(region){return Math.max(0,REGIONS.indexOf(region));}

  function makeSwitcher(world){
    let switcher=world.querySelector(':scope > .corp-region-switcher');
    if(switcher)return switcher;
    switcher=document.createElement('div');switcher.className='corp-region-switcher';
    switcher.innerHTML=`<button class="corp-region-arrow" data-region-step="-1" aria-label="Предыдущий регион">‹</button><div class="corp-region-dots">${REGIONS.map(region=>`<button class="corp-region-dot ${isLocked(region)?'locked':''}" data-region-switch="${region}" aria-label="${REGION_LABELS[region]}"></button>`).join('')}</div><button class="corp-region-arrow" data-region-step="1" aria-label="Следующий регион">›</button><span class="corp-region-name"></span>`;
    world.appendChild(switcher);
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();selectRegion(button.dataset.regionSwitch,true);}));
    switcher.querySelectorAll('[data-region-step]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const index=regionIndex(currentRegion),next=(index+Number(button.dataset.regionStep)+REGIONS.length)%REGIONS.length;selectRegion(REGIONS[next],true);}));
    return switcher;
  }

  function makeLockedCard(world){let card=world.querySelector(':scope > .corp-locked-region-card');if(card)return card;card=document.createElement('div');card.className='corp-locked-region-card';world.appendChild(card);return card;}

  function updateSwitcher(){
    const world=currentWorld;if(!world)return;const switcher=makeSwitcher(world);switcher.classList.toggle('visible',Boolean(currentRegion));
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.classList.toggle('active',button.dataset.regionSwitch===currentRegion));
    const name=switcher.querySelector('.corp-region-name');if(name)name.textContent=currentRegion?REGION_LABELS[currentRegion]:'';
  }

  function updateRegionVisuals(){
    const world=currentWorld;if(!world)return;
    world.querySelectorAll('.corp-marker').forEach(marker=>marker.classList.remove('is-selected-region'));
    world.querySelectorAll('.corp-lock').forEach(lock=>lock.classList.remove('is-selected-lock'));
    if(currentRegion==='europe')world.querySelector('.corp-marker.europe')?.classList.add('is-selected-region');
    if(currentRegion==='home')world.querySelector('.corp-marker.home')?.classList.add('is-selected-region');
    const lockClass=currentRegion==='north-america'?'na':currentRegion==='asia'?'asia':currentRegion==='south'?'south':null;if(lockClass)world.querySelector(`.corp-lock.${lockClass}`)?.classList.add('is-selected-lock');
    const card=makeLockedCard(world);card.classList.toggle('visible',isLocked(currentRegion));if(isLocked(currentRegion))card.innerHTML=`<b>🔒</b><strong>${REGION_LABELS[currentRegion]}</strong><small>Регион пока закрыт.<br>Условия открытия добавим вместе с прогрессией.</small>`;
  }

  function setZoom(region){
    const world=currentWorld||screen()?.querySelector('.corp-world');if(!world)return;currentRegion=region||null;
    world.classList.remove('region-zoomed',...REGIONS.map(x=>`zoom-${x}`));if(currentRegion){world.classList.add('region-zoomed',`zoom-${currentRegion}`);}updateSwitcher();updateRegionVisuals();
  }

  function selectRegion(region,fromSwitcher=false){
    if(!REGIONS.includes(region))return;setZoom(region);
    if(isLocked(region)){const side=currentWorld?.querySelector('#corp-side');side?.classList.add('hidden');return;}
    const marker=currentWorld?.querySelector(`[data-corp-region="${region}"]`);if(marker){marker.click();setTimeout(syncFromPanel,0);}else if(!fromSwitcher)setTimeout(syncFromPanel,0);
  }

  function ensureStage(){
    if(state.stage!=='corporation')return;const world=screen()?.querySelector('.corp-world');if(!world)return;
    if(world!==currentWorld){
      currentWorld=world;currentRegion=null;observer?.disconnect();let stage=world.querySelector(':scope > .corp-map-stage');
      if(!stage){stage=document.createElement('div');stage.className='corp-map-stage';const movable=[...world.children].filter(el=>el.id!=='corp-side'&&!el.classList.contains('corp-map-activity-card')&&!el.classList.contains('corp-map-activity-hint')&&!el.classList.contains('corp-region-switcher')&&!el.classList.contains('corp-locked-region-card'));world.insertBefore(stage,world.firstChild);movable.forEach(el=>stage.appendChild(el));}
      makeSwitcher(world);makeLockedCard(world);
      observer=new MutationObserver(records=>{const target=world.querySelector(':scope > .corp-map-stage');if(!target)return;records.forEach(record=>record.addedNodes.forEach(node=>{if(!(node instanceof HTMLElement)||node===target)return;if(node.id==='corp-side'||node.classList.contains('corp-map-activity-card')||node.classList.contains('corp-map-activity-hint')||node.classList.contains('corp-region-switcher')||node.classList.contains('corp-locked-region-card'))return;if(node.classList.contains('corp-map-activity'))target.appendChild(node);}));});observer.observe(world,{childList:true});
      if(!initializedWorlds.has(world)){initializedWorlds.add(world);requestAnimationFrame(()=>{const side=world.querySelector('#corp-side');const campaignOpen=Boolean(side?.querySelector('.corp-campaign-progress'));if(side&&!campaignOpen){side.classList.add('hidden');setZoom(null);}else syncFromPanel();});}
    }else syncFromPanel();
  }

  function syncFromPanel(){
    const world=currentWorld;if(!world)return;const side=world.querySelector('#corp-side');if(!side||side.classList.contains('hidden'))return;
    const title=side.querySelector('h2')?.textContent||'';if(side.querySelector('.corp-campaign-progress')){if(currentRegion!=='europe')setZoom('europe');return;}if(title.includes('Домашний рынок')){if(currentRegion!=='home')setZoom('home');}else if(title.includes('Европа')||title.includes('Выбери подход')){if(currentRegion!=='europe')setZoom('europe');}
  }

  document.addEventListener('click',event=>{
    if(state.stage!=='corporation')return;if(event.target.closest?.('[data-region-switch],[data-region-step]'))return;
    const region=event.target.closest?.('[data-corp-region]')?.dataset.corpRegion;if(region==='europe'||region==='home')setTimeout(()=>setZoom(region),0);if(event.target.closest?.('.corp-close'))setZoom(null);
  },true);

  const rootObserver=new MutationObserver(()=>ensureStage());rootObserver.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('stage-change',event=>{if(event.detail==='corporation')setTimeout(ensureStage,0);else{observer?.disconnect();observer=null;currentWorld=null;currentRegion=null;}});
  setInterval(()=>{if(state.stage==='corporation')ensureStage();},500);ensureStage();
}
