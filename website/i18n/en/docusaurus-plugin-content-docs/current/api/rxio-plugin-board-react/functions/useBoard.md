# useBoard()

```ts
function useBoard(rxdb, options?): UseBoardReturn;
```

Defined in: [rxio-plugin-board-react/src/use-board.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/use-board.ts#L222)

看板领域桥：React state + 动作集合。卸载时自动释放全部订阅。

## Parameters

| Parameter  | Type                                                                            | Description                                                       |
| ---------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                             | 已连接的看板 RxDB 实例（实体含 board 命名空间五实体，需历史插件） |
| `options?` | [`UseBoardOptions`](/api/rxio-plugin-board-react/interfaces/UseBoardOptions.md) | 本地记录存储（默认 localStorage）                                 |

## Returns

[`UseBoardReturn`](/api/rxio-plugin-board-react/interfaces/UseBoardReturn.md)

## Remarks

领域服务构造无副作用，在渲染期按 `rxdb` 实例创建：首帧返回的 `actions` 就是完整动作集
（子组件的 effect 先于本 hook 的 effect 执行，也能直接调用），与 Angular 构造期、Vue setup 期就绪对称。
订阅只在 effect 里建立；搜索源随宿主注入的上游变化重建（搜索插件可以晚于看板装好）。
