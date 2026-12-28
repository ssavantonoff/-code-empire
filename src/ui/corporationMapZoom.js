import { corpIcon } from './corporationIcons.js';
import { CORPORATION_REGION_VIEW as REGION_VIEW, corporationCamera, regionMarkerStyle } from './corporationMapVisual.js';
export function bindCorporationMapZoom(state){
  const REGIONS=['north-america','europe','home','asia','south'];
  const REGION_LABELS={home:'Code Empire',europe:'Европа','north-america':'Северная Америка',asia:'Азия',south:'Новые рынки'};


  const style=document.createElement('style');
  style.textContent=`
    .corp-map-stage{position:absolute;inset:0;transform-origin:0 0;transform:translate3d(0,0,0) scale(1);transition:transform 1.8s cubic-bezier(.52,0,.18,1);will-change:transform}
    .corp-marker.north-america{left:19%;top:34%}.corp-marker.europe{left:47.5%;top:34%}.corp-marker.home{left:73.5%;top:30%}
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
    .corp-region-dots{display:flex;align-items:center;gap:11px}.corp-region-dot{position:relative;width:10px;height:10px;min-width:10px;padding:0;border:0;border-radius:50%;background:#4b6072;box-shadow:0 0 0 3px rgba(75,96,114,.12);cursor:pointer;transition:transform .25s ease,background .25s ease,box-shadow .25s ease}.corp-region-dot:hover{transform:scale(1.22);background:#7894aa}.corp-region-dot.active{transform:scale(1.35);background:#65bfff;box-shadow:0 0 0 4px rgba(101,191,255,.13),0 0 13px rgba(101,191,255,.7)}.corp-region-dot.locked{background:#71808c}.corp-region-dot.locked:after{content:'';position:absolute;left:50%;top:17px;transform:translateX(-50%);font-size:9px;opacity:.78}
    .corp-locked-region-card{position:absolute;z-index:22;left:50%;top:54%;transform:translate(-50%,-50%);width:min(310px,70%);padding:18px;text-align:center;border:1px solid rgba(185,205,220,.2);border-radius:18px;background:rgba(5,16,27,.82);box-shadow:0 18px 45px rgba(0,0,0,.42);backdrop-filter:blur(9px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .7s ease .45s,visibility 0s linear .45s}.corp-locked-region-card.visible{opacity:1;visibility:visible}.corp-locked-region-card b{display:grid;place-items:center;margin:0 auto 9px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.06);font-size:19px}.corp-locked-region-card strong{display:block;font-size:16px}.corp-locked-region-card small{display:block;margin-top:6px;color:#91a7ba;line-height:1.4}
    @media(max-width:820px){.corp-world.region-zoomed:not(.campaign-active) .corp-side{top:68px}.corp-world.campaign-active .corp-side{top:10px}}
    @media(max-width:820px){.corp-map-stage{transition-duration:1.65s}.corp-region-switcher{top:12px;gap:9px;padding:7px 10px}.corp-region-dots{gap:9px}}
  `;
  document.head.appendChild(style);

  const screen=()=>document.querySelector('#corporation-screen');
  let currentWorld=null,currentRegion=null,resizeTimer=null,exitTimer=null,lastNorthAmericaUnlocked=Boolean(state.corporationNorthAmericaUnlocked);

  function isLocked(region){return Boolean(region)&&region!=='home'&&region!=='europe'&&(region!=='north-america'||!state.corporationNorthAmericaUnlocked);}
  function regionIndex(region){const i=REGIONS.indexOf(region);return i>=0?i:0;}
  function campaignActive(){return Boolean(state.corporationEuropeCampaign);}

  function makeSwitcher(world){
    const host=screen()||world;let switcher=host.querySelector(':scope > .corp-region-switcher');if(switcher)return switcher;
    switcher=document.createElement('div');switcher.className='corp-region-switcher';
    switcher.innerHTML=`<button class="corp-region-arrow" data-region-step="-1">‹</button><div class="corp-region-dots">${REGIONS.map(region=>`<button class="corp-region-dot ${isLocked(region)?'locked':''}" data-region-switch="${region}" aria-label="${REGION_LABELS[region]}"></button>`).join('')}</div><button class="corp-region-arrow" data-region-step="1">›</button>`;
    host.appendChild(switcher);
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>button.addEventListener('click',()=>selectRegion(button.dataset.regionSwitch)));
    switcher.querySelectorAll('[data-region-step]').forEach(button=>button.addEventListener('click',()=>{const next=(regionIndex(currentRegion)+Number(button.dataset.regionStep)+REGIONS.length)%REGIONS.length;selectRegion(REGIONS[next]);}));
    return switcher;
  }

  function makeLockedCard(world){const host=screen()||world;let card=host.querySelector(':scope > .corp-locked-region-card');if(card)return card;card=document.createElement('div');card.className='corp-locked-region-card';host.appendChild(card);return card;}

  function syncNorthAmericaMarker(){
    if(!currentWorld||!state.corporationNorthAmericaUnlocked)return;
    const lock=currentWorld.querySelector('.corp-lock.na');if(!lock)return;
    const marker=document.createElement('button');marker.type='button';marker.className='corp-marker north-america';marker.dataset.corpRegion='north-america';marker.setAttribute('style',regionMarkerStyle('north-america'));marker.innerHTML=`<span class="corp-marker-card"><span class="icon">${corpIcon('globe')}</span><span><b>Северная Америка</b><small>Доступна · следующий регион</small></span></span>`;
    marker.addEventListener('click',()=>selectRegion('north-america'));
    lock.replaceWith(marker);
  }

  function ensureStage(){
    if(state.stage!=='corporation')return false;
    const world=screen()?.querySelector('.corp-world');if(!world)return false;
    if(world!==currentWorld){
      currentWorld=world;currentRegion=null;
      let stage=world.querySelector(':scope > .corp-map-stage');
      if(!stage){
        stage=document.createElement('div');stage.className='corp-map-stage';
        const movable=[...world.children].filter(el=>el.id!=='corp-side'&&!el.classList.contains('corp-region-switcher')&&!el.classList.contains('corp-locked-region-card')&&!el.classList.contains('corp-map-activity-card')&&!el.classList.contains('corp-map-activity-hint')&&!el.classList.contains('corp-world-top')&&!el.classList.contains('corp-ocean-grid'));
        world.insertBefore(stage,world.firstChild);movable.forEach(el=>stage.appendChild(el));
      }
      world.querySelectorAll('[data-corp-locked-region]').forEach(button=>button.addEventListener('click',()=>selectRegion(button.dataset.corpLockedRegion)));
      makeSwitcher(world);makeLockedCard(world);
    }
    syncNorthAmericaMarker();
    return true;
  }

  function updateVisuals(){
    if(!currentWorld)return;
    const switcher=makeSwitcher(currentWorld),locked=isLocked(currentRegion),activeCampaign=campaignActive();
    switcher.classList.toggle('visible',Boolean(currentRegion)&&!activeCampaign);
    currentWorld.classList.toggle('campaign-active',activeCampaign);
    switcher.querySelectorAll('[data-region-switch]').forEach(button=>{button.classList.toggle('active',button.dataset.regionSwitch===currentRegion);button.classList.toggle('locked',isLocked(button.dataset.regionSwitch));button.disabled=activeCampaign;});
    switcher.querySelectorAll('[data-region-step]').forEach(button=>button.disabled=activeCampaign);
    currentWorld.querySelectorAll('.corp-marker').forEach(marker=>marker.classList.remove('is-selected-region'));
    currentWorld.querySelectorAll('.corp-lock').forEach(lock=>lock.classList.remove('is-selected-lock'));
    currentWorld.querySelector(`.corp-marker[data-corp-region="${currentRegion}"]`)?.classList.add('is-selected-region');
    const lockClass=currentRegion==='north-america'?'na':currentRegion==='asia'?'asia':currentRegion==='south'?'south':null;
    if(lockClass)currentWorld.querySelector(`.corp-lock.${lockClass}`)?.classList.add('is-selected-lock');
    const card=makeLockedCard(currentWorld);card.classList.toggle('visible',locked);
    const northAmericaGoal=currentRegion==='north-america'?`<small>${corpIcon(state.corporationNorthAmericaReputationReady?'check':'unchecked')} Репутация Code Empire 40%<br>${corpIcon(state.corporationNorthAmericaEuropeReady?'check':'unchecked')} Две успешные кампании в Европе</small>`:'<small>Регион пока закрыт.<br>Сначала развивай доступные рынки.</small>';
    const markup=locked?`<b>${corpIcon('lock')}</b><strong>${REGION_LABELS[currentRegion]}</strong>${northAmericaGoal}`:'';if(card.innerHTML!==markup)card.innerHTML=markup;
  }

  function applyTransform(region){
    if(!ensureStage())return;
    const stage=currentWorld.querySelector(':scope > .corp-map-stage');if(!stage)return;
    const w=currentWorld.clientWidth,h=currentWorld.clientHeight;
    if(!w||!h)return;
    const cfg=region&&REGION_VIEW[region];
    const side=currentWorld.querySelector('#corp-side'),mobile=window.innerWidth<=820;
    let targetX=w*.5,targetY=h*(cfg?.screenY||.52);
    if(cfg&&side&&!side.classList.contains('hidden')&&!isLocked(region)){
      const wr=currentWorld.getBoundingClientRect(),sr=side.getBoundingClientRect();
      if(mobile&&!campaignActive())targetY=Math.max(70,(sr.top-wr.top)*.58);
      else if(!mobile)targetX=Math.max(w*.36,sr.left-wr.left-14)*.5;
    }
    const camera=corporationCamera({width:w,height:h,region,targetX,targetY,mobile});
    // The fitted map and HTML markers use one coordinate space, including on mobile.
    stage.style.width=`${camera.width}px`;stage.style.height=`${camera.height}px`;
    stage.style.transform=`translate3d(${camera.x.toFixed(1)}px,${camera.y.toFixed(1)}px,0) scale(${camera.scale})`;
  }

  function setZoom(region){
    if(!ensureStage())return;
    if(region){clearTimeout(exitTimer);currentWorld.querySelector('#corp-side')?.classList.remove('corp-region-exiting');}
    currentRegion=region||null;
    currentWorld.classList.remove('region-zoomed',...REGIONS.map(x=>`zoom-${x}`));
    if(currentRegion)currentWorld.classList.add('region-zoomed',`zoom-${currentRegion}`);
    updateVisuals();requestAnimationFrame(()=>applyTransform(currentRegion));
  }

  function selectRegion(region){
    if(!REGIONS.includes(region)||campaignActive())return;
    if(isLocked(region)){currentWorld?.querySelector('#corp-side')?.classList.add('hidden');setZoom(region);return;}
    window.dispatchEvent(new CustomEvent('corporation-request-region',{detail:region}));
  }

  function smoothExit(){
    if(!ensureStage()||!currentRegion||campaignActive())return;
    clearTimeout(exitTimer);
    const side=currentWorld.querySelector('#corp-side');side?.classList.add('corp-region-exiting');
    setZoom(null);
    exitTimer=setTimeout(()=>{side?.classList.add('hidden');side?.classList.remove('corp-region-exiting');},380);
  }

  window.addEventListener('corporation-region-opened',event=>{if(state.stage==='corporation'&&REGIONS.includes(event.detail))setZoom(event.detail);});
  window.addEventListener('corporation-campaign-state-changed',updateVisuals);
  window.addEventListener('corporation-world-rendered',()=>{if(state.stage==='corporation'){ensureStage();if(!currentRegion)setZoom(null);}});
  window.addEventListener('corporation-world-overview',()=>{if(state.stage==='corporation')smoothExit();});
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>applyTransform(currentRegion),120);});
  window.addEventListener('stage-change',event=>{if(event.detail!=='corporation'){currentWorld=null;currentRegion=null;}else setTimeout(ensureStage,0);});
  state.addEventListener('change',()=>{const unlocked=Boolean(state.corporationNorthAmericaUnlocked);if(unlocked===lastNorthAmericaUnlocked)return;lastNorthAmericaUnlocked=unlocked;if(ensureStage()){syncNorthAmericaMarker();updateVisuals();}});
  setInterval(()=>{if(state.stage==='corporation'&&campaignActive())updateVisuals();},500);
  if(ensureStage())setZoom(campaignActive()?'europe':null);
}
