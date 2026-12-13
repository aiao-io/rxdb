# ScopedEntitySyncInfo

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L31)

实体在远端的登记信息：[ScopedSyncAdapter.getEntitySyncInfo](/api/rx-plugin-sync/interfaces/ScopedSyncAdapter.md#getentitysyncinfo) 的答案

## Properties

### bucketed \{#bucketed\}

```ts
bucketed: boolean;
```

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L42)

为 `true` 的实体走按区同步

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L36)

实体名

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L33)

实体命名空间

---

### tableName \{#tablename\}

```ts
tableName: string | null;
```

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L39)

业务表名；实体没在远端登记过时为 `null`
