import test from 'node:test';
import assert from 'node:assert/strict';
import { timedOutEventChoice } from '../src/ui/bindUI.js';
test('early random event deadline chooses the original fallback even if confirmation is required',()=>{
  const paid={cost:500}, negative={confirm:true};
  assert.equal(timedOutEventChoice([paid,negative]),negative);
  assert.equal(timedOutEventChoice([paid,negative],()=>['unavailable']),null);
  const decline={};assert.equal(timedOutEventChoice([{project:{}},decline]),decline);
});
test('single free outcome is still applied, but expiry does not spend or start a contract',()=>{
  const free={};assert.equal(timedOutEventChoice([free]),free);
  assert.equal(timedOutEventChoice([{cost:100}]),null);
  assert.equal(timedOutEventChoice([{project:{}}]),null);
  assert.equal(timedOutEventChoice([]),null);
});
