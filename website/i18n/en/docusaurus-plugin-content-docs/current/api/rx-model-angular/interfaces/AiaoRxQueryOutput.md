---
sidebar_label: 'AiaoRxQueryOutput⟨T⟩'
---

# AiaoRxQueryOutput`<T>`

Defined in: [packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L31)

AiaoRx 查询输出格式

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L32)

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

Defined in: [packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L33)
