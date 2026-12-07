export const NORTH_AMERICA_SEGMENTS = ['enterprise', 'consumer', 'ecosystem'];
export const NORTH_AMERICA_ROUNDS = 5;
export const CURRENT_NORTH_AMERICA_INTRO_VERSION = 2;
export const NORTH_AMERICA_STRATEGIES = {
  enterprise: { name: 'Enterprise Expansion', segment: 'enterprise' },
  consumer: { name: 'Mass Expansion', segment: 'consumer' },
  ecosystem: { name: 'Partnership Network', segment: 'ecosystem' }
};

export const NORTH_AMERICA_CARDS = {
  corporate_tender: { name: 'Corporate Tender', cost: 1_800_000, rewards: { enterprise: 8 }, ignored: 16, weight: 2 },
  cloud_migration: { name: 'Cloud Migration', cost: 1_400_000, rewards: { enterprise: 6 }, ignored: 12, weight: 1 },
  nationwide_launch: { name: 'Nationwide Launch', cost: 1_800_000, rewards: { consumer: 8 }, ignored: 16, weight: 2 },
  promotion_campaign: { name: 'Promotion Campaign', cost: 1_200_000, rewards: { consumer: 6 }, ignored: 12, weight: 1 },
  platform_partnership: { name: 'Platform Partnership', cost: 1_500_000, rewards: { ecosystem: 7 }, ignored: 14, weight: 2 },
  developer_network: { name: 'Developer Network', cost: 1_000_000, rewards: { ecosystem: 5 }, ignored: 10, weight: 1 },
  corporate_ecosystem: { name: 'Corporate Ecosystem Deal', cost: 2_200_000, rewards: { enterprise: 5, ecosystem: 5 }, ignored: 18, weight: 2 },
  consumer_platform: { name: 'Consumer Platform Deal', cost: 2_200_000, rewards: { consumer: 5, ecosystem: 5 }, ignored: 18, weight: 2 },
  counteroffer: { name: 'Competitive Counteroffer', cost: 900_000, rewards: {}, ignored: 0, weight: 0 },
  major_opportunity: { name: 'Major Market Opportunity', cost: 2_600_000, ignored: 22, weight: 3 }
};

const INCOME = { enterprise: 170, consumer: 170, ecosystem: 120 };
const MAJOR_NAMES = { enterprise: 'Major Corporate Opportunity', consumer: 'Major Consumer Launch', ecosystem: 'Strategic Ecosystem Opportunity' };
const clone = value => JSON.parse(JSON.stringify(value));
const finite = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const clamp = (value, max = 100) => Math.max(0, Math.min(max, Math.round(finite(value))));
const zeroPositions = () => ({ enterprise: 0, consumer: 0, ecosystem: 0 });
export const normalizeNorthAmericaPositions = value => Object.fromEntries(NORTH_AMERICA_SEGMENTS.map(segment => [segment, clamp(value?.[segment])]));
export const totalNorthAmericaPosition = positions => Object.values(normalizeNorthAmericaPositions(positions)).reduce((sum, value) => sum + value, 0);
export const canUnlockNorthAmerica = (reputation, europeSuccesses) => finite(reputation) >= 40 && finite(europeSuccesses) >= 2;
export const hasNorthAmericaMajorPlayer = positions => totalNorthAmericaPosition(positions) >= 160
  && Object.values(normalizeNorthAmericaPositions(positions)).filter(value => value >= 50).length >= 2;
export const northAmericaIncome = positions => NORTH_AMERICA_SEGMENTS.reduce((sum, segment) => sum + clamp(positions?.[segment]) * INCOME[segment], 0);
export const northAmericaStartingMomentum = ecosystem => 20 - Math.floor(clamp(ecosystem) / 25) * 2;
export const northAmericaPressure = momentum => momentum < 30 ? 1.10 : momentum < 60 ? 1 : momentum < 80 ? .85 : .70;
export const northAmericaReputation = gain => gain < 20 ? -1 : gain < 30 ? 0 : gain < 40 ? 1 : gain < 50 ? 2 : 3;

export function createNorthAmericaState() {
  return { unlocked: false, introSeen: false, introSeenVersion: 0, positions: zeroPositions(), majorPlayerReached: false,
    marketLeaderReached: false, activeQuarter: null, nextQuarterId: 1, lastResult: null };
}

function validCard(card) {
  return Boolean(card && Object.hasOwn(NORTH_AMERICA_CARDS, card.templateId))
    && (card.templateId !== 'major_opportunity' || NORTH_AMERICA_SEGMENTS.includes(card.segment));
}

