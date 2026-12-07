# BoardShell()

```ts
function BoardShell(__namedParameters): ReactNode;
```

Defined in: [rxio-plugin-board-react/src/board-shell.tsx:196](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board-react/src/board-shell.tsx#L196)

看板外壳（US-537 / US-539 AC#4 / #5）：启动选择（新建空看板 / 装载演示数据 / 从备份恢复）、
准备中与恢复中、工具栏（重置为演示数据 / 从备份恢复）与应用内确认，看板阶段嵌入 [BoardView](/api/rxio-plugin-board-react/functions/BoardView.md)。

## Parameters

| Parameter           | Type                                                                            |
| ------------------- | ------------------------------------------------------------------------------- |
| `__namedParameters` | [`BoardShellProps`](/api/rxio-plugin-board-react/interfaces/BoardShellProps.md) |

## Returns

`ReactNode`

## Remarks

编排全部在核心包 `BoardShellController`（活动位置、恢复到新库名后整页重载读回、跨页面恢复中与切库重载），
组件只渲染其状态并转发用户动作。与 Angular 的 `BoardShellComponent`、Vue 的 `BoardShell` 同功能同 DOM 契约
（类名 + data-testid）。样式随 `./board-view.css` 子路径交付，消费端在入口引入。
