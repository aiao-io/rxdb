# detectPlatform()

```ts
function detectPlatform(source): ShortcutPlatform;
```

Defined in: [rx-admin/src/shortcuts/combo.ts:164](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shortcuts/combo.ts#L164)

判断运行平台。

## Parameters

| Parameter | Type                                                                          | Description                                   |
| --------- | ----------------------------------------------------------------------------- | --------------------------------------------- |
| `source`  | [`PlatformSource`](/api/rx-admin/interfaces/PlatformSource.md) \| `undefined` | `navigator`；缺省（SSR / 测试）视为 `other`。 |

## Returns

[`ShortcutPlatform`](/api/rx-admin/type-aliases/ShortcutPlatform.md)

`mac`（含 iOS）或 `other`。
