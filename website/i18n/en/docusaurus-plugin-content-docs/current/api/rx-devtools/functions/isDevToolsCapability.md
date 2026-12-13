# isDevToolsCapability()

```ts
function isDevToolsCapability(value): value is DevToolsCapability;
```

Defined in: [packages/rx-devtools/src/v2/capability.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/capability.ts#L38)

判断值是否为合法的 capability 档位。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsCapability`

是三个已知档位之一时为 `true`。
