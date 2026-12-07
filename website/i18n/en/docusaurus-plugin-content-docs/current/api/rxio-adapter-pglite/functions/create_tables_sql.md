# create_tables_sql()

```ts
function create_tables_sql<T>(adapter, tableSet, EntityTypes, entities?): Promise<string>;
```

Defined in: [rxio-adapter-pglite/src/table/create\_tables\_sql.ts:193](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/table/create_tables_sql.ts#L193)

生成多张表的创建 SQL（多语句串）

是 [create\_tables\_statements](/api/rxio-adapter-pglite/functions/create_tables_statements.md) 的拼接形式，语句间以分号分隔，
顺序同样是「全部建表 → 全部触发器 → 初始数据」。

返回值必须走**简单查询协议**（多语句），不能用扩展协议的单语句接口。
此前返回值里保留着语句分隔哨兵，按文档示例执行必然报 42601（PGL-014）。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter     | Type                                                                         | Description            |
| ------------- | ---------------------------------------------------------------------------- | ---------------------- |
| `adapter`     | [`RxDBAdapterPGlite`](/api/rxio-adapter-pglite/classes/RxDBAdapterPGlite.md) | PGlite 适配器实例      |
| `tableSet`    | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                  | -                      |
| `EntityTypes` | `T`[]                                                                        | 实体类型数组           |
| `entities?`   | `InstanceType`&lt;`T`&gt;[]                                                  | 可选的初始数据实体数组 |

## Returns

`Promise`&lt;`string`&gt;

以分号分隔的多语句 SQL

## Example

```typescript
// 多语句：必须用 exec（简单查询协议）
const sql = await create_tables_sql(adapter, [User, Todo]);
await client.exec(sql);

// 想逐条执行时用 create_tables_statements
```
