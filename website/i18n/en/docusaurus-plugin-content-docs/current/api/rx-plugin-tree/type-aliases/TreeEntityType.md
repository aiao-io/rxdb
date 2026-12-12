# TreeEntityType

```ts
type TreeEntityType = IEntityStaticType & (new (...args) => ITreeEntity);
```

Defined in: [rx-plugin-tree/src/entity/tree-entity.interface.ts:43](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-tree/src/entity/tree-entity.interface.ts#L43)

树形实体类型

继承了 [IEntity](/api/rx/interfaces/IEntity.md) 的 `id` / `createdAt` 等字段，再加上
`parentId` 与 `hasChildren` 这类树形独有属性。
[TreeRepository](/api/rx-plugin-tree/classes/TreeRepository.md) 据此提供 `findDescendants` / `countAncestors` 等方法。
