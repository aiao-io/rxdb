# isPageSize()

```ts
function isPageSize(value): value is number;
```

Defined in: [packages/rx-devtools/src/v2/guards.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/guards.ts#L50)

判断值是否为合法的 `pageSize`（1～500）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
