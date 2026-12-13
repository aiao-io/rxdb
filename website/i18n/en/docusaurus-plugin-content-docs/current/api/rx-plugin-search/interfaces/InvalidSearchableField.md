# InvalidSearchableField

Defined in: [packages/rx-plugin-search/src/core/schema-validator.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/schema-validator.ts#L38)

Schema 校验失败详情。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [packages/rx-plugin-search/src/core/schema-validator.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/schema-validator.ts#L40)

实体名（如 `Article`）

---

### field \{#field\}

```ts
readonly field: string;
```

Defined in: [packages/rx-plugin-search/src/core/schema-validator.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/schema-validator.ts#L42)

字段名（property 声明的 name，Uncapitalize）

---

### type \{#type\}

```ts
readonly type: string;
```

Defined in: [packages/rx-plugin-search/src/core/schema-validator.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/schema-validator.ts#L44)

实际类型字符串
