# EntityDialog()

```ts
function EntityDialog(__namedParameters): Element;
```

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L41)

对话框外壳组件：标题栏（拖拽 / 全屏 / 关闭）+ 八向缩放 + 内容投影。

## Parameters

| Parameter           | Type                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `__namedParameters` | [`EntityDialogProps`](/api/rxio-model-react/interfaces/EntityDialogProps.md) |

## Returns

`Element`

## Remarks

在 Dialog 内使用时从 DialogContext 拿到面板引用；
独立使用（无对话框语境）时仅渲染 `children`，与 Angular 的
「非 DIALOG 语境只渲染投影内容」一致。
