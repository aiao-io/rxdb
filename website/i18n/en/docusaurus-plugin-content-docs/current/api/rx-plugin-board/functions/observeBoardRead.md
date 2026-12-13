# observeBoardRead()

```ts
function observeBoardRead(rxdb, boardId): Observable<BoardReadState>;
```

Defined in: [rx-plugin-board/src/board-read.ts:113](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/board-read.ts#L113)

观察当前板的全部子集合；退订会同时取消所有在途子查询。

## Parameters

| Parameter | Type                                                                | Description             |
| --------- | ------------------------------------------------------------------- | ----------------------- |
| `rxdb`    | [`RxDB`](/api/rx/classes/RxDB.md)                                   | 已连接的看板实例        |
| `boardId` | `` `${string}-${string}-${string}-${string}-${string}` `` \| `null` | 当前板，未选板时为 null |

## Returns

`Observable`&lt;[`BoardReadState`](/api/rx-plugin-board/type-aliases/BoardReadState.md)&gt;

先发布读取中，再发布完整快照或可判别失败
