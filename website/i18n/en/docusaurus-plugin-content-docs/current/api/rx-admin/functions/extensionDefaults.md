# extensionDefaults()

```ts
function extensionDefaults(extensions): Record<string, unknown>;
```

Defined in: [packages/rx-admin/src/preferences/schema/extension.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/schema/extension.ts#L98)

汇总扩展默认值。

## Parameters

| Parameter    | Type                                                                                | Description |
| ------------ | ----------------------------------------------------------------------------------- | ----------- |
| `extensions` | readonly [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md)[] | 扩展声明。  |

## Returns

`Record`&lt;`string`, `unknown`&gt;

以扩展键为键的默认值记录。
