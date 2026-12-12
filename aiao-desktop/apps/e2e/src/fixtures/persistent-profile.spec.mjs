import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { engineOf } from './engines.mjs';
import { createPersistentProfile } from './persistent-profile.mjs';

test('disposing a profile closes the remaining context before removing its directory', async t => {
  const profile = await createPersistentProfile({});
  t.after(() => profile.dispose());
  const closed = [];
  t.mock.method(engineOf(), 'launchPersistentContext', async () => {
    const context = new EventEmitter();
    context.close = async () => {
      assert.ok(existsSync(profile.userDataDir));
      closed.push(context);
      context.emit('close');
    };
    return context;
  });
  const first = await profile.open();
  await first.close();
  const second = await profile.open();
  await profile.dispose();
  assert.deepEqual(closed, [first, second]);
  assert.equal(existsSync(profile.userDataDir), false);
});
