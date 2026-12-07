# RxDBMigration

Defined in: [rxio/src/system/migration.ts:374](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L374)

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

Defined in: [rxio/src/system/migration.ts:385](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L385)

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

Defined in: [rxio/src/system/migration.ts:380](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L380)

id

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio/src/system/migration.ts:389](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L389)

名称

---

### remove \{#remove\}

```ts
remove: () => Promise<RxDBMigration>;
```

Defined in: [rxio/src/system/migration.ts:446](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L446)

删除

#### Returns

`Promise`&lt;`RxDBMigration`&gt;

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/src/system/migration.ts:450](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L450)

重置数据

#### Returns

`void`

---

### save \{#save\}

```ts
save: () => Promise<RxDBMigration>;
```

Defined in: [rxio/src/system/migration.ts:454](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L454)

保存

#### Returns

`Promise`&lt;`RxDBMigration`&gt;

---

### \[ENTITY\_STATIC\_TYPES\] \{#entity_static_types\}

```ts
static [ENTITY_STATIC_TYPES]: RxDBMigrationStaticTypes;
```

Defined in: [rxio/src/system/migration.ts:375](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L375)

---

### count \{#count\}

```ts
static count: (options) => Observable<number>;
```

Defined in: [rxio/src/system/migration.ts:395](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L395)

count 查询

#### Parameters

| Parameter | Type                                                                                                                                                                 | Description |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`CountOptions`](/api/rxio/interfaces/CountOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`number`&gt;

---

### find \{#find\}

```ts
static find: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rxio/src/system/migration.ts:401](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L401)

find 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                   | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rxio/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findAll \{#findall\}

```ts
static findAll: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rxio/src/system/migration.ts:409](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L409)

findAll 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                         | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindAllOptions`](/api/rxio/interfaces/FindAllOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rxio/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: (options) => Observable<RxDBMigration[]>;
```

Defined in: [rxio/src/system/migration.ts:417](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L417)

findByCursor 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                                   | Description |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`FindByCursorOptions`](/api/rxio/interfaces/FindByCursorOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rxio/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`[]&gt;

---

### findOne \{#findone\}

```ts
static findOne: (options) => Observable<RxDBMigration | null>;
```

Defined in: [rxio/src/system/migration.ts:425](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L425)

findOne 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                         | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOneOptions`](/api/rxio/interfaces/FindOneOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rxio/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration` \| `null`&gt;

---

### findOneOrFail \{#findoneorfail\}

```ts
static findOneOrFail: (options) => Observable<RxDBMigration>;
```

Defined in: [rxio/src/system/migration.ts:433](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L433)

findOneOrFail 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                                     | Description |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `options` | [`FindOneOrFailOptions`](/api/rxio/interfaces/FindOneOrFailOptions.md)&lt;_typeof_ `RxDBMigration`, [`RxDBMigrationRuleGroup`](/api/rxio/type-aliases/RxDBMigrationRuleGroup.md), [`RxDBMigrationOrderByField`](/api/rxio/type-aliases/RxDBMigrationOrderByField.md)&gt; | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`&gt;

---

### get \{#get\}

```ts
static get: (options) => Observable<RxDBMigration>;
```

Defined in: [rxio/src/system/migration.ts:441](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L441)

get 查询

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `options` | `number` | 查询选项    |

#### Returns

`Observable`&lt;`RxDBMigration`&gt;
