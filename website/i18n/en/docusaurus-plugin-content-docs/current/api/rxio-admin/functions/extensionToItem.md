# extensionToItem()

```ts
function extensionToItem(extension): PreferenceItem;
```

Defined in: [preferences/schema/extension.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/schema/extension.ts#L59)

把扩展声明转成偏好项，渲染在「拓展」页签。

## Parameters

| Parameter   | Type                                                                       | Description |
| ----------- | -------------------------------------------------------------------------- | ----------- |
| `extension` | [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md) | 扩展声明。  |

## Returns

[`PreferenceItem`](/api/rxio-admin/interfaces/PreferenceItem.md)

偏好项。
