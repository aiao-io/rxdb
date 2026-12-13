# computeThemeStyle()

```ts
function computeThemeStyle(prefs): Record<string, string>;
```

Defined in: [rx-admin/src/theme/style.ts:40](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/theme/style.ts#L40)

计算要写入根节点 `style` 的覆盖项（自定义属性或普通 CSS 属性名）。

## Parameters

| Parameter | Type                                                               | Description |
| --------- | ------------------------------------------------------------------ | ----------- |
| `prefs`   | [`AdminPreferences`](/api/rx-admin/interfaces/AdminPreferences.md) | 偏好。      |

## Returns

`Record`&lt;`string`, `string`&gt;

属性名到值；偏好为「跟随主题」的项不出现。
