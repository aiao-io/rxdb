# extensionDefaults()

```ts
function extensionDefaults(extensions): Record<string, unknown>;
```

Defined in: [preferences/schema/extension.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/extension.ts#L98)

汇总扩展默认值。

## Parameters

| Parameter    | Type                                                                                  | Description |
| ------------ | ------------------------------------------------------------------------------------- | ----------- |
| `extensions` | readonly [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md)[] | 扩展声明。  |

## Returns

`Record`&lt;`string`, `unknown`&gt;

以扩展键为键的默认值记录。
