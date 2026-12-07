# rankItems()

```ts
function rankItems<T>(query, items, limit): Ranked<T>[];
```

Defined in: [palette/fuzzy.ts:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L139)

按查询对候选排序：主文本命中权重高于次要文本与关键词，同分保持原顺序。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`Rankable`](/api/rxio-admin/interfaces/Rankable.md) |

## Parameters

| Parameter | Type           | Description |
| --------- | -------------- | ----------- |
| `query`   | `string`       | 查询文本。  |
| `items`   | readonly `T`[] | 候选。      |
| `limit`   | `number`       | 返回上限。  |

## Returns

[`Ranked`](/api/rxio-admin/interfaces/Ranked.md)&lt;`T`&gt;[]

命中的候选，分数从高到低。
