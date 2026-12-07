---
sidebar_label: 'RxDBQueryOutput⟨T⟩'
---

# RxDBQueryOutput`<T>`

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L33)

RxDB 查询输出格式。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L34)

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

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L35)
