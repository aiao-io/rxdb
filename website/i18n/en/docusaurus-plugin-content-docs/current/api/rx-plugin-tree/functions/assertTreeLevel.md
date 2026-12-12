# assertTreeLevel()

```ts
function assertTreeLevel(level): number | undefined;
```

Defined in: [rx-plugin-tree/src/repository/tree-level.utils.ts:10](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-tree/src/repository/tree-level.utils.ts#L10)

校验树查询深度，未提供时保留不限深度的语义。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `level`   | `number` \| `undefined` | 查询深度    |

## Returns

`number` \| `undefined`

非负安全整数；未提供时返回 `undefined`

## Throws

当深度不是非负安全整数时抛出 `RxDBError`
