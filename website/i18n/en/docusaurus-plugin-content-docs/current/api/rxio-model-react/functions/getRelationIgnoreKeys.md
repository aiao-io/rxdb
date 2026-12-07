# getRelationIgnoreKeys()

```ts
function getRelationIgnoreKeys(relation): string[];
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L68)

获取关系需要忽略的键（避免循环引用）

## Parameters

| Parameter  | Type                                                                         | Description    |
| ---------- | ---------------------------------------------------------------------------- | -------------- |
| `relation` | [`EntityRelationMetadata`](/api/rxio/type-aliases/EntityRelationMetadata.md) | 实体关系元数据 |

## Returns

`string`[]

需要忽略的键列表

## Remarks

对于 ONE_TO_MANY 和 MANY_TO_MANY 关系，返回 mappedProperty（如果存在）
以避免无限递归

## Example

```typescript
// ONE_TO_MANY: User.orders -> Order.owner
getRelationIgnoreKeys(ordersRelation); // ['owner']
```
