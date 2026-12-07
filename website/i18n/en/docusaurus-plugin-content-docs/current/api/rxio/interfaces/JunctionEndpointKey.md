# JunctionEndpointKey

Defined in: [rxio/src/entity/many-to-many-entity.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/many-to-many-entity.ts#L45)

中间表的一端：外键属性名与这一端实体的主键

## Properties

### foreignKey \{#foreignkey\}

```ts
readonly foreignKey: string;
```

Defined in: [rxio/src/entity/many-to-many-entity.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/many-to-many-entity.ts#L47)

中间表上指向这一端的外键属性名，如 `categoriesId`

---

### id \{#id\}

```ts
readonly id: RxDBEntityId;
```

Defined in: [rxio/src/entity/many-to-many-entity.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/many-to-many-entity.ts#L49)

这一端实体的主键

---

### uuid \{#uuid\}

```ts
readonly uuid: boolean;
```

Defined in: [rxio/src/entity/many-to-many-entity.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/many-to-many-entity.ts#L51)

这一端的主键是不是 uuid：是的话统一转小写再参与派生
