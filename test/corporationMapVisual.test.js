import test from 'node:test';
import assert from 'node:assert/strict';
import { CORPORATION_REGION_VIEW, MAP_WIDTH, MAP_HEIGHT, corporationCamera, corporationCameraViewport, corporationMarkerPoint, corporationMarkerPointInViewport, interpolateCorporationViewport, reframeCorporationViewport, CORPORATION_CAMERA_DURATION_MS, advanceCorporationCameraTime, corporationMapMarkup, mapPoint, syncCorporationMapVisual, regionMarkerStyle } from '../src/ui/corporationMapVisual.js';

test('world camera preserves map aspect ratio and fits the entire world at desktop and mobile widths',()=>{
 for(const [width,height] of [[1440,748],[390,700],[820,550],[2560,640]]){
  const c=corporationCamera({width,height});
  assert.ok(c.width<=width&&c.height<=height+1e-8);
  assert.ok(Math.abs(c.width/c.height-MAP_WIDTH/MAP_HEIGHT)<1e-8);
  assert.equal(c.scale,1);assert.ok(Math.abs(c.x*2+c.width-width)<1e-8);assert.ok(Math.abs(c.y*2+c.height-height)<1e-8);
 }
});
test('every regional marker and zoom camera share exact normalized coordinates',()=>{
 for(const [region,cfg] of Object.entries(CORPORATION_REGION_VIEW)){
  for(const mobile of [false,true]){
   const width=mobile?390:1440,height=748,targetX=mobile?195:490,targetY=mobile?180:374;
   const c=corporationCamera({width,height,region,targetX,targetY,mobile});
   assert.ok(Math.abs(c.x+cfg.x*c.width*c.scale-targetX)<1e-8,region);
   assert.ok(Math.abs(c.y+cfg.y*c.height*c.scale-targetY)<1e-8,region);
   assert.ok(c.scale>1);assert.ok(regionMarkerStyle(region).includes(`left:${cfg.x*100}%`));
  }
 }
 assert.ok(mapPoint(-98,43)[0]<mapPoint(13,49)[0]);
 assert.ok(mapPoint(13,49)[0]<mapPoint(66,55)[0]);
});
test('market lighting follows only actual persistent progress and active Europe campaign',()=>{
 const flags=new Set();const world={classList:{toggle:(k,on)=>on?flags.add(k):flags.delete(k)}};
 const state={corporationEuropeShare:0,corporationEuropeCampaign:null,corporationNorthAmericaUnlocked:false,corporationNorthAmericaView:{total:0}};
 syncCorporationMapVisual(world,state);assert.equal(flags.size,0);
 const developed={...state,corporationEuropeShare:12,corporationEuropeCampaign:{},corporationNorthAmericaUnlocked:true,corporationNorthAmericaView:{total:40}};
 syncCorporationMapVisual(world,developed);assert.equal(flags.size,4);
 syncCorporationMapVisual(world,{...developed,corporationEuropeCampaign:null});assert.equal(flags.has('corp-europe-running'),false);assert.equal(flags.size,3);
 assert.equal(developed.corporationEuropeShare,12);
 const markup=corporationMapMarkup();assert.match(markup,/corp-map-svg/);assert.match(markup,/ce-map-land/);assert.match(markup,/corp-connection-europe/);assert.doesNotMatch(markup,/data-corp-region/);
});

test('command centre includes separate environment, working operators and tabletop map layers',()=>{
 const markup=corporationMapMarkup();
 assert.match(markup,/class="corp-hq-room"/);
 assert.match(markup,/class="corp-hq-foreground"/);
 assert.equal((markup.match(/class="corp-hq-operator"/g)||[]).length,6);
 assert.equal((markup.match(/<image href=/g)||[]).length,6);
 assert.match(markup,/matrix\(\.8 \.15 -\.4 \.62 430 241\)/);
 assert.ok(markup.indexOf('class="corp-hq-room"')<markup.indexOf('class="corp-map-connections"'));
 assert.ok(markup.indexOf('class="corp-map-connections"')<markup.indexOf('class="corp-hq-foreground"'));
});

