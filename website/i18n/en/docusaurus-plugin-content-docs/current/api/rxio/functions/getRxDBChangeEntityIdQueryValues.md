# getRxDBChangeEntityIdQueryValues()

```ts
function getRxDBChangeEntityIdQueryValues(ids): string[];
```

Defined in: [rxio/src/system/change-codec.ts:370](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/change-codec.ts#L370)

把一组 ID 拆成"用于 SQL `IN (...)` 列表"的字符串集合。

字符串 ID 同时放入原始值和带前缀的编码形式 —— 列里可能存的是任意一种
（历史数据只有原值，新写入则是编码形式），IN 列表需要兼容两者
否则会漏掉新格式的记录。

## Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `ids`     | readonly [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)[] |

## Returns

`string`[]
