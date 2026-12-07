# WorktreeTableSet

Defined in: [rxio/src/system/worktree-table-set.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L85)

一套业务表。

## Remarks

- **主表集**（[WorktreeTableSet.MAIN](#main)）就是现有业务表：没有后缀，也没有「副本」一说，
  [WorktreeTableSet.has](#has) 对谁都答否，解析器据此给出与引入检出位之前逐字相同的物理名。
- **可写检出位的表集**（[WorktreeTableSet.of](#of)）只给登记过的实体建副本：进版本化域的业务实体。
  其余实体（系统表、QueryCache、关掉变更日志的实体）无论挂在哪一套上都读写主表集。

实例只有这两种来路，构造器私有：主表集只有一个，解析器判主表集看的是 [WorktreeTableSet.isMain](#ismain)。

## Properties

### suffix \{#suffix\}

```ts
readonly suffix: string | null;
```

Defined in: [rxio/src/system/worktree-table-set.ts:92](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L92)

物理名后缀；主表集为 `null`

---

### MAIN \{#main\}

```ts
readonly static MAIN: WorktreeTableSet;
```

Defined in: [rxio/src/system/worktree-table-set.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L89)

主检出位的那一套：现有业务表

## Accessors

### heldBranchWhere \{#heldbranchwhere\}

#### Get Signature

```ts
get heldBranchWhere(): WorktreeHeldBranchWhere;
```

Defined in: [rxio/src/system/worktree-table-set.ts:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L121)

这套表的检出位持有的那条分支怎么查：主表集是 `activated = true`，影子表集是 `activeKey = 持有键`

##### Remarks

「本实例的当前分支」就是本实例挂的那套表持有的分支（US-314 B1.4），核心与插件凡是要读当前分支的地方都用它，
不再各写一份 `activated = true`。主表集照旧按 `activated` 查而不是按哨兵查：系统迁移补出 `activeKey` 之前的
库也得读得到当前分支，迁移完成之后两者等价（`activated ⇔ activeKey = 哨兵`）。

##### Returns

[`WorktreeHeldBranchWhere`](/api/rxio/type-aliases/WorktreeHeldBranchWhere.md)

---

### holderKey \{#holderkey\}

#### Get Signature

```ts
get holderKey(): string;
```

Defined in: [rxio/src/system/worktree-table-set.ts:109](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L109)

这套表的检出位持有分支时写进 `rxdb_branch.activeKey` 的键

##### Remarks

主表集是主检出位：哨兵 [ACTIVE\_BRANCH\_KEY](/api/rxio/variables/ACTIVE_BRANCH_KEY.md)；影子表集是 `*worktree:<后缀>*`（US-314 B1.3）。

由表集推出而不是另起一个 id：分支表这一行于是同时说清「谁持有」与「是哪一套表」。系统迁移跑在插件装好之前，
不靠插件的检出位登记表也能找回每一套表该挂哪条分支；也没有第二份登记会与它漂移。`*` 是分支 id 的保留字符，
持有键不会被认成分支名。

##### Returns

`string`

---

### isMain \{#ismain\}

#### Get Signature

```ts
get isMain(): boolean;
```

Defined in: [rxio/src/system/worktree-table-set.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L95)

是否主检出位的那一套

##### Returns

`boolean`

## Methods

### accepts() \{#accepts\}

```ts
accepts(metadata, eventSuffix): boolean;
```

Defined in: [rxio/src/system/worktree-table-set.ts:221](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L221)

挂着这套表的实例收不收一条实体事件：事件那一行所在的表，是不是这套表上这个实体读的那张。

#### Parameters

| Parameter     | Type                                                                                                   | Description                                               |
| ------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `metadata`    | \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; \| `undefined` | 事件里实体的元数据；查不到元数据（不认得的实体）照收      |
| `eventSuffix` | `string` \| `undefined`                                                                                | 事件的 `tableSetSuffix`：写落在哪套影子表上，缺省是主表集 |

#### Returns

`boolean`

收为 `true`

#### Remarks

没有副本的实体（系统表、QueryCache、关了变更日志的）无论挂哪套都读主表集，主表集上它们的事件对谁都照收；
有副本的实体只收自己这套表上的。主检出位上的几个标签页按表集判、不按分支判：一个标签页切了分支，
另一个标签页挂的还是同一套主表、读到的也是新分支的数据，按分支过滤会把这批事件挡在外面。

---

### eventTagOf() \{#eventtagof\}

```ts
eventTagOf(metadata): object;
```

Defined in: [rxio/src/system/worktree-table-set.ts:235](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L235)

这套表上一个实体的事件要带的表集标记，展开进事件数据：写落在影子表上带 `tableSetSuffix`，落在主表集什么都不带。

#### Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |

#### Returns

`object`

`{ tableSetSuffix }` 或空对象

##### tableSetSuffix?

```ts
readonly tableSetSuffix?: string;
```

#### Remarks

落在主表集时不带一个值为 `undefined` 的键：没有检出位的库，事件形状与从前逐字相同。

---

### has() \{#has\}

```ts
has(metadata): boolean;
```

Defined in: [rxio/src/system/worktree-table-set.ts:191](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L191)

该实体在这套表里有没有自己的副本。

#### Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |

#### Returns

`boolean`

有副本为 `true`；主表集恒为 `false`

---

### ownerSuffixOf() \{#ownersuffixof\}

```ts
ownerSuffixOf(metadata): string | undefined;
```

Defined in: [rxio/src/system/worktree-table-set.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L205)

这套表上一个实体的写落在哪套表：有副本落在本套（返回后缀），没有副本落在主表集（返回 `undefined`）。

#### Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |

#### Returns

`string` \| `undefined`

影子表集的后缀；落在主表集时为 `undefined`

#### Remarks

本地实体事件带上它（`tableSetSuffix`，US-314 B2.3）。变更行之外派事件的路径（切分支、撤销 / 重做、拉取回填、新建实体）
按发起写的那一套表打标，与 [WorktreeTableSet.accepts](#accepts) 判的是同一件事。

---

### isSuffix() \{#issuffix\}

```ts
static isSuffix(value): boolean;
```

Defined in: [rxio/src/system/worktree-table-set.ts:168](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L168)

是不是表集后缀的形状（`wt_` 加 1～12 位小写字母或数字）。

#### Parameters

| Parameter | Type     | Description                                 |
| --------- | -------- | ------------------------------------------- |
| `value`   | `string` | 从目录里的物理名、schema 名上截下来的那一段 |

#### Returns

`boolean`

合形状为 `true`

#### Remarks

适配器按目录列举现存的表集时用它认后缀（US-314 B2.6 的孤儿回收），与 [WorktreeTableSet.of](#of) 同一条规则。

---

### of() \{#of\}

```ts
static of(suffix, entities): WorktreeTableSet;
```

Defined in: [rxio/src/system/worktree-table-set.ts:140](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L140)

可写检出位的一套表。

#### Parameters

| Parameter  | Type                                                                   | Description                                 |
| ---------- | ---------------------------------------------------------------------- | ------------------------------------------- |
| `suffix`   | `string`                                                               | 物理名后缀：`wt_` 加 1～12 位小写字母或数字 |
| `entities` | `Iterable`&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt; | 在这套表里有自己副本的实体                  |

#### Returns

`WorktreeTableSet`

表集

#### Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 后缀不合形状时

---

### schemaFingerprintOf() \{#schemafingerprintof\}

```ts
static schemaFingerprintOf(entities): string;
```

Defined in: [rxio/src/system/worktree-table-set.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L181)

一套表的结构指纹（US-314 B2.6）：成员实体的结构，在备份清单的结构指纹之外还看约束（`checks` / `exclusions`）与 `log`。

#### Parameters

| Parameter  | Type                                                            | Description  |
| ---------- | --------------------------------------------------------------- | ------------ |
| `entities` | readonly [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] | 这套表的成员 |

#### Returns

`string`

64 位十六进制 SHA-256；与声明顺序无关

#### Remarks

可写检出位开的时候记下它（并上插件钩子的指纹，见 `RxDB.worktreeTableSetFingerprint`），挂上时不符就整套重建。

---

### suffixOfHolderKey() \{#suffixofholderkey\}

```ts
static suffixOfHolderKey(activeKey): string | null;
```

Defined in: [rxio/src/system/worktree-table-set.ts:155](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/worktree-table-set.ts#L155)

从持有键读回影子表集的后缀。

#### Parameters

| Parameter   | Type     | Description                    |
| ----------- | -------- | ------------------------------ |
| `activeKey` | `string` | `rxdb_branch.activeKey` 上的值 |

#### Returns

`string` \| `null`

后缀；主检出位的哨兵、或不是 [WorktreeTableSet.holderKey](#holderkey) 形状的值返回 `null`
