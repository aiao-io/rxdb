# writePendingSwitch()

```ts
function writePendingSwitch(storage, dbName): void;
```

Defined in: [packages/rx-plugin-board/src/board-storage.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L32)

恢复完成 → 写待切换记录并整页重载。

## Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `storage` | [`BoardStorage`](/api/rx-plugin-board/interfaces/BoardStorage.md) |
| `dbName`  | `string`                                                          |

## Returns

`void`
