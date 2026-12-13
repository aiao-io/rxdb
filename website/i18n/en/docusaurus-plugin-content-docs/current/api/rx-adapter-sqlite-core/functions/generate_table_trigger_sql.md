# generate_table_trigger_sql()

```ts
function generate_table_trigger_sql(entityMetadata, options): string;
```

Defined in: [rx-adapter-sqlite-core/src/table/trigger\_sql.ts:52](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/table/trigger_sql.ts#L52)

生成表的触发器

## Parameters

| Parameter        | Type                                                       | Description                   |
| ---------------- | ---------------------------------------------------------- | ----------------------------- |
| `entityMetadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | -                             |
| `options`        | `TriggerOptions`                                           | 触发器选项，见 TriggerOptions |

## Returns

`string`
