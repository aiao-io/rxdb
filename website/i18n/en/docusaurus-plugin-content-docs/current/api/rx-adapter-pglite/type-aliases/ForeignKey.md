# ForeignKey

```ts
type ForeignKey = object;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:180](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L180)

外键约束信息类型
描述表之间的外键关系

## Properties

| Property                                                                             | Type     | Description          | Defined in                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------ | -------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="property-column_name"></a> `column_name`                                      | `string` | 列名称               | [packages/rx-adapter-pglite/src/pglite.interface.ts:194](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L194) |
| <a id="property-constraint_catalog"></a> `constraint_catalog`                        | `string` | 约束目录名称         | [packages/rx-adapter-pglite/src/pglite.interface.ts:182](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L182) |
| <a id="property-constraint_name"></a> `constraint_name`                              | `string` | 约束名称             | [packages/rx-adapter-pglite/src/pglite.interface.ts:186](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L186) |
| <a id="property-constraint_schema"></a> `constraint_schema`                          | `string` | 约束模式名称         | [packages/rx-adapter-pglite/src/pglite.interface.ts:184](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L184) |
| <a id="property-ordinal_position"></a> `ordinal_position`                            | `number` | 列在约束中的顺序位置 | [packages/rx-adapter-pglite/src/pglite.interface.ts:196](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L196) |
| <a id="property-position_in_unique_constraint"></a> `position_in_unique_constraint?` | `number` | 在唯一约束中的位置   | [packages/rx-adapter-pglite/src/pglite.interface.ts:198](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L198) |
| <a id="property-table_catalog"></a> `table_catalog`                                  | `string` | 表目录名称           | [packages/rx-adapter-pglite/src/pglite.interface.ts:188](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L188) |
| <a id="property-table_name"></a> `table_name`                                        | `string` | 表名称               | [packages/rx-adapter-pglite/src/pglite.interface.ts:192](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L192) |
| <a id="property-table_schema"></a> `table_schema`                                    | `string` | 表模式名称           | [packages/rx-adapter-pglite/src/pglite.interface.ts:190](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L190) |
