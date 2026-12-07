# isPageSize()

```ts
function isPageSize(value): value is number;
```

Defined in: [v2/guards.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/guards.ts#L50)

判断值是否为合法的 `pageSize`（1～500）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
