# EntityDialogProps

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L24)

[EntityDialog](/api/rxio-model-react/functions/EntityDialog.md) 的 props。

## Properties

### children? \{#children\}

```ts
children?: ReactNode;
```

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L28)

投影内容。

---

### onCloseRequested? \{#oncloserequested\}

```ts
onCloseRequested?: () => void;
```

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L30)

关闭请求（标题栏关闭按钮触发；遮罩点击 / Escape 直接关闭对话框，不走这里 —— 与 CDK 一致）。

#### Returns

`void`

---

### title \{#title\}

```ts
title: string;
```

Defined in: [rxio-model-react/src/entity-dialog/entity-dialog.tsx:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-dialog/entity-dialog.tsx#L26)

对话框标题。
