# RxDBEventMap

Defined in: [rxio/src/rxio-events.ts:682](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L682)

RxDB 完整事件映射接口

## Extends

- [`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md)

## Properties

### CAPABILITY\_ENABLED \{#capability_enabled\}

```ts
CAPABILITY_ENABLED: CapabilityEnabledEvent;
```

Defined in: [rxio/src/rxio-events.ts:701](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L701)

---

### CONFLICT\_DETECTED \{#conflict_detected\}

```ts
CONFLICT_DETECTED: ConflictDetectedEvent;
```

Defined in: [rxio/src/rxio-events.ts:695](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L695)

---

### CONFLICT\_PENDING \{#conflict_pending\}

```ts
CONFLICT_PENDING: ConflictPendingEvent;
```

Defined in: [rxio/src/rxio-events.ts:696](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L696)

---

### ENTITY\_LOCAL\_CREATE \{#entity_local_create\}

```ts
ENTITY_LOCAL_CREATE: EntityLocalCreatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:673](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L673)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_LOCAL_CREATE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_local_create)

---

### ENTITY\_LOCAL\_NEW \{#entity_local_new\}

```ts
ENTITY_LOCAL_NEW: EntityLocalNewEvent;
```

Defined in: [rxio/src/rxio-events.ts:672](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L672)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_LOCAL_NEW`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_local_new)

---

### ENTITY\_LOCAL\_REMOVE \{#entity_local_remove\}

```ts
ENTITY_LOCAL_REMOVE: EntityLocalRemovedEvent;
```

Defined in: [rxio/src/rxio-events.ts:675](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L675)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_LOCAL_REMOVE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_local_remove)

---

### ENTITY\_LOCAL\_UPDATE \{#entity_local_update\}

```ts
ENTITY_LOCAL_UPDATE: EntityLocalUpdatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:674](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L674)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_LOCAL_UPDATE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_local_update)

---

### ENTITY\_REMOTE\_CREATE \{#entity_remote_create\}

```ts
ENTITY_REMOTE_CREATE: EntityRemoteCreatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:676](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L676)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_REMOTE_CREATE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_remote_create)

---

### ENTITY\_REMOTE\_REMOVE \{#entity_remote_remove\}

```ts
ENTITY_REMOTE_REMOVE: EntityRemoteRemovedEvent;
```

Defined in: [rxio/src/rxio-events.ts:678](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L678)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_REMOTE_REMOVE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_remote_remove)

---

### ENTITY\_REMOTE\_UPDATE \{#entity_remote_update\}

```ts
ENTITY_REMOTE_UPDATE: EntityRemoteUpdatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:677](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L677)

#### Inherited from

[`RxDBEntityEventMap`](/api/rxio/interfaces/RxDBEntityEventMap.md).[`ENTITY_REMOTE_UPDATE`](/api/rxio/interfaces/RxDBEntityEventMap.md#entity_remote_update)

---

### MERGE\_BRANCH\_BEGIN \{#merge_branch_begin\}

```ts
MERGE_BRANCH_BEGIN: MergeBranchBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:689](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L689)

---

### MERGE\_BRANCH\_COMMIT \{#merge_branch_commit\}

```ts
MERGE_BRANCH_COMMIT: MergeBranchCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:690](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L690)

---

### MERGE\_BRANCH\_FAILED \{#merge_branch_failed\}

```ts
MERGE_BRANCH_FAILED: MergeBranchFailedEvent;
```

Defined in: [rxio/src/rxio-events.ts:691](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L691)

---

### REMOTE\_ENTITY\_INVALIDATED \{#remote_entity_invalidated\}

```ts
REMOTE_ENTITY_INVALIDATED: RemoteEntityInvalidatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:700](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L700)

---

### REPOSITORY\_SYNC\_BEGIN \{#repository_sync_begin\}

```ts
REPOSITORY_SYNC_BEGIN: RepositorySyncBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:697](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L697)

---

### REPOSITORY\_SYNC\_COMPLETE \{#repository_sync_complete\}

```ts
REPOSITORY_SYNC_COMPLETE: RepositorySyncCompleteEvent;
```

Defined in: [rxio/src/rxio-events.ts:698](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L698)

---

### REPOSITORY\_SYNC\_ERROR \{#repository_sync_error\}

```ts
REPOSITORY_SYNC_ERROR: RepositorySyncErrorEvent;
```

Defined in: [rxio/src/rxio-events.ts:699](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L699)

---

### SWITCH\_BRANCH\_BEGIN \{#switch_branch_begin\}

```ts
SWITCH_BRANCH_BEGIN: SwitchBranchBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:686](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L686)

---

### SWITCH\_BRANCH\_COMMIT \{#switch_branch_commit\}

```ts
SWITCH_BRANCH_COMMIT: SwitchBranchCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:687](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L687)

---

### SWITCH\_BRANCH\_ROLLBACK \{#switch_branch_rollback\}

```ts
SWITCH_BRANCH_ROLLBACK: SwitchBranchRollbackEvent;
```

Defined in: [rxio/src/rxio-events.ts:688](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L688)

---

### SYNC\_BEGIN \{#sync_begin\}

```ts
SYNC_BEGIN: SyncBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:692](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L692)

---

### SYNC\_COMPLETE \{#sync_complete\}

```ts
SYNC_COMPLETE: SyncCompleteEvent;
```

Defined in: [rxio/src/rxio-events.ts:693](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L693)

---

### SYNC\_ERROR \{#sync_error\}

```ts
SYNC_ERROR: SyncErrorEvent;
```

Defined in: [rxio/src/rxio-events.ts:694](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L694)

---

### TRANSACTION\_BEGIN \{#transaction_begin\}

```ts
TRANSACTION_BEGIN: TransactionBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:683](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L683)

---

### TRANSACTION\_COMMIT \{#transaction_commit\}

```ts
TRANSACTION_COMMIT: TransactionCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:684](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L684)

---

### TRANSACTION\_ROLLBACK \{#transaction_rollback\}

```ts
TRANSACTION_ROLLBACK: TransactionRollbackEvent;
```

Defined in: [rxio/src/rxio-events.ts:685](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L685)
