# themeDisplayName()

```ts
function themeDisplayName(name, translate): string;
```

Defined in: [rx-admin/src/theme/themes.ts:109](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/theme/themes.ts#L109)

主题的显示名：浅色 / 深色 / 跟随系统走翻译，其余主题名是专有名词，按连字符分词并将首字母大写。

## Parameters

| Parameter   | Type                | Description         |
| ----------- | ------------------- | ------------------- |
| `name`      | `string`            | 主题名或 `system`。 |
| `translate` | (`key`) => `string` | 翻译函数。          |

## Returns

`string`

显示名。
