import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NORTH_AMERICA_CARDS, NORTH_AMERICA_SEGMENTS, canUnlockNorthAmerica, northAmericaIncome,
  northAmericaStartingMomentum, northAmericaPressure, northAmericaReputation, northAmericaAssetBonuses,
  northAmericaAssetSnapshot, hasNorthAmericaMajorPlayer, northAmericaOverview, createNorthAmericaState,
  generateNorthAmericaRounds, northAmericaCardSegments, previewNorthAmericaCard, resolveNorthAmericaRound,
  createNorthAmericaQuarter, normalizeNorthAmericaState
} from '../src/game/northAmericaRules.js';

export function seeded(seed) {
  let current = seed >>> 0;
  return () => ((current = (1664525 * current + 1013904223) >>> 0) / 4294967296);
}
const positions = (enterprise = 0, consumer = 0, ecosystem = 0) => ({ enterprise, consumer, ecosystem });
const snapshot = (overrides = {}) => ({ codeCloudStage: 0, codeCloudSpecialization: null, ownedSaasCount: 0, fullyDevelopedSaasCount: 0, ecosystemPosition: 0, ...overrides });
function activeRegion(strategy = 'enterprise', before = positions(), asset = snapshot()) {
  const region = { ...createNorthAmericaState(), unlocked: true, positions: before };
  region.activeQuarter = createNorthAmericaQuarter(region, asset, strategy, seeded(42));
  region.activeQuarter.rounds = Array.from({ length: 5 }, () => ({ cards: [
    { templateId: 'corporate_tender' }, { templateId: 'corporate_ecosystem' }, { templateId: 'counteroffer' }
  ], targetIndex: 0 }));
  return region;
}

test('North America unlock requires both existing prerequisites', () => {
  assert.equal(canUnlockNorthAmerica(39, 2), false);
  assert.equal(canUnlockNorthAmerica(40, 1), false);
  assert.equal(canUnlockNorthAmerica(40, 2), true);
});

test('The pool is exactly the ten baseline templates with canonical prices and rewards', () => {
  assert.equal(Object.keys(NORTH_AMERICA_CARDS).length, 10);
  const values = Object.values(NORTH_AMERICA_CARDS).map(card => [card.cost, card.ignored, card.weight]);
  assert.deepEqual(values, [[1800000, 16, 2], [1400000, 12, 1], [1800000, 16, 2], [1200000, 12, 1],
    [1500000, 14, 2], [1000000, 10, 1], [2200000, 18, 2], [2200000, 18, 2], [900000, 0, 0], [2600000, 22, 3]]);
  assert.deepEqual(Object.values(NORTH_AMERICA_CARDS).slice(0, 8).map(card => card.rewards), [
    { enterprise: 8 }, { enterprise: 6 }, { consumer: 8 }, { consumer: 6 }, { ecosystem: 7 }, { ecosystem: 5 },
    { enterprise: 5, ecosystem: 5 }, { consumer: 5, ecosystem: 5 }
  ]);
});

test('Permanent income has the specified five endpoints and no extra multiplier', () => {
  for (const [input, expected] of [[positions(), 0], [positions(100), 17000], [positions(0, 100), 17000],
    [positions(0, 0, 100), 12000], [positions(100, 100, 100), 46000]]) assert.equal(northAmericaIncome(input), expected);
});

test('Ecosystem starting momentum covers every boundary', () => {
  for (const [input, expected] of [[0, 20], [24, 20], [25, 18], [49, 18], [50, 16], [74, 16], [75, 14], [99, 14], [100, 12]]) {
    assert.equal(northAmericaStartingMomentum(input), expected);
  }
});

test('Pressure covers every boundary', () => {
  for (const [input, expected] of [[0, 1.1], [29, 1.1], [30, 1], [59, 1], [60, .85], [79, .85], [80, .7], [100, .7]]) {
    assert.equal(northAmericaPressure(input), expected);
  }
});

