# WaSqliteVfsFactory

Defined in: [rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts#L19)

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

Defined in: [rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts#L20)

#### Parameters

| Parameter  | Type      |
| ---------- | --------- |
| `name`     | `string`  |
| `module`   | `unknown` |
| `options?` | `unknown` |

#### Returns

`SQLiteVFS` \| `Promise`&lt;`SQLiteVFS`&gt;
