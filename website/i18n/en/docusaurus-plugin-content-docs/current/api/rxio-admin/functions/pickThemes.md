# pickThemes()

```ts
function pickThemes(names): ThemeOption[];
```

Defined in: [theme/themes.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/theme/themes.ts#L63)

从外壳目录里按名字挑选主题；daisyUI 主题需由应用样式启用。

## Parameters

| Parameter | Type                | Description              |
| --------- | ------------------- | ------------------------ |
| `names`   | readonly `string`[] | 主题名，顺序即展示顺序。 |

## Returns

[`ThemeOption`](/api/rxio-admin/interfaces/ThemeOption.md)[]

主题选项。

## Throws

名字不在目录中时抛错。
