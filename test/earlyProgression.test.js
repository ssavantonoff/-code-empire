import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/game/GameState.js';
import { FREELANCER_PROJECTS, STUDIO_PROJECTS, STARTUP_PROJECTS, FREELANCER_UPGRADES, STUDIO_UPGRADES, STUDIO_PRICE, STARTUP_PRICE, STARTUP_GOALS, startupOffer, staffOffer, projectRequirements, earlyPassiveIncomeRate } from '../src/game/earlyActions.js';
function fresh(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage'), map=new Map();
  Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},configurable:true});
  t.after(()=>before?Object.defineProperty(globalThis,'localStorage',before):delete globalThis.localStorage);
  return new GameState();
}

test('Freelancer earnings and order rewards are separate and persist',t=>{
  let state=fresh(t);
  state.addMoney(7500);
  const automation=FREELANCER_UPGRADES.find(x=>x.id==='automation');
  assert.equal(state.buy(automation.id,automation.price,automation.effect),true);
  const speed=state.speedMultiplier,project=FREELANCER_PROJECTS[0];
  const initial=state.money;
  for(let i=0;i<20;i++)state.accruePassiveIncome(i%2?13:12);
  assert.equal(earlyPassiveIncomeRate(state),50);
  assert.equal(state.completeProject(project.reward,project.rep),true);
  assert.equal(state.money,initial+250+project.reward);
  assert.equal(state.speedMultiplier,speed);
  state=new GameState();
  assert.equal(state.money,initial+250+project.reward);
  assert.equal(earlyPassiveIncomeRate(state),50);
});
test('Studio contracts unlock progressively, with identical requirements after reload',t=>{
  let state=fresh(t);
  state.addMoney(100000);state.openStudio(0,true);
  for (const [rep,expected] of [[15,1],[24,1],[25,2],[34,2],[35,3],[49,3],[50,4],[65,4]]){
    state.setReputation(rep);
    const enabled=STUDIO_PROJECTS.filter(p=>!projectRequirements(state,p).length);
    assert.equal(enabled.length,expected);
    assert.equal(STUDIO_PROJECTS.filter(p=>!projectRequirements(new GameState(),p).length).length,expected);
  }
  assert.equal(projectRequirements(state,STUDIO_PROJECTS[0]).length,0);
});
test('Startup goals attainable without random events and remain synchronized with transition',t=>{
  let state=fresh(t);
  state.addMoney(10_000_000);state.openStudio(0,true);state.fundStartup(0,true);
  state.setReputation(70);
  for (let i=0;i<3;i++)assert.equal(state.buyStartupGrowth('servers',state.serverLevel+1),true);
  for (let i=0;i<4;i++)assert.equal(state.buyStartupGrowth('product',state.productLevel+1),true);
  for (let i=0;i<3;i++)assert.equal(state.buyStartupGrowth('marketing',state.marketingLevel+1),true);
  assert.equal(state.canOpenCompany,false);
  assert.equal(state.buyStartupGrowth('marketing',4),true);
  assert.equal(state.productUsers,6700);assert.equal(state.serverCapacity,7000);assert.equal(state.productIncomePerSecond,3900);
  assert.equal(state.canOpenCompany,true);
  state=new GameState();assert.equal(state.canOpenCompany,true);
  assert.equal(state.openCompany(1_500_000),true);
  assert.equal(new GameState().stage,'company');
});
test('Final Startup investments unlock at reputation 50 and 65, including reload',t=>{
  let s=fresh(t);s.addMoney(10_000_000);s.openStudio(0,true);s.fundStartup(0,true);
  for(let i=0;i<3;i++)s.buyStartupGrowth('servers',s.serverLevel+1);
  for(let i=0;i<3;i++)s.buyStartupGrowth('product',s.productLevel+1);
  for(let i=0;i<3;i++)s.buyStartupGrowth('marketing',s.marketingLevel+1);
  s.setReputation(49);assert.equal(s.buyStartupGrowth('product',5),false);
  s.setReputation(50);assert.equal(s.buyStartupGrowth('product',5),true);
  s.setReputation(64);s=new GameState();assert.equal(s.buyStartupGrowth('marketing',4),false);
  s.setReputation(65);assert.equal(s.buyStartupGrowth('marketing',4),true);
  assert.equal(s.canOpenCompany,false);s.setReputation(70);assert.equal(s.canOpenCompany,true);
});

test('Full servers cannot block required Startup growth permanently, including legacy event users',t=>{
  let state=fresh(t);
  state.addMoney(10_000_000);state.openStudio(0,true);state.fundStartup(0,true);
  for(let i=0;i<3;i++)state.buyStartupGrowth('servers',state.serverLevel+1);
  // A prior random event/legacy save may already have filled the servers.
  state.productUsers=7000;state.setReputation(70);state.saveProgress();
  state=new GameState();
  for(const kind of ['product','marketing']){
    for(let i=0;i<4;i++){
      const offer=startupOffer(state,kind);
      assert.equal(offer.users,0);
      assert.equal(state.buyStartupGrowth(kind,offer.level),true);
      assert.equal(state.productUsers,7000);
    }
  }
  state.setReputation(70);
  assert.equal(state.productIncomePerSecond,3900);
  assert.equal(state.canOpenCompany,true);
});

