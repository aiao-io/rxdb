# extensionDefaults()

```ts
function extensionDefaults(extensions): Record<string, unknown>;
```

Defined in: [rx-admin/src/preferences/schema/extension.ts:98](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/preferences/schema/extension.ts#L98)

汇总扩展默认值。

## Parameters

| Parameter    | Type                                                                                | Description |
| ------------ | ----------------------------------------------------------------------------------- | ----------- |
| `extensions` | readonly [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md)[] | 扩展声明。  |

## Returns

`Record`&lt;`string`, `unknown`&gt;

以扩展键为键的默认值记录。
