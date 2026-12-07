# observeBoardRead()

```ts
function observeBoardRead(rxdb, boardId): Observable<BoardReadState>;
```

Defined in: [rxio-plugin-board/src/board-read.ts:113](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-read.ts#L113)

观察当前板的全部子集合；退订会同时取消所有在途子查询。

## Parameters

| Parameter | Type                                                                | Description             |
| --------- | ------------------------------------------------------------------- | ----------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md)                                   | 已连接的看板实例        |
| `boardId` | `` `${string}-${string}-${string}-${string}-${string}` `` \| `null` | 当前板，未选板时为 null |

## Returns

`Observable`&lt;[`BoardReadState`](/api/rxio-plugin-board/type-aliases/BoardReadState.md)&gt;

先发布读取中，再发布完整快照或可判别失败
