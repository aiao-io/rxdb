# createMiniProgramFileVFS()

```ts
function createMiniProgramFileVFS(module, options): MiniProgramFileVFS;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:611](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L611)

创建单连接、回滚日志模式的小程序同步文件 VFS。

整库缓冲在内存、落盘走 `writeFileSync`；所有宿主共享同一张模块级单连接表，
同一数据库文件的第二个连接直接拒绝，不指望小程序提供文件锁。
存储布局由 `host.fileLayout` 决定，见 [MiniProgramFileLayout](/api/rxio-adapter-miniprogram/type-aliases/MiniProgramFileLayout.md)。

## Parameters

| Parameter | Type                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------- |
| `module`  | [`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)   |
| `options` | [`MiniProgramFileVFSOptions`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramFileVFSOptions.md) |

## Returns

[`MiniProgramFileVFS`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramFileVFS.md)