export function normalizeNorthAmericaState(raw) {
  const state = createNorthAmericaState();
  if (!raw || typeof raw !== 'object') return state;
  state.unlocked = Boolean(raw.unlocked);
  state.introSeen = Boolean(raw.introSeen);
  // Existing introSeen saves have seen v1. Keep future versions intact.
  state.introSeenVersion = raw.introSeenVersion == null ? Number(state.introSeen)
    : Math.max(0, Math.floor(finite(raw.introSeenVersion)));
  state.positions = normalizeNorthAmericaPositions(raw.positions);
  state.majorPlayerReached = Boolean(raw.majorPlayerReached) || hasNorthAmericaMajorPlayer(state.positions);
  state.marketLeaderReached = Boolean(raw.marketLeaderReached) || state.majorPlayerReached && totalNorthAmericaPosition(state.positions) >= 220;
  state.nextQuarterId = Math.max(1, Math.floor(finite(raw.nextQuarterId)));
  state.lastResult = raw.lastResult && typeof raw.lastResult === 'object' ? clone(raw.lastResult) : null;
  const quarter = raw.activeQuarter;
  if (quarter && Object.hasOwn(NORTH_AMERICA_STRATEGIES, quarter.strategy) && Number.isInteger(quarter.roundIndex)
    && quarter.roundIndex >= 0 && quarter.roundIndex < NORTH_AMERICA_ROUNDS
    && Array.isArray(quarter.rounds) && quarter.rounds.length === NORTH_AMERICA_ROUNDS
    && quarter.rounds.every(round => Array.isArray(round.cards) && round.cards.length >= 2 && round.cards.length <= 3
      && round.cards.every(validCard) && Number.isInteger(round.targetIndex)
      && round.cards[round.targetIndex] && round.cards[round.targetIndex].templateId !== 'counteroffer')
    && quarter.snapshot && Array.isArray(quarter.history) && quarter.history.length === quarter.roundIndex && quarter.id) {
    state.activeQuarter = clone(quarter);
    state.activeQuarter.momentum = clamp(quarter.momentum);
    state.activeQuarter.gains = normalizeNorthAmericaPositions(quarter.gains);
    state.activeQuarter.moneySpent = Math.max(0, finite(quarter.moneySpent));
    state.nextQuarterId = Math.max(state.nextQuarterId, finite(String(quarter.id).split('-').at(-1)) + 1);
  }
  return state;
}

export function northAmericaAssetSnapshot(game, strategy = null) {
  const product = game?.corporationProducts?.codeCloud;
  const assets = (game?.corporationAssets || []).filter(asset => asset && asset.acquired !== false);
  return { selectedStrategy: strategy, codeCloudSpecialization: product?.specialization || null,
    codeCloudStage: Math.max(0, Math.min(3, Math.floor(finite(product?.developmentStage)))),
    ownedSaasCount: assets.length, fullyDevelopedSaasCount: assets.filter(asset => finite(asset.upgradeLevel) >= 2).length,
    ecosystemPosition: clamp(game?.corporationNorthAmerica?.positions?.ecosystem) };
}

export function northAmericaAssetBonuses(snapshot) {
  const bonus = snapshot.codeCloudStage >= 3 ? 2 : snapshot.codeCloudStage >= 2 ? 1 : 0;
  return { enterprise: snapshot.codeCloudSpecialization === 'enterprise' ? bonus : 0,
    consumer: snapshot.codeCloudSpecialization === 'scale' ? bonus : 0,
    ecosystem: snapshot.ownedSaasCount >= 2 ? 1 + Number(snapshot.fullyDevelopedSaasCount >= 2) : 0 };
}

function cardRewards(card) {
  return card.templateId === 'major_opportunity' ? { [card.segment]: 11 } : NORTH_AMERICA_CARDS[card.templateId].rewards;
}

export function northAmericaCardSegments(card) { return Object.keys(cardRewards(card)); }

