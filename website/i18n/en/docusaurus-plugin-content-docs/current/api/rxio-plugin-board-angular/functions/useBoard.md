# useBoard()

```ts
function useBoard(rxdb, options?): UseBoardReturn;
```

Defined in: [rxio-plugin-board-angular/src/use-board.ts:175](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/use-board.ts#L175)

看板领域桥：数据 signal + 动作集合。必须在注入上下文中调用（内部 `inject(DestroyRef)`）。

## Parameters

| Parameter  | Type                                                                              | Description                                           |
| ---------- | --------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                               | 已连接的看板 RxDB 实例（实体含 board 命名空间五实体） |
| `options?` | [`UseBoardOptions`](/api/rxio-plugin-board-angular/interfaces/UseBoardOptions.md) | 本地记录存储（默认 localStorage）                     |

## Returns

[`UseBoardReturn`](/api/rxio-plugin-board-angular/interfaces/UseBoardReturn.md)
