# formatCombo()

```ts
function formatCombo(combo, platform): FormattedCombo;
```

Defined in: [packages/rx-admin/src/shortcuts/combo.ts:136](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shortcuts/combo.ts#L136)

把组合键格式化成键帽。

## Parameters

| Parameter  | Type                                                                 | Description      |
| ---------- | -------------------------------------------------------------------- | ---------------- |
| `combo`    | [`ParsedCombo`](/api/rx-admin/interfaces/ParsedCombo.md)             | 解析后的组合键。 |
| `platform` | [`ShortcutPlatform`](/api/rx-admin/type-aliases/ShortcutPlatform.md) | 运行平台。       |

## Returns

[`FormattedCombo`](/api/rx-admin/interfaces/FormattedCombo.md)

键帽列表与连接后的文本。
