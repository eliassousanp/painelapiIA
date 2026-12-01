import test from 'node:test';
import assert from 'node:assert/strict';
import AccountPool from '../src/services/account_pool.js';

const account = (id, models) => ({ id, quotas_json: JSON.stringify({ models }), token_expires_at: new Date(Date.now() + 3600000) });

test('prioriza o modelo exato sem usar a cota de outra versão', async () => {
  const accounts = [account(1, { 'gemini-3': { quotaInfo: { remainingFraction: 0 } } }), account(2, { 'gemini-4': { quotaInfo: { remainingFraction: 1 } } })];
  const pool = new AccountPool({ query: async () => [accounts] });
  assert.equal(pool.rankAccounts(accounts, 'gemini-4')[0].account.id, 2);
  assert.equal((await pool.acquireAccount('gemini-4', 100, undefined, new Set([2]))).id, 1);
});

test('403 sem violação explícita bloqueia apenas o modelo na conta', async () => {
  const pool = new AccountPool({ query: async () => { throw new Error('não deve banir a conta'); } });
  await pool.handleAccountError(1, { status: 403, message: 'Forbidden' }, 'gemini-4');
  assert.equal(pool.rankAccounts([account(1, {})], 'gemini-4')[0].inCooldown, true);
  assert.equal(pool.rankAccounts([account(1, {})], 'gemini-3')[0].inCooldown, false);
});
