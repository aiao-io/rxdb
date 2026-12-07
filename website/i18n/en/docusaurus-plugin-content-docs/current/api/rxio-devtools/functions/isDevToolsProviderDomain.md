# isDevToolsProviderDomain()

```ts
function isDevToolsProviderDomain(value): value is 'database' | 'files' | 'settings';
```

Defined in: [provider/descriptor.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L110)

判断值是否为已知的 provider 领域。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

value is "database" \| "files" \| "settings"

是三个领域之一时为 `true`。
