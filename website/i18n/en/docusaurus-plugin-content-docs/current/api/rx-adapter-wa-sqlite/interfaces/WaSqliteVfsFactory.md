# WaSqliteVfsFactory

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L19)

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

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L20)

#### Parameters

| Parameter  | Type      |
| ---------- | --------- |
| `name`     | `string`  |
| `module`   | `unknown` |
| `options?` | `unknown` |

#### Returns

`SQLiteVFS` \| `Promise`&lt;`SQLiteVFS`&gt;
