# nextRestoreDbName()

```ts
function nextRestoreDbName(activeDbName, existing?): string;
```

Defined in: [packages/rx-plugin-board/src/board-storage.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L51)

生成一个不与活动位置冲突的新库名。

## Parameters

| Parameter      | Type                | Default value |
| -------------- | ------------------- | ------------- |
| `activeDbName` | `string` \| `null`  | `undefined`   |
| `existing?`    | readonly `string`[] | `[]`          |

## Returns

`string`
