# EntityToOneRelationFieldDescriptor

```ts
type EntityToOneRelationFieldDescriptor = EntityRelationFieldDescriptorBase & object;
```

Defined in: [packages/rx/src/entity/entity-field.utils.ts:293](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-field.utils.ts#L293)

`1:1` / `m:1` 关系：单值，写外键列，语义是「设置 / 清除」。

## Type Declaration

### cardinality

```ts
cardinality: 'single';
```

### encrypted

```ts
encrypted: boolean;
```

### nullable

```ts
nullable: boolean;
```

### relation

```ts
relation: object;
```

#### relation.kind

```ts
kind: `${MANY_TO_ONE | ONE_TO_ONE}`;
```

#### relation.mutation

```ts
mutation: 'set-remove';
```

#### relation.writeField

```ts
writeField: string;
```

### required

```ts
required: boolean;
```

### unique

```ts
unique: boolean;
```
