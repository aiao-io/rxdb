# isDevToolsCapability()

```ts
function isDevToolsCapability(value): value is DevToolsCapability;
```

Defined in: [rx-devtools/src/v2/capability.ts:38](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/capability.ts#L38)

判断值是否为合法的 capability 档位。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsCapability`

是三个已知档位之一时为 `true`。
