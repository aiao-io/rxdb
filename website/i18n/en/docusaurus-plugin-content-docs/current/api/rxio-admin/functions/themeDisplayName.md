# themeDisplayName()

```ts
function themeDisplayName(name, translate): string;
```

Defined in: [theme/themes.ts:109](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/theme/themes.ts#L109)

主题的显示名：浅色 / 深色 / 跟随系统走翻译，其余主题名是专有名词，按连字符分词并将首字母大写。

## Parameters

| Parameter   | Type                | Description         |
| ----------- | ------------------- | ------------------- |
| `name`      | `string`            | 主题名或 `system`。 |
| `translate` | (`key`) => `string` | 翻译函数。          |

## Returns

`string`

显示名。
