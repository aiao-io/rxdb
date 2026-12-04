# isPageSize()

```ts
function isPageSize(value): value is number;
```

Defined in: [v2/guards.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/guards.ts#L50)

判断值是否为合法的 `pageSize`（1～500）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
