import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/ui/corporationMapZoom.js', import.meta.url), 'utf8');
const regionMatch = source.match(/const REGIONS=\[([^\]]+)\]/);
const regions = regionMatch?.[1].match(/'[^']+'/g)?.map(region => region.slice(1, -1));

test('Markets keeps the complete historical region order', () => {
  assert.deepEqual(regions, ['north-america', 'europe', 'home', 'asia', 'south']);
});

test('Markets arrows navigate forward and backward with the historical wraparound', () => {
  assert.match(source, /data-region-step="-1"/);
  assert.match(source, /data-region-step="1"/);
  assert.match(source, /const next=\(regionIndex\(currentRegion\)\+Number\(button\.dataset\.regionStep\)\+REGIONS\.length\)%REGIONS\.length/);

  const move = (region, step) => regions[(regions.indexOf(region) + step + regions.length) % regions.length];
  assert.equal(move('europe', 1), 'home');
  assert.equal(move('europe', -1), 'north-america');
  assert.equal(move('north-america', -1), 'south');
  assert.equal(move('south', 1), 'north-america');
});

test('Markets preserves current-region and locked-region visual states', () => {
  assert.match(source, /button\.classList\.toggle\('active',button\.dataset\.regionSwitch===currentRegion\)/);
  assert.match(source, /button\.classList\.toggle\('locked',isLocked\(button\.dataset\.regionSwitch\)\)/);
  assert.match(source, /card\.classList\.toggle\('visible',locked\)/);
  assert.match(source, /currentWorld\.querySelector\(`\.corp-marker\[data-corp-region="\$\{currentRegion\}"\]`\)/);
});

test('Markets has no wheel or swipe navigation state', () => {
  for (const removedFragment of [
    "addEventListener('wheel'",
    'deltaX',
    'wheelDelta',
    'wheelTriggered',
    'wheelEndTimer',
    'preventDefault',
    'regionTransitioning',
    'corp-region-slide'
  ]) {
    assert.equal(source.includes(removedFragment), false, `${removedFragment} must remain absent`);
  }
});
