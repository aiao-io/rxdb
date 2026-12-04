# resolveColumnDrop

```ts
const resolveColumnDrop: (
  columns,
  columnIds,
  movedId,
  x
) => {
  nextId: UUID | null;
  prevId: UUID | null;
} | null;
```

Defined in: [rx-plugin-board/dist/drop-resolution.d.ts:86](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-board/dist/drop-resolution.d.ts#L86)

列头横向拖动 → 前后两邻；原位返回 `null`。列序以板内完整序列换算。

## Parameters

| Parameter   | Type                                                                             |
| ----------- | -------------------------------------------------------------------------------- |
| `columns`   | readonly [`ColumnDropView`](/api/rx-plugin-board/interfaces/ColumnDropView.md)[] |
| `columnIds` | readonly [`UUID`](/api/rx/type-aliases/UUID.md)[]                                |
| `movedId`   | [`UUID`](/api/rx/type-aliases/UUID.md)                                           |
| `x`         | `number`                                                                         |

## Returns

\| \{
`nextId`: [`UUID`](/api/rx/type-aliases/UUID.md) \| `null`;
`prevId`: [`UUID`](/api/rx/type-aliases/UUID.md) \| `null`;
\}
\| `null`
