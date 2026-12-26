import test from 'node:test';
import assert from 'node:assert/strict';
import {studioSeats,studioLayout} from '../src/game/studioVisual.js';

test('Studio presents exactly the real employee count and role composition',()=>{
  const staff={junior:3,middle:1,pm:1,senior:0,marketer:0};
  assert.deepEqual(studioSeats(staff),['junior','junior','junior','middle','pm',null]);
  staff.junior--;
  assert.deepEqual(studioSeats(staff),['junior','junior','middle','pm',null,null]);
  assert.deepEqual(studioSeats({}),Array(6).fill(null));
});

test('Studio layout keeps room centered in the uncovered area when panels open',()=>{
  const a=studioLayout({width:1400,height:760,panelOpen:true,panelWidth:430});
  const b=studioLayout({width:1400,height:760,panelOpen:true,panelWidth:430,eventOnLeft:true});
  assert.equal(a.scale,b.scale);
  assert.ok(b.x>a.x);
  assert.ok(studioLayout({width:1400,height:760,active:true}).scale<studioLayout({width:1400,height:760}).scale);
  const c=studioLayout({width:390,height:720,panelOpen:true,panelTop:220});
  assert.ok(c.scale>0 && c.scale<studioLayout({width:390,height:720}).scale);
  assert.ok(Math.abs((c.x+490*c.scale)-195)<1e-8);
});