test('Asset bonuses use completed stage and acquired SaaS development only', () => {
  for (const stage of [0, 1, 2, 3]) {
    const expected = stage < 2 ? 0 : stage - 1;
    assert.deepEqual(northAmericaAssetBonuses(snapshot({ codeCloudSpecialization: 'enterprise', codeCloudStage: stage })), positions(expected));
    assert.deepEqual(northAmericaAssetBonuses(snapshot({ codeCloudSpecialization: 'scale', codeCloudStage: stage })), positions(0, expected));
  }
  assert.deepEqual(northAmericaAssetBonuses(snapshot({ codeCloudSpecialization: 'unknown', codeCloudStage: 3 })), positions());
  for (const [owned, developed, expected] of [[1, 1, 0], [2, 0, 1], [3, 1, 1], [2, 2, 2]]) {
    assert.equal(northAmericaAssetBonuses(snapshot({ ownedSaasCount: owned, fullyDevelopedSaasCount: developed })).ecosystem, expected);
  }
  const game = { corporationProducts: { codeCloud: { developmentStage: 2, specialization: 'enterprise', runningUpgrade: { targetLevel: 3 } } },
    corporationAssets: [{ upgradeLevel: 2 }, { upgradeLevel: 1, runningUpgrade: { targetLevel: 2 } }, { acquired: false, upgradeLevel: 2 }],
    corporationNorthAmerica: { positions: positions(0, 0, 50) } };
  assert.deepEqual(northAmericaAssetSnapshot(game, 'consumer'), { selectedStrategy: 'consumer', codeCloudSpecialization: 'enterprise',
    codeCloudStage: 2, ownedSaasCount: 2, fullyDevelopedSaasCount: 1, ecosystemPosition: 50 });
});

test('Normal rewards apply asset, matching strategy, pressure, rounding, then capacity', () => {
  const region = activeRegion('enterprise', positions(), snapshot({ codeCloudStage: 3, codeCloudSpecialization: 'enterprise', ownedSaasCount: 2, fullyDevelopedSaasCount: 2 }));
  region.activeQuarter.momentum = 67;
  assert.deepEqual(previewNorthAmericaCard(region, 0, 10000000).rewards, { enterprise: 10 });
  assert.deepEqual(previewNorthAmericaCard(region, 1, 10000000).rewards, { enterprise: 7, ecosystem: 6 });
  region.activeQuarter.strategy = 'ecosystem';
  assert.deepEqual(previewNorthAmericaCard(region, 1, 10000000).rewards, { enterprise: 6, ecosystem: 7 });
  region.positions.enterprise = 97;
  region.activeQuarter.gains.enterprise = 1;
  const capped = previewNorthAmericaCard(region, 0, 10000000);
  assert.equal(capped.rewards.enterprise, 2);
  assert.equal(capped.limited.enterprise, true);
  assert.equal(capped.maxed.enterprise, true);
  assert.equal(capped.cost, 1800000);
});

test('Each strategy boosts only its matching segment, including mixed cards', () => {
  const expected = { enterprise: { enterprise: 6, ecosystem: 5 }, consumer: { enterprise: 5, ecosystem: 5 }, ecosystem: { enterprise: 5, ecosystem: 6 } };
  for (const strategy of NORTH_AMERICA_SEGMENTS) {
    const region = activeRegion(strategy);
    region.activeQuarter.momentum = 30;
    assert.deepEqual(previewNorthAmericaCard(region, 1, 10000000).rewards, expected[strategy]);
    region.activeQuarter.rounds[0].cards[0] = { templateId: 'nationwide_launch' };
    assert.deepEqual(previewNorthAmericaCard(region, 0, 10000000).rewards, { consumer: strategy === 'consumer' ? 10 : 8 });
  }
});

