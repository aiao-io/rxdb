# matchesCombo()

```ts
function matchesCombo(event, combo, platform): boolean;
```

Defined in: [shortcuts/combo.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/combo.ts#L100)

判断键盘事件是否命中组合键；修饰键必须完全一致，多余的修饰键不匹配。

## Parameters

| Parameter  | Type                                                                   | Description      |
| ---------- | ---------------------------------------------------------------------- | ---------------- |
| `event`    | [`KeyEventLike`](/api/rxio-admin/interfaces/KeyEventLike.md)           | 键盘事件。       |
| `combo`    | [`ParsedCombo`](/api/rxio-admin/interfaces/ParsedCombo.md)             | 解析后的组合键。 |
| `platform` | [`ShortcutPlatform`](/api/rxio-admin/type-aliases/ShortcutPlatform.md) | 运行平台。       |

## Returns

`boolean`

命中返回 `true`。
