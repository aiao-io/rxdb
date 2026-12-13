---
sidebar_label: 'AiaoRxQueryOutput⟨T⟩'
---

# AiaoRxQueryOutput`<T>`

Defined in: [packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:4](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L4)

AiaoRx 查询输出格式（对齐 Angular 侧 `AiaoRxQueryOutput`）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L5)

---

### rules \{#rules\}

```ts
rules: (
  | AiaoRxQueryOutput<T>
  | {
  field: keyof T & string;
  operator: string;
  value: unknown;
})[];
```

Defined in: [packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/query-builder/query-builder/query-builder-types.ts#L6)
