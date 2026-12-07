# CommandPalette()

```ts
function CommandPalette(): ReactElement;
```

Defined in: [palette/command-palette.tsx:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/palette/command-palette.tsx#L11)

命令面板：聚合菜单、命令与应用注册的来源（如全文搜索），键盘上下选择、回车执行。
以原生模态 `<dialog>` 呈现；输入框是 combobox，结果是 listbox。

## Returns

`ReactElement`

面板元素。
