# pickThemes()

```ts
function pickThemes(names): ThemeOption[];
```

Defined in: [packages/rx-admin/src/theme/themes.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/theme/themes.ts#L63)

从外壳目录里按名字挑选主题；daisyUI 主题需由应用样式启用。

## Parameters

| Parameter | Type                | Description              |
| --------- | ------------------- | ------------------------ |
| `names`   | readonly `string`[] | 主题名，顺序即展示顺序。 |

## Returns

[`ThemeOption`](/api/rx-admin/interfaces/ThemeOption.md)[]

主题选项。

## Throws

名字不在目录中时抛错。
