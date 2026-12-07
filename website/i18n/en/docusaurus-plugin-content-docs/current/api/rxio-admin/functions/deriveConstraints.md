# deriveConstraints()

```ts
function deriveConstraints(items, themeNames): PreferenceConstraints;
```

Defined in: [preferences/schema/index.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/index.ts#L88)

由偏好项派生清洗约束，让抽屉输入、导入文件与本地存储共用同一套取值规则。

## Parameters

| Parameter    | Type                                                                        | Description                                                                                             |
| ------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `items`      | readonly [`PreferenceItem`](/api/rxio-admin/interfaces/PreferenceItem.md)[] | 偏好项（不含扩展，扩展由 [sanitizeExtensions](/api/rxio-admin/functions/sanitizeExtensions.md) 处理）。 |
| `themeNames` | readonly `string`[]                                                         | 外壳可选的主题名（不含 `system`）。                                                                     |

## Returns

[`PreferenceConstraints`](/api/rxio-admin/type-aliases/PreferenceConstraints.md)

路径到约束的映射。
