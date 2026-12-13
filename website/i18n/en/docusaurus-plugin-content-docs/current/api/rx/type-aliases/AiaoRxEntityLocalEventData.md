---
sidebar_label: 'AiaoRxEntityLocalEventData⟨T⟩'
---

# AiaoRxEntityLocalEventData`<T>`

```ts
type AiaoRxEntityLocalEventData<T> =
  | AiaoRxEntityLocalNewEventData<T>
  | AiaoRxEntityLocalCreatedEventData<T>
  | AiaoRxEntityLocalUpdatedEventData<T>
  | AiaoRxEntityLocalRemovedEventData<T>;
```

Defined in: [packages/rx/src/rx-events.ts:282](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L282)

AiaoRx 实体本地事件数据联合类型

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |
