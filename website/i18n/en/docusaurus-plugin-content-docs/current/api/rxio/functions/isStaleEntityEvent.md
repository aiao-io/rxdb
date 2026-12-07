# isStaleEntityEvent()

```ts
function isStaleEntityEvent<T>(rxdb, event): boolean;
```

Defined in: [rxio/src/query/stale-event.utils.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/query/stale-event.utils.ts#L62)

判断一条实体变更事件相对实体缓存是否陈旧。

缓存里没有该实体时返回 `false`——无从比较，且此时事件正是唯一的信息来源。
DELETE 事件的 `patch` 是 `null`，同样落到「无从判断 → 不拦」。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                                                                        | Description                               |
| --------- | ------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md)                                                         | RxDB 实例，用于解析实体类型与读取实体缓存 |
| `event`   | [`RxDBEntityLocalEventData`](/api/rxio/type-aliases/RxDBEntityLocalEventData.md)&lt;`T`&gt; | 本地实体变更事件                          |

## Returns

`boolean`
