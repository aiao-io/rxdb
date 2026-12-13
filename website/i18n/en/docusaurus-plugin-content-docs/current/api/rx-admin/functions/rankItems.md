# rankItems()

```ts
function rankItems<T>(query, items, limit): Ranked<T>[];
```

Defined in: [rx-admin/src/palette/fuzzy.ts:139](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/palette/fuzzy.ts#L139)

按查询对候选排序：主文本命中权重高于次要文本与关键词，同分保持原顺序。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`Rankable`](/api/rx-admin/interfaces/Rankable.md) |

## Parameters

| Parameter | Type           | Description |
| --------- | -------------- | ----------- |
| `query`   | `string`       | 查询文本。  |
| `items`   | readonly `T`[] | 候选。      |
| `limit`   | `number`       | 返回上限。  |

## Returns

[`Ranked`](/api/rx-admin/interfaces/Ranked.md)&lt;`T`&gt;[]

命中的候选，分数从高到低。
