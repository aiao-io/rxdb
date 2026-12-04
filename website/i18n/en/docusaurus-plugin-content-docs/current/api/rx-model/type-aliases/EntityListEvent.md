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

Defined in: [rx-model/src/entity-list/headless.ts:25](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/entity-list/headless.ts#L25)

列表动作或数据源推进状态时发出的事件。

## Type Parameters

| Type Parameter                                                                                               | Default type                                                     |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) |
