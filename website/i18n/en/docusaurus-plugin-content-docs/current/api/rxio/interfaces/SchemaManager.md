# SchemaManager

Defined in: [rxio/src/schema/SchemaManager.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L51)

SchemaManager 实现。

## Properties

### rxdb \{#rxdb\}

```ts
protected readonly rxdb: RxDB;
```

Defined in: [rxio/src/schema/SchemaManager.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L78)

## Accessors

### generatedEntities \{#generatedentities\}

#### Get Signature

```ts
get generatedEntities(): readonly EntityType[];
```

Defined in: [rxio/src/schema/SchemaManager.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L74)

本实例 `init()` 时生成的实体类：仓储 `entityGenerator` 的产物与多对多中间表（US-313）

##### Remarks

它们也在 `config.entities` 里，但不是接入方声明的。另开一个实例（如只读检出位的快照库）时不能把它们
当作要克隆的实体传进去：新实例的 `SchemaManager` 会自己再生成一份，两份同名就撞命名冲突。

##### Returns

readonly [`EntityType`](/api/rxio/type-aliases/EntityType.md)[]

## Methods

### findMappedRelation() \{#findmappedrelation\}

```ts
findMappedRelation(meta, relation): FindMappedRelationResult<EntityRelationMetadata>;
```

Defined in: [rxio/src/schema/SchemaManager.ts:241](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L241)

查找当前关系属性的映射关系

#### Parameters

| Parameter  | Type                                                                         | Description  |
| ---------- | ---------------------------------------------------------------------------- | ------------ |
| `meta`     | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                 | -            |
| `relation` | [`EntityRelationMetadata`](/api/rxio/type-aliases/EntityRelationMetadata.md) | 当前关系属性 |

#### Returns

`FindMappedRelationResult`&lt;[`EntityRelationMetadata`](/api/rxio/type-aliases/EntityRelationMetadata.md)&gt;

---

### getEntityMetadata() \{#getentitymetadata\}

```ts
getEntityMetadata(name, namespace):
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio/src/schema/SchemaManager.ts:360](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L360)

获取实体元数据

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `name`      | `string` |
| `namespace` | `string` |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`

---

### getEntityMetadataByTableName() \{#getentitymetadatabytablename\}

```ts
getEntityMetadataByTableName(tableName, namespace):
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio/src/schema/SchemaManager.ts:388](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L388)

通过 tableName 获取实体元数据

#### Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 数据库表名  |
| `namespace` | `string` | 命名空间    |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`

---

### getEntityType() \{#getentitytype\}

```ts
getEntityType<T>(name, namespace): T | undefined;
```

Defined in: [rxio/src/schema/SchemaManager.ts:368](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L368)

获取实体元数据

#### Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `name`      | `string` |
| `namespace` | `string` |

#### Returns

`T` \| `undefined`

---

### getEntityTypeByTableName() \{#getentitytypebytablename\}

```ts
getEntityTypeByTableName<T>(tableName, namespace): T | undefined;
```

Defined in: [rxio/src/schema/SchemaManager.ts:378](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L378)

通过 tableName 获取实体类型

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-1"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 数据库表名  |
| `namespace` | `string` | 命名空间    |

#### Returns

`T` \| `undefined`

---

### getFieldRelations() \{#getfieldrelations\}

```ts
getFieldRelations(metadata, field): GetFieldRelationsResult;
```

Defined in: [rxio/src/schema/SchemaManager.ts:278](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L278)

通过查询条件的字段找出关系数组

#### Parameters

| Parameter  | Type                                                         | Description    |
| ---------- | ------------------------------------------------------------ | -------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | -              |
| `field`    | `string`                                                     | 查询条件的字段 |

#### Returns

`GetFieldRelationsResult`

---

### init() \{#init\}

```ts
init(): void;
```

Defined in: [rxio/src/schema/SchemaManager.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L104)

注册全部实体元数据，并把缺失的系统表补进 `config.entities`。

#### Returns

`void`

#### Remarks

