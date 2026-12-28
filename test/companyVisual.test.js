import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { COMPANY_STATIONS, companyLayout, companyProject, companyVisualState } from '../src/game/companyVisual.js';
import { companyIconKey, companyIcon, setCompanyIcon } from '../src/ui/companyVisualIcons.js';
import { freelancerIcon } from '../src/ui/freelancerIcons.js';

test('Company visual state follows real department, specialization, task and business progression, including reload', t=>{
  const data=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}});
  t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
  let state=new GameState();
  assert.ok(state.openStudio(0,true));assert.ok(state.fundStartup(0,true));assert.ok(state.openCompany(0,true));
  assert.deepEqual(companyVisualState(state).levels,{engineering:1,sales:1,operations:1});
  assert.equal(companyVisualState(state).center,false);
  state.addMoney(50_000_000);
  for(const key of ['engineering','operations','sales'])for(let i=0;i<2;i++)assert.ok(state.upgradeDepartment(key,10000));
  assert.ok(state.buy('company-rnd-lab',10000,()=>{}));
  assert.ok(state.buy('company-click-4',10000,()=>{}));
  assert.ok(state.buy('company-analytics',10000,()=>{}));
  assert.ok(state.unlockCompanyBusinessCenter());
  assert.equal(state.completeCompanyBusiness('cloud',0,80,900,true,10000).ok,true);
  assert.ok(state.completeCompanyTask('sales',true));
  const visual=companyVisualState(state);
  assert.deepEqual(visual.levels,{engineering:3,sales:3,operations:3});
  assert.deepEqual(visual.specialization,{engineering:true,sales:false,operations:false});
  assert.deepEqual(visual.businesses,{cloud:1,analytics:0,security:0,hosting:0});
  assert.equal(visual.center,true);assert.equal(visual.tools,4);assert.equal(visual.completed,1);assert.equal(visual.analytics,true);
  state=new GameState();assert.deepEqual(companyVisualState(state),visual);
  assert.ok(state.startTimedContract());assert.equal(companyVisualState(state).active,true);
  assert.ok(state.completeProject(10000,2));assert.equal(companyVisualState(state).active,false);
});
test('Company department positions stay separate and mobile layout reserves space for panel and progress',()=>{
  assert.equal(COMPANY_STATIONS.length,16);
  for(const department of ['engineering','sales','operations'])assert.deepEqual(COMPANY_STATIONS.filter(x=>x.department===department).map(x=>x.slot).sort(),[0,1,2,3,4]);
  for(const [i,s] of COMPANY_STATIONS.entries()){
    for(const o of COMPANY_STATIONS.slice(i+1))assert.ok(Math.abs(s.x-o.x)>=116||Math.abs(s.y-o.y)>=116);
    const [x,y]=companyProject(s.x+57,s.y+12,100);assert.ok(x>0&&x<1810&&y>0&&y<1170);
  }
  for(const width of [320,390,820,1280,1920]){
    const height=width<500?690:800;
    const full=companyLayout({width,height}),panel=companyLayout({width,height,panelOpen:true,panelWidth:430,panelTop:220});
    assert.ok(full.scale>0&&panel.scale>0&&panel.scale<=full.scale);
    assert.ok(full.x+874*full.scale<=width);assert.ok(full.y+1154*full.scale<=height);
    if(width>820){const event=companyLayout({width,height,panelOpen:true,panelWidth:430,eventOnLeft:true});assert.ok(event.x>panel.x);}
  }
});
test('Company business, events and department symbols use distinct shared SVG icons',()=>{
  for(const symbol of ['🏙️','📊','☁️','🛡️','🔒','🧠','🤝','🎧','🚨','🏆','📑','🧪','📣','🖥️','✅'])
    assert.notEqual(freelancerIcon(companyIconKey(symbol)),freelancerIcon('generic'),symbol);
});

test('Company locked goals and completion badges update SVG without rebuilding unchanged icon nodes',()=>{
  let html='',writes=0;
  const node={dataset:{},get innerHTML(){return html},set innerHTML(value){html=value;writes++},querySelector(){return html.includes('ce-vector-icon')?{}:null}};
  setCompanyIcon(node,'unchecked');assert.equal(html,freelancerIcon('unchecked'));assert.equal(writes,1);
  // Passive income updates can refresh the same goal repeatedly.
  for(let i=0;i<20;i++)setCompanyIcon(node,'unchecked');
  assert.equal(writes,1);
  setCompanyIcon(node,'check');assert.equal(html,freelancerIcon('check'));assert.equal(writes,2);
  setCompanyIcon(node,'lock');assert.equal(html,freelancerIcon('lock'));assert.equal(writes,3);
  assert.equal(companyIcon('💻'),freelancerIcon('laptop2'));
  assert.equal(companyIcon('☕'),freelancerIcon('coffee'));
  assert.equal(companyIcon('🎧'),freelancerIcon('headset'));
});
