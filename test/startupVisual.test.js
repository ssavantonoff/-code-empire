import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { startupVisualState, startupLayout, startupProject, STARTUP_STATIONS } from '../src/game/startupVisual.js';
import { freelancerIcon } from '../src/ui/freelancerIcons.js';
import { STARTUP_PROJECTS, STAFF } from '../src/game/earlyActions.js';
import { RANDOM_EVENTS } from '../src/ui/bindUI.js';

test('Startup scene derives staff, rack count and analytics from real saved progression', t=>{
  const data=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}});
  t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
  let state=new GameState();
  assert.ok(state.openStudio(0,true));
  assert.ok(state.addMoney(10_000_000)!==false);
  assert.ok(state.changeEarlyTeam('junior',0));
  assert.ok(state.fundStartup(0,true));
  const initial=startupVisualState(state);
  assert.deepEqual(initial.roles,['junior',...Array(11).fill(null)]);
  assert.deepEqual([initial.version,initial.users,initial.capacity,initial.income,initial.racks,initial.marketing],[1,100,1000,250,1,0]);
  assert.ok(state.changeEarlyTeam('senior',0));
  assert.ok(state.changeEarlyTeam('marketer',0));
  assert.ok(state.buyStartupGrowth('servers',2));
  assert.ok(state.buyStartupGrowth('product',2));
  assert.ok(state.buyStartupGrowth('marketing',1));
  assert.ok(state.buy('startup-click-tools',150000,s=>{s.clickPowerMs=550}));
  const developed=startupVisualState(state);
  assert.deepEqual(developed.roles,['junior','senior','marketer',...Array(9).fill(null)]);
  assert.deepEqual([developed.version,developed.users,developed.capacity,developed.income,developed.racks,developed.marketing,developed.tools],[2,750,3000,600,2,1,true]);
  assert.equal(developed.utilization,.25);
  state=new GameState();
  assert.deepEqual(startupVisualState(state),developed);
  assert.ok(state.changeEarlyTeam('marketer',1,true));
  assert.equal(startupVisualState(state).roles.filter(Boolean).length,2);
  assert.ok(state.startTimedContract());
  assert.equal(startupVisualState(state).active,true);
  assert.ok(state.completeProject(70000,2));
  assert.equal(startupVisualState(state).active,false);
});

test('Startup accommodates one founder and twelve independent, non-overlapping desks',()=>{
  assert.equal(STARTUP_STATIONS.length,13);
  assert.equal(STARTUP_STATIONS.filter(s=>s.founder).length,1);
  for(const [i,a] of STARTUP_STATIONS.entries()){
    for(const b of STARTUP_STATIONS.slice(i+1)){
      assert.ok(Math.abs(a.x-b.x)>=116||Math.abs(a.y-b.y)>=116);
    }
    const [x,y]=startupProject(a.x+57,a.y+12,100);
    assert.ok(x>0&&x<1410&&y>0&&y<975);
  }
  for(const width of [320,390,820,1280,1920]){
    const height=width<500?690:800;
    const full=startupLayout({width,height});
    const side=startupLayout({width,height,panelOpen:true,panelWidth:430,panelTop:220});
    assert.ok(full.scale>0&&side.scale>0&&side.scale<=full.scale);
    assert.ok(full.x+695*full.scale<=width);
    assert.ok(full.y+951*full.scale<=height);
    assert.ok(startupLayout({width,height,active:true}).scale<=full.scale);
  }
});

test('Startup actions, roles and events have real non-generic vector icons',()=>{
  const keys=[...STARTUP_PROJECTS.map(p=>p.id),...STAFF.map(s=>s.role),...RANDOM_EVENTS.startup.map(e=>e.id),'product','servers','marketing','startup-click-tools'];
  for(const id of keys)assert.notEqual(freelancerIcon(id),freelancerIcon('generic'),id);
  assert.equal(new Set(RANDOM_EVENTS.startup.map(e=>freelancerIcon(e.id))).size,7);
});
