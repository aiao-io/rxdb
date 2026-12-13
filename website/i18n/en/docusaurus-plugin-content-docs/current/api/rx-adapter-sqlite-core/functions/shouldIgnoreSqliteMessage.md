# shouldIgnoreSqliteMessage()

```ts
function shouldIgnoreSqliteMessage(args): boolean;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L39)

判断 SQLite 输出是否属于已知可忽略噪音（如 OPFS 主线程降级提示）。

## Parameters

| Parameter | Type        | Description                 |
| --------- | ----------- | --------------------------- |
| `args`    | `unknown`[] | 任意 console 风格的参数列表 |

## Returns

`boolean`

命中预定义模式则 true
