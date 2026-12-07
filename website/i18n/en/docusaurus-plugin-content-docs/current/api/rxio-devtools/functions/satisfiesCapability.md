# satisfiesCapability()

```ts
function satisfiesCapability(actual, required): boolean;
```

Defined in: [v2/capability.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/capability.ts#L49)

判断实际档位是否达到所需档位。

## Parameters

| Parameter  | Type                                                                          | Description                      |
| ---------- | ----------------------------------------------------------------------------- | -------------------------------- |
| `actual`   | [`DevToolsCapability`](/api/rxio-devtools/type-aliases/DevToolsCapability.md) | connector owner 配置的实际档位。 |
| `required` | [`DevToolsCapability`](/api/rxio-devtools/type-aliases/DevToolsCapability.md) | 操作要求的最低档位。             |

## Returns

`boolean`

达到或超过时为 `true`。
