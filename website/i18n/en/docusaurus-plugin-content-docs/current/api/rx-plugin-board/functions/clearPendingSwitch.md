# clearPendingSwitch()

```ts
function clearPendingSwitch(storage): void;
```

Defined in: [rx-plugin-board/src/board-storage.ts:39](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/board-storage.ts#L39)

读回成功写成活动位置后，或读回失败清理完目标后清除待切换记录。

## Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `storage` | [`BoardStorage`](/api/rx-plugin-board/interfaces/BoardStorage.md) |

## Returns

`void`
