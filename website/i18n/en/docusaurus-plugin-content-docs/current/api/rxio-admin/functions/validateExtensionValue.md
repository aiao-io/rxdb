# validateExtensionValue()

```ts
function validateExtensionValue(extension, value): boolean;
```

Defined in: [preferences/schema/extension.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/extension.ts#L12)

校验扩展取值是否符合其声明。

## Parameters

| Parameter   | Type                                                                       | Description  |
| ----------- | -------------------------------------------------------------------------- | ------------ |
| `extension` | [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md) | 扩展声明。   |
| `value`     | `unknown`                                                                  | 待校验的值。 |

## Returns

`boolean`

合法返回 `true`。
