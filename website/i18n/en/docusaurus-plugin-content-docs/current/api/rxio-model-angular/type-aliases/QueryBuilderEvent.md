---
sidebar_label: 'QueryBuilderEvent⟨T⟩'
---

# QueryBuilderEvent`<T>`

```ts
type QueryBuilderEvent<T> =
  | {
      state: QueryBuilderState<T>;
      type: 'stateChanged';
    }
  | {
      fields: readonly FieldMetadata[];
      type: 'fieldsChanged';
    }
  | {
      type: 'validationChanged';
      validation: ValidationResult;
    };
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/headless.d.ts#L15)

查询状态、字段元数据或校验结果的变更事件。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |
