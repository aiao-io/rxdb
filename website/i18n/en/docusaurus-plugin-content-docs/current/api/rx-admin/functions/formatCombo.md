# formatCombo()

```ts
function formatCombo(combo, platform): FormattedCombo;
```

Defined in: [rx-admin/src/shortcuts/combo.ts:136](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shortcuts/combo.ts#L136)

把组合键格式化成键帽。

## Parameters

| Parameter  | Type                                                                 | Description      |
| ---------- | -------------------------------------------------------------------- | ---------------- |
| `combo`    | [`ParsedCombo`](/api/rx-admin/interfaces/ParsedCombo.md)             | 解析后的组合键。 |
| `platform` | [`ShortcutPlatform`](/api/rx-admin/type-aliases/ShortcutPlatform.md) | 运行平台。       |

## Returns

[`FormattedCombo`](/api/rx-admin/interfaces/FormattedCombo.md)

键帽列表与连接后的文本。
