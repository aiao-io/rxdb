# EntityToManyRelationFieldDescriptor

```ts
type EntityToManyRelationFieldDescriptor = EntityRelationFieldDescriptorBase & object;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:307](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L307)

`1:m` / `m:n` 关系：多值，没有可写外键列，语义是「加入 / 移出」。

## Type Declaration

### cardinality

```ts
cardinality: 'multiple';
```

### encrypted?

```ts
encrypted?: never;
```

### nullable?

```ts
nullable?: never;
```

### relation

```ts
relation: object;
```

#### relation.kind

```ts
kind: `${MANY_TO_MANY | ONE_TO_MANY}`;
```

#### relation.mutation

```ts
mutation: 'add-remove';
```

#### relation.writeField?

```ts
writeField?: never;
```

### required?

```ts
required?: never;
```

### unique?

```ts
unique?: never;
```
