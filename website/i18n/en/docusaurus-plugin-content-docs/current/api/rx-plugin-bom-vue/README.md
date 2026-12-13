# rx-plugin-bom-vue

Vue 的 BOM 活视图、路径树与发生项编辑器。数据库必须已安装 `aiaoRxPluginBom` 并连接本地适配器。

```vue
<script lang="ts" setup>
import type { AiaoRx } from '@aiao/rx';
import { BomLineEditor, BomTree, useBomView, type BomViewInput } from '@aiao/rx-plugin-bom-vue';

const props = defineProps<{ db: AiaoRx; input: BomViewInput }>();
const { state, commands } = useBomView(
  () => props.db,
  () => props.input
);
</script>

<template>
  <BomTree :commands="commands" :state="state" />
  <BomLineEditor :commands="commands" :state="state" />
</template>
```

`state`类型是 `Readonly<ShallowRef<BomViewState>>`，容器只读，模板自动解包，脚本使用state.value。必须在setup或活动effectScope中调用；scope销毁时自动释放订阅与共享handle。数据库的连接与销毁由创建它的宿主管理。

输入包含 `context`、`target`、`plannedQty`、可选 `budgets` 与公式 `params`。评估日显式传入。`db` 与 `input` 都接受普通值、ref 或 getter（`MaybeRefOrGetter`）：输入按内容身份跟踪，ref、getter 或响应式对象的内容变化（含原地修改）时自动 `setInput`，内容相同的新对象不会重载；普通对象只在创建时读取一次，之后的原地修改不会生效；`db` 换成另一个实例时销毁旧控制器并以当前输入新建，旧流的迟到值不会写入状态。这与 Angular、React 的 `useBomView` 同一语义，差别只在跟踪来源（Angular 跟踪 `Signal`，React 每次渲染重新比较）与状态容器（signal、普通快照和 ref）。数据库请用普通值、`shallowRef` 或 getter 传入，不要放进深层响应式 `ref`。

`BomViewInput`、`BomViewState`、`BomViewCommands` 随绑定包转出，无需再从核心包导入。直接调用 `commands.setInput(nextInput)` 同样可以替换完整输入；scope 销毁之后调用命令会明确抛错。

树按发生项完整路径标识节点。根默认展开，其余路径通过 `commands.toggle(path)` 独立展开；折叠支路不挂载后代。键盘遵循 WAI-ARIA tree 模式：方向键、Home、End 移动焦点（ArrowLeft 没有父节点时不动），Space 切换展开，Enter 选择实际发生项进入独立编辑器；当前焦点节点不可见时首行是 Tab 入口（没有根节点的视图同样可达）。后台刷新保留已有路径元素，并显示刷新状态。点击或 Enter 加载发生项失败时树内显示原始错误，它只对发起时的那一版节点列表有效：换输入、刷新出新结果或展开折叠后即撤下。

备选、manual 替代、序列和批次未裁决时仍能浏览候选；截断原因和数量错误保持可见。完整数量使用 `commands.calculate()`，未裁决或被截断的结果会明确拒绝。成本与导出继续调用 BOM kernel，并遵守相同完整性边界。

`commands.loadOccurrence(id)`可读取不在已发布树中的草稿或draft ECN新发生项。编辑器保存用量、组件损耗、投料工序和生效期，十进制保持字符串，日期按UTC解释并保留毫秒（表单内注明并经 `aria-describedby` 关联“生效期按 UTC 填写与显示”）。草稿头可编辑这些字段；已发布头下的draft ECN新发生项仅按协议编辑用量、损耗与工序，生效区间由ECN派生，直接改日期会被仓储拒绝。已发布既有发生项显示只读原因。发布结构的修改由调用方按既有ECN协议处理，领域错误原样保留在共享状态中。

直接调用原 `explodeBom` 仍可能取得带未解析/截断标记的部分结果，消费方须检查manifest；绑定的完整数量入口为commands.calculate。等价示例见 [Angular](/api/rx-plugin-bom-angular/README.md) 和 [React](/api/rx-plugin-bom-react/README.md)。

验证命令：`pnpm nx test rx-plugin-bom-vue`。

rx-plugin-bom-vue - Vue 集成层

提供 `useBomView()` composable 与 `BomTree` / `BomLineEditor` 组件，把 `@aiao/rx-plugin-bom` 的共享
BOM 控制器适配为 Vue 只读 `shallowRef`。命名、命令与输入跟踪语义与 Angular / React 绑定层一致。

## Interfaces

| Interface                                                               | Description                                                    |
| ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| [BomViewBinding](/api/rx-plugin-bom-vue/interfaces/BomViewBinding.md)   | Vue的只读shallowRef容器与共享命令。                            |
| [BomViewCommands](/api/rx-plugin-bom-vue/interfaces/BomViewCommands.md) | 三框架绑定原样透传的共享命令。                                 |
| [BomViewInput](/api/rx-plugin-bom-vue/interfaces/BomViewInput.md)       | 三框架共用的显式查询输入，不读取系统日期或全局数据库。         |
| [BomViewState](/api/rx-plugin-bom-vue/interfaces/BomViewState.md)       | 三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。 |

## Variables

| Variable                                                           | Description |
| ------------------------------------------------------------------ | ----------- |
| [BomLineEditor](/api/rx-plugin-bom-vue/variables/BomLineEditor.md) | -           |

## Functions

| Function                                                     | Description                                           |
| ------------------------------------------------------------ | ----------------------------------------------------- |
| [useBomView](/api/rx-plugin-bom-vue/functions/useBomView.md) | 将显式数据库上的共享 BOM 控制器绑定到当前 Vue scope。 |

## References

### BomTree \{#bomtree\}

Renames and re-exports [BomLineEditor](/api/rx-plugin-bom-vue/variables/BomLineEditor.md)
