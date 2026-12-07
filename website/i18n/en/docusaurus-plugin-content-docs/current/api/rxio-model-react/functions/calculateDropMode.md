# calculateDropMode()

```ts
function calculateDropMode(clientY, rect, isGroup): QueryDropMode;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L121)

按 clientY 与目标矩形计算放置模式（组模式支持 into）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `clientY` | `number`  |
| `rect`    | `DOMRect` |
| `isGroup` | `boolean` |

## Returns

[`QueryDropMode`](/api/rxio-model-react/type-aliases/QueryDropMode.md)
