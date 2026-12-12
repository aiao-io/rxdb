# RxDBMigration

Defined in: [rx/src/system/migration.ts:375](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L375)

数据库迁移记录

用于记录数据库迁移脚本的执行历史。这个类捕获每次数据库迁移的关键信息，
包括迁移名称和执行时间，确保迁移脚本不会被重复执行，
并提供迁移历史的追踪能力。

## Constructors

### Constructor

```ts
new RxDBMigration(): RxDBMigration;
```

#### Returns

`RxDBMigration`

## Properties

### executedAt \{#executedat\}

```ts
executedAt: Date;
```

Defined in: [rx/src/system/migration.ts:386](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L386)

执行时间

#### Default

```ts
new Date();
```

---

### id \{#id\}

```ts
id: number;
```

Defined in: [rx/src/system/migration.ts:381](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L381)

id

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rx/src/system/migration.ts:390](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L390)

名称

---

### remove \{#remove\}

```ts
remove: () => Promise<RxDBMigration>;
```

Defined in: [rx/src/system/migration.ts:447](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L447)

删除

#### Returns

`Promise`&lt;`RxDBMigration`&gt;

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rx/src/system/migration.ts:451](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L451)

重置数据

#### Returns

`void`

---

### save \{#save\}

```ts
save: () => Promise<RxDBMigration>;
```

Defined in: [rx/src/system/migration.ts:455](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L455)

保存

#### Returns

`Promise`&lt;`RxDBMigration`&gt;

---

### \[ENTITY\_STATIC\_TYPES\] \{#entity_static_types\}

```ts
static [ENTITY_STATIC_TYPES]: RxDBMigrationStaticTypes;
```

Defined in: [rx/src/system/migration.ts:376](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L376)

---

### count \{#count\}

```ts
static count: (options) => Observable<number>;
```

Defined in: [rx/src/system/migration.ts:396](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L396)

count 查询

#### Parameters

| Parameter | Type                                                                                                                                                             | Description |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`CountOptions`](/api/rx/interfaces/CountOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`number`&gt;

---

### find \{#find\}

```ts
static find: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rx/src/system/migration.ts:402](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L402)

find 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                             | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOptions`](/api/rx/interfaces/FindOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rx/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findAll \{#findall\}

```ts
static findAll: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rx/src/system/migration.ts:410](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L410)

findAll 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                   | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindAllOptions`](/api/rx/interfaces/FindAllOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rx/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rx/src/system/migration.ts:418](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L418)

findByCursor 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                             | Description |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`FindByCursorOptions`](/api/rx/interfaces/FindByCursorOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rx/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findOne \{#findone\}

```ts
static findOne: (options) => Observable<RxDBMigration | null>;
```

Defined in: [rx/src/system/migration.ts:426](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L426)

findOne 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                   | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOneOptions`](/api/rx/interfaces/FindOneOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rx/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration` \| `null`&gt;

---

### findOneOrFail \{#findoneorfail\}

```ts
static findOneOrFail: (options) => Observable<RxDBMigration>;
```

Defined in: [rx/src/system/migration.ts:434](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L434)

findOneOrFail 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                               | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOneOrFailOptions`](/api/rx/interfaces/FindOneOrFailOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rx/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rx/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`&gt;

---

### get \{#get\}

```ts
static get: (options) => Observable<RxDBMigration>;
```

Defined in: [rx/src/system/migration.ts:442](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/system/migration.ts#L442)

get 查询

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `options` | `number` | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`&gt;
