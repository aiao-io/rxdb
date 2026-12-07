# RXIO_SYSTEM_SCHEMA_WATERMARK

```ts
const RXIO_SYSTEM_SCHEMA_WATERMARK: '__rxdb_system_schema__:9';
```

Defined in: [rxio/src/system/migration.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L97)

当前系统表结构水位行的完整名字，适配器 `migrateSystemSchema()` 补记时写入这一条

## Remarks

由前缀与 [RXIO\_SYSTEM\_SCHEMA\_VERSION](/api/rxio/variables/RXIO_SYSTEM_SCHEMA_VERSION.md) 模板拼接而成，因此 bump 版本号会自动带着它走——
这也是「常量停在旧值不会让任何一处编译失败」的来源，见 [RXIO\_SYSTEM\_SCHEMA\_VERSION](/api/rxio/variables/RXIO_SYSTEM_SCHEMA_VERSION.md) 的说明。
