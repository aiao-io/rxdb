# clearPendingSwitch()

```ts
function clearPendingSwitch(storage): void;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L39)

读回成功写成活动位置后，或读回失败清理完目标后清除待切换记录。

## Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `storage` | [`BoardStorage`](/api/rxio-plugin-board/interfaces/BoardStorage.md) |

## Returns

`void`
