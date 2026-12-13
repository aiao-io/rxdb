# EntityWriteConflictField

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L45)

冲突区里一个字段的呈现

## Properties

### choice \{#choice\}

```ts
readonly choice:
  | EntityWriteConflictChoice
  | null;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L62)

已选定的一项；还没选为 `null`

---

### current \{#current\}

```ts
readonly current: string;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L56)

库里此刻的值，已格式化

---

### displayName \{#displayname\}

```ts
readonly displayName: string;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L50)

字段显示名；表单里没有这个字段时为字段名

---

### field \{#field\}

```ts
readonly field: string;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L47)

字段名，与表单字段配置的 `field` 相同

---

### mine \{#mine\}

```ts
readonly mine: string;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L59)

我的修改，已格式化

---

### original \{#original\}

```ts
readonly original: string;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L53)

打开表单（或上次选定）时读出的值，已按字段类型格式化
