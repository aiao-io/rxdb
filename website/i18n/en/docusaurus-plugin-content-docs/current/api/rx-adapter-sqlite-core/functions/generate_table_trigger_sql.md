# generate_table_trigger_sql()

```ts
function generate_table_trigger_sql(entityMetadata, options): string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/table/trigger\_sql.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/table/trigger_sql.ts#L52)

生成表的触发器

## Parameters

| Parameter        | Type                                                       | Description                   |
| ---------------- | ---------------------------------------------------------- | ----------------------------- |
| `entityMetadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | -                             |
| `options`        | `TriggerOptions`                                           | 触发器选项，见 TriggerOptions |

## Returns

`string`
