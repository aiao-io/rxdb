# sanitizeExtensions()

```ts
function sanitizeExtensions(record, extensions): Record<string, unknown>;
```

Defined in: [preferences/schema/extension.ts:109](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/extension.ts#L109)

清洗开放记录：已注册扩展的非法值回到默认值，未注册的键原样保留，
避免某个应用暂时没注册扩展就抹掉用户已保存的设置。

## Parameters

| Parameter    | Type                                                                                  | Description    |
| ------------ | ------------------------------------------------------------------------------------- | -------------- |
| `record`     | `Record`&lt;`string`, `unknown`&gt;                                                   | 待清洗的记录。 |
| `extensions` | readonly [`PreferenceExtension`](/api/rxio-admin/interfaces/PreferenceExtension.md)[] | 已注册扩展。   |

## Returns

`Record`&lt;`string`, `unknown`&gt;

清洗后的记录。