补表是**逐张判定**的，不拿任何一张当「注入过了」的哨兵。
此前这里写的是 `if (!entities.includes(RxDBBranch)) entities.push(...SYSTEM_ENTITIES)`，
而 `RxDBBranch` / `RxDBChange` / `RxDBMigration` / `RxDBSync` 四张表都从 `src/index.ts`
公开导出 —— 接入方只要在自己的 `entities` 里写了其中的 `RxDBBranch`（要给它加关系、
要在 devtools 里单独注册，都会这么写），整批系统表就一张都不会补进来。

在 epic-006 之前这个后果还藏得住：会写 `RxDBBranch` 的人通常四张一起写，缺的那部分
恰好是空集。现在装了 `@aiao/rxio-plugin-working-tree` 的库有 14 张，其中 10 张**不对外
导出**，接入方没有任何写法能把它们列全，于是必然缺表 —— 症状是首次 `commit()` 时
`entityManager.instantiate(CommitBranchRef)` 抛 `need init rxdb`，一条读不出主语的错。

逐张判定同时保住了原来那个哨兵真正在解决的问题：`entities` 是 `config` 上那个**可变
数组本身**，`init()` 在 disconnect → reconnect 时会重跑，无条件 push 会让它无限增长。

清单取自 [RxDB.systemEntities](/api/rxio/classes/RxDB.md#systementities)（核心五张 + **本实例** `use()` 过的贡献），
不是模块级的 `SYSTEM_ENTITIES`。后者是判定用的活视图、只增不减：拿它来注入，进程里
只要有任何一个库装了某个贡献方，没装的库也会被建出那些表、吃它们的迁移。

---

### isJunctionEntity() \{#isjunctionentity\}

```ts
isJunctionEntity(target): boolean;
```

Defined in: [rxio/src/schema/SchemaManager.ts:320](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L320)

是不是本实例为多对多关系生成的中间表（US-228）

#### Parameters

| Parameter | Type                                                                                                                                            | Description                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `target`  | \| [`EntityType`](/api/rxio/type-aliases/EntityType.md) \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; | 实体类或实体元数据，按 `namespace` + `name` 认 |

#### Returns

`boolean`

生成的中间表为 `true`；接入方声明的实体（哪怕形状像中间表）为 `false`

---

### isReferenced() \{#isreferenced\}

```ts
isReferenced(target): boolean;
```

Defined in: [rxio/src/schema/SchemaManager.ts:348](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L348)

有没有实体用外键引用它（US-318）

#### Parameters

| Parameter | Type                                                                                                                                            | Description                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `target`  | \| [`EntityType`](/api/rxio/type-aliases/EntityType.md) \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; | 实体类或实体元数据，按 `namespace` + `name` 认 |

#### Returns

`boolean`

有实体（包括生成的多对多中间表、指向自己的树）的多对一或一对一关系指向它时为 `true`

#### Remarks

删除被引用的实体时，本地外键会级联删除或置空引用它的行。删除入口据此把删除放进带事务号的事务里，
源删除与级联写入记成同一个事务，撤销一次就能整组恢复。

---

### junctionEndpointsOf() \{#junctionendpointsof\}

```ts
junctionEndpointsOf(target):
  | readonly [Readonly<EntityMetadataType>, Readonly<EntityMetadataType>]
  | undefined;
```

Defined in: [rxio/src/schema/SchemaManager.ts:333](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/schema/SchemaManager.ts#L333)

中间表的两端（US-228）

#### Parameters

| Parameter | Type                                                                                                                                            | Description                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `target`  | \| [`EntityType`](/api/rxio/type-aliases/EntityType.md) \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; | 实体类或实体元数据，按 `namespace` + `name` 认 |

#### Returns

\| readonly \[`Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;, `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;\]
\| `undefined`

两端实体的元数据，按 `namespace:name` 排序；不是本实例生成的中间表时为 `undefined`

#### Remarks

同步解析靠它让中间表跟随两端：任一端只在本地时，中间表也只在本地（见 `createEntitySyncResolver`）。
