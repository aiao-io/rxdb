# openOpfsWithRetry()

```ts
function openOpfsWithRetry<T>(open, options): Promise<T>;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L56)

打开 OPFS 库；打开失败码为 `SQLITE_CANTOPEN`、或新建 VFS 时撞上没关的临时句柄时，按退避序列重试。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                                       | Description                                                                                 |
| --------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `open`    | () => `Promise`&lt;`T`&gt;                                                                 | 一次完整的打开（每次都新建 VFS 与连接）                                                     |
| `options` | [`OpfsOpenRetryOptions`](/api/rxio-adapter-sqlite-core/interfaces/OpfsOpenRetryOptions.md) | 见 [OpfsOpenRetryOptions](/api/rxio-adapter-sqlite-core/interfaces/OpfsOpenRetryOptions.md) |

## Returns

`Promise`&lt;`T`&gt;

`open` 的结果

## Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteError.md) 重试用尽、句柄仍被占用时，或探针自己失败、判不出占用时；最后一次的打开错误挂在 `cause` 上
