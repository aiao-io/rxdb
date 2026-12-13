# WorkingTreeRecordFieldConflict

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts#L45)

一个冲突字段的三个值

## Properties

### baseline \{#baseline\}

```ts
readonly baseline: unknown;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts#L50)

调用方读出时的值

---

### current \{#current\}

```ts
readonly current: unknown;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts#L53)

库里此刻的值

---

### field \{#field\}

```ts
readonly field: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts#L47)

字段名

---

### mine \{#mine\}

```ts
readonly mine: unknown;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-preconditions.ts#L56)

调用方这次要写的值；删除时为 `undefined`
