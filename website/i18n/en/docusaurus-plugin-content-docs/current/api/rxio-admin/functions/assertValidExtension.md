# assertValidExtension()

```ts
function assertValidExtension(extension): void;
```

Defined in: [preferences/schema/extension.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/schema/extension.ts#L39)

校验扩展声明本身，注册时调用，非法立即抛错。

## Parameters

| Parameter   | Type                                                                       | Description |
| ----------- | -------------------------------------------------------------------------- | ----------- |
| `extension` | [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md) | 扩展声明。  |

## Returns

`void`

## Throws

键不合法、`select` 缺选项、`number` 范围颠倒、默认值不符合声明时。
