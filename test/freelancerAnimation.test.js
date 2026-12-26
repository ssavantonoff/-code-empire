import test from 'node:test';
import assert from 'node:assert/strict';
import { freelancerPose, coffeeCupPosition, mobileRoomLayout } from '../src/game/freelancerAnimation.js';
import { projectWord, projectRequirements } from '../src/game/earlyActions.js';
const pose = (time, extra = {}) => freelancerPose({time,idleSince:0,active:false,clickUntil:0,completedUntil:0,...extra});
test('idle poses include independent coffee reach, lift, and stretch without fake work', () => {
  assert.equal(pose(1000).coffeeReach,0);
  assert.ok(pose(10100).coffeeReach>.99);
  assert.equal(pose(10100).coffeeLift,0);
  assert.ok(pose(12000).coffeeLift>.99);
  assert.equal(pose(15000).coffeeReach,0);
  assert.ok(pose(21700).stretch>.99);
  assert.equal(pose(28000).stretch,0);
  assert.equal(pose(12000).active,false);
});
test('real contract overrides idle animation and only real feedback enables accelerated pose', () => {
  const working=pose(12000,{active:true});
  assert.equal(working.coffeeLift,0);
  assert.equal(working.stretch,0);
  assert.equal(working.accelerated,false);
  assert.notEqual(working.leftTap,working.rightTap);
  assert.equal(pose(12000,{active:true,clickUntil:12500}).accelerated,true);
  assert.equal(pose(12501,{active:true,clickUntil:12500}).accelerated,false);
  assert.equal(pose(12000,{clickUntil:12500}).accelerated,false);
});
test('completion response expires and cannot override a new active contract', () => {
  assert.ok(pose(10600,{completedUntil:12100}).celebration>.9);
  assert.equal(pose(12200,{completedUntil:12100}).finished,false);
  assert.equal(pose(10600,{completedUntil:12100,active:true}).celebration,0);
});
test('reduced motion keeps semantic feedback but disables optional movement', () => {
  const p=pose(12000,{active:true,clickUntil:12500,reduced:true});
  assert.equal(p.active,true);assert.equal(p.accelerated,true);
  for(const key of ['breath','glance','nod','leftTap','rightTap','coffeeReach','coffeeLift','stretch','celebration']) assert.equal(p[key],0,key);
  assert.equal(pose(12000,{reduced:true,completedUntil:13000}).finished,true);
});
test('Russian project requirements use correct counted noun without changing unlock rules', () => {
  for(const [n,word] of [[1,'проект'],[2,'проекта'],[5,'проектов'],[11,'проектов'],[14,'проектов'],[21,'проект'],[34,'проекта']]) {
    assert.equal(projectWord(n), word);
    assert.deepEqual(projectRequirements({completedProjects:n-1},{unlock:n}),[`Нужно выполнить ${n} ${word}.`]);
    assert.deepEqual(projectRequirements({completedProjects:n},{unlock:n}),[]);
  }
});

test('cup trajectory keeps the rim beside the head instead of crossing the face', () => {
  const head=[679,316], rest=[707,370];
  assert.deepEqual(coffeeCupPosition(rest,head,0),rest);
  assert.deepEqual(coffeeCupPosition(rest,head,1),[700,336]);
  for(let i=0;i<=100;i++){
    const [x,y]=coffeeCupPosition(rest,head,i/100);
    assert.ok(x-7>=head[0]+14-1e-8,`cup crosses face at ${i}`);
    assert.ok(y>=head[1]+20);
  }
});
test('mobile room visible bounds are centered, even with a tall bottom sheet', () => {
  for(const [width,height,sheetTop] of [[390,720,null],[390,720,408],[320,444,110],[768,880,230]]){
    const l=mobileRoomLayout({width,height,sheetTop});
    const left=l.x+125*l.scale,right=l.x+928*l.scale;
    assert.ok(Math.abs((left+right)/2-width/2)<.01);
    assert.ok(left>=9.99 && right<=width-9.99);
    assert.ok(l.y+665*l.scale<=(sheetTop??height));
  }
});
