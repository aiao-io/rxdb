# BomTree()

```ts
function BomTree(props): ReactElement;
```

Defined in: [packages/rx-plugin-bom-react/src/bom-tree.tsx:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-react/src/bom-tree.tsx#L30)

渲染共享控制器提供的可见 BOM 路径、候选与查询状态（对齐 Angular `ao-bom-tree`、Vue `BomTree`）。

## Parameters

| Parameter        | Type                                                                                                                                                                           | Description    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| `props`          | \{ `commands`: [`BomViewCommands`](/api/rx-plugin-bom-react/interfaces/BomViewCommands.md); `state`: [`BomViewState`](/api/rx-plugin-bom-react/interfaces/BomViewState.md); \} | 共享状态与命令 |
| `props.commands` | [`BomViewCommands`](/api/rx-plugin-bom-react/interfaces/BomViewCommands.md)                                                                                                    | -              |
| `props.state`    | [`BomViewState`](/api/rx-plugin-bom-react/interfaces/BomViewState.md)                                                                                                          | -              |

## Returns

`ReactElement`

支持键盘操作的 BOM 树

## Remarks

交互一律经 `commands` 回到共享控制器。键盘遵循 WAI-ARIA tree 模式：方向键移动焦点
（ArrowLeft 无父节点时不动），Home/End 跳到首尾，Space 切换展开，Enter 加载发生项；
当前焦点节点不在可见节点中时首行是 Tab 入口。行加载失败的原始错误只对发起时的那一版
节点列表显示：共享状态发布新的节点列表（换输入、换库、刷新出新结果、展开折叠）即撤下，
换之前发起、之后才失败的加载也不回写。