// Deterministic play-through using the real catalogs, actual state actions and
// active seconds. No DEV transitions, random event income or free purchases.
function simulate(t, clickRate){
  let state=fresh(t),seconds=0,orders=0;
  const results=[];
  function wait(time){seconds+=time;state.accruePassiveIncome(earlyPassiveIncomeRate(state)*time);}
  function buy(upgrade){return state.money>=upgrade.price&&state.buy(upgrade.id,upgrade.price,upgrade.effect);}
  function order(projects){
    const available=projects.filter(p=>!projectRequirements(state,p).length);
    const project=available.at(-1),duration=project.duration/state.speedMultiplier/(1000+state.clickPowerMs*clickRate);
    wait(duration);assert.equal(state.completeProject(project.reward,project.rep),true);orders++;
  }
  let begin=0,firstOrder=0;
  while((!state.canOpenStudio||state.money<STUDIO_PRICE)&&orders<100){
    // Buy automation as soon as possible; laptop and experience pay back later.
    for(const id of ['automation','laptop2','experience1','dev1','monitor']){
      const up=FREELANCER_UPGRADES.find(x=>x.id===id);
      if(!state.purchases.has(id)&& (id==='automation'||state.money>=up.price+7500))buy(up);
    }
    order(FREELANCER_PROJECTS);
  }
  assert.ok(state.canOpenStudio&&state.money>=STUDIO_PRICE);
  results.push({stage:'freelancer',seconds:Math.round(seconds-begin),orders:orders-firstOrder});
  assert.equal(state.openStudio(STUDIO_PRICE),true);
  begin=seconds;firstOrder=orders;
  while(!state.canFundStartup&&orders<200){
    for(const role of ['junior','middle','pm']){
      const offer=staffOffer(state,role);
      const desired={junior:3,middle:2,pm:1}[role];
      if(offer.count<desired&&!offer.requiredReputation&&!offer.full&&state.money>=offer.price)state.changeEarlyTeam(role,offer.count);
    }
    for(const id of ['studio-ads','studio-cloud','studio-sales','studio-crm','studio-processes']){
      const up=STUDIO_UPGRADES.find(x=>x.id===id);if(!state.purchases.has(id))buy(up);
    }
    order(STUDIO_PROJECTS);
  }
  assert.equal(state.canFundStartup,true);results.push({stage:'studio',seconds:Math.round(seconds-begin),orders:orders-firstOrder});
  assert.equal(state.fundStartup(STARTUP_PRICE),true);
  begin=seconds;firstOrder=orders;
  let readyRep=null,readyGrowth=null;
  while((!state.canOpenCompany||state.money<1_500_000)&&orders<300){
    // Purchase a growth action when funds/space permit. Prefer product to unlock more contracts.
    for(const kind of ['product','marketing','servers']){
      const offer=startupOffer(state,kind);
      if(offer&&state.money>=offer.price)state.buyStartupGrowth(kind,offer.level);
    }
    if(!readyRep&&state.reputation>=70)readyRep=Math.round(seconds-begin);
    if(!readyGrowth&&Object.entries(STARTUP_GOALS).filter(([k])=>k!=='reputation').every(([k,v])=>state[k]>=v))readyGrowth=Math.round(seconds-begin);
    if(state.canOpenCompany&&state.money>=1_500_000)break;
    order(STARTUP_PROJECTS);
  }
  assert.ok(state.canOpenCompany&&state.money>=1_500_000);
  if(readyRep==null)readyRep=Math.round(seconds-begin);if(readyGrowth==null)readyGrowth=Math.round(seconds-begin);
  results.push({stage:'startup',seconds:Math.round(seconds-begin),orders:orders-firstOrder,readyRep,readyGrowth});
  assert.equal(state.openCompany(1_500_000),true);
  assert.equal(new GameState().stage,'company');
  return results;
}
for(const clickRate of [0,2])test(`Early progression is achievable at ${clickRate} clicks/sec`,t=>{
  const result=simulate(t,clickRate);t.diagnostic(JSON.stringify(result));
});

test('Chapter transition waits until the current contract reward is committed',t=>{
  let s=fresh(t);s.money=100000;s.reputation=70;s.completedProjects=10;s.automation=true;s.saveProgress();
  assert.equal(s.canOpenStudio,true);
  assert.equal(s.startTimedContract(),true);
  assert.equal(s.startTimedContract(),false);
  assert.equal(s.canOpenStudio,false);
  assert.equal(s.openStudio(STUDIO_PRICE),false);
  assert.equal(s.completeProject(300,2),true);
  assert.equal(s.activeContract,false);
  assert.equal(s.canOpenStudio,true);
  assert.equal(s.openStudio(STUDIO_PRICE),true);
  s=new GameState();assert.equal(s.stage,'studio');assert.equal(s.activeContract,false);
});
