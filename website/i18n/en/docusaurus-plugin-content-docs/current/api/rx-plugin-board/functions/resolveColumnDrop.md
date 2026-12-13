# resolveColumnDrop()

```ts
function resolveColumnDrop(
  columns,
  columnIds,
  movedId,
  x
): {
  nextId: `${string}-${string}-${string}-${string}-${string}` | null;
  prevId: `${string}-${string}-${string}-${string}-${string}` | null;
} | null;
```

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:171](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L171)

列头横向拖动 → 前后两邻；原位返回 `null`。列序以板内完整序列换算。

## Parameters

| Parameter   | Type                                                                             |
| ----------- | -------------------------------------------------------------------------------- |
| `columns`   | readonly [`ColumnDropView`](/api/rx-plugin-board/interfaces/ColumnDropView.md)[] |
| `columnIds` | readonly `` `${string}-${string}-${string}-${string}-${string}` ``[]             |
| `movedId`   | `` `${string}-${string}-${string}-${string}-${string}` ``                        |
| `x`         | `number`                                                                         |

## Returns

\| \{
`nextId`: `` `${string}-${string}-${string}-${string}-${string}` `` \| `null`;
`prevId`: `` `${string}-${string}-${string}-${string}-${string}` `` \| `null`;
\}
\| `null`
