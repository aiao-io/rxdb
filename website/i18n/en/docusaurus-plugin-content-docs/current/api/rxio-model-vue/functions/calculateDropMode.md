# calculateDropMode()

```ts
function calculateDropMode(clientY, rect, isGroup): QueryDropMode;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L83)

按 clientY 在目标矩形中的位置计算放置模式（组模式含 into 区间）

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `clientY` | `number`  |
| `rect`    | `DOMRect` |
| `isGroup` | `boolean` |

## Returns

[`QueryDropMode`](/api/rxio-model-vue/type-aliases/QueryDropMode.md)
