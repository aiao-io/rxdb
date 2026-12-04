# themeDisplayName()

```ts
function themeDisplayName(name, translate): string;
```

Defined in: [theme/themes.ts:109](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/theme/themes.ts#L109)

主题的显示名：浅色 / 深色 / 跟随系统走翻译，其余主题名是专有名词，按连字符分词并将首字母大写。

## Parameters

| Parameter   | Type                | Description         |
| ----------- | ------------------- | ------------------- |
| `name`      | `string`            | 主题名或 `system`。 |
| `translate` | (`key`) => `string` | 翻译函数。          |

## Returns

`string`

显示名。