test('Momentum target, ignored, Skip and Counteroffer use the pre-decision pressure', () => {
  const region = activeRegion();
  for (const [choice, momentum] of [[0, 15], [1, 36], ['skip', 36], [2, 0]]) {
    const outcome = resolveNorthAmericaRound(region, choice, 10000000);
    assert.equal(outcome.region.activeQuarter.momentum, momentum);
    assert.equal(outcome.decision.beforePressure, 1.1);
    if (choice === 1) assert.deepEqual(outcome.decision.gains, { enterprise: 7, ecosystem: 6 });
    if (choice === 'skip') assert.deepEqual(outcome.decision.gains, positions());
  }
  region.activeQuarter.momentum = 99;
  assert.equal(resolveNorthAmericaRound(region, 'skip', 0).region.activeQuarter.momentum, 100);
  region.activeQuarter.momentum = 2;
  assert.equal(resolveNorthAmericaRound(region, 0, 10000000).region.activeQuarter.momentum, 0);
});

test('Every target penalty is canonical, including Major Market Opportunity', () => {
  for (const [id, card] of Object.entries(NORTH_AMERICA_CARDS)) {
    if (!card.weight) continue;
    const region = activeRegion();
    region.activeQuarter.rounds[0].cards[0] = { templateId: id, ...(id === 'major_opportunity' ? { segment: 'consumer' } : {}) };
    assert.equal(resolveNorthAmericaRound(region, 'skip', 0).region.activeQuarter.momentum, 20 + card.ignored);
    if (id === 'major_opportunity') assert.deepEqual(previewNorthAmericaCard(region, 0, 10000000).rewards, { consumer: 12 });
  }
});

test('Counteroffer is fixed +3 and clips only capacity, regardless of all bonuses and pressure', () => {
  const region = activeRegion('enterprise', positions(98), snapshot({ codeCloudStage: 3, codeCloudSpecialization: 'enterprise' }));
  region.activeQuarter.momentum = 80;
  const outcome = resolveNorthAmericaRound(region, 2, 10000000);
  assert.deepEqual(outcome.decision.gains, { enterprise: 2 });
  assert.equal(outcome.region.activeQuarter.momentum, 60);
  assert.equal(outcome.cost, 900000);
});

test('Earlier rewards never change when a later decision changes pressure', () => {
  const first = resolveNorthAmericaRound(activeRegion(), 1, 10000000).region;
  const earlierGains = { ...first.activeQuarter.gains };
  const second = resolveNorthAmericaRound(first, 'skip', 0).region;
  const third = resolveNorthAmericaRound(second, 2, 10000000).region;
  assert.equal(second.activeQuarter.momentum, 52);
  assert.deepEqual(second.activeQuarter.gains, earlierGains);
  assert.equal(third.activeQuarter.gains.ecosystem, earlierGains.ecosystem);
});

