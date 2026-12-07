# SyncConflictReport

Defined in: [rxio/src/sync-state.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L21)

一次冲突判定的结果，冲突发生处上报用

## Extended by

- [`SyncConflict`](/api/rxio/interfaces/SyncConflict.md)

## Properties

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/sync-state.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L25)

实体名

---

### entityId \{#entityid\}

```ts
entityId: string;
```

Defined in: [rxio/src/sync-state.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L27)

判定涉及的实体主键

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio/src/sync-state.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L23)

实体命名空间

---

### winner \{#winner\}

```ts
winner: 'local' | 'remote';
```

Defined in: [rxio/src/sync-state.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-state.ts#L29)

谁赢了：`remote` 意味着离线期间的本地改动被丢弃
