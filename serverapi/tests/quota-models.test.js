import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeGoogleQuotaBuckets } from '../src/quota-google.mjs';

test('mantém IDs retornados nas cotas mesmo sem percentual', () => {
  const catalog = { catalogModelIds: ['hydrogen'], models: { hydrogen: {} } };
  const response = { buckets: [{ modelId: 'neon' }, { modelId: 'argon', remainingFraction: 0.4 }, { modelId: 'neon' }] };
  const { catalog: result } = mergeGoogleQuotaBuckets(catalog, response);
  assert.deepEqual(result.catalogModelIds, ['hydrogen']);
  assert.deepEqual(result.quotaModelIds, ['neon', 'argon']);
  assert.equal(result.models.argon.quotaInfo.remainingFraction, 0.4);
});