test('native-sized SVG viewport and unscaled HTML markers have identical scene coordinates',()=>{
 for(const [width,height] of [[1440,748],[390,700],[820,550],[2560,640]]){
  for(const mobile of [false,true])for(const region of [null,...Object.keys(CORPORATION_REGION_VIEW)]){
   const camera=corporationCamera({width,height,region,targetX:width*.34,targetY:height*.28,mobile});
   const [x,y,w,h]=corporationCameraViewport(camera,width,height);
   assert.ok(Math.abs(w/h-width/height)<1e-10);
   for(const [id,anchor] of Object.entries(CORPORATION_REGION_VIEW)){
    const marker=corporationMarkerPoint(camera,id);
    assert.ok(Math.abs(marker.x-(anchor.x*MAP_WIDTH-x)*width/w)<1e-8);
    assert.ok(Math.abs(marker.y-(anchor.y*MAP_HEIGHT-y)*height/h)<1e-8);
   }
  }
 }
 assert.equal(corporationMarkerPoint(corporationCamera({width:1440,height:748}),'invalid'),null);
});

test('camera travels continuously in native vector space with exact endpoints and shared marker projection',()=>{
 for(const [width,height] of [[1440,748],[390,700]]){
  const mobile=width<820;
  const overview=corporationCameraViewport(corporationCamera({width,height,mobile}),width,height);
  const europe=corporationCameraViewport(corporationCamera({width,height,region:'europe',targetX:width*.34,targetY:height*.3,mobile}),width,height);
  const home=corporationCameraViewport(corporationCamera({width,height,region:'home',targetX:width*.34,targetY:height*.3,mobile}),width,height);
  assert.deepEqual(interpolateCorporationViewport(overview,europe,0),overview);
  assert.deepEqual(interpolateCorporationViewport(overview,europe,1),europe);
  const redirected=interpolateCorporationViewport(overview,europe,.42);
  assert.deepEqual(interpolateCorporationViewport(redirected,home,0),redirected);
  assert.deepEqual(interpolateCorporationViewport(redirected,home,1),home);
  let prev=overview[2];
  for(let i=1;i<=100;i++){
   const v=interpolateCorporationViewport(overview,europe,i/100);
   assert.ok(v[2]<=prev+1e-8);
   assert.ok(Math.abs(v[2]/v[3]-width/height)<1e-8);
   prev=v[2];
   const marker=corporationMarkerPointInViewport(v,width,height,'europe');
   const anchor=CORPORATION_REGION_VIEW.europe;
   assert.ok(Math.abs(v[0]+marker.x/width*v[2]-anchor.x*MAP_WIDTH)<1e-8);
   assert.ok(Math.abs(v[1]+marker.y/height*v[3]-anchor.y*MAP_HEIGHT)<1e-8);
  }
  const reformatted=reframeCorporationViewport(redirected,height,width);
  assert.ok(Math.abs(reformatted[0]+reformatted[2]/2-redirected[0]-redirected[2]/2)<1e-8);
  assert.ok(Math.abs(reformatted[1]+reformatted[3]/2-redirected[1]-redirected[3]/2)<1e-8);
  assert.ok(Math.abs(reformatted[2]/reformatted[3]-height/width)<1e-8);
 }
 assert.ok(CORPORATION_CAMERA_DURATION_MS>=600&&CORPORATION_CAMERA_DURATION_MS<=850);
 let elapsed=0;
 for(let i=0;i<60;i++)elapsed=advanceCorporationCameraTime(elapsed,1000/60);
 assert.equal(elapsed,CORPORATION_CAMERA_DURATION_MS);
 assert.equal(advanceCorporationCameraTime(0,350),50);
 assert.equal(advanceCorporationCameraTime(50,-1),50);
 assert.equal(advanceCorporationCameraTime(CORPORATION_CAMERA_DURATION_MS-5,100),CORPORATION_CAMERA_DURATION_MS);
});
