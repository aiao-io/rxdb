# matchesCombo()

```ts
function matchesCombo(event, combo, platform): boolean;
```

Defined in: [packages/rx-admin/src/shortcuts/combo.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shortcuts/combo.ts#L100)

判断键盘事件是否命中组合键；修饰键必须完全一致，多余的修饰键不匹配。

## Parameters

| Parameter  | Type                                                                 | Description      |
| ---------- | -------------------------------------------------------------------- | ---------------- |
| `event`    | [`KeyEventLike`](/api/rx-admin/interfaces/KeyEventLike.md)           | 键盘事件。       |
| `combo`    | [`ParsedCombo`](/api/rx-admin/interfaces/ParsedCombo.md)             | 解析后的组合键。 |
| `platform` | [`ShortcutPlatform`](/api/rx-admin/type-aliases/ShortcutPlatform.md) | 运行平台。       |

## Returns

`boolean`

命中返回 `true`。
