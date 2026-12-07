# pickThemes()

```ts
function pickThemes(names): ThemeOption[];
```

Defined in: [theme/themes.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/theme/themes.ts#L63)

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
