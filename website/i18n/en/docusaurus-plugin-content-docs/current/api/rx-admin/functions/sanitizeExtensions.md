# sanitizeExtensions()

```ts
function sanitizeExtensions(record, extensions): Record<string, unknown>;
```

Defined in: [rx-admin/src/preferences/schema/extension.ts:109](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/schema/extension.ts#L109)

清洗开放记录：已注册扩展的非法值回到默认值，未注册的键原样保留，
避免某个应用暂时没注册扩展就抹掉用户已保存的设置。

## Parameters

| Parameter    | Type                                                                                | Description    |
| ------------ | ----------------------------------------------------------------------------------- | -------------- |
| `record`     | `Record`&lt;`string`, `unknown`&gt;                                                 | 待清洗的记录。 |
| `extensions` | readonly [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md)[] | 已注册扩展。   |

## Returns

`Record`&lt;`string`, `unknown`&gt;

清洗后的记录。