function shuffle(items, rng) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.max(0, Math.min(.999999, finite(rng()))) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// All eligibility and fairness use permanent positions at quarter start: no later RNG or rerolls.
export function generateNorthAmericaRounds(positions, rng = Math.random) {
  const active = NORTH_AMERICA_SEGMENTS.filter(segment => clamp(positions?.[segment]) < 100);
  if (!active.length) return [];
  const size = active.length === 1 ? 2 : 3;
  const pool = Object.keys(NORTH_AMERICA_CARDS).filter(id => !['major_opportunity', 'counteroffer'].includes(id))
    .map(templateId => ({ templateId })).filter(card => northAmericaCardSegments(card).every(segment => active.includes(segment)));
  pool.push({ templateId: 'counteroffer' }, ...active.map(segment => ({ templateId: 'major_opportunity', segment })));
  const candidates = [];
  function combinations(start, cards) {
    if (cards.length === size) {
      const normal = cards.filter(card => card.templateId !== 'counteroffer');
      const represented = new Set(normal.flatMap(northAmericaCardSegments));
      if (active.length >= 2 && represented.size < 2) return;
      if (cards.some(card => card.templateId === 'counteroffer') && !normal.some(card => northAmericaCardSegments(card).length === 1)) return;
      candidates.push({ cards, counts: active.map(segment => normal.filter(card => northAmericaCardSegments(card).includes(segment)).length),
        counter: Number(cards.some(card => card.templateId === 'counteroffer')), major: Number(cards.some(card => card.templateId === 'major_opportunity')) });
      return;
    }
    for (let i = start; i < pool.length; i++) {
      if (!cards.some(card => card.templateId === pool[i].templateId)) combinations(i + 1, [...cards, pool[i]]);
    }
  }
  combinations(0, []);
  const quota = active.length === 3 ? 4 : active.length === 2 ? 6 : 0;
  const failed = new Set();
  const orders = Array.from({ length: NORTH_AMERICA_ROUNDS }, () => shuffle(candidates, rng));
  function schedule(index, counts, usedCounter, usedMajor) {
    if (index === NORTH_AMERICA_ROUNDS) return counts.every(count => count >= quota) ? [] : null;
    if (counts.some(count => count + (NORTH_AMERICA_ROUNDS - index) * size < quota)) return null;
    const key = [index, ...counts.map(count => Math.min(quota, count)), usedCounter, usedMajor].join(':');
    if (failed.has(key)) return null;
    for (const candidate of orders[index]) {
      if (usedCounter + candidate.counter > 1 || usedMajor + candidate.major > 1) continue;
      const rest = schedule(index + 1, counts.map((count, i) => count + candidate.counts[i]), usedCounter + candidate.counter, usedMajor + candidate.major);
      if (rest) return [candidate.cards, ...rest];
    }
    failed.add(key);
    return null;
  }
  const plan = schedule(0, active.map(() => 0), 0, 0);
  if (!plan) throw new Error('No valid North America quarter schedule');
  return plan.map(planned => {
    const cards = shuffle(planned, rng).map(card => ({ ...card }));
    const hasCounter = cards.some(card => card.templateId === 'counteroffer');
    const targets = cards.map((card, index) => ({ card, index })).filter(({ card }) => card.templateId !== 'counteroffer'
      && (!hasCounter || northAmericaCardSegments(card).length === 1));
    const weight = targets.reduce((sum, { card }) => sum + NORTH_AMERICA_CARDS[card.templateId].weight, 0);
    let roll = Math.max(0, Math.min(.999999, finite(rng()))) * weight;
    const target = targets.find(({ card }) => (roll -= NORTH_AMERICA_CARDS[card.templateId].weight) < 0) || targets.at(-1);
    return { cards, targetIndex: target.index };
  });
}

export function createNorthAmericaQuarter(region, snapshot, strategy, rng = Math.random) {
  if (!region.unlocked || region.activeQuarter || region.lastResult || totalNorthAmericaPosition(region.positions) === 300 || !Object.hasOwn(NORTH_AMERICA_STRATEGIES, strategy)) return null;
  return { id: `na-quarter-${region.nextQuarterId}`, strategy, snapshot: clone({ ...snapshot, selectedStrategy: strategy }),
    roundIndex: 0, momentum: northAmericaStartingMomentum(snapshot.ecosystemPosition),
    rounds: generateNorthAmericaRounds(region.positions, rng), gains: zeroPositions(), moneySpent: 0, history: [] };
}

export function previewNorthAmericaCard(region, cardIndex, money) {
  const quarter = region.activeQuarter, round = quarter?.rounds[quarter.roundIndex];
  const card = round?.cards[cardIndex];
  if (!card) return null;
  const template = NORTH_AMERICA_CARDS[card.templateId];
  const pressure = northAmericaPressure(quarter.momentum), bonuses = northAmericaAssetBonuses(quarter.snapshot);
  const counter = card.templateId === 'counteroffer';
  const target = round.cards[round.targetIndex];
  const base = counter ? { [northAmericaCardSegments(target)[0]]: 3 } : cardRewards(card);
  const rewards = {}, limited = {}, maxed = {};
  for (const [segment, reward] of Object.entries(base)) {
    const capacity = Math.max(0, 100 - region.positions[segment] - quarter.gains[segment]);
    const computed = counter ? 3 : Math.round((reward + bonuses[segment]) * (quarter.strategy === segment ? 1.2 : 1) * pressure);
    rewards[segment] = Math.min(computed, capacity);
    limited[segment] = computed > capacity;
    maxed[segment] = rewards[segment] === capacity;
  }
  return { cardIndex, templateId: card.templateId, name: card.templateId === 'major_opportunity' ? MAJOR_NAMES[card.segment] : template.name,
    cost: template.cost, affordable: finite(money) >= template.cost, shortage: Math.max(0, template.cost - finite(money)),
    rewards, limited, maxed, pressure, target: cardIndex === round.targetIndex, ignoredMomentum: template.ignored,
    momentumDelta: counter ? -20 : cardIndex === round.targetIndex ? -5 : NORTH_AMERICA_CARDS[target.templateId].ignored,
    includesBonuses: !counter && Object.keys(base).some(segment => bonuses[segment] > 0 || quarter.strategy === segment), counter };
}

