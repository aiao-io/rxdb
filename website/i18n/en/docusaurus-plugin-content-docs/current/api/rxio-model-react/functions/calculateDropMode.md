# calculateDropMode()

```ts
function calculateDropMode(clientY, rect, isGroup): QueryDropMode;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L121)

按 clientY 与目标矩形计算放置模式（组模式支持 into）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `clientY` | `number`  |
| `rect`    | `DOMRect` |
| `isGroup` | `boolean` |

## Returns

[`QueryDropMode`](/api/rxio-model-react/type-aliases/QueryDropMode.md)
