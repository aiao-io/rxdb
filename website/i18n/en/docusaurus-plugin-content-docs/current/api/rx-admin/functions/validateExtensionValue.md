# validateExtensionValue()

```ts
function validateExtensionValue(extension, value): boolean;
```

Defined in: [rx-admin/src/preferences/schema/extension.ts:12](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/schema/extension.ts#L12)

校验扩展取值是否符合其声明。

## Parameters

| Parameter   | Type                                                                     | Description  |
| ----------- | ------------------------------------------------------------------------ | ------------ |
| `extension` | [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md) | 扩展声明。   |
| `value`     | `unknown`                                                                | 待校验的值。 |

## Returns

`boolean`

合法返回 `true`。
