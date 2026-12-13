# RelatedItemsProviderFactory

```ts
type RelatedItemsProviderFactory = (fkField, relatedEntityName) => (() => RelatedEntityItem[]) | undefined;
```

Defined in: [packages/rx-model/src/entity-table/columns/build-editable-columns.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/columns/build-editable-columns.ts#L28)

关联实体候选 provider 工厂：根据外键字段和关联实体名返回 provider 函数

## Parameters

| Parameter           | Type     |
| ------------------- | -------- |
| `fkField`           | `string` |
| `relatedEntityName` | `string` |

## Returns

\| (() => [`RelatedEntityItem`](/api/rx-model/interfaces/RelatedEntityItem.md)[])
\| `undefined`
