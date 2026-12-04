# CommandPalette()

```ts
function CommandPalette(): ReactElement;
```

Defined in: [palette/command-palette.tsx:11](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/command-palette.tsx#L11)

命令面板：聚合菜单、命令与应用注册的来源（如全文搜索），键盘上下选择、回车执行。
以原生模态 `<dialog>` 呈现；输入框是 combobox，结果是 listbox。

## Returns

`ReactElement`

面板元素。
