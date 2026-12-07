# writeActiveDbName()

```ts
function writeActiveDbName(storage, dbName): void;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L29)

读回成功后才把新库写成活动位置（US-537：切换提交前中断仍回到旧位置）。

## Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `storage` | [`BoardStorage`](/api/rxio-plugin-board/interfaces/BoardStorage.md) |
| `dbName`  | `string`                                                            |

## Returns

`void`
