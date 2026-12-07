# ForeignKey

```ts
type ForeignKey = object;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:172](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.interface.ts#L172)

外键约束信息类型
描述表之间的外键关系

## Properties

| Property                                                                             | Type     | Description          | Defined in                                               |
| ------------------------------------------------------------------------------------ | -------- | -------------------- | -------------------------------------------------------- |
| <a id="property-column_name"></a> `column_name`                                      | `string` | 列名称               | packages/rxio-adapter-pglite/src/pglite.interface.ts:186 |
| <a id="property-constraint_catalog"></a> `constraint_catalog`                        | `string` | 约束目录名称         | packages/rxio-adapter-pglite/src/pglite.interface.ts:174 |
| <a id="property-constraint_name"></a> `constraint_name`                              | `string` | 约束名称             | packages/rxio-adapter-pglite/src/pglite.interface.ts:178 |
| <a id="property-constraint_schema"></a> `constraint_schema`                          | `string` | 约束模式名称         | packages/rxio-adapter-pglite/src/pglite.interface.ts:176 |
| <a id="property-ordinal_position"></a> `ordinal_position`                            | `number` | 列在约束中的顺序位置 | packages/rxio-adapter-pglite/src/pglite.interface.ts:188 |
| <a id="property-position_in_unique_constraint"></a> `position_in_unique_constraint?` | `number` | 在唯一约束中的位置   | packages/rxio-adapter-pglite/src/pglite.interface.ts:190 |
| <a id="property-table_catalog"></a> `table_catalog`                                  | `string` | 表目录名称           | packages/rxio-adapter-pglite/src/pglite.interface.ts:180 |
| <a id="property-table_name"></a> `table_name`                                        | `string` | 表名称               | packages/rxio-adapter-pglite/src/pglite.interface.ts:184 |
| <a id="property-table_schema"></a> `table_schema`                                    | `string` | 表模式名称           | packages/rxio-adapter-pglite/src/pglite.interface.ts:182 |
