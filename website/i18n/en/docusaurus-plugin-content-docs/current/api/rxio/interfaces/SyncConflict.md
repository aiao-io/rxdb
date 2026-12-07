# SyncConflict

Defined in: [rxio/src/sync-state.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L35)

带发生时刻的冲突记录

## Extends

- [`SyncConflictReport`](/api/rxio/interfaces/SyncConflictReport.md)

## Properties

### at \{#at\}

```ts
at: Date;
```

Defined in: [rxio/src/sync-state.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L37)

判定时刻

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/sync-state.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L25)

实体名

#### Inherited from

[`SyncConflictReport`](/api/rxio/interfaces/SyncConflictReport.md).[`entity`](/api/rxio/interfaces/SyncConflictReport.md#entity)

---

### entityId \{#entityid\}

```ts
entityId: string;
```

Defined in: [rxio/src/sync-state.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L27)

判定涉及的实体主键

#### Inherited from

[`SyncConflictReport`](/api/rxio/interfaces/SyncConflictReport.md).[`entityId`](/api/rxio/interfaces/SyncConflictReport.md#entityid)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio/src/sync-state.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L23)

实体命名空间

#### Inherited from

[`SyncConflictReport`](/api/rxio/interfaces/SyncConflictReport.md).[`namespace`](/api/rxio/interfaces/SyncConflictReport.md#namespace)

---

### winner \{#winner\}

```ts
winner: 'local' | 'remote';
```

Defined in: [rxio/src/sync-state.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L29)

谁赢了：`remote` 意味着离线期间的本地改动被丢弃

#### Inherited from

[`SyncConflictReport`](/api/rxio/interfaces/SyncConflictReport.md).[`winner`](/api/rxio/interfaces/SyncConflictReport.md#winner)
