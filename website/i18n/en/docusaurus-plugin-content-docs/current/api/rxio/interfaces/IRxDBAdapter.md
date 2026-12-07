# IRxDBAdapter

Defined in: [rxio/src/rxio-adapter.ts:269](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L269)

RxDB 数据库适配器接口

## Extended by

- [`LocalRxDBChangeRepository`](/api/rxio/interfaces/LocalRxDBChangeRepository.md)
- [`RemoteRxDBChangeRepository`](/api/rxio/interfaces/RemoteRxDBChangeRepository.md)

## Properties

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [rxio/src/rxio-adapter.ts:271](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L271)

适配器名，与 `RxDB.adapter()` 登记时用的键同值；错误消息与 `getAdapter()` 都按它认人

## Methods

### connect() \{#connect\}

```ts
connect(): Promise<IRxDBAdapter>;
```

Defined in: [rxio/src/rxio-adapter.ts:282](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L282)

建立连接并把系统表补到当前水位。

#### Returns

`Promise`&lt;`IRxDBAdapter`&gt;

自身，便于链式使用

#### Remarks

建表与系统迁移都在这里发生（见 `isCurrentRxDBSystemVersion`），因此它可能很慢，
也可能因为库比本进程新而抛 `UnsupportedRxDBSystemVersionError`。

---

### disconnect() \{#disconnect\}

```ts
disconnect(): Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:291](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L291)

断开连接并释放底层句柄。

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

与 `RxDB.destroy()` 不同，断开是**可逆**的：同一个适配器实例之后还能再 `connect()`。
实现须幂等——未连接时调用是空操作而不是抛错。

---

### getRepository() \{#getrepository\}

```ts
getRepository<T, RT>(EntityType): RT;
```

Defined in: [rxio/src/rxio-adapter.ts:308](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L308)

取该实体在**本适配器**上的仓储实例。

#### Type Parameters

| Type Parameter                                                                                                | Default type                                                    |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md)              | -                                                               |
| <a id="type-parameter-rt"></a> `RT` _extends_ [`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt; | [`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt; |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |

#### Returns

`RT`

#### Remarks

返回的是适配器轴的仓储（见 [AdapterRepositoryConstructor](/api/rxio/type-aliases/AdapterRepositoryConstructor.md)），
与用户通常拿到的门面仓储 `RxDB.getRepository()` 不是同一个对象。

---

### isTableExisted() \{#istableexisted\}

```ts
isTableExisted(EntityType): Promise<boolean>;
```

Defined in: [rxio/src/rxio-adapter.ts:335](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L335)

该实体对应的表在库里是否已存在。

#### Parameters

| Parameter    | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Returns

`Promise`&lt;`boolean`&gt;

#### Remarks

问的是**物理表**，不是元数据里有没有登记这个实体。

---

### mutations() \{#mutations\}

```ts
mutations<T>(options): Promise<InstanceType<T>[]>;
```

Defined in: [rxio/src/rxio-adapter.ts:327](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L327)

批量修改实体（创建/更新/删除）

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-1"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `options` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

---

### rawQuery()? \{#rawquery\}

```ts
rawQuery?(sql, params?): Promise<RawQueryResult>;
```

Defined in: [rxio/src/rxio-adapter.ts:349](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L349)

执行原始 SQL 查询（条件 UPDATE 等绕过 ORM 的场景）

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `sql`     | `string`    |
| `params?` | `unknown`[] |

#### Returns

`Promise`&lt;[`RawQueryResult`](/api/rxio/interfaces/RawQueryResult.md)&gt;

#### Remarks

**可选方法**，这一点有后果：核心包没法像四个写原语那样替适配器包住它，
于是启用提交能力的库上，raw 写的门禁只能由各适配器自己的实现调用
`gateRawWrite(sql, ctx, …)` 来完成（`ctx` 取自
[RxDBAdapterLocalBase.workingTreeRawWriteContext](/api/rxio/classes/RxDBAdapterLocalBase.md#workingtreerawwritecontext)）。漏掉那一句
等于这条路径上的写全部绕过变更捕获。

走这里的写不经过实体 Proxy，因此也不会产生实体事件，缓存里的实例不会自动刷新。

---

### removeMany() \{#removemany\}

```ts
removeMany<T>(entities): Promise<InstanceType<T>[]>;
```

Defined in: [rxio/src/rxio-adapter.ts:322](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L322)

批量删除实体。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-2"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `entities` | `InstanceType`&lt;`T`&gt;[] |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

被删除的实体

---

### saveMany() \{#savemany\}

```ts
saveMany<T>(entities): Promise<InstanceType<T>[]>;
```

Defined in: [rxio/src/rxio-adapter.ts:315](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L315)

批量写入实体（不存在则插入，存在则更新）。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-3"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `entities` | `InstanceType`&lt;`T`&gt;[] |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

落库后的实体；主键、数据库端默认值等由库回填的字段在这里才有值

---

### version() \{#version\}

```ts
version(): Promise<string>;
```

Defined in: [rxio/src/rxio-adapter.ts:299](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L299)

底层数据库引擎的版本号（如 SQLite 的 `3.45.0`），用于诊断与能力判断。

#### Returns

`Promise`&lt;`string`&gt;

#### Remarks

与系统表水位号（`RXIO_SYSTEM_SCHEMA_VERSION`）无关，那是 RxDB 自己的号。
