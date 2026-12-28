import { CORPORATION_LAND_PATH } from '../assets/corporation-land.js';
import { COMMAND_PROJECT, TABLE_MATRIX, commandCenterBack, commandCenterFront } from './corporationCommandCenter.js';

// The art contains no gameplay state or actions. All marker anchors share the map projection.
export const MAP_WIDTH=1650, MAP_HEIGHT=1050;
const rawMapPoint=(lon,lat)=>[24+(lon+180)*1152/360,32+(84-lat)*636/142];
export const mapPoint=(lon,lat)=>COMMAND_PROJECT(...rawMapPoint(lon,lat));
const anchors={home:[66,55,3.8],europe:[13,49,4.0],'north-america':[-98,43,3.8],asia:[116,34,3.7],south:[25,-13,3.5]};
export const CORPORATION_REGION_VIEW=Object.fromEntries(Object.entries(anchors).map(([id,[lon,lat,scale]])=>{const [x,y]=mapPoint(lon,lat);return [id,{x:x/MAP_WIDTH,y:y/MAP_HEIGHT,scale,screenY:.52}];}));
export const regionMarkerStyle=id=>{const v=CORPORATION_REGION_VIEW[id];return `left:${v.x*100}%;top:${v.y*100}%`};
const point=(lon,lat)=>mapPoint(lon,lat).map(x=>x.toFixed(1));
// Hand-placed illustrative city clusters; no additional markets or country-specific actions.
const cityGroups={
 home:[[66,55,1.45],[37,56,.82],[49,55,.6],[82,55,.85],[60,56,.55],[92,57,.58],[105,52,.65],[132,48,.65]],
 europe:[[-.1,51.5,1.05],[2.35,48.86,1],[13.4,52.5,1.05],[4.9,52.3,.58],[19,47.5,.65],[12.5,42,.7],[-3.7,40.4,.8],[18,59.3,.62],[24.9,60.2,.6],[30.5,50.4,.55],[27,38,.63]],
 'north-america':[[-74,40.7,1.15],[-87.6,41.9,.8],[-122.3,47.6,.65],[-118.2,34.1,.9],[-97,32.8,.72],[-95.4,29.8,.6],[-79.4,43.7,.73],[-99.1,19.4,.7]],
 asia:[[139.7,35.6,.95],[121.5,31.2,.9],[116.4,39.9,.85],[77.2,28.6,.75],[103.8,1.3,.66],[100.5,13.8,.57],[127,37.5,.78]],
 south:[[-46.6,-23.5,.85],[-58.4,-34.6,.62],[-70.7,-33.5,.52],[-74,4.7,.58],[31.2,30,.7],[3.4,6.5,.72],[28,-26.2,.67],[36.8,-1.3,.48],[151.2,-33.9,.68],[145,-37.8,.5]],
};
const cityBuilding=(x,y,w,h,variant)=>`<g transform="translate(${x} ${y})"><path d="M0 0 ${w} -3 ${w} ${-h-3} 0 ${-h}Z" fill="#91a2a3"/><path d="M${w} -3 ${w+4} 0 ${w+4} ${-h} ${w} ${-h-3}Z" fill="#3e5964"/><path d="M0 ${-h} ${w} ${-h-3} ${w+4} ${-h} 4 ${-h+3}Z" fill="#c6bdab"/>${Array.from({length:Math.max(1,Math.floor(h/4))},(_,j)=>`<path class="corp-city-window" d="M2 ${-h+4+j*4}h${Math.max(1,w-4)}" style="--city-delay:${(variant+j)%7*-0.71}s"/>`).join('')}</g>`;
function city(lon,lat,size,index){const [x,y]=point(lon,lat);return `<g class="corp-city" transform="translate(${x} ${y})"><g transform="scale(${size*.78})"><ellipse cx="0" cy="3" rx="13" ry="6" fill="#091820" opacity=".55"/><ellipse class="corp-city-glow" cx="0" cy="1" rx="17" ry="10" fill="url(#ce-city-glow)"/><path d="M-13 3 0 -3 13 3 0 9Z" fill="#405951" stroke="#8caaa1" stroke-width=".45"/>${cityBuilding(-9,2,5,9,index)}${cityBuilding(0,-2,6,16,index+1)}${cityBuilding(6,4,5,11,index+2)}<circle cx="-12" cy="5" r=".8" fill="#f2cb8b"/><circle cx="13" cy="4" r=".7" fill="#f2cb8b"/></g></g>`;}
const ranges=[[-115,45,7],[-108,36,6],[-72,-20,7],[-70,-40,5],[10,46,6],[24,48,4],[46,42,6],[75,30,9],[88,30,8],[100,39,7],[37,-3,4],[29,-28,3],[145,-28,4]];
function mountains(lon,lat,n){const [x,y]=mapPoint(lon,lat);return `<g transform="translate(${x} ${y})" opacity=".66">${Array.from({length:n},(_,i)=>{const a=(i-(n-1)/2)*7,b=(i%3)*3-4,h=9+(i*7%8);return `<path d="M${a-7} ${b+4} ${a} ${b-h} ${a+8} ${b+3}Z" fill="#49646c"/><path d="M${a} ${b-h} ${a+8} ${b+3} ${a+1} ${b+2}Z" fill="#294854"/><path d="M${a-3} ${b-h+6} ${a} ${b-h} ${a+4} ${b-h+6} ${a+1} ${b-h+4}Z" fill="#a0b2b0" opacity=".7"/>`;}).join('')}</g>`;}
const woodland=[[[-123,50],[-111,58],[-96,55],[-80,50],[-71,47]],[[-60,-6],[-65,-17],[-52,-10]],[[-4,53],[6,55],[14,56],[17,47],[23,57],[29,55]],[[-5,35],[16,8],[24,3],[30,-7]],[ [42,56],[65,62],[85,62],[97,57],[114,52],[131,58],[112,23],[102,15],[145,-20] ]].flat();
function trees([lon,lat],seed){const [x,y]=mapPoint(lon,lat);return `<g transform="translate(${x} ${y})" opacity=".8">${Array.from({length:6},(_,i)=>{const a=((i*13+seed*3)%23)-11,b=((i*11+seed*7)%16)-8,h=5+(i+seed)%4;return `<path d="M${a} ${b+2}v2" stroke="#344b44" stroke-width=".8"/><path d="M${a-3} ${b+1} ${a} ${b-h} ${a+3} ${b+1} ${a} ${b+3}Z" fill="#284c47"/><path d="M${a} ${b-h} ${a+3} ${b+1} ${a} ${b+3}Z" fill="#193e3e"/>`;}).join('')}</g>`;}
const routes=[['europe','home',-50],['north-america','europe',-105]];
function connection(from,to,bend){const [x1,y1]=mapPoint(...anchors[from]),[x2,y2]=mapPoint(...anchors[to]);const d=`M${x1} ${y1} Q${(x1+x2)/2} ${Math.min(y1,y2)+bend} ${x2} ${y2}`;return `<g class="corp-connection corp-connection-${from}"><path d="${d}" class="corp-route-base"/><path d="${d}" class="corp-route-signal"/></g>`;}
export function corporationMapMarkup(){return `<svg class="corp-map-svg corp-illustrated-map" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
<defs><path id="ce-map-land" d="${CORPORATION_LAND_PATH}" fill-rule="evenodd"/><clipPath id="ce-map-clip"><use href="#ce-map-land"/></clipPath><linearGradient id="ce-map-surface" x1="0" y1="0" x2=".72" y2="1"><stop offset="0" stop-color="#6c8985"/><stop offset=".48" stop-color="#506f70"/><stop offset="1" stop-color="#435b64"/></linearGradient><radialGradient id="ce-city-glow"><stop stop-color="#f3bb75" stop-opacity=".48"/><stop offset="1" stop-color="#f3bb75" stop-opacity="0"/></radialGradient><radialGradient id="ce-region-light"><stop stop-color="#79c7ba" stop-opacity=".37"/><stop offset="1" stop-color="#79c7ba" stop-opacity="0"/></radialGradient></defs>
${commandCenterBack()}
<g transform="${TABLE_MATRIX}">
<use href="#ce-map-land" class="corp-land-shadow" transform="translate(0 6)" fill="#142b34" stroke="#142b34" stroke-width="4"/><use href="#ce-map-land" fill="url(#ce-map-surface)" stroke="#a2b3ad" stroke-width="1" stroke-linejoin="round"/>
<g clip-path="url(#ce-map-clip)"><g opacity=".34">${woodland.map(([lon,lat],i)=>{const [x,y]=rawMapPoint(lon,lat);return `<ellipse cx="${x}" cy="${y}" rx="${26+i%4*7}" ry="${13+i%3*3}" fill="#31564c" opacity=".65"/>`;}).join('')}</g>${Object.entries(anchors).map(([key,[lon,lat]])=>{const [x,y]=rawMapPoint(lon,lat);return `<ellipse class="corp-market-glow corp-market-${key}" cx="${x}" cy="${y}" rx="100" ry="72" fill="url(#ce-region-light)"/>`;}).join('')}</g></g>
${ranges.map(a=>mountains(...a)).join('')}${woodland.map(trees).join('')}
<g class="corp-map-connections">${routes.map(x=>connection(...x)).join('')}</g>
${Object.entries(cityGroups).map(([key,points])=>`<g class="corp-city-group corp-city-${key}">${points.map((c,i)=>city(...c,i)).join('')}</g>`).join('')}
${commandCenterFront()}</svg>`;}
export function syncCorporationMapVisual(world,state){if(!world)return;world.classList.toggle('corp-europe-established',Number(state.corporationEuropeShare)>0);world.classList.toggle('corp-europe-running',Boolean(state.corporationEuropeCampaign));world.classList.toggle('corp-na-open',Boolean(state.corporationNorthAmericaUnlocked));world.classList.toggle('corp-na-established',Number(state.corporationNorthAmericaView?.total)>0);}

