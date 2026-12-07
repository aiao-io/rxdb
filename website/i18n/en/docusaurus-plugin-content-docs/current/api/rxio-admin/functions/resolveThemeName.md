# resolveThemeName()

```ts
function resolveThemeName(name, systemDark, themes): string;
```

Defined in: [theme/themes.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/theme/themes.ts#L83)

把主题偏好解析成具体主题名。

## Parameters

| Parameter    | Type                                                                  | Description                         |
| ------------ | --------------------------------------------------------------------- | ----------------------------------- |
| `name`       | `string`                                                              | 偏好里的主题名，`system` 跟随系统。 |
| `systemDark` | `boolean`                                                             | 系统当前是否深色。                  |
| `themes`     | readonly [`ThemeOption`](/api/rxio-admin/interfaces/ThemeOption.md)[] | 可选主题。                          |

## Returns

`string`

要写入 `data-theme` 的主题名。