test('Generated quarters obey quotas, no duplicates, cap eligibility, specials and target constraints', () => {
  const starts = [positions(), positions(100), positions(0, 100), positions(0, 0, 100), positions(100, 100, 91), positions(100, 90, 100), positions(91, 100, 100)];
  const seen = new Set();
  for (const start of starts) {
    const active = NORTH_AMERICA_SEGMENTS.filter(segment => start[segment] < 100);
    for (let seed = 0; seed < 150; seed++) {
      const rounds = generateNorthAmericaRounds(start, seeded(seed));
      assert.equal(rounds.length, 5);
      const counts = Object.fromEntries(active.map(segment => [segment, 0]));
      let counters = 0, majors = 0;
      for (const round of rounds) {
        assert.equal(round.cards.length, active.length === 1 ? 2 : 3);
        assert.equal(new Set(round.cards.map(card => card.templateId)).size, round.cards.length);
        const target = round.cards[round.targetIndex];
        assert.notEqual(target.templateId, 'counteroffer');
        const represented = new Set();
        for (const card of round.cards) {
          seen.add(card.templateId);
          counters += Number(card.templateId === 'counteroffer');
          majors += Number(card.templateId === 'major_opportunity');
          for (const segment of northAmericaCardSegments(card)) {
            assert.ok(active.includes(segment));
            counts[segment]++;
            represented.add(segment);
          }
        }
        if (active.length >= 2) assert.ok(represented.size >= 2);
        if (round.cards.some(card => card.templateId === 'counteroffer')) assert.equal(northAmericaCardSegments(target).length, 1);
      }
      assert.ok(counters <= 1);
      assert.ok(majors <= 1);
      const minimum = active.length === 3 ? 4 : active.length === 2 ? 6 : 0;
      assert.ok(Object.values(counts).every(value => value >= minimum), JSON.stringify({ seed, start, counts }));
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(NORTH_AMERICA_CARDS).sort());
  assert.deepEqual(generateNorthAmericaRounds(positions(100, 100, 100), seeded(0)), []);
});

test('Constant RNG still yields a valid schedule and strategy never biases it', () => {
  for (const rng of [() => 0, () => .999999]) assert.equal(generateNorthAmericaRounds(positions(), rng).length, 5);
  const quarters = NORTH_AMERICA_SEGMENTS.map(strategy => createNorthAmericaQuarter({ ...createNorthAmericaState(), unlocked: true }, snapshot(), strategy, seeded(123)));
  assert.deepEqual(quarters[0].rounds, quarters[1].rounds);
  assert.deepEqual(quarters[1].rounds, quarters[2].rounds);
});

test('Reputation table, Major Player conditions, Leader and full development follow baseline', () => {
  for (const [input, expected] of [[0, -1], [19, -1], [20, 0], [29, 0], [30, 1], [39, 1], [40, 2], [49, 2], [50, 3], [90, 3]]) assert.equal(northAmericaReputation(input), expected);
  assert.equal(hasNorthAmericaMajorPlayer(positions(100, 49, 11)), false);
  assert.equal(hasNorthAmericaMajorPlayer(positions(60, 50, 50)), true);
  const cases = [[positions(), false, 'Market Entry'], [positions(39), false, 'Market Entry'], [positions(40), false, 'Foothold'],
    [positions(89), false, 'Foothold'], [positions(90), false, 'Established'], [positions(60, 50, 50), true, 'Major Player'],
    [positions(100, 70, 49), true, 'Major Player'], [positions(100, 70, 50), true, 'Market Leader'], [positions(100, 100, 100), true, 'Market Leader']];
  for (const [before, majorPlayerReached, status] of cases) {
    const overview = northAmericaOverview({ ...createNorthAmericaState(), positions: before, majorPlayerReached }, snapshot());
    assert.equal(overview.status, status);
    assert.equal(overview.fullyDeveloped, Object.values(before).every(value => value === 100));
  }
  assert.equal(northAmericaOverview({ ...createNorthAmericaState(), positions: positions(100, 49, 11) }, snapshot()).needsTwoSegments, true);
  assert.equal(northAmericaOverview({ ...createNorthAmericaState(), positions: positions(100, 70, 50), majorPlayerReached: true }, snapshot()).nextTarget, 300);
});

test('Safe state defaults, position clamp and completed milestones survive normalization', () => {
  assert.deepEqual(normalizeNorthAmericaState(undefined), createNorthAmericaState());
  assert.deepEqual(normalizeNorthAmericaState({ positions: positions(-10, 110, 25.6) }).positions, positions(0, 100, 26));
  assert.equal(normalizeNorthAmericaState({ majorPlayerReached: true, positions: positions() }).majorPlayerReached, true);
  const complete = normalizeNorthAmericaState({ positions: positions(100, 100, 100) });
  assert.equal(complete.majorPlayerReached, true);
  assert.equal(complete.marketLeaderReached, true);
  assert.equal(createNorthAmericaQuarter({ ...complete, unlocked: true }, snapshot(), 'enterprise'), null);
});
