# EntityDialogProps

Defined in: [packages/rx-model-react/src/entity-dialog/entity-dialog.tsx:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-dialog/entity-dialog.tsx#L25)

[EntityDialog](/api/rx-model-react/functions/EntityDialog.md) 的 props。

## Properties

### children? \{#children\}

```ts
children?: ReactNode;
```

Defined in: [packages/rx-model-react/src/entity-dialog/entity-dialog.tsx:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-dialog/entity-dialog.tsx#L29)

投影内容。

---

### onCloseRequested? \{#oncloserequested\}

```ts
onCloseRequested?: () => void;
```

Defined in: [packages/rx-model-react/src/entity-dialog/entity-dialog.tsx:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-dialog/entity-dialog.tsx#L31)

关闭请求（标题栏关闭按钮触发；遮罩点击 / Escape 直接关闭对话框，不走这里 —— 与 CDK 一致）。

#### Returns

`void`

---

### title \{#title\}

```ts
title: string;
```

Defined in: [packages/rx-model-react/src/entity-dialog/entity-dialog.tsx:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-dialog/entity-dialog.tsx#L27)

对话框标题。
