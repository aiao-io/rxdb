---
sidebar_label: 'EntityListEvent⟨T⟩'
---

# EntityListEvent`<T>`

```ts
type EntityListEvent<T> =
  | {
      query: unknown;
      type: 'queryChanged';
    }
  | {
      page: number;
      pageSize: number;
      type: 'pageChanged';
    }
  | {
      records: readonly T[];
      type: 'recordsChanged';
    }
  | {
      selectedIds: readonly string[];
      type: 'selectionChanged';
    }
  | {
      type: 'loadStarted';
    }
  | {
      records: readonly T[];
      type: 'loadFinished';
    }
  | {
      record: T;
      type: 'created';
    }
  | {
      record: T;
      type: 'updated';
    }
  | {
      ids: readonly string[];
      type: 'deleted';
    }
  | {
      type: 'statusChanged';
    };
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L21)

列表动作或数据源推进状态时发出的事件。

## Type Parameters

| Type Parameter                                                                                                         | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |
