# generate_table_trigger_sql()

```ts
function generate_table_trigger_sql(entityMetadata, options): string;
```

Defined in: [rxio-adapter-sqlite-core/src/table/trigger\_sql.ts:52](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/table/trigger_sql.ts#L52)

生成表的触发器

## Parameters

| Parameter        | Type                                                         | Description                   |
| ---------------- | ------------------------------------------------------------ | ----------------------------- |
| `entityMetadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | -                             |
| `options`        | `TriggerOptions`                                             | 触发器选项，见 TriggerOptions |

## Returns

`string`
