# satisfiesCapability()

```ts
function satisfiesCapability(actual, required): boolean;
```

Defined in: [packages/rx-devtools/src/v2/capability.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/capability.ts#L49)

判断实际档位是否达到所需档位。

## Parameters

| Parameter  | Type                                                                        | Description                      |
| ---------- | --------------------------------------------------------------------------- | -------------------------------- |
| `actual`   | [`DevToolsCapability`](/api/rx-devtools/type-aliases/DevToolsCapability.md) | connector owner 配置的实际档位。 |
| `required` | [`DevToolsCapability`](/api/rx-devtools/type-aliases/DevToolsCapability.md) | 操作要求的最低档位。             |

## Returns

`boolean`

达到或超过时为 `true`。
