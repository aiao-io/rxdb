---
sidebar_label: 'RxDBEntityRemoteEventData⟨T⟩'
---

# RxDBEntityRemoteEventData`<T>`

```ts
type RxDBEntityRemoteEventData<T> =
  RxDBEntityRemoteCreatedEventData<T> | RxDBEntityRemoteUpdatedEventData<T> | RxDBEntityRemoteRemovedEventData<T>;
```

Defined in: [rxio/src/rxio-events.ts:322](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L322)

RxDB 实体远程事件数据联合类型

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |
