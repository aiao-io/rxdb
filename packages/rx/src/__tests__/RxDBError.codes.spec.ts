import { describe, expect, it } from 'vitest';

import {
  NetworkOfflineError,
  RxDBCheckViolationError,
  RxDBConstraintDriftError,
  RxDBExclusionViolationError,
  RxDBLocalAdapterCapabilityError,
  RxDBMissingPluginError,
  RxDBPartialSyncError,
  RxDBPluginAmbiguousDependencyError,
  RxDBPluginDependencyCycleError,
  RxDBQueryCacheCapabilityError,
  RxDBReadOnlyError
} from '../RxDBError.js';

const cases = [
  ['RxDBPartialSyncError', new RxDBPartialSyncError({}, new Error('failed')), 'RX_PARTIAL_SYNC'],
  [
    'RxDBQueryCacheCapabilityError',
    new RxDBQueryCacheCapabilityError('Todo', 'local', ['upsertMany']),
    'RX_QUERY_CACHE_CAPABILITY_MISSING'
  ],
  [
    'RxDBLocalAdapterCapabilityError',
    new RxDBLocalAdapterCapabilityError('sqlite', ['migrateSystemSchema']),
    'RX_LOCAL_ADAPTER_CAPABILITY_MISSING'
  ],
  [
    'RxDBMissingPluginError',
    new RxDBMissingPluginError('Todo', 'querycache', '@aiao/plugin', 'rxdb.use()'),
    'RX_PLUGIN_MISSING'
  ],
  ['RxDBReadOnlyError', new RxDBReadOnlyError('create', 'Todo'), 'RX_READ_ONLY'],
  ['NetworkOfflineError', new NetworkOfflineError(new Error('offline')), 'RX_NETWORK_OFFLINE'],
  ['RxDBPluginDependencyCycleError', new RxDBPluginDependencyCycleError(['a', 'b', 'a']), 'RX_PLUGIN_DEPENDENCY_CYCLE'],
  [
    'RxDBCheckViolationError',
    new RxDBCheckViolationError('Todo', 'ck_todo', [], new Error('constraint')),
    'RX_CHECK_VIOLATION'
  ],
  [
    'RxDBExclusionViolationError',
    new RxDBExclusionViolationError('Todo', 'ex_todo', [], new Error('constraint')),
    'RX_EXCLUSION_VIOLATION'
  ],
  ['RxDBConstraintDriftError', new RxDBConstraintDriftError('Todo', 'todo', [], []), 'RX_CONSTRAINT_DRIFT'],
  [
    'RxDBPluginAmbiguousDependencyError',
    new RxDBPluginAmbiguousDependencyError('plugin:search', ['A', 'B']),
    'RX_PLUGIN_AMBIGUOUS_DEPENDENCY'
  ]
] as const;

describe('AiaoRX error codes', () => {
  it.each(cases)('%s exposes a stable code', (_name, error, code) => {
    expect(error.code).toBe(code);
  });
});
