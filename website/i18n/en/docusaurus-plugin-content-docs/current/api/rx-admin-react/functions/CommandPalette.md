# CommandPalette()

```ts
function CommandPalette(): ReactElement;
```

Defined in: [packages/rx-admin-react/src/palette/command-palette.tsx:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/palette/command-palette.tsx#L26)

命令面板：聚合菜单、命令与应用注册的来源（如全文搜索），键盘上下选择、回车执行。

## Returns

`ReactElement`

面板元素；关闭时不渲染内容。

## Remarks

ui-sdk 模态对话框承载 Command：输入框是 combobox、结果是 listbox，高亮、`aria-activedescendant`、方向键循环与输入法组合保护由
Command 负责。查询、过滤、分组、最近使用与异步来源仍由面板模型（`shell.palette`）负责，所以 Command 关闭自己的过滤
（`filter={false}`），查询文字经 `query` / `onQueryChange` 与模型同步，执行时按条目取值找回它在模型里的序号。
