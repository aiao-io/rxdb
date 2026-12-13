---
sidebar_label: 'EntityListInput⟨T⟩'
---

# EntityListInput`<T>`

```ts
type EntityListInput<T> = Pick<
  EntityListControllerOptions<T>,
  'query' | 'sorts' | 'page' | 'pageSize' | 'records' | 'capabilities'
>;
```

Defined in: [packages/rx-model/src/entity-list/headless.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/headless.ts#L68)

列表可随宿主更新的输入，经 `syncInput` 同步；`load` 与写入回调只在构造时读取。

## Type Parameters

| Type Parameter                                                                                               | Default type                                                     |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) |
