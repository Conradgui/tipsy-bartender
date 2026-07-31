'use strict';
/*
 * scripts/validate-catalog.js — Phase C.1A Node-only validator.
 * AJV draft-07 structural validation + 13 semantic checks (schema $meta.r2_validation_checklist).
 * NOT imported by, and has no dependency on, the WeChat mini-program runtime.
 *
 * Usage (module):  const { validateCatalog } = require('./validate-catalog');
 *                  const res = validateCatalog(catalogObj, { schema, taxonomy, ingredientCatalog, sourceRegistry });
 *                  // res = { valid: boolean, errors: string[] }
 * Usage (CLI):     node scripts/validate-catalog.js <path-to-catalog.json>
 *                  exits 0 if valid, 1 if any error.
 */

const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');

const DATA_DIR = path.join(__dirname, '..', 'data');

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// Build checker context from the formal data files.
function buildContext(overrides) {
  const ctx = {
    schema: loadJson(path.join(DATA_DIR, 'drinks.schema.v1.json')),
    taxonomy: loadJson(path.join(DATA_DIR, 'taxonomy.v1.json')),
    ingredientCatalog: loadJson(path.join(DATA_DIR, 'ingredient-catalog.v1.json')),
    sourceRegistry: loadJson(path.join(DATA_DIR, 'source-registry.v1.json')),
  };
  return Object.assign(ctx, overrides || {});
}

function taxonomyIds(taxonomy) {
  const d = taxonomy.dimensions;
  return {
    baseSpirit: d.baseSpirit.values.map(v => v.id),
    scene: d.scene.values.map(v => v.id),
    desiredState: d.desiredState.values.map(v => v.id),
    collection: d.collection.values.map(v => v.id),
  };
}

/**
 * Validate a catalog object.
 * @param {object} catalog
 * @param {object} ctx { schema, taxonomy, ingredientCatalog, sourceRegistry }
 * @returns {{valid:boolean, errors:string[]}}
 */
