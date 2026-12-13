# isPageSize()

```ts
function isPageSize(value): value is number;
```

Defined in: [rx-devtools/src/v2/guards.ts:50](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/guards.ts#L50)

判断值是否为合法的 `pageSize`（1～500）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
