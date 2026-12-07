---
sidebar_label: 'RxDBEntityLocalEventData⟨T⟩'
---

# RxDBEntityLocalEventData`<T>`

```ts
type RxDBEntityLocalEventData<T> =
  | RxDBEntityLocalNewEventData<T>
  | RxDBEntityLocalCreatedEventData<T>
  | RxDBEntityLocalUpdatedEventData<T>
  | RxDBEntityLocalRemovedEventData<T>;
```

Defined in: [rxio/src/rxio-events.ts:282](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L282)

RxDB 实体本地事件数据联合类型

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |
