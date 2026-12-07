# parseCombo()

```ts
function parseCombo(combo): ParsedCombo;
```

Defined in: [shortcuts/combo.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/combo.ts#L72)

解析组合键文本，如 `Mod+K`、`Alt+Shift+L`、`Mod+,`。

## Parameters

| Parameter | Type     | Description                                        |
| --------- | -------- | -------------------------------------------------- |
| `combo`   | `string` | 以 `+` 连接的修饰键与主键；主键为加号时写 `Plus`。 |

## Returns

[`ParsedCombo`](/api/rxio-admin/interfaces/ParsedCombo.md)

解析结果。

## Throws

缺少主键、主键不唯一或文本为空时抛错。
