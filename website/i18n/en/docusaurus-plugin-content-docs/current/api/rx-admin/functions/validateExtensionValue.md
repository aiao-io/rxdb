# validateExtensionValue()

```ts
function validateExtensionValue(extension, value): boolean;
```

Defined in: [packages/rx-admin/src/preferences/schema/extension.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/schema/extension.ts#L12)

校验扩展取值是否符合其声明。

## Parameters

| Parameter   | Type                                                                     | Description  |
| ----------- | ------------------------------------------------------------------------ | ------------ |
| `extension` | [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md) | 扩展声明。   |
| `value`     | `unknown`                                                                | 待校验的值。 |

## Returns

`boolean`

合法返回 `true`。
