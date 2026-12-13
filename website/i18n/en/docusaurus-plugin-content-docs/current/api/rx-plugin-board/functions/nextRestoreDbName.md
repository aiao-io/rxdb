# nextRestoreDbName()

```ts
function nextRestoreDbName(activeDbName, existing?): string;
```

Defined in: [rx-plugin-board/src/board-storage.ts:51](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/board-storage.ts#L51)

生成一个不与活动位置冲突的新库名。

## Parameters

| Parameter      | Type                | Default value |
| -------------- | ------------------- | ------------- |
| `activeDbName` | `string` \| `null`  | `undefined`   |
| `existing?`    | readonly `string`[] | `[]`          |

## Returns

`string`
