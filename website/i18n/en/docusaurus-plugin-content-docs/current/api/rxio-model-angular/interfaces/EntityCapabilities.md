# EntityCapabilities

Defined in: [rxio-model/dist/entity-capabilities.d.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L5)

实体在公开写入口上允许的界面操作

## Properties

### canCreate \{#cancreate\}

```ts
readonly canCreate: boolean;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L7)

可新增：`create` 为 `'both'`；规则形式时快照里有一个带该前缀的作用域有所需权限

---

### canDelete \{#candelete\}

```ts
readonly canDelete: boolean;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L11)

已有行可删除：`delete` 为 `'both'`；规则形式时同上

---

### canEdit \{#canedit\}

```ts
readonly canEdit: boolean;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L9)

已有行可编辑：`update` 为 `'both'`；规则形式时同上（具体哪一行可编辑见 [deriveRowCapabilities](/api/rxio-model-angular/variables/deriveRowCapabilities.md)）
