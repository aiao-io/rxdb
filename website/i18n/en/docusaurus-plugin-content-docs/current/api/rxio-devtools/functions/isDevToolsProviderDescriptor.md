# isDevToolsProviderDescriptor()

```ts
function isDevToolsProviderDescriptor(value): value is DevToolsProviderDescriptor;
```

Defined in: [provider/descriptor.ts:163](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L163)

判断值是否为合法的 provider descriptor。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsProviderDescriptor`

exact-key、kind 与领域匹配、操作有序无重、限额自洽时为 `true`。
