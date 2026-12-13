# InvalidSearchableField

Defined in: [rx-plugin-search/src/core/schema-validator.ts:38](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/schema-validator.ts#L38)

Schema 校验失败详情。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rx-plugin-search/src/core/schema-validator.ts:40](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/schema-validator.ts#L40)

实体名（如 `Article`）

---

### field \{#field\}

```ts
readonly field: string;
```

Defined in: [rx-plugin-search/src/core/schema-validator.ts:42](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/schema-validator.ts#L42)

字段名（property 声明的 name，Uncapitalize）

---

### type \{#type\}

```ts
readonly type: string;
```

Defined in: [rx-plugin-search/src/core/schema-validator.ts:44](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/schema-validator.ts#L44)

实际类型字符串
