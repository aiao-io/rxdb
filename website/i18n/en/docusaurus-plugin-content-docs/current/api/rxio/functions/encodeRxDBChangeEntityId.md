# encodeRxDBChangeEntityId()

```ts
function encodeRxDBChangeEntityId(id): string;
```

Defined in: [rxio/src/system/change-codec.ts:350](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/change-codec.ts#L350)

把 `RxDBEntityId` 包成带有版本号的字符串。**所有** id 一律包信封 —— string /
number / bigint 都带前缀、版本号与类型 tag，靠 tag 在反序列化时区分。

（「字符串走原始通道」是 [getRxDBChangeEntityIdQueryValues](/api/rxio/functions/getRxDBChangeEntityIdQueryValues.md) 的行为，不是这里的。）

加上前缀 [RXIO\_CHANGE\_ENTITY\_ID\_PREFIX](/api/rxio/variables/RXIO_CHANGE_ENTITY_ID_PREFIX.md) 是为了**防止碰撞**：
`1` 和 `'1'` 在某些 NoSQL 存储里会合并成同一个 JSON key，
加上前缀后两个都会被独立编码。

## Parameters

| Parameter | Type                                                     |
| --------- | -------------------------------------------------------- |
| `id`      | [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md) |

## Returns

`string`
