# useBoard()

```ts
function useBoard(rxdb, options?): UseBoardReturn;
```

Defined in: [rxio-plugin-board-vue/src/use-board.ts:163](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-vue/src/use-board.ts#L163)

看板领域桥：Vue ref + 动作集合。组件卸载（或作用域释放）时自动清理订阅。

## Parameters

| Parameter  | Type                                                                          | Description                                                       |
| ---------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                           | 已连接的看板 RxDB 实例（实体含 board 命名空间五实体，需历史插件） |
| `options?` | [`UseBoardOptions`](/api/rxio-plugin-board-vue/interfaces/UseBoardOptions.md) | 本地记录存储（默认 localStorage）                                 |

## Returns

[`UseBoardReturn`](/api/rxio-plugin-board-vue/interfaces/UseBoardReturn.md)

## Throws

Error 不在 `setup()` 或活动的 `effectScope()` 里调用（订阅与通知器将无人释放）
