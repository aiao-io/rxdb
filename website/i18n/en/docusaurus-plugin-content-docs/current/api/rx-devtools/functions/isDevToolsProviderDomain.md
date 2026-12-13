# isDevToolsProviderDomain()

```ts
function isDevToolsProviderDomain(value): value is 'database' | 'files' | 'settings';
```

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L110)

判断值是否为已知的 provider 领域。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

value is "database" \| "files" \| "settings"

是三个领域之一时为 `true`。
