# canReorderEntityList()

```ts
function canReorderEntityList(state): boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L57)

实体列表当前是否允许拖拽排序

## Parameters

| Parameter | Type                                                                         | Description |
| --------- | ---------------------------------------------------------------------------- | ----------- |
| `state`   | [`ListReorderState`](/api/rxio-model-angular/interfaces/ListReorderState.md) | 列表状态    |

## Returns

`boolean`

全部条件满足时为 `true`：手动排序实体、字符串主键、未按列排序、无用户筛选、非选择模式、
固定查询钉住一条完整排序域、已全部加载、没有只读行 / 草稿 / 未完成编辑 / 未落定的重排

## Example

```typescript
const enabled = canReorderEntityList({ metadata, sortOrder: 'normal', fixedQuery, ...flags });
```
