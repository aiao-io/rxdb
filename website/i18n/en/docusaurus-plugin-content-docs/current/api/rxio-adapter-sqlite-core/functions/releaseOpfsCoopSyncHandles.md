# releaseOpfsCoopSyncHandles()

```ts
function releaseOpfsCoopSyncHandles(vfs): void;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:143](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L143)

交出 `OPFSCoopSyncVFS` 留下的同步访问句柄与临时目录：库文件的句柄（包括此后才开出来的）、临时目录里的句柄，
再放开临时目录的锁（US-221）。

## Parameters

| Parameter | Type     | Description                                                                                |
| --------- | -------- | ------------------------------------------------------------------------------------------ |
| `vfs`     | `object` | 不再使用的 `OPFSCoopSyncVFS` 实例（wa-sqlite 与 `@subframe7536/sqlite-wasm` 是同一份实现） |

## Returns

`void`

## Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteError.md) 实例上缺上游的 `persistentFiles` / `unboundAccessHandles` / `releaser`（上游实现变了）

## Remarks

上游 `#requestAccessHandle()` 用 `Promise.all` 并行开库文件与 `-journal` / `-wal` 的句柄：库文件先失败时另外两个还在开，
开出来后挂在 `persistentFiles` 上没人关，上游也没有实现 `close()`。同一上下文里重开就撞上自己留下的句柄，要等垃圾回收
才放开，[openOpfsWithRetry](/api/rxio-adapter-sqlite-core/functions/openOpfsWithRetry.md) 的退避窗口里等不到。这里关掉已开的，并让之后才赋上的句柄一赋值就关，
所以只能用在不再使用的实例上。库文件自己的登记在打开失败时已被 VFS 换掉：刷新竞态里上一个页面的三个句柄一起放，
不会出现旁文件被占、库文件却开出来的局面。

临时目录：每个实例建 VFS 时开一个 `.ahp-*` 目录、预先开好几个临时文件的句柄，目录由同名 Web Lock 护着，上游只在
实例被垃圾回收时放锁。下一次重试新建的 VFS 要删掉它，判据只看锁：先关目录里的句柄、再放锁，删目录才成功；
只放锁不关句柄删目录必失败，两样都不做就得等垃圾回收。
