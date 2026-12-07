# isDesktopSqliteFileStorage()

```ts
function isDesktopSqliteFileStorage(value): value is DesktopSqliteFileStorage;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-storage.d.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-storage.d.ts#L55)

判断存储配置是否为 SQLite 单文件形状。

## Parameters

| Parameter | Type      | Description                             |
| --------- | --------- | --------------------------------------- |
| `value`   | `unknown` | 任意值，通常来自未校验的配置或 IPC 入参 |

## Returns

`value is DesktopSqliteFileStorage`

是 SQLite 单文件存储时为 `true`
