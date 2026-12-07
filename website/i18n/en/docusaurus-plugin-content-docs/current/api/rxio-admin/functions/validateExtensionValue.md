# validateExtensionValue()

```ts
function validateExtensionValue(extension, value): boolean;
```

Defined in: [preferences/schema/extension.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/schema/extension.ts#L12)

校验扩展取值是否符合其声明。

## Parameters

| Parameter   | Type                                                                       | Description  |
| ----------- | -------------------------------------------------------------------------- | ------------ |
| `extension` | [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md) | 扩展声明。   |
| `value`     | `unknown`                                                                  | 待校验的值。 |

## Returns

`boolean`

合法返回 `true`。
