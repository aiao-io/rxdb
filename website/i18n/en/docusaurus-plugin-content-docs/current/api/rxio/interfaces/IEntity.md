# IEntity

Defined in: [rxio/src/entity/entity.interface.ts:164](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L164)

实体基础接口
定义所有实体共有的基本属性，为了能更好地与远程数据同步
所有实体类都应该实现这个接口

## Extended by

- [`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md)

## Properties

### createdAt \{#createdat\}

```ts
createdAt: Date;
```

Defined in: [rxio/src/entity/entity.interface.ts:173](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L173)

创建时间

---

### createdBy? \{#createdby\}

```ts
createdBy?: string | null;
```

Defined in: [rxio/src/entity/entity.interface.ts:183](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L183)

创建人

---

### id \{#id\}

```ts
id: RxDBEntityId;
```

Defined in: [rxio/src/entity/entity.interface.ts:168](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L168)

id

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [rxio/src/entity/entity.interface.ts:178](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L178)

更新时间

---

### updatedBy? \{#updatedby\}

```ts
updatedBy?: string | null;
```

Defined in: [rxio/src/entity/entity.interface.ts:188](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L188)

更新人
