# computeRootAttributes()

```ts
function computeRootAttributes(prefs, resolvedTheme): Record<string, string>;
```

Defined in: [theme/style.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/theme/style.ts#L63)

计算要写入根节点的属性：主题、灰/弱色模式、过渡名、紧凑密度。

## Parameters

| Parameter       | Type                                                                 | Description          |
| --------------- | -------------------------------------------------------------------- | -------------------- |
| `prefs`         | [`AdminPreferences`](/api/rxio-admin/interfaces/AdminPreferences.md) | 偏好。               |
| `resolvedTheme` | `string`                                                             | 已解析的具体主题名。 |

## Returns

`Record`&lt;`string`, `string`&gt;

属性名到值；不适用的属性不出现，应用方需移除。