export function fitCorporationMap(width,height){const w=Math.min(width*.94,height*.92*MAP_WIDTH/MAP_HEIGHT);return {width:w,height:w*MAP_HEIGHT/MAP_WIDTH};}
export function corporationCamera({width,height,region=null,targetX=width/2,targetY=height*.52,mobile=false}){
 const fitted=fitCorporationMap(width,height),cfg=region&&CORPORATION_REGION_VIEW[region];
 const scale=!cfg?1:mobile?Math.max(1.75,cfg.scale*.87):cfg.scale;
 const x=cfg?targetX-cfg.x*fitted.width*scale:(width-fitted.width)/2;
 const y=cfg?targetY-cfg.y*fitted.height*scale:(height-fitted.height)/2;
 return {...fitted,x,y,scale};
}

// The SVG is rendered at the actual viewport size rather than compositing a small
// raster layer and scaling it. Markers use this exact projection, in CSS pixels.
export function corporationCameraViewport(camera,width,height){
 const pixelsPerUnit=camera.width*camera.scale/MAP_WIDTH;
 const pixelsPerUnitY=camera.height*camera.scale/MAP_HEIGHT;
 return [-camera.x/pixelsPerUnit,-camera.y/pixelsPerUnitY,width/pixelsPerUnit,height/pixelsPerUnitY];
}
export function corporationMarkerPoint(camera,region){
 const cfg=CORPORATION_REGION_VIEW[region];
 if(!cfg)return null;
 return {x:camera.x+cfg.x*camera.width*camera.scale,y:camera.y+cfg.y*camera.height*camera.scale};
}

