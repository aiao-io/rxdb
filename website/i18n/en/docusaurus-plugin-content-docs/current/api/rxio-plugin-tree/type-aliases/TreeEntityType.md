# TreeEntityType

```ts
type TreeEntityType = IEntityStaticType & (new (...args) => ITreeEntity);
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L43)

树形实体类型

继承了 [IEntity](/api/rxio/interfaces/IEntity.md) 的 `id` / `createdAt` 等字段，再加上
`parentId` 与 `hasChildren` 这类树形独有属性。
[TreeRepository](/api/rxio-plugin-tree/classes/TreeRepository.md) 据此提供 `findDescendants` / `countAncestors` 等方法。
