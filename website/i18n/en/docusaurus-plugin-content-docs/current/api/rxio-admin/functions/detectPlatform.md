# detectPlatform()

```ts
function detectPlatform(source): ShortcutPlatform;
```

Defined in: [shortcuts/combo.ts:164](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/combo.ts#L164)

判断运行平台。

## Parameters

| Parameter | Type                                                                            | Description                                   |
| --------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `source`  | [`PlatformSource`](/api/rxio-admin/interfaces/PlatformSource.md) \| `undefined` | `navigator`；缺省（SSR / 测试）视为 `other`。 |

## Returns

[`ShortcutPlatform`](/api/rxio-admin/type-aliases/ShortcutPlatform.md)

`mac`（含 iOS）或 `other`。
