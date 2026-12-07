---
sidebar_label: 'ITreeRepository⟨T⟩'
---

# ITreeRepository`<T>`

Defined in: [rxio-plugin-tree/src/repository/tree-repository.interface.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/repository/tree-repository.interface.ts#L47)

树结构仓库接口

## Extends

- [`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Methods

### count() \{#count\}

```ts
count(options): Promise<number>;
```

Defined in: [rxio/dist/repository/repository.interface.d.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/repository/repository.interface.d.ts#L33)

查询实体数量

#### Parameters

| Parameter | Type                                                                                          | Description                                                           |
| --------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `options` | [`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"countOptions"`&gt; | 查询选项（详见 [CountOptions](/api/rxio/interfaces/CountOptions.md)） |

#### Returns

`Promise`&lt;`number`&gt;

满足条件的行数

#### Inherited from

[`IRepository`](/api/rxio/interfaces/IRepository.md).[`count`](/api/rxio/interfaces/IRepository.md#count)

---

### countAncestors() \{#countancestors\}

```ts
countAncestors(options): Promise<number>;
```

Defined in: [rxio-plugin-tree/src/repository/tree-repository.interface.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/repository/tree-repository.interface.ts#L82)

查询祖先节点数量

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`number`&gt;

#### Remarks

- 指定 entityId 时：**不包含当前节点**，只统计祖先数量
- 不指定 entityId 时：根节点的数量

---

### countDescendants() \{#countdescendants\}

```ts
countDescendants(options): Promise<number>;
```

Defined in: [rxio-plugin-tree/src/repository/tree-repository.interface.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/repository/tree-repository.interface.ts#L64)

查询子孙实体数量

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`number`&gt;

#### Remarks

- 指定 entityId 时：**不包含当前节点**，只统计后代数量
- 不指定 entityId 时：统计所有根节点及其后代的总数

---

### create() \{#create\}

```ts
create(entity): Promise<InstanceType<T>>;
```

Defined in: [rxio/dist/repository/repository.interface.d.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/repository/repository.interface.d.ts#L40)

创建实体

#### Parameters

| Parameter | Type                      | Description                                                                                            |
| --------- | ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `entity`  | `InstanceType`&lt;`T`&gt; | 实体实例（通常由 [EntityManager.instantiate](/api/rxio/interfaces/EntityManager.md#instantiate) 创建） |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;&gt;

持久化完成后的实体；与入参**不是**同一引用（实现可换新实例）

#### Inherited from

[`IRepository`](/api/rxio/interfaces/IRepository.md).[`create`](/api/rxio/interfaces/IRepository.md#create)

---

### find() \{#find\}

```ts
find(options): Promise<InstanceType<T>[]>;
```

Defined in: [rxio/dist/repository/repository.interface.d.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/repository/repository.interface.d.ts#L26)

查询多个实体

#### Parameters

| Parameter | Type                                                                                         | Description                                                         |
| --------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `options` | [`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findOptions"`&gt; | 查询选项（详见 [FindOptions](/api/rxio/interfaces/FindOptions.md)） |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

满足条件的实体数组；无匹配返回空数组（**不**抛错）

#### Remarks

返回的是实体实例（带状态机），不是裸数据 —— 调用方后续 `save()` / `remove()`
等操作会沿用同一个状态对象，避免"查询回来就丢上下文"。

#### Inherited from

[`IRepository`](/api/rxio/interfaces/IRepository.md).[`find`](/api/rxio/interfaces/IRepository.md#find)

---

### findAncestors() \{#findancestors\}

```ts
findAncestors(options): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-plugin-tree/src/repository/tree-repository.interface.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/repository/tree-repository.interface.ts#L73)

查询祖先节点

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

#### Remarks

- 指定 entityId 时：包含当前节点 + 祖先节点
- 不指定 entityId 时：所有根节点（起点是全部根，根往上没有祖先）

---

### findDescendants() \{#finddescendants\}

```ts
findDescendants(options): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-plugin-tree/src/repository/tree-repository.interface.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/repository/tree-repository.interface.ts#L55)

查询子孙实体

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

#### Remarks

- 指定 entityId 时：包含当前节点 + 子孙节点
- 不指定 entityId 时：返回所有根节点及其子孙

---

### remove() \{#remove\}

```ts
remove(entity): Promise<InstanceType<T>>;
```

Defined in: [rxio/dist/repository/repository.interface.d.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/repository/repository.interface.d.ts#L55)

删除实体

#### Parameters

| Parameter | Type                      | Description                  |
| --------- | ------------------------- | ---------------------------- |
| `entity`  | `InstanceType`&lt;`T`&gt; | 待删除的实体（按 `id` 定位） |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;&gt;

删除完成后的实体（字段清空、`local` 置为 `false`）

#### Inherited from

[`IRepository`](/api/rxio/interfaces/IRepository.md).[`remove`](/api/rxio/interfaces/IRepository.md#remove)

---

### update() \{#update\}

```ts
update(entity, patch): Promise<InstanceType<T>>;
```

Defined in: [rxio/dist/repository/repository.interface.d.ts:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/repository/repository.interface.d.ts#L48)

更新实体

#### Parameters

| Parameter | Type                                       | Description                          |
| --------- | ------------------------------------------ | ------------------------------------ |
| `entity`  | `InstanceType`&lt;`T`&gt;                  | 待更新的实体（提供 `id` 与最新字段） |
| `patch`   | `Partial`&lt;`InstanceType`&lt;`T`&gt;&gt; | 字段级 patch；未列出的字段不会被改动 |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;&gt;

持久化完成后的实体

#### Inherited from

[`IRepository`](/api/rxio/interfaces/IRepository.md).[`update`](/api/rxio/interfaces/IRepository.md#update)
