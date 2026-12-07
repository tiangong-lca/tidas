import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { compare, itemIdentity, shortValue } from './compare-tidas-spec.mjs';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function taxonomyEntry(id, level, label, idField = '@classId') {
  return {
    type: 'object',
    properties: {
      [idField]: { const: id },
      '@level': { const: level },
      '#text': { const: label },
    },
    required: [idField, '@level', '#text'],
  };
}

test('itemIdentity combines all const properties so duplicate-name taxonomy entries stay distinct', () => {
  const first = taxonomyEntry('0119', '3', 'Other');
  const second = taxonomyEntry('0129', '3', 'Other');
  const elementary = taxonomyEntry('1.3.1', '2', 'Other', '@catId');

  const firstId = itemIdentity(first);
  const secondId = itemIdentity(second);
  const elementaryId = itemIdentity(elementary);

  assert.notEqual(firstId, secondId);
  assert.match(firstId, /#text:"Other"/u);
  assert.match(firstId, /@classId:"0119"/u);
  assert.match(firstId, /@level:"3"/u);
  assert.match(elementaryId, /@catId:"1\.3\.1"/u);
});

test('compare detects drift on duplicate-name taxonomy entries without silent overwrites', () => {
  const left = {
    oneOf: [
      taxonomyEntry('0119', '3', 'Other'),
      taxonomyEntry('0129', '3', 'Other'),
    ],
  };
  const right = {
    oneOf: [
      { ...taxonomyEntry('0119', '3', 'Other'), description: 'changed on first duplicate-name entry' },
      taxonomyEntry('0129', '3', 'Other'),
    ],
  };

  const differences = [];
  compare(left, right, '/files/sample.json', differences);
  assert.equal(differences.length, 1);
  assert.equal(differences[0].kind, 'missing');
  assert.match(differences[0].pointer, /@classId:"0119".*\/description$/u);
});

test('compare preserves colliding oneOf entries in buckets instead of overwriting them in a Map', () => {
  const firstBranch = { properties: { code: { type: 'string' } } };
  const secondBranch = { properties: { code: { type: 'integer' } } };
  const left = { oneOf: [firstBranch, secondBranch] };
  const right = { oneOf: [firstBranch, { properties: { code: { type: 'number' } } }] };

  assert.equal(itemIdentity(firstBranch), itemIdentity(secondBranch));

  const differences = [];
  compare(left, right, '/files/collision.json', differences);
  assert.equal(differences.length, 1);
  assert.equal(differences[0].left, 'integer');
  assert.equal(differences[0].right, 'number');
  assert.match(differences[0].pointer, /#1\/properties\/code\/type$/u);

  const missingDiffs = [];
  compare({ oneOf: [firstBranch] }, left, '/files/collision.json', missingDiffs);
  assert.equal(missingDiffs.length, 1);
  assert.equal(missingDiffs[0].kind, 'missing');
  assert.match(missingDiffs[0].pointer, /#1$/u);

  const extraDiffs = [];
  compare(left, { oneOf: [firstBranch] }, '/files/collision.json', extraDiffs);
  assert.equal(extraDiffs.length, 1);
  assert.equal(extraDiffs[0].kind, 'extra');
  assert.match(extraDiffs[0].pointer, /#1$/u);
});

test('compare handles plain arrays of unequal length in both directions without crashing on undefined', () => {
  assert.equal(shortValue(undefined), null);

  const longerLeftDiffs = [];
  compare({ examples: ['a', 'b', 'c'] }, { examples: ['a'] }, '/files/array.json', longerLeftDiffs);
  assert.deepEqual(
    longerLeftDiffs.map(({ pointer, kind, left, right }) => ({ pointer, kind, left, right })),
    [
      { pointer: '/files/array.json/examples', kind: 'value', left: 3, right: 1 },
      { pointer: '/files/array.json/examples/1', kind: 'extra', left: 'b', right: null },
      { pointer: '/files/array.json/examples/2', kind: 'extra', left: 'c', right: null },
    ],
  );

  const longerRightDiffs = [];
  compare({ examples: ['a'] }, { examples: ['a', 'b'] }, '/files/array.json', longerRightDiffs);
  assert.deepEqual(
    longerRightDiffs.map(({ pointer, kind, left, right }) => ({ pointer, kind, left, right })),
    [
      { pointer: '/files/array.json/examples', kind: 'value', left: 1, right: 2 },
      { pointer: '/files/array.json/examples/1', kind: 'missing', left: null, right: 'b' },
    ],
  );
});

test('compare detects a single mutation inside a real duplicate-name taxonomy schema', () => {
  const productSchemaPath = path.join(repositoryRoot, 'public', 'schemas', 'tidas_flows_product_category.json');
  const original = JSON.parse(readFileSync(productSchemaPath, 'utf8'));
  const mutated = structuredClone(original);

  const byText = new Map();
  for (let index = 0; index < mutated.oneOf.length; index += 1) {
    const label = mutated.oneOf[index].properties?.['#text']?.const;
    if (!label) continue;
    const list = byText.get(label) ?? [];
    list.push(index);
    byText.set(label, list);
  }
  const duplicateGroup = [...byText.values()].find((indices) => indices.length > 1);
  assert.ok(duplicateGroup, 'expected duplicate-name entries in tidas_flows_product_category.json');

  // Mutate the FIRST duplicate-name entry, which the old Map.set() overwrite would have dropped.
  mutated.oneOf[duplicateGroup[0]].description = 'synthetic-drift';
  const differences = [];
  compare(original, mutated, '/files/tidas_flows_product_category.json', differences);
  assert.equal(differences.length, 1);
  assert.equal(differences[0].kind, 'missing');
  assert.equal(differences[0].right, 'synthetic-drift');
});
