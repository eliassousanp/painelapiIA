import test from 'node:test';
import assert from 'node:assert/strict';
import https from 'node:https';
import { EventEmitter } from 'node:events';
import { fetchUserQuotas, fetchUserQuotaBuckets, onboardUser } from '../src/antigravity.js';

test('consultas enviam somente os campos aceitos pelo Google', async () => {
  const original = https.request;
  const requests = [];
  https.request = (options, callback) => {
    const request = new EventEmitter();
    request.setTimeout = () => request;
    request.write = body => requests.push({ path: options.path, body: JSON.parse(body) });
    request.end = () => {
      const response = new EventEmitter();
      response.statusCode = 200;
      callback(response);
      const result = options.path.includes('retrieveUserQuota') ? { buckets: [{ modelId: 'x', remainingFraction: 1 }] } : options.path.includes('fetchAvailableModels') ? { models: {} } : { cloudaicompanionProject: 'project' };
      response.emit('data', JSON.stringify(result));
      response.emit('end');
    };
    return request;
  };
  try {
    await fetchUserQuotas('token', 'project', 'test', true);
    await fetchUserQuotaBuckets('token', 'project', 'test');
    await onboardUser('token', 'test');
    assert.deepEqual(requests[0].body, { project: 'project' });
    assert.deepEqual(requests[1].body, { project: 'project' });
    assert.ok(requests[2].body.metadata);
    assert.equal('sessionId' in requests[2].body.metadata, false);
  } finally {
    https.request = original;
  }
});
