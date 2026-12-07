# RxDBAdapterBase

Defined in: [rxio/src/rxio-adapter.ts:379](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L379)

数据库适配器基类

## Extended by

- [`RxDBAdapterLocalBase`](/api/rxio/classes/RxDBAdapterLocalBase.md)
- [`RxDBAdapterRemoteBase`](/api/rxio/classes/RxDBAdapterRemoteBase.md)

## Constructors

### Constructor

```ts
new RxDBAdapterBase(rxdb): RxDBAdapterBase;
```

Defined in: [rxio/src/rxio-adapter.ts:383](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L383)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) |

#### Returns

`RxDBAdapterBase`

## Properties

### repository\_cache \{#repository_cache\}

```ts
protected readonly repository_cache: Map<EntityType, RepositoryInstance<EntityType>>;
```

Defined in: [rxio/src/rxio-adapter.ts:381](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L381)

---

### repository\_map \{#repository_map\}

```ts
protected readonly repository_map: Map<string, AdapterRepositoryConstructor<RxDBAdapterBase, RepositoryInstance<EntityType>>>;
```

Defined in: [rxio/src/rxio-adapter.ts:380](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L380)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio/src/rxio-adapter.ts:383](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L383)

## Methods

### getRepository() \{#getrepository\}

```ts
abstract getRepository<T, RT>(EntityType): RT;
```

Defined in: [rxio/src/rxio-adapter.ts:385](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L385)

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

---

### repository() \{#repository\}

```ts
protected repository<RT>(repositoryName, RepositoryClass): void;
```

Defined in: [rxio/src/rxio-adapter.ts:387](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L387)

#### Type Parameters

| Type Parameter                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-rt-1"></a> `RT` _extends_ [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt; |

#### Parameters

| Parameter         | Type                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `repositoryName`  | `string`                                                                                                                |
| `RepositoryClass` | [`AdapterRepositoryConstructor`](/api/rxio/type-aliases/AdapterRepositoryConstructor.md)&lt;`RxDBAdapterBase`, `RT`&gt; |

#### Returns

`void`