function validateCatalog(catalog, ctx) {
  const errors = [];
  const schema = ctx.schema;
  const taxonomy = ctx.taxonomy;
  const ingredientIds = new Set(ctx.ingredientCatalog.ingredients.map(i => i.id));
  const sourceKeys = new Set(Object.keys(ctx.sourceRegistry.sources || {}));
  const taxIds = taxonomyIds(taxonomy);
  const glassEnum = schema.definitions.Classification.properties.glass.enum;

  // ---- Check 1: AJV draft-07 structural validation ----
  const ajv = new Ajv({ allErrors: true, strict: false });
  const compileOk = ajv.validate(schema, catalog);
  if (!compileOk) {
    for (const e of ajv.errors || []) {
      errors.push(`[1-AJV] ${e.instancePath || '/'} ${e.message}`);
    }
  }

  const drinks = (catalog && catalog.drinks) || [];

  // ---- Check 2: duplicate drink id ----
  const seen = new Set();
  for (const d of drinks) {
    const id = d && d.identity && d.identity.id;
    if (id == null) continue;
    if (seen.has(id)) errors.push(`[2-dup-id] duplicate drink id: ${id}`);
    seen.add(id);
  }

  for (const d of drinks) {
    const drinkId = d.identity && d.identity.id;
    const cls = d.classification || {};
    const recipe = d.recipe || {};
    const sensory = d.sensoryProfile || {};
    const reco = d.recommendationFeatures || {};
    const prov = d.provenance || {};
    const content = d.content || {};
    const isApproved = prov.reviewStatus === 'approved';

    // ---- Check 3: ingredientId reference ----
    for (const ing of recipe.ingredients || []) {
      const iid = ing && ing.ingredientId;
      if (iid != null && !ingredientIds.has(iid)) {
        errors.push(`[3-ingredient-ref] drink ${drinkId}: ingredientId '${iid}' not in ingredient-catalog`);
      }
    }

    // ---- Check 4: sourceRef reference ----
    const srcs = prov.sources;
    if (Array.isArray(srcs)) {
      for (const s of srcs) {
        if (!sourceKeys.has(s)) errors.push(`[4-source-ref] drink ${drinkId}: source '${s}' not in source-registry`);
      }
    }

    // ---- Check 5: primaryBaseSpirit ∈ baseSpirits ----
    if (Array.isArray(cls.baseSpirits) && cls.primaryBaseSpirit != null) {
      if (!cls.baseSpirits.includes(cls.primaryBaseSpirit)) {
        errors.push(`[5-primary-base] drink ${drinkId}: primaryBaseSpirit '${cls.primaryBaseSpirit}' not in baseSpirits ${JSON.stringify(cls.baseSpirits)}`);
      }
    }

    // ---- Check 9: taxonomy enum (baseSpirit, scenes, desiredStates, collectionIds) ----
    if (cls.primaryBaseSpirit != null && !taxIds.baseSpirit.includes(cls.primaryBaseSpirit)) {
      errors.push(`[9-taxonomy] drink ${drinkId}: baseSpirit '${cls.primaryBaseSpirit}' not a taxonomy baseSpirit`);
    }
    for (const s of reco.scenes || []) {
      if (!taxIds.scene.includes(s)) errors.push(`[9-taxonomy] drink ${drinkId}: scene '${s}' not a taxonomy scene`);
    }
    for (const s of reco.desiredStates || []) {
      if (!taxIds.desiredState.includes(s)) errors.push(`[9-taxonomy] drink ${drinkId}: desiredState '${s}' not a taxonomy desiredState`);
    }
    for (const c of content.collectionIds || []) {
      if (!taxIds.collection.includes(c)) errors.push(`[9-taxonomy] drink ${drinkId}: collectionId '${c}' not a taxonomy collection`);
    }
    // glass enum (from schema, not taxonomy)
    if (cls.glass != null && !glassEnum.includes(cls.glass)) {
      errors.push(`[9-taxonomy] drink ${drinkId}: glass '${cls.glass}' not in glass enum ${JSON.stringify(glassEnum)}`);
    }

    // ---- Check 11: collection reference ----
    for (const c of content.collectionIds || []) {
      if (!['classic_must', 'light_fresh', 'flavor_explore'].includes(c)) {
        errors.push(`[11-collection] drink ${drinkId}: collectionId '${c}' not in allowed set`);
      }
    }

    // ---- Check 12: no 'none' enum in requiredTools ----
    for (const t of recipe.requiredTools || []) {
      if (t === 'none') errors.push(`[12-no-none] drink ${drinkId}: requiredTools contains forbidden 'none' (use [] for no tools)`);
    }

    // ---- Check 13: no 'canonical' property persisted anywhere ----
    if ('canonical' in d) errors.push(`[13-no-canonical] drink ${drinkId}: 'canonical' property is not part of schema; use reviewStatus only`);
    if (JSON.stringify(d).includes('"canonical"')) errors.push(`[13-no-canonical] drink ${drinkId}: 'canonical' key found in serialized object`);

    // ---- Check 10: derived-field consistency (no constraints / flavorPreferenceDerived) ----
    if (reco.constraints !== undefined) errors.push(`[10-derived] drink ${drinkId}: recommendationFeatures.constraints must not be persisted`);
    if (d.flavorPreferenceDerived !== undefined) errors.push(`[10-derived] drink ${drinkId}: flavorPreferenceDerived must not be persisted`);

    // ---- Checks 6/7/8: approved-only admission ----
    if (isApproved) {
      // 6: Tier-1 non-null + body 1-5 + difficulty 1-3 + requiredTools structured + sources non-empty
      if (sensory.body == null || sensory.body < 1 || sensory.body > 5) errors.push(`[6-approved] drink ${drinkId}: body must be 1-5 when approved (got ${sensory.body})`);
      if (recipe.difficulty == null || ![1, 2, 3].includes(recipe.difficulty)) errors.push(`[6-approved] drink ${drinkId}: difficulty must be 1/2/3 when approved (got ${recipe.difficulty})`);
      if (!Array.isArray(recipe.requiredTools)) errors.push(`[6-approved] drink ${drinkId}: requiredTools must be array when approved`);
      if (!Array.isArray(prov.sources) || prov.sources.length === 0) errors.push(`[6-approved] drink ${drinkId}: sources must be non-empty when approved`);
      // 7: three-confidence admission (all in {high,medium,low})
      const conf = [
        prov.recipeConfidence,
        sensory.annotationMeta && sensory.annotationMeta.confidence,
        reco.annotationMeta && reco.annotationMeta.confidence,
      ];
      if (conf.some(c => c == null || c === 'needsReview' || !['high', 'medium', 'low'].includes(c))) {
        errors.push(`[7-approved-confidence] drink ${drinkId}: all three confidences must be high/medium/low when approved (got ${JSON.stringify(conf)})`);
      }
      // 8: recommendation completeness
      if (!Array.isArray(reco.desiredStates) || reco.desiredStates.length < 1) errors.push(`[8-approved-complete] drink ${drinkId}: desiredStates minItems=1 when approved`);
      if (!Array.isArray(reco.scenes) || reco.scenes.length < 1) errors.push(`[8-approved-complete] drink ${drinkId}: scenes minItems=1 when approved`);
      const sRat = sensory.annotationMeta && sensory.annotationMeta.rationale;
      const rRat = reco.annotationMeta && reco.annotationMeta.rationale;
      if (!sRat || typeof sRat !== 'string' || sRat.length === 0) errors.push(`[8-approved-complete] drink ${drinkId}: sensory.annotationMeta.rationale must be non-empty when approved`);
      if (!rRat || typeof rRat !== 'string' || rRat.length === 0) errors.push(`[8-approved-complete] drink ${drinkId}: recommendationFeatures.annotationMeta.rationale must be non-empty when approved`);
    }
  }

  // Check 1 also covers empty drinks (minItems:1) via AJV.
  return { valid: errors.length === 0, errors };
}

// CLI
if (require.main === module) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node scripts/validate-catalog.js <catalog.json>');
    process.exit(2);
  }
  const catalog = loadJson(target);
  const ctx = buildContext();
  const res = validateCatalog(catalog, ctx);
  if (res.valid) {
    console.log(`OK: ${target} — valid (${catalog.drinks.length} drinks)`);
    process.exit(0);
  } else {
    console.error(`INVALID: ${target} — ${res.errors.length} error(s):`);
    for (const e of res.errors) console.error('  ' + e);
    process.exit(1);
  }
}

module.exports = { validateCatalog, buildContext, loadJson, taxonomyIds };
