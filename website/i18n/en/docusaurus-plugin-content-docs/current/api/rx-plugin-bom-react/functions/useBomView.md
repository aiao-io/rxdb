# useBomView()

```ts
function useBomView(db, input): BomViewBinding;
```

Defined in: [packages/rx-plugin-bom-react/src/use-bom-view.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-react/src/use-bom-view.ts#L31)

订阅显式数据库下的 BOM 视图，返回 React 快照与共享命令。

## Parameters

| Parameter | Type                                                                  | Description                                       |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------- |
| `db`      | [`AiaoRx`](/api/rx/classes/AiaoRx.md)                                 | 已连接并安装BOM插件的显式数据库，可供多份绑定使用 |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom-react/interfaces/BomViewInput.md) | 完整解析上下文、目标、计划量、预算与公式参数      |

## Returns

[`BomViewBinding`](/api/rx-plugin-bom-react/interfaces/BomViewBinding.md)

普通状态快照与共享命令，卸载时释放订阅和控制器

## Remarks

与 Angular / Vue 的 `useBomView` 同一语义：输入按内容身份比较，内容相同的新对象不会重载；
`db` 身份变化时销毁旧控制器并以当前输入新建，旧流的迟到值不会写入状态。React 每次渲染
都按内容重新比较传入的 `input`，内容变化时自动 `setInput`。控制器在首次提交的 layout
effect 中创建，此前与卸载之后调用命令会明确抛错。
