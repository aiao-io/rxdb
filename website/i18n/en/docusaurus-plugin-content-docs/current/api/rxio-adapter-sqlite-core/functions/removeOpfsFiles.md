# removeOpfsFiles()

```ts
function removeOpfsFiles(names): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/worktree/drop-storage.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/worktree/drop-storage.ts#L59)

删 OPFS 根目录下的一组文件；不存在的跳过。

## Parameters

| Parameter | Type                | Description                      |
| --------- | ------------------- | -------------------------------- |
| `names`   | readonly `string`[] | 文件名（库文件与它的日志旁文件） |

## Returns

`Promise`&lt;`void`&gt;

## Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteError.md) 重试用尽仍被占用；原错误挂在 `cause` 上

## Remarks

断开之后同步访问句柄要等 VFS 关文件、或持有它的 Worker 退出才放开，这中间 `removeEntry` 报
`NoModificationAllowedError`（Chromium 在部分版本报 `InvalidModificationError`），按退避重试。