// Interpolating camera centre and zoom together keeps vector edges crisp.
// Geometric zoom feels even both ways; smoothstep gives a soft start and stop.
export const CORPORATION_CAMERA_DURATION_MS=760;
// Keep spatial steps bounded under a slow software renderer or background load.
// At normal refresh rates the nominal duration is unchanged.
export function advanceCorporationCameraTime(elapsed,delta){
 return Math.min(CORPORATION_CAMERA_DURATION_MS,elapsed+Math.max(0,Math.min(50,delta)));
}
export function interpolateCorporationViewport(from,to,progress){
 const t=Math.max(0,Math.min(1,progress));
 if(t===0)return [...from];
 if(t===1)return [...to];
 const eased=t*t*(3-2*t);
 const mix=(a,b)=>a+(b-a)*eased;
 const w=from[2]*Math.pow(to[2]/from[2],eased),h=from[3]*Math.pow(to[3]/from[3],eased);
 const cx=mix(from[0]+from[2]/2,to[0]+to[2]/2),cy=mix(from[1]+from[3]/2,to[1]+to[3]/2);
 return [cx-w/2,cy-h/2,w,h];
}
// On resize, preserve centre and visible area while matching the new aspect.
export function reframeCorporationViewport(viewport,width,height){
 const [x,y,w,h]=viewport;
 const unit=Math.max(w/width,h/height),nextW=width*unit,nextH=height*unit;
 return [x+(w-nextW)/2,y+(h-nextH)/2,nextW,nextH];
}
export function corporationMarkerPointInViewport(viewport,width,height,region){
 const cfg=CORPORATION_REGION_VIEW[region];
 if(!cfg)return null;
 const [x,y,w,h]=viewport;
 return {x:(cfg.x*MAP_WIDTH-x)*width/w,y:(cfg.y*MAP_HEIGHT-y)*height/h};
}
