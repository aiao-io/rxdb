# calculateDropMode()

```ts
function calculateDropMode(clientY, rect, isGroup): QueryDropMode;
```

Defined in: [rx-model-angular/src/query-builder/query-group/query-group.component.ts:70](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/query-builder/query-group/query-group.component.ts#L70)

按 clientY 与目标矩形计算放置模式（组模式支持 into）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `clientY` | `number`  |
| `rect`    | `DOMRect` |
| `isGroup` | `boolean` |

## Returns

[`QueryDropMode`](/api/rx-model-angular/type-aliases/QueryDropMode.md)
