# PGliteQueryable

Defined in: [packages/rx-adapter-pglite/src/backup/pglite-backup-compat.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/backup/pglite-backup-compat.ts#L26)

能执行只读查询的最小接口：PGlite 实例与 [IPGliteClient](/api/rx-adapter-pglite/interfaces/IPGliteClient.md) 都满足。

## Methods

### query() \{#query\}

```ts
query<T>(query, params?): Promise<Results<T>>;
```

Defined in: [packages/rx-adapter-pglite/src/backup/pglite-backup-compat.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/backup/pglite-backup-compat.ts#L27)

#### Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `query`   | `string`    |
| `params?` | `unknown`[] |

#### Returns

`Promise`&lt;`Results`&lt;`T`&gt;&gt;
