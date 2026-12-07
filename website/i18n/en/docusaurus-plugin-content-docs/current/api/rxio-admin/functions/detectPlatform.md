# detectPlatform()

```ts
function detectPlatform(source): ShortcutPlatform;
```

Defined in: [shortcuts/combo.ts:164](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/combo.ts#L164)

判断运行平台。

## Parameters

| Parameter | Type                                                                            | Description                                   |
| --------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `source`  | [`PlatformSource`](/api/rxio-admin/interfaces/PlatformSource.md) \| `undefined` | `navigator`；缺省（SSR / 测试）视为 `other`。 |

## Returns

[`ShortcutPlatform`](/api/rxio-admin/type-aliases/ShortcutPlatform.md)

`mac`（含 iOS）或 `other`。
