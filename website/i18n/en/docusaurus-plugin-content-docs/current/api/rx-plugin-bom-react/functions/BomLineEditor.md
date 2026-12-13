# BomLineEditor()

```ts
function BomLineEditor(props): ReactElement;
```

Defined in: [packages/rx-plugin-bom-react/src/bom-line-editor.tsx:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-react/src/bom-line-editor.tsx#L24)

编辑共享状态中当前发生项的已交付字段，保存沿用领域仓储（对齐 Angular `ao-bom-line-editor`、Vue `BomLineEditor`）。

## Parameters

| Parameter        | Type                                                                                                                                                                           | Description    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| `props`          | \{ `commands`: [`BomViewCommands`](/api/rx-plugin-bom-react/interfaces/BomViewCommands.md); `state`: [`BomViewState`](/api/rx-plugin-bom-react/interfaces/BomViewState.md); \} | 共享状态与命令 |
| `props.commands` | [`BomViewCommands`](/api/rx-plugin-bom-react/interfaces/BomViewCommands.md)                                                                                                    | -              |
| `props.state`    | [`BomViewState`](/api/rx-plugin-bom-react/interfaces/BomViewState.md)                                                                                                          | -              |

## Returns

`ReactElement`

有标签、只读原因与原始错误的原生表单

## Remarks

生效期按 UTC 填写与显示（`datetime-local` 不带时区），说明经 `aria-describedby` 关联到日期字段；
保存失败与共享字段校验失败原样展示，切换发生项时重置表单。
