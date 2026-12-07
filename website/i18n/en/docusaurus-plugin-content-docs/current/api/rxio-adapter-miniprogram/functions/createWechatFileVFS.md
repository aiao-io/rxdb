# createWechatFileVFS()

```ts
function createWechatFileVFS(module, options): MiniProgramFileVFS;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:559](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L559)

创建单连接、回滚日志模式的微信同步文件 VFS；`createMiniProgramFileVFS` 的微信封装。

## Parameters

| Parameter | Type                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------- |
| `module`  | [`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md) |
| `options` | [`WechatFileVFSOptions`](/api/rxio-adapter-miniprogram/interfaces/WechatFileVFSOptions.md)         |

## Returns

[`MiniProgramFileVFS`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramFileVFS.md)
