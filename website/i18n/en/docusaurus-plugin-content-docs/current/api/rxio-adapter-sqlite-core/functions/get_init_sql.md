# get_init_sql()

```ts
function get_init_sql(cacheSize, useOpfs): string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:145](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L145)

生成数据库连接初始化 PRAGMA SQL。

OPFS 持久化场景启用 WAL + NORMAL synchronous（兼顾耐久性与性能）；
非持久化（内存 / 临时）场景用 MEMORY journal + OFF synchronous 追求吞吐。

## Parameters

| Parameter   | Type      | Description                  |
| ----------- | --------- | ---------------------------- |
| `cacheSize` | `number`  | SQLite page cache 大小（KB） |
| `useOpfs`   | `boolean` | 是否使用 OPFS 后端           |

## Returns

`string`

拼接好的多语句 PRAGMA SQL
