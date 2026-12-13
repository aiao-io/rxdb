# rx-plugin-bom-react

React 的 BOM 展开树与发生项编辑器。数量、解析、候选、刷新依赖和保存规则共用 `@aiao/rx-plugin-bom`，绑定层只管理 React 订阅。

```tsx
import type { AiaoRx } from '@aiao/rx';
import { BomLineEditor, BomTree, useBomView, type BomViewInput } from '@aiao/rx-plugin-bom-react';

function BomView({ db, input }: { db: AiaoRx; input: BomViewInput }) {
  const { state, commands } = useBomView(db, input);
  return (
    <>
      <BomTree state={state} commands={commands} />
      <BomLineEditor state={state} commands={commands} />
    </>
  );
}
```

`db` 必须是显式传入、已安装BOM插件并连接本地适配器的数据库；同一数据库可创建多份独立绑定。`input`包含context、target、plannedQty，可带budgets与params，评估日显式传入。

三个框架均导出 `useBomView`、`BomTree`、`BomLineEditor` 与 `BomViewBinding`，并转出签名里的 `BomViewInput`、`BomViewState`、`BomViewCommands`。React的state是普通快照；Angular使用Signal，Vue使用只读ShallowRef容器。命令同名同义：setInput、refresh、toggle、loadOccurrence、saveOccurrence、calculate。三端同一输入语义：input按内容身份跟踪，内容变化时自动setInput，内容相同的新对象不会重载；db换成另一个实例时清理旧控制器并以当前输入新建，旧流的迟到值不会写入状态。差别只在跟踪来源：React每次渲染重新比较传入的值；Angular跟踪Signal，Vue跟踪ref、getter与响应式对象，这两端的普通值只在创建时读取一次。卸载释放订阅和handle，此后调用命令会明确抛错；StrictMode重挂创建新的控制器。数据库的连接与销毁由创建它的宿主管理。

树按发生项路径保持节点身份，根默认展开，子树按需呈现。后台刷新保留已有 DOM；键盘遵循 WAI-ARIA tree 模式，方向键、Home/End、Enter 与空格支持焦点、编辑和展开操作（ArrowLeft 没有父节点时不动），当前焦点节点不可见时首行是 Tab 入口。点击或 Enter 加载发生项失败时树内显示原始错误，它只对发起时的那一版节点列表有效：换输入、刷新出新结果或展开折叠后即撤下。候选与截断结果可以浏览，完整数量计算遇到未解析或截断会明确拒绝，不自动选择候选。

`commands.loadOccurrence(id)`可独立加载不在已发布树中的草稿或draft ECN新发生项。编辑器提供用量、组件损耗、投料工序、生效起点和生效终点。日期输入按UTC解释并保留毫秒（表单内注明并经 `aria-describedby` 关联“生效期按 UTC 填写与显示”）；十进制保持字符串。草稿头可编辑这些字段；已发布头下的draft ECN新发生项仅按协议编辑用量、损耗与工序，生效区间由ECN派生，直接改日期会被仓储拒绝。已发布既有发生项显示只读原因。保存错误保留原始message、code与payload，ECN创建和发布由调用方处理。

完整数量通过 `commands.calculate()` 重读并校验。原 `explodeBom` 仍可能返回带未解析/截断标记的部分结果；成本卷算和导出继续调用核心API并遵守完整性校验。等价示例见 [Angular](/api/rx-plugin-bom-angular/README.md) 和 [Vue](/api/rx-plugin-bom-vue/README.md)。

## Interfaces

| Interface                                                                 | Description                                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [BomViewBinding](/api/rx-plugin-bom-react/interfaces/BomViewBinding.md)   | React 的普通快照与共享命令。                                   |
| [BomViewCommands](/api/rx-plugin-bom-react/interfaces/BomViewCommands.md) | 三框架绑定原样透传的共享命令。                                 |
| [BomViewInput](/api/rx-plugin-bom-react/interfaces/BomViewInput.md)       | 三框架共用的显式查询输入，不读取系统日期或全局数据库。         |
| [BomViewState](/api/rx-plugin-bom-react/interfaces/BomViewState.md)       | 三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。 |

## Functions

| Function                                                             | Description                                                                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [BomLineEditor](/api/rx-plugin-bom-react/functions/BomLineEditor.md) | 编辑共享状态中当前发生项的已交付字段，保存沿用领域仓储（对齐 Angular `ao-bom-line-editor`、Vue `BomLineEditor`）。 |
| [BomTree](/api/rx-plugin-bom-react/functions/BomTree.md)             | 渲染共享控制器提供的可见 BOM 路径、候选与查询状态（对齐 Angular `ao-bom-tree`、Vue `BomTree`）。                   |
| [useBomView](/api/rx-plugin-bom-react/functions/useBomView.md)       | 订阅显式数据库下的 BOM 视图，返回 React 快照与共享命令。                                                           |
