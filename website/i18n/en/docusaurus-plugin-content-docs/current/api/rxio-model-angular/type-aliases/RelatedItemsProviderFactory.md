# RelatedItemsProviderFactory

```ts
type RelatedItemsProviderFactory = (fkField, relatedEntityName) => (() => RelatedEntityItem[]) | undefined;
```

Defined in: [rxio-model/dist/entity-table/columns/build-editable-columns.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/build-editable-columns.d.ts#L11)

关联实体候选 provider 工厂：根据外键字段和关联实体名返回 provider 函数

## Parameters

| Parameter           | Type     |
| ------------------- | -------- |
| `fkField`           | `string` |
| `relatedEntityName` | `string` |

## Returns

\| (() => [`RelatedEntityItem`](/api/rxio-model-angular/interfaces/RelatedEntityItem.md)[])
\| `undefined`
