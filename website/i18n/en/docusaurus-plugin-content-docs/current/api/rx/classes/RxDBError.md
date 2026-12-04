# RxDBError

Defined in: [rx/src/RxDBError.ts:1](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/RxDBError.ts#L1)

## Extends

- `Error`

## Extended by

- [`RxDBBackupError`](/api/rx/classes/RxDBBackupError.md)
- [`EntityRelationResolutionError`](/api/rx/classes/EntityRelationResolutionError.md)
- [`RxDBPartialSyncError`](/api/rx/classes/RxDBPartialSyncError.md)
- [`RxDBQueryCacheCapabilityError`](/api/rx/classes/RxDBQueryCacheCapabilityError.md)
- [`RxDBLocalAdapterCapabilityError`](/api/rx/classes/RxDBLocalAdapterCapabilityError.md)
- [`RxDBMissingPluginError`](/api/rx/classes/RxDBMissingPluginError.md)
- [`RxDBMixedVersionedCacheTransactionError`](/api/rx/classes/RxDBMixedVersionedCacheTransactionError.md)
- [`RxDBReadOnlyError`](/api/rx/classes/RxDBReadOnlyError.md)
- [`NetworkOfflineError`](/api/rx/classes/NetworkOfflineError.md)
- [`RxDBPluginDependencyCycleError`](/api/rx/classes/RxDBPluginDependencyCycleError.md)
- [`RxDBCheckViolationError`](/api/rx/classes/RxDBCheckViolationError.md)
- [`RxDBExclusionViolationError`](/api/rx/classes/RxDBExclusionViolationError.md)
- [`RxDBConstraintDriftError`](/api/rx/classes/RxDBConstraintDriftError.md)
- [`RxDBPluginAmbiguousDependencyError`](/api/rx/classes/RxDBPluginAmbiguousDependencyError.md)
- [`InvalidBranchIdError`](/api/rx/classes/InvalidBranchIdError.md)
- [`AmbiguousActiveBranchError`](/api/rx/classes/AmbiguousActiveBranchError.md)
- [`NoActiveBranchError`](/api/rx/classes/NoActiveBranchError.md)
- [`WorktreeBranchHeldError`](/api/rx/classes/WorktreeBranchHeldError.md)
- [`WorktreeTableSetMismatchError`](/api/rx/classes/WorktreeTableSetMismatchError.md)
- [`PermissionDeniedError`](/api/rx/classes/PermissionDeniedError.md)
- [`RxDBMissingPrimaryAdapterError`](/api/rx/classes/RxDBMissingPrimaryAdapterError.md)
- [`RxDBMixedPrimaryAdapterError`](/api/rx/classes/RxDBMixedPrimaryAdapterError.md)
- [`RxDBSyncOverrideError`](/api/rx/classes/RxDBSyncOverrideError.md)
- [`SortOrderError`](/api/rx/classes/SortOrderError.md)
- [`RxDBIdentityMismatchError`](/api/rx/classes/RxDBIdentityMismatchError.md)
- [`RxDBDependencyFailedError`](/api/rx/classes/RxDBDependencyFailedError.md)
- [`BranchNotMaterializedError`](/api/rx-plugin-working-tree/classes/BranchNotMaterializedError.md)
- [`ColdReplayMismatchError`](/api/rx-plugin-working-tree/classes/ColdReplayMismatchError.md)
- [`CommitEncryptedAtRestError`](/api/rx-plugin-working-tree/classes/CommitEncryptedAtRestError.md)
- [`CommitValidationError`](/api/rx-plugin-working-tree/classes/CommitValidationError.md)
- [`StaleActiveBranchError`](/api/rx-plugin-working-tree/classes/StaleActiveBranchError.md)
- [`WorkingTreeCapabilityDisabledError`](/api/rx-plugin-working-tree/classes/WorkingTreeCapabilityDisabledError.md)
- [`WorkingTreeDirtyError`](/api/rx-plugin-working-tree/classes/WorkingTreeDirtyError.md)
- [`WorkingTreeEntryCountMismatchError`](/api/rx-plugin-working-tree/classes/WorkingTreeEntryCountMismatchError.md)
- [`WorkingTreeReplayCorruptionError`](/api/rx-plugin-working-tree/classes/WorkingTreeReplayCorruptionError.md)
- [`WorkingTreeWriteRejectedError`](/api/rx-plugin-working-tree/classes/WorkingTreeWriteRejectedError.md)
- [`WorktreeUnavailableError`](/api/rx-plugin-working-tree/classes/WorktreeUnavailableError.md)
- [`RxDBCrossScopeTransactionError`](/api/rx-plugin-history/classes/RxDBCrossScopeTransactionError.md)
- [`RemoteBackendMismatchError`](/api/rx-plugin-sync/classes/RemoteBackendMismatchError.md)
- [`RxDBBucketCleanupBlockedError`](/api/rx-plugin-sync/classes/RxDBBucketCleanupBlockedError.md)
- [`RxDBForeignKeyCycleError`](/api/rx-plugin-sync/classes/RxDBForeignKeyCycleError.md)

## Constructors

### Constructor

```ts
new RxDBError(message, options?): RxDBError;
```

Defined in: [rx/src/RxDBError.ts:2](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/RxDBError.ts#L2)

#### Parameters

| Parameter  | Type           |
| ---------- | -------------- |
| `message`  | `string`       |
| `options?` | `ErrorOptions` |

#### Returns

`RxDBError`

#### Overrides

`Error.constructor`

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

`Error.cause`

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

`Error.message`

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

`Error.name`

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

`Error.stack`

---

### stackTraceLimit \{#stacktracelimit\}

```ts
static stackTraceLimit: number;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:67](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L67)

The `Error.stackTraceLimit` property specifies the number of stack frames
collected by a stack trace (whether generated by `new Error().stack` or
`Error.captureStackTrace(obj)`).

The default value is `10` but may be set to any valid JavaScript number. Changes
will affect any stack trace captured _after_ the value has been changed.

If set to a non-number value, or set to a negative number, stack traces will
not capture any frames.

#### Inherited from

`Error.stackTraceLimit`

## Methods

### captureStackTrace() \{#capturestacktrace\}

```ts
static captureStackTrace(targetObject, constructorOpt?): void;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:51](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L51)

Creates a `.stack` property on `targetObject`, which when accessed returns
a string representing the location in the code at which
`Error.captureStackTrace()` was called.

```js
const myObject = {};
Error.captureStackTrace(myObject);
myObject.stack; // Similar to `new Error().stack`
```

The first line of the trace will be prefixed with
`${myObject.name}: ${myObject.message}`.

The optional `constructorOpt` argument accepts a function. If given, all frames
above `constructorOpt`, including `constructorOpt`, will be omitted from the
generated stack trace.

The `constructorOpt` argument is useful for hiding implementation
details of error generation from the user. For instance:

```js
function a() {
  b();
}

function b() {
  c();
}

function c() {
  // Create an error without stack trace to avoid calculating the stack trace twice.
  const { stackTraceLimit } = Error;
  Error.stackTraceLimit = 0;
  const error = new Error();
  Error.stackTraceLimit = stackTraceLimit;

  // Capture the stack trace above function b
  Error.captureStackTrace(error, b); // Neither function c, nor b is included in the stack trace
  throw error;
}

a();
```

#### Parameters

| Parameter         | Type       |
| ----------------- | ---------- |
| `targetObject`    | `object`   |
| `constructorOpt?` | `Function` |

#### Returns

`void`

#### Inherited from

`Error.captureStackTrace`

---

### prepareStackTrace() \{#preparestacktrace\}

```ts
static prepareStackTrace(err, stackTraces): any;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:55](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L55)

#### Parameters

| Parameter     | Type         |
| ------------- | ------------ |
| `err`         | `Error`      |
| `stackTraces` | `CallSite`[] |

#### Returns

`any`

#### See

https://v8.dev/docs/stack-trace-api#customizing-stack-traces

#### Inherited from

`Error.prepareStackTrace`
