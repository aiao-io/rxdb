# PGliteQueryable

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L26)

能执行只读查询的最小接口：PGlite 实例与 [IPGliteClient](/api/rxio-adapter-pglite/interfaces/IPGliteClient.md) 都满足。

## Methods

### query() \{#query\}

```ts
query<T>(query, params?): Promise<Results<T>>;
```

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L27)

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
