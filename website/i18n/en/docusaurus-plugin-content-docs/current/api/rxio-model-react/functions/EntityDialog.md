# EntityDialog()

```ts
function EntityDialog(__namedParameters): Element;
```

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L41)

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
