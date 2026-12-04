# isDevToolsCapability()

```ts
function isDevToolsCapability(value): value is DevToolsCapability;
```

Defined in: [v2/capability.ts:38](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/capability.ts#L38)

判断值是否为合法的 capability 档位。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsCapability`

是三个已知档位之一时为 `true`。
