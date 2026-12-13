# ChangeCaptureSource

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L42)

捕获需要的 `rxdb_change` 列

## Remarks

刻意不收 `AiaoRxChange` 实体实例：`switchBranch` / `mergeChanges` 两个挂载点手上是还没落库的
`Omit<AiaoRxChange, 'id'>`，收实体会逼它们先造一个假 id。列集取到这里为止——多收一列，
就多一个「单元里为什么有这个字段」要回答。

## Properties

### branchId? \{#branchid\}

```ts
readonly branchId?: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L65)

变更记在哪条分支名下，来自 `rxdb_change.branchId`；从 actions 里拼出来、还没落库的变更没有

#### Remarks

捕获拿它核对「这条变更确实记在本实例的当前分支上」（US-314 B1.4）。

---

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L52)

实体名

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L54)

实体主键

---

### id \{#id\}

```ts
readonly id: number | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L44)

`rxdb_change.id`；尚未落库的变更传 `null`

---

### inversePatch \{#inversepatch\}

```ts
readonly inversePatch: Record<string, unknown> | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L58)

逆向补丁

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L50)

实体命名空间

---

### patch \{#patch\}

```ts
readonly patch: Record<string, unknown> | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L56)

正向补丁

---

### transactionId \{#transactionid\}

```ts
readonly transactionId: string | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L48)

产生该变更的事务 id

---

### type \{#type\}

```ts
readonly type: "INSERT" | "UPDATE" | "DELETE";
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/capture-runtime.ts#L46)

变更种类，来自 `IAiaoRxChange.type`
