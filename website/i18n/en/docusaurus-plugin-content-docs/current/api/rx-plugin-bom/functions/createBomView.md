# createBomView()

```ts
function createBomView(db, input): BomViewHandle;
```

Defined in: [rx-plugin-bom/src/view-state.ts:267](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/view-state.ts#L267)

创建显式数据库下的 BOM 交互视图；最后订阅释放时停止查询，destroy 终止整个 handle。

## Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `db`      | [`RxDB`](/api/rx/classes/RxDB.md)                               |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) |

## Returns

[`BomViewHandle`](/api/rx-plugin-bom/interfaces/BomViewHandle.md)
