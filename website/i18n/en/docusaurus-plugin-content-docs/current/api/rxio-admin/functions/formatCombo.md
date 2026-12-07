# formatCombo()

```ts
function formatCombo(combo, platform): FormattedCombo;
```

Defined in: [shortcuts/combo.ts:136](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/combo.ts#L136)

把组合键格式化成键帽。

## Parameters

| Parameter  | Type                                                                   | Description      |
| ---------- | ---------------------------------------------------------------------- | ---------------- |
| `combo`    | [`ParsedCombo`](/api/rxio-admin/interfaces/ParsedCombo.md)             | 解析后的组合键。 |
| `platform` | [`ShortcutPlatform`](/api/rxio-admin/type-aliases/ShortcutPlatform.md) | 运行平台。       |

## Returns

[`FormattedCombo`](/api/rxio-admin/interfaces/FormattedCombo.md)

键帽列表与连接后的文本。
