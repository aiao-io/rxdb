---
sidebar_label: 'RxDBQueryOutput⟨T⟩'
---

# RxDBQueryOutput`<T>`

Defined in: [rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:30](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L30)

RxDB 查询输出格式

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:31](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L31)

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

Defined in: [rx-model-angular/src/query-builder/query-builder/query-builder.component.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-angular/src/query-builder/query-builder/query-builder.component.ts#L32)
