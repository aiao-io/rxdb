# ISortableEntity

Defined in: [rxio/src/sortable/sortable.interface.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sortable/sortable.interface.ts#L60)

可手动排序实体的形状

## Remarks

只是 TS 便利类型（编译后擦除），不是运行期声明——运行期以 `@Entity({ manualOrder })` 为准。

## Example

```typescript
@Entity({ name: 'Category', manualOrder: true, properties: [{ name: 'sortOrder', type: PropertyType.string }] })
class Category extends EntityBase implements ISortableEntity {
  sortOrder!: SortOrderKey;
}
```

## Properties

### sortOrder \{#sortorder\}

```ts
sortOrder: string;
```

Defined in: [rxio/src/sortable/sortable.interface.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sortable/sortable.interface.ts#L62)

排序键，非空
