# extensionToItem()

```ts
function extensionToItem(extension): PreferenceItem;
```

Defined in: [packages/rx-admin/src/preferences/schema/extension.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/schema/extension.ts#L59)

把扩展声明转成偏好项，渲染在「拓展」页签。

## Parameters

| Parameter   | Type                                                                     | Description |
| ----------- | ------------------------------------------------------------------------ | ----------- |
| `extension` | [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md) | 扩展声明。  |

## Returns

[`PreferenceItem`](/api/rx-admin/interfaces/PreferenceItem.md)

偏好项。
