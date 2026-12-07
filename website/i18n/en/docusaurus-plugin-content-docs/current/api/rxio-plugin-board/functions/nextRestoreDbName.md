# nextRestoreDbName()

```ts
function nextRestoreDbName(activeDbName, existing?): string;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-storage.ts#L51)

生成一个不与活动位置冲突的新库名。

## Parameters

| Parameter      | Type                | Default value |
| -------------- | ------------------- | ------------- |
| `activeDbName` | `string` \| `null`  | `undefined`   |
| `existing?`    | readonly `string`[] | `[]`          |

## Returns

`string`
