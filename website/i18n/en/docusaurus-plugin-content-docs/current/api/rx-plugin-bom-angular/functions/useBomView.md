# useBomView()

```ts
function useBomView(db, input): BomViewBinding;
```

Defined in: [packages/rx-plugin-bom-angular/src/use-bom-view.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/use-bom-view.ts#L40)

在 Angular 注入上下文绑定显式数据库上的共享 BOM 控制器，随宿主销毁释放。

## Parameters

| Parameter | Type                                                                                                                                                                  | Description                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `db`      | \| [`AiaoRx`](/api/rx/classes/AiaoRx.md) \| `Signal`&lt;[`AiaoRx`](/api/rx/classes/AiaoRx.md)&gt;                                                                     | 已连接并安装 BOM 插件的数据库；普通值（只读一次）或 `Signal`                |
| `input`   | \| [`BomViewInput`](/api/rx-plugin-bom-angular/interfaces/BomViewInput.md) \| `Signal`&lt;[`BomViewInput`](/api/rx-plugin-bom-angular/interfaces/BomViewInput.md)&gt; | 完整解析上下文、目标、计划量、预算与公式参数；普通值（只读一次）或 `Signal` |

## Returns

[`BomViewBinding`](/api/rx-plugin-bom-angular/interfaces/BomViewBinding.md)

只读状态 signal 与共享领域命令

## Remarks

与 React / Vue 的 `useBomView` 同一语义：输入按内容身份比较，内容相同的新对象不会重载；
`db` 身份变化时销毁旧控制器并以当前输入新建，旧流的迟到值不会写入状态。跟踪来源是
`Signal`：`input` signal 换成内容不同的值时自动 `setInput`。普通值只在创建时读取一次
（注入上下文里只调用一次，没有重读时机），之后的原地修改不会生效；需要切换请传 `Signal`
或直接调用 `commands.setInput`。控制器在宿主首次变更检测的 effect 中创建，此前与销毁之后
调用命令会明确抛错。

## Example

```ts
readonly db = input.required<AiaoRx>();
readonly query = input.required<BomViewInput>();
readonly view = useBomView(this.db, this.query);
```
