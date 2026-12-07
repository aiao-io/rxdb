# WaSqliteVfsFactory

Defined in: [rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts#L19)

上游 example VFS 模块暴露的最小工厂结构。

## Methods

### create() \{#create\}

```ts
create(
   name,
   module,
   options?
): SQLiteVFS | Promise<SQLiteVFS>;
```

Defined in: [rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts#L20)

#### Parameters

| Parameter  | Type      |
| ---------- | --------- |
| `name`     | `string`  |
| `module`   | `unknown` |
| `options?` | `unknown` |

#### Returns

`SQLiteVFS` \| `Promise`&lt;`SQLiteVFS`&gt;
