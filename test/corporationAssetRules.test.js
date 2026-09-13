import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CODE_CLOUD_DEVELOPMENT,
  SAAS_ASSET_DEVELOPMENT,
  canStartCodeCloudUpgrade,
  canStartSaasUpgrade,
  getCodeCloudAssetValue,
  getCodeCloudEnterpriseDealMultiplier,
  getCodeCloudIncomeMultiplier,
  getCodeCloudPermanentIncome,
  getSaasAssetIncome,
  getSaasAssetValue,
  getSaasNextUpgrade,
  isEnterpriseDealPayoutEligible
} from '../src/game/corporationAssetRules.js';

const product = (income = 14_000, value = 2_700_000, stage = 0, specialization = null) => ({
  incomePerSecond: income,
  productValue: value,
  developmentStage: stage,
  specialization,
  runningUpgrade: null
});

test('Code Cloud stages use the specified multipliers for every branch', () => {
  assert.equal(getCodeCloudIncomeMultiplier(0, null), 1);
  assert.equal(getCodeCloudIncomeMultiplier(1, null), 1.30);
  assert.equal(getCodeCloudIncomeMultiplier(2, 'enterprise'), 1.65);
  assert.equal(getCodeCloudIncomeMultiplier(3, 'enterprise'), 2.00);
  assert.equal(getCodeCloudIncomeMultiplier(2, 'scale'), 1.70);
  assert.equal(getCodeCloudIncomeMultiplier(3, 'scale'), 2.05);
});

test('Code Cloud prices, durations and value increments match the development table', () => {
  const rows = Object.values(CODE_CLOUD_DEVELOPMENT).map(rule => [rule.id, rule.price, rule.duration, rule.valueIncrement]);
  assert.deepEqual(rows, [
    ['infrastructure', 10_000_000, 45, 9_000_000],
    ['enterprise-2', 15_000_000, 60, 14_000_000],
    ['enterprise-3', 24_000_000, 80, 22_000_000],
    ['scale-2', 15_000_000, 60, 12_000_000],
    ['scale-3', 22_000_000, 75, 18_000_000]
  ]);
});

test('Code Cloud income and value are derived from the launch baseline', () => {
  const expected = [
    [6_000, 12_000, 12_300],
    [10_000, 20_000, 20_500],
    [14_000, 28_000, 28_700],
    [18_000, 36_000, 36_900],
    [24_000, 48_000, 49_200]
  ];
  for (const [base, enterprise, scale] of expected) {
    assert.equal(getCodeCloudPermanentIncome(product(base, 2_700_000, 3, 'enterprise')), enterprise);
    assert.equal(getCodeCloudPermanentIncome(product(base, 2_700_000, 3, 'scale')), scale);
  }
  assert.equal(getCodeCloudAssetValue(product(14_000, 2_700_000, 3, 'enterprise')), 47_700_000);
  assert.equal(getCodeCloudAssetValue(product(14_000, 2_700_000, 3, 'scale')), 41_700_000);
});

test('Code Cloud specialization requires Infrastructure and final stages stay in their branch', () => {
  const codeCloud = product();
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'enterprise-2'), false);
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'infrastructure'), true);
  codeCloud.developmentStage = 1;
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'enterprise-2'), true);
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'scale-2'), true);
  codeCloud.specialization = 'enterprise';
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'scale-2'), false);
  codeCloud.developmentStage = 2;
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'enterprise-3'), true);
  assert.equal(canStartCodeCloudUpgrade(codeCloud, 'scale-3'), false);
});

test('Enterprise Deal multiplier follows completed development only', () => {
  assert.equal(getCodeCloudEnterpriseDealMultiplier(product(14_000, 1, 1, 'enterprise')), 1);
  assert.equal(getCodeCloudEnterpriseDealMultiplier(product(14_000, 1, 2, 'enterprise')), 1.10);
  assert.equal(getCodeCloudEnterpriseDealMultiplier(product(14_000, 1, 3, 'enterprise')), 1.20);
  assert.equal(getCodeCloudEnterpriseDealMultiplier(product(14_000, 1, 3, 'scale')), 1);
});

test('Enterprise eligibility is limited to the specified fixed cash payouts', () => {
  for (const [template, option] of [
    ['corporate_client', 'fixed'],
    ['strategic_partnership', 'commercial'],
    ['strategic_partnership', 'public'],
    ['code_cloud_license', 'nonexclusive'],
    ['code_cloud_license', 'exclusive']
  ]) assert.equal(isEnterpriseDealPayoutEligible(template, option), true);
  for (const [template, option] of [
    ['corporate_client', 'revenue_share'],
    ['startup_investment', 'verified'],
    ['white_label', 'full'],
    ['code_cloud_integration', 'integration'],
    ['saas_acquisition', 'acquire'],
    ['europe_alliance', 'alliance']
  ]) assert.equal(isEnterpriseDealPayoutEligible(template, option), false);
});

test('all four SaaS assets expose exactly the specified two sequential upgrades', () => {
  const expected = {
    dataflow: [[9_000_000, 3_000], [6_000_000, 40, 14_000_000, 4_100], [10_000_000, 55, 22_000_000, 5_700]],
    ticketloop: [[8_100_000, 2_600], [5_500_000, 35, 12_500_000, 3_600], [9_000_000, 50, 19_500_000, 5_100]],
    deploymate: [[10_000_000, 3_300], [6_500_000, 40, 15_500_000, 4_500], [11_000_000, 55, 24_000_000, 6_200]],
    invoicepilot: [[8_800_000, 2_900], [6_000_000, 40, 13_500_000, 4_000], [10_000_000, 55, 21_500_000, 5_600]]
  };
  for (const [id, rows] of Object.entries(expected)) {
    const rule = SAAS_ASSET_DEVELOPMENT[id];
    assert.deepEqual([rule.levels[0].assetValue, rule.levels[0].passiveIncome], rows[0]);
    assert.deepEqual([rule.levels[1].price, rule.levels[1].duration, rule.levels[1].assetValue, rule.levels[1].passiveIncome], rows[1]);
    assert.deepEqual([rule.levels[2].price, rule.levels[2].duration, rule.levels[2].assetValue, rule.levels[2].passiveIncome], rows[2]);
    const asset = { companyId: id, upgradeLevel: 0 };
    assert.equal(canStartSaasUpgrade(asset, `${id}-2`), false);
    assert.equal(canStartSaasUpgrade(asset, `${id}-1`), true);
    assert.equal(getSaasNextUpgrade(asset).level, 1);
    asset.upgradeLevel = 1;
    assert.equal(canStartSaasUpgrade(asset, `${id}-1`), false);
    assert.equal(canStartSaasUpgrade(asset, `${id}-2`), true);
    assert.equal(getSaasNextUpgrade(asset).level, 2);
    assert.equal(getSaasAssetValue(asset), rows[1][2]);
    assert.equal(getSaasAssetIncome(asset), rows[1][3]);
    asset.upgradeLevel = 2;
    assert.equal(getSaasNextUpgrade(asset), null);
    assert.equal(canStartSaasUpgrade(asset, `${id}-3`), false);
  }
});
