# refocusTable()

```ts
function refocusTable(container): void;
```

Defined in: [rx-model/src/entity-table/editors/global-overlay-editor.ts:35](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-table/editors/global-overlay-editor.ts#L35)

编辑结束后将焦点还给 VTable root element（tabindex=0 的 .vtable div = ctx.container = table.getElement()），使方向键导航继续工作

## Parameters

| Parameter   | Type                                   | Description     |
| ----------- | -------------------------------------- | --------------- |
| `container` | `HTMLElement` \| `null` \| `undefined` | VTable 容器元素 |

## Returns

`void`
