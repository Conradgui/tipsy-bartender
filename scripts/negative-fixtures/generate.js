'use strict';
/* Generate 8 negative fixtures for C1A-VALIDATOR tests. Each must be REJECTED by validate-catalog.js. */
const fs = require('fs');
const path = require('path');

const DIR = __dirname;

function envelope(drinks, version) {
  return { schemaVersion: 1, catalogVersion: version, drinks };
}

// A fully-valid APPROVED drink (used as base for approved-negative variants).
// Note: sources key intentionally not in the empty source-registry skeleton — that only adds an
// extra [4-source-ref] error, which is fine: the test only asserts the fixture is rejected.
const goldApproved = {
  identity: { id: 'gold', name: '样板', enName: 'Gold' },
  classification: { primaryBaseSpirit: 'gin', baseSpirits: ['gin'], category: '经典鸡尾酒', glass: 'highball' },
  recipe: {
    ingredients: [{ ingredientId: 'gin', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false }],
    steps: ['倒'],
    estimatedMinutes: 3,
    difficulty: 1,
    requiredTools: [],
  },
  sensoryProfile: {
    alcoholIntensity: 3, sweetness: 2, sourness: 2, bitterness: 2, body: 3, refreshment: 4,
    annotationMeta: { methodVersion: 'sensory-v1', rationale: 'x', confidence: 'medium' },
  },
  recommendationFeatures: {
    desiredStates: ['relax', 'happy'], scenes: ['home', 'party'],
    annotationMeta: { methodVersion: 'reco-v1', rationale: 'y', confidence: 'medium' },
  },
  presentation: { liquid: 'citrus', quickFacts: ['3 分钟'] },
  content: { summary: 's', reasons: [{ text: 'r' }], story: 'st', altText: 'a', collectionIds: ['classic_entry'] },
  provenance: { recipeConfidence: 'medium', sources: ['test-key'], reviewStatus: 'approved' },
};

// A valid DRAFT drink (for baseline/unknown-property fixtures).
const draftBase = JSON.parse(JSON.stringify(goldApproved));
draftBase.identity.id = 'draft-base';
draftBase.provenance = { recipeConfidence: 'needsReview', sources: null, reviewStatus: 'draft' };
// strip approved-only required fields to keep draft valid
draftBase.sensoryProfile.body = null;
draftBase.sensoryProfile.annotationMeta = { methodVersion: 'sensory-v1', rationale: null, confidence: 'needsReview' };
draftBase.recommendationFeatures.annotationMeta = { methodVersion: 'reco-v1', rationale: null, confidence: 'needsReview' };

const fixtures = {};

// 1. canonical=false extra property
fixtures['neg-canonical-false.json'] = envelope([Object.assign({ canonical: false }, JSON.parse(JSON.stringify(draftBase)))]);

// 2. approved + recipeConfidence needsReview (check 7)
const a1 = JSON.parse(JSON.stringify(goldApproved));
a1.provenance.recipeConfidence = 'needsReview';
fixtures['neg-approved-needsreview.json'] = envelope([a1]);

// 3. approved + empty desiredStates (check 8)
const a2 = JSON.parse(JSON.stringify(goldApproved));
a2.recommendationFeatures.desiredStates = [];
fixtures['neg-approved-empty-desiredstates.json'] = envelope([a2]);

// 4. approved + null rationale (check 8)
const a3 = JSON.parse(JSON.stringify(goldApproved));
a3.recommendationFeatures.annotationMeta.rationale = null;
fixtures['neg-approved-null-rationale.json'] = envelope([a3]);

// 5. requiredTools contains 'none' (check 12 + AJV enum)
const a4 = JSON.parse(JSON.stringify(goldApproved));
a4.recipe.requiredTools = ['none'];
fixtures['neg-none-tool.json'] = envelope([a4]);

// 6. unknown property (AJV additionalProperties)
const a5 = JSON.parse(JSON.stringify(draftBase));
a5.identity.id = 'unknown-prop';
a5.someUnknownField = 'boom';
fixtures['neg-unknown-property.json'] = envelope([a5]);

// 7. duplicate id
const dup1 = JSON.parse(JSON.stringify(draftBase));
const dup2 = JSON.parse(JSON.stringify(draftBase));
dup1.identity.id = 'dup'; dup2.identity.id = 'dup';
fixtures['neg-dup-id.json'] = envelope([dup1, dup2]);

// 8. empty drinks (AJV minItems:1)
fixtures['neg-empty-drinks.json'] = envelope([]);

for (const [name, obj] of Object.entries(fixtures)) {
  fs.writeFileSync(path.join(DIR, name), JSON.stringify(obj, null, 2) + '\n');
}
console.log('generated', Object.keys(fixtures).length, 'negative fixtures');
