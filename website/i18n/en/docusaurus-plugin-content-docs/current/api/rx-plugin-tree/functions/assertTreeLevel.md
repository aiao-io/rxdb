# assertTreeLevel()

```ts
function assertTreeLevel(level): number | undefined;
```

Defined in: [packages/rx-plugin-tree/src/repository/tree-level.utils.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-tree/src/repository/tree-level.utils.ts#L10)

校验树查询深度，未提供时保留不限深度的语义。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `level`   | `number` \| `undefined` | 查询深度    |

## Returns

`number` \| `undefined`

非负安全整数；未提供时返回 `undefined`

## Throws

当深度不是非负安全整数时抛出 `AiaoRxError`