export function resolveNorthAmericaRound(region, cardIndex, money) {
  const quarter = region.activeQuarter;
  if (!quarter) return { ok: false, error: 'no-quarter' };
  const skip = cardIndex === 'skip';
  const preview = skip ? null : Number.isInteger(cardIndex) ? previewNorthAmericaCard(region, cardIndex, money) : null;
  if (!skip && !preview) return { ok: false, error: 'card' };
  if (!skip && !preview.affordable) return { ok: false, error: 'cash' };
  const next = clone(region), active = next.activeQuarter;
  const target = active.rounds[active.roundIndex].cards[active.rounds[active.roundIndex].targetIndex];
  const gains = preview?.rewards || zeroPositions(), cost = preview?.cost || 0;
  const beforeMomentum = active.momentum, beforePressure = northAmericaPressure(beforeMomentum);
  for (const segment of NORTH_AMERICA_SEGMENTS) active.gains[segment] += gains[segment] || 0;
  active.momentum = clamp(active.momentum + (skip ? NORTH_AMERICA_CARDS[target.templateId].ignored : preview.momentumDelta));
  active.moneySpent += cost;
  const decision = { roundIndex: active.roundIndex, cardIndex, templateId: preview?.templateId || 'skip', gains, cost,
    beforeMomentum, momentum: active.momentum, beforePressure, pressure: northAmericaPressure(active.momentum) };
  active.history.push(decision);
  active.roundIndex += 1;
  let reputationDelta = 0;
  if (active.roundIndex === NORTH_AMERICA_ROUNDS) {
    const before = { ...next.positions };
    next.positions = normalizeNorthAmericaPositions(Object.fromEntries(NORTH_AMERICA_SEGMENTS.map(segment => [segment, before[segment] + active.gains[segment]])));
    const actualGains = Object.fromEntries(NORTH_AMERICA_SEGMENTS.map(segment => [segment, next.positions[segment] - before[segment]]));
    const totalGain = totalNorthAmericaPosition(actualGains);
    reputationDelta = next.majorPlayerReached ? 0 : northAmericaReputation(totalGain);
    const majorPlayerNew = !next.majorPlayerReached && hasNorthAmericaMajorPlayer(next.positions);
    next.majorPlayerReached ||= majorPlayerNew;
    const marketLeaderNew = !next.marketLeaderReached && next.majorPlayerReached && totalNorthAmericaPosition(next.positions) >= 220;
    next.marketLeaderReached ||= marketLeaderNew;
    next.lastResult = { quarterId: active.id, before, after: { ...next.positions }, gains: actualGains, totalGain,
      moneySpent: active.moneySpent, momentum: active.momentum, incomeBefore: northAmericaIncome(before), incomeAfter: northAmericaIncome(next.positions),
      totalBefore: totalNorthAmericaPosition(before), totalAfter: totalNorthAmericaPosition(next.positions), reputationDelta,
      reputationEnabled: !region.majorPlayerReached, majorPlayerNew, marketLeaderNew, history: active.history };
    next.activeQuarter = null;
  }
  return { ok: true, region: next, cost, reputationDelta, decision, completed: !next.activeQuarter };
}

export function northAmericaOverview(region, snapshot) {
  const total = totalNorthAmericaPosition(region.positions);
  const status = region.majorPlayerReached ? total >= 220 ? 'Market Leader' : 'Major Player' : total >= 90 ? 'Established' : total >= 40 ? 'Foothold' : 'Market Entry';
  const nextStatus = region.majorPlayerReached ? total >= 220 ? 'Fully Developed' : 'Market Leader' : total < 40 ? 'Foothold' : total < 90 ? 'Established' : 'Major Player';
  const nextTarget = region.majorPlayerReached ? total >= 220 ? 300 : 220 : total < 40 ? 40 : total < 90 ? 90 : 160;
  return { unlocked: region.unlocked, total, status, fullyDeveloped: total === 300, income: northAmericaIncome(region.positions),
    nextStatus, nextTarget, progress: Math.min(100, total / nextTarget * 100),
    needsTwoSegments: !region.majorPlayerReached && total >= 160 && !hasNorthAmericaMajorPlayer(region.positions),
    bonuses: northAmericaAssetBonuses(snapshot),
    segments: NORTH_AMERICA_SEGMENTS.map(segment => ({ id: segment, position: region.positions[segment], income: region.positions[segment] * INCOME[segment] })) };
}
