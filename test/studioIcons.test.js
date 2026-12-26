import test from 'node:test';
import assert from 'node:assert/strict';
import { RANDOM_EVENTS } from '../src/ui/bindUI.js';
import { freelancerIcon } from '../src/ui/freelancerIcons.js';

test('each real Studio random event has a dedicated vector icon', () => {
  const icons = RANDOM_EVENTS.studio.map(event => freelancerIcon(event.id));
  assert.equal(new Set(icons).size, RANDOM_EVENTS.studio.length);
  for (const icon of icons) {
    assert.match(icon, /^<svg class="ce-vector-icon"/);
    assert.notEqual(icon, freelancerIcon('generic'));
  }
});

test('Studio hotkeys use their own keyboard vector', () => {
  const icon = freelancerIcon('studio-hotkeys');
  assert.match(icon, /<rect/);
  assert.notEqual(icon, freelancerIcon('generic'));
  assert.doesNotMatch(icon, /⌨/);
});
