# isDevToolsProviderDomain()

```ts
function isDevToolsProviderDomain(value): value is 'database' | 'files' | 'settings';
```

Defined in: [provider/descriptor.ts:110](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/descriptor.ts#L110)

判断值是否为已知的 provider 领域。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

value is "database" \| "files" \| "settings"

是三个领域之一时为 `true`。
