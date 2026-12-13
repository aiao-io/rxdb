# FtsField

Defined in: [packages/rx-adapter-sqlite-core/src/fts5/types.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/fts5/types.ts#L6)

FTS5 字段描述符

## Properties

### isArray \{#isarray\}

```ts
readonly isArray: boolean;
```

Defined in: [packages/rx-adapter-sqlite-core/src/fts5/types.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/fts5/types.ts#L14)

是否为 `StringArrayProperty`：

- `true` → 原表存为 JSON 数组文本，trigger 用 `json_each + group_concat` 子查询展开
- `false` → 普通 `TEXT` 列，trigger 直接读 `NEW.<field>` / `OLD.<field>`

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/fts5/types.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/fts5/types.ts#L8)

字段列名（同时作为 FTS5 列名）
