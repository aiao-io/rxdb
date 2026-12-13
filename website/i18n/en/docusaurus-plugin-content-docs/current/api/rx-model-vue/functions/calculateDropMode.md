# calculateDropMode()

```ts
function calculateDropMode(clientY, rect, isGroup): QueryDropMode;
```

Defined in: [packages/rx-model-vue/src/query-builder/query-group/query-drag-drop.ts:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/query-builder/query-group/query-drag-drop.ts#L91)

按 clientY 在目标矩形中的位置计算放置模式（组模式含 into 区间）

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `clientY` | `number`  |
| `rect`    | `DOMRect` |
| `isGroup` | `boolean` |

## Returns

[`QueryDropMode`](/api/rx-model-vue/type-aliases/QueryDropMode.md)
