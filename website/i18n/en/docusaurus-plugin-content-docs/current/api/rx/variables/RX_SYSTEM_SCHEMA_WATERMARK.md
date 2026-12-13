# RX_SYSTEM_SCHEMA_WATERMARK

```ts
const RX_SYSTEM_SCHEMA_WATERMARK: '__rxdb_system_schema__:9';
```

Defined in: [packages/rx/src/system/migration.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/migration.ts#L97)

当前系统表结构水位行的完整名字，适配器 `migrateSystemSchema()` 补记时写入这一条

## Remarks

由前缀与 [RX\_SYSTEM\_SCHEMA\_VERSION](/api/rx/variables/RX_SYSTEM_SCHEMA_VERSION.md) 模板拼接而成，因此 bump 版本号会自动带着它走——
这也是「常量停在旧值不会让任何一处编译失败」的来源，见 [RX\_SYSTEM\_SCHEMA\_VERSION](/api/rx/variables/RX_SYSTEM_SCHEMA_VERSION.md) 的说明。
