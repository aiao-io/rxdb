# extensionDefaults()

```ts
function extensionDefaults(extensions): Record<string, unknown>;
```

Defined in: [rx-admin/src/preferences/schema/extension.ts:98](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/schema/extension.ts#L98)

汇总扩展默认值。

## Parameters

| Parameter    | Type                                                                                | Description |
| ------------ | ----------------------------------------------------------------------------------- | ----------- |
| `extensions` | readonly [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md)[] | 扩展声明。  |

## Returns

`Record`&lt;`string`, `unknown`&gt;

以扩展键为键的默认值记录。
