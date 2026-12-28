import test from 'node:test';
import assert from 'node:assert/strict';
import { CORPORATION_REGION_VIEW, MAP_WIDTH, MAP_HEIGHT, corporationCamera, corporationMapMarkup, mapPoint, syncCorporationMapVisual, regionMarkerStyle } from '../src/ui/corporationMapVisual.js';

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
