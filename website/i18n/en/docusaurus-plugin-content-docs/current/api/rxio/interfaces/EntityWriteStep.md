---
sidebar_label: 'EntityWriteStep⟨T⟩'
---

# EntityWriteStep`<T>`

Defined in: [rxio/src/system/exclusion-write-order.ts:132](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L132)

批量写入的一步：某个实体类型的一组创建 / 更新 / 删除。

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Properties

### entities \{#entities\}

```ts
readonly entities: InstanceType<T>[];
```

Defined in: [rxio/src/system/exclusion-write-order.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L138)

这一步写入的实体（同类型内保持原顺序）

---

### EntityType \{#entitytype\}

```ts
readonly EntityType: T;
```

Defined in: [rxio/src/system/exclusion-write-order.ts:136](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L136)

实体类型

---

### kind \{#kind\}

```ts
readonly kind: "create" | "update" | "remove";
```

Defined in: [rxio/src/system/exclusion-write-order.ts:134](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L134)

写入种类
