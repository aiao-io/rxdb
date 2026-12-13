# SortOrderErrorReason

```ts
type SortOrderErrorReason =
  | 'notManualOrder'
  | 'invalidKey'
  | 'corruptAnchor'
  | 'unsupportedPrimary'
  | 'invalidTarget'
  | 'notFound'
  | 'staleTarget';
```

Defined in: [packages/rx/src/sortable/sortable-error.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sortable/sortable-error.ts#L15)

[SortOrderError](/api/rx/classes/SortOrderError.md) 的分类

- `'notManualOrder'`：实体没有声明 `manualOrder: true`，却调用了重排
- `'invalidKey'`：用户显式写入的排序键不合法
- `'corruptAnchor'`：库里作为锚点读到的键（尾键 / 邻居）不合法，或两邻居不满足 `prev < next`
- `'unsupportedPrimary'`：主端是 remote-only 或 QueryCache，读不到完整序列
- `'invalidTarget'`：重排目标本身不成立（两侧邻居都为空、邻居就是移动行、`group` / `expectedGroup` 的键与
  分组字段不符、`group` 与邻居目标字段混用）
- `'notFound'`：被移动的行已不存在
- `'staleTarget'`：邻居已不存在、不再相邻、不在同一组或已不在 `expectedGroup`——调用方看到的顺序过期了，应重查
