# RxDBError

Defined in: [rxio/src/RxDBError.ts:1](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L1)

## Extends

- `Error`

## Extended by

- [`RxDBBackupError`](/api/rxio/classes/RxDBBackupError.md)
- [`EntityRelationResolutionError`](/api/rxio/classes/EntityRelationResolutionError.md)
- [`RxDBPartialSyncError`](/api/rxio/classes/RxDBPartialSyncError.md)
- [`RxDBQueryCacheCapabilityError`](/api/rxio/classes/RxDBQueryCacheCapabilityError.md)
- [`RxDBLocalAdapterCapabilityError`](/api/rxio/classes/RxDBLocalAdapterCapabilityError.md)
- [`RxDBMissingPluginError`](/api/rxio/classes/RxDBMissingPluginError.md)
- [`RxDBMixedVersionedCacheTransactionError`](/api/rxio/classes/RxDBMixedVersionedCacheTransactionError.md)
- [`RxDBReadOnlyError`](/api/rxio/classes/RxDBReadOnlyError.md)
- [`NetworkOfflineError`](/api/rxio/classes/NetworkOfflineError.md)
- [`RxDBPluginDependencyCycleError`](/api/rxio/classes/RxDBPluginDependencyCycleError.md)
- [`RxDBCheckViolationError`](/api/rxio/classes/RxDBCheckViolationError.md)
- [`RxDBExclusionViolationError`](/api/rxio/classes/RxDBExclusionViolationError.md)
- [`RxDBConstraintDriftError`](/api/rxio/classes/RxDBConstraintDriftError.md)
- [`RxDBPluginAmbiguousDependencyError`](/api/rxio/classes/RxDBPluginAmbiguousDependencyError.md)
- [`InvalidBranchIdError`](/api/rxio/classes/InvalidBranchIdError.md)
- [`AmbiguousActiveBranchError`](/api/rxio/classes/AmbiguousActiveBranchError.md)
- [`NoActiveBranchError`](/api/rxio/classes/NoActiveBranchError.md)
- [`WorktreeBranchHeldError`](/api/rxio/classes/WorktreeBranchHeldError.md)
- [`WorktreeTableSetMismatchError`](/api/rxio/classes/WorktreeTableSetMismatchError.md)
- [`PermissionDeniedError`](/api/rxio/classes/PermissionDeniedError.md)
- [`RxDBMissingPrimaryAdapterError`](/api/rxio/classes/RxDBMissingPrimaryAdapterError.md)
- [`RxDBMixedPrimaryAdapterError`](/api/rxio/classes/RxDBMixedPrimaryAdapterError.md)
- [`RxDBSyncOverrideError`](/api/rxio/classes/RxDBSyncOverrideError.md)
- [`SortOrderError`](/api/rxio/classes/SortOrderError.md)
- [`RxDBIdentityMismatchError`](/api/rxio/classes/RxDBIdentityMismatchError.md)
- [`RxDBDependencyFailedError`](/api/rxio/classes/RxDBDependencyFailedError.md)
- [`BranchNotMaterializedError`](/api/rxio-plugin-working-tree/classes/BranchNotMaterializedError.md)
- [`ColdReplayMismatchError`](/api/rxio-plugin-working-tree/classes/ColdReplayMismatchError.md)
- [`CommitEncryptedAtRestError`](/api/rxio-plugin-working-tree/classes/CommitEncryptedAtRestError.md)
- [`CommitValidationError`](/api/rxio-plugin-working-tree/classes/CommitValidationError.md)
- [`StaleActiveBranchError`](/api/rxio-plugin-working-tree/classes/StaleActiveBranchError.md)
- [`WorkingTreeCapabilityDisabledError`](/api/rxio-plugin-working-tree/classes/WorkingTreeCapabilityDisabledError.md)
- [`WorkingTreeDirtyError`](/api/rxio-plugin-working-tree/classes/WorkingTreeDirtyError.md)
- [`WorkingTreeEntryCountMismatchError`](/api/rxio-plugin-working-tree/classes/WorkingTreeEntryCountMismatchError.md)
- [`WorkingTreeReplayCorruptionError`](/api/rxio-plugin-working-tree/classes/WorkingTreeReplayCorruptionError.md)
- [`WorkingTreeWriteRejectedError`](/api/rxio-plugin-working-tree/classes/WorkingTreeWriteRejectedError.md)
- [`WorktreeUnavailableError`](/api/rxio-plugin-working-tree/classes/WorktreeUnavailableError.md)
- [`RxDBCrossScopeTransactionError`](/api/rxio-plugin-history/classes/RxDBCrossScopeTransactionError.md)
- [`RemoteBackendMismatchError`](/api/rxio-plugin-sync/classes/RemoteBackendMismatchError.md)
- [`RxDBBucketCleanupBlockedError`](/api/rxio-plugin-sync/classes/RxDBBucketCleanupBlockedError.md)
- [`RxDBForeignKeyCycleError`](/api/rxio-plugin-sync/classes/RxDBForeignKeyCycleError.md)

## Constructors

### Constructor

```ts
new RxDBError(message, options?): RxDBError;
```

Defined in: [rxio/src/RxDBError.ts:2](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L2)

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

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

`Error.cause`

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

`Error.message`

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

`Error.name`

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

`Error.stack`

---

### stackTraceLimit \{#stacktracelimit\}

```ts
static stackTraceLimit: number;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L67)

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

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L51)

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

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L55)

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
