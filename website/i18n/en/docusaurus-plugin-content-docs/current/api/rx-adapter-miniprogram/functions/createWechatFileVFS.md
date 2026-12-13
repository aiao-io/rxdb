# createWechatFileVFS()

```ts
function createWechatFileVFS(module, options): MiniProgramFileVFS;
```

Defined in: [rx-adapter-miniprogram/src/wechat-file-vfs.ts:559](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L559)

创建单连接、回滚日志模式的微信同步文件 VFS；`createMiniProgramFileVFS` 的微信封装。

## Parameters

| Parameter | Type                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ |
| `module`  | [`WaSqliteEmscriptenModule`](/api/rx-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md) |
| `options` | [`WechatFileVFSOptions`](/api/rx-adapter-miniprogram/interfaces/WechatFileVFSOptions.md)         |

## Returns

[`MiniProgramFileVFS`](/api/rx-adapter-miniprogram/interfaces/MiniProgramFileVFS.md)
