import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { questionPermission } from './question-permission.mjs';

const input = { questions: [{ question: 'Which theme?' }] };
const request = () => ({ signal: new AbortController().signal });

test('a question callback cannot grant permission for a different tool', async () => {
  const decide = questionPermission(() => assert.fail('unexpected prompt'), request().signal);
  assert.equal((await decide('Write', input, request())).behavior, 'deny');
});

test('an unanswered, cancelled, or expired prompt cannot apply a late decision', async () => {
  const turn = new AbortController();
  const answer = Promise.withResolvers();
  const decide = questionPermission(() => answer.promise, turn.signal);
  const pending = decide('AskUserQuestion', input, request());
  turn.abort();
  answer.resolve({ 'Which theme?': 'Dark' });
  assert.equal((await pending).behavior, 'deny');
  assert.equal((await decide('AskUserQuestion', input, request())).behavior, 'deny');
  const timed = questionPermission(() => delay(30), request().signal, 5);
  assert.deepEqual(await timed('AskUserQuestion', input, request()), {
    behavior: 'deny',
    message: 'Question timed out'
  });
});

test('incomplete or failed UI responses fail closed; only answers to the original questions survive', async () => {
  for (const ask of [
    () => ({}),
    () => {
      throw new Error('disconnected');
    }
  ]) {
    assert.equal(
      (await questionPermission(ask, request().signal)('AskUserQuestion', input, request())).behavior,
      'deny'
    );
  }
  const ask = () => ({ 'Which theme?': 'Dark', unrelated: 'ignore' });
  const result = await questionPermission(ask, request().signal)('AskUserQuestion', input, request());
  assert.deepEqual(result, { behavior: 'allow', updatedInput: { ...input, answers: { 'Which theme?': 'Dark' } } });
});
