---
sidebar_label: 'RxDBQueryOutput⟨T⟩'
---

# RxDBQueryOutput`<T>`

Defined in: [rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:4](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L4)

RxDB 查询输出格式（对齐 Angular 侧 `RxDBQueryOutput`）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:5](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L5)

---

### rules \{#rules\}

```ts
rules: (
  | RxDBQueryOutput<T>
  | {
  field: keyof T & string;
  operator: string;
  value: unknown;
})[];
```

Defined in: [rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:6](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L6)
