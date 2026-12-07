---
sidebar_label: 'RxDBEntityRemoteEventData⟨T⟩'
---

# RxDBEntityRemoteEventData`<T>`

```ts
type RxDBEntityRemoteEventData<T> =
  RxDBEntityRemoteCreatedEventData<T> | RxDBEntityRemoteUpdatedEventData<T> | RxDBEntityRemoteRemovedEventData<T>;
```

Defined in: [rxio/src/rxio-events.ts:322](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L322)

RxDB 实体远程事件数据联合类型

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |
