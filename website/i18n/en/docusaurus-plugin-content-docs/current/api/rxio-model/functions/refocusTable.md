# refocusTable()

```ts
function refocusTable(container): void;
```

Defined in: [rxio-model/src/entity-table/editors/global-overlay-editor.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/global-overlay-editor.ts#L35)

编辑结束后将焦点还给 VTable root element（tabindex=0 的 .vtable div = ctx.container = table.getElement()），使方向键导航继续工作

## Parameters

| Parameter   | Type                                   | Description     |
| ----------- | -------------------------------------- | --------------- |
| `container` | `HTMLElement` \| `null` \| `undefined` | VTable 容器元素 |

## Returns

`void`
