# moveListViewItem()

```ts
function moveListViewItem<T>(items, index, direction): T[];
```

Defined in: [rxio-model/src/entity-list/list-view.ts:133](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view.ts#L133)

移动字段或排序规则，越过边界时保留原顺序。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter   | Type           |
| ----------- | -------------- |
| `items`     | readonly `T`[] |
| `index`     | `number`       |
| `direction` | `-1` \| `1`    |

## Returns

`T`[]
