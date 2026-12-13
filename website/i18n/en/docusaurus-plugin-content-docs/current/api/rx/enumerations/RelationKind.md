# RelationKind

Defined in: [packages/rx/src/entity/relation-types.interface.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/relation-types.interface.ts#L38)

实体关系类型枚举
定义实体之间可能的关系类型

## Enumeration Members

### MANY\_TO\_MANY \{#many_to_many\}

```ts
MANY_TO_MANY: 'm:n';
```

Defined in: [packages/rx/src/entity/relation-types.interface.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/relation-types.interface.ts#L58)

多对多
多个实体关联另一个实体的多个实例，通常需要中间表

---

### MANY\_TO\_ONE \{#many_to_one\}

```ts
MANY_TO_ONE: 'm:1';
```

Defined in: [packages/rx/src/entity/relation-types.interface.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/relation-types.interface.ts#L53)

多对一
多个实体关联另一个实体的一个实例

---

### ONE\_TO\_MANY \{#one_to_many\}

```ts
ONE_TO_MANY: '1:m';
```

Defined in: [packages/rx/src/entity/relation-types.interface.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/relation-types.interface.ts#L48)

一对多
一个实体关联另一个实体的多个实例

---

### ONE\_TO\_ONE \{#one_to_one\}

```ts
ONE_TO_ONE: '1:1';
```

Defined in: [packages/rx/src/entity/relation-types.interface.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/relation-types.interface.ts#L43)

一对一
一个实体只关联另一个实体的一个实例
