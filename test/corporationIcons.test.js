import test from 'node:test';
import assert from 'node:assert/strict';
import { corpIcon, setCorporationNav } from '../src/ui/corporationIcons.js';
import { EUROPE_CAMPAIGN_STRATEGIES, EUROPE_CAMPAIGN_OBJECTIVES } from '../src/game/corporationCampaignRules.js';
import { DEAL_CATEGORIES, DEAL_TEMPLATES } from '../src/game/corporationDealRules.js';
import { PROJECT_ROLES, PROJECT_STRATEGIES, OPPORTUNITY_DEFINITIONS, PROBLEM_DEFINITIONS, SPECIAL_TASKS } from '../src/game/corporateProjectRules.js';

test('Corporation renders every rule-supplied icon as a non-interactive vector, including saved symbol variants', () => {
  const unknown = corpIcon('unrecognized');
  for (const definitions of [EUROPE_CAMPAIGN_STRATEGIES, EUROPE_CAMPAIGN_OBJECTIVES,
    DEAL_CATEGORIES, DEAL_TEMPLATES, PROJECT_ROLES, PROJECT_STRATEGIES, OPPORTUNITY_DEFINITIONS, PROBLEM_DEFINITIONS, SPECIAL_TASKS]) {
    for (const rule of Object.values(definitions)) {
      const svg = corpIcon(rule.icon);
      assert.notEqual(svg, unknown, rule.icon);
      assert.match(svg, /<svg [^>]+pointer-events="none"[^>]+aria-hidden="true"/);
      assert.doesNotMatch(svg, /[\p{Extended_Pictographic}\p{Regional_Indicator}]/u);
      assert.equal(corpIcon(rule.icon.replace(/\uFE0F/g, '')), svg);
    }
  }
  for (const invalid of ['<script>', 'constructor', '__proto__', null]) assert.equal(corpIcon(invalid), unknown);
});

test('Switching Headquarters tabs preserves visible labels and only patches the live deal counter', () => {
  let writes = 0, labelWrites = 0, markup='', text='';
  const label = {get textContent(){return text},set textContent(value){text=value;labelWrites++}};
  const button = {dataset:{tab:'growth'},set innerHTML(value){markup=value;writes++},
    querySelector(selector){return markup ? selector==='span' ? label : {} : null}};
  setCorporationNav(button, 1);
  assert.match(markup,/corp-vector-icon/); assert.equal(text,'Сделки · 1');
  setCorporationNav(button, 1); assert.equal(writes,1); assert.equal(labelWrites,1);
  setCorporationNav(button, 0); assert.equal(text,'Сделки'); assert.equal(writes,1); assert.equal(button.dataset.dealsLabel,text);
  button.dataset.tab='work'; setCorporationNav(button,3); assert.equal(text,'Рынки'); assert.equal(writes,2);
});
