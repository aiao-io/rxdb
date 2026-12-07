# rxDBPluginWorkspace

```ts
const rxDBPluginWorkspace: (db, options?) => RxDBPluginWorkspace;
```

Defined in: [rxio-plugin-workspace/src/RxDBPluginWorkspace.ts:1154](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-workspace/src/RxDBPluginWorkspace.ts#L1154)

安装或取得已安装的 workspace 插件。

## Parameters

| Parameter  | Type                                                                                                | Description                        |
| ---------- | --------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `db`       | [`RxDB`](/api/rxio/classes/RxDB.md)                                                                 | RxDB 实例                          |
| `options?` | [`RxDBPluginWorkspaceOptions`](/api/rxio-plugin-workspace/interfaces/RxDBPluginWorkspaceOptions.md) | 首次安装时使用的配置；已安装时忽略 |

## Returns

`RxDBPluginWorkspace`

`db.workspace` 上的唯一插件实例

## Throws

`workspace` 属性被不兼容实例占用，或底层资源初始化失败
