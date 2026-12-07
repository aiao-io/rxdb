# RemoteRxDBBranchRepository

Defined in: [rxio/src/system/types.remote.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L23)

RxDBBranch 远程仓库接口

## Methods

### count() \{#count\}

```ts
count(options): Promise<number>;
```

Defined in: [rxio/src/system/types.remote.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L35)

count 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`CountOptions`](/api/rxio/interfaces/CountOptions.md)&lt;_typeof_ [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md), [`RxDBBranchRuleGroup`](/api/rxio/type-aliases/RxDBBranchRuleGroup.md)&gt; | 查询选项    |

#### Returns

`Promise`&lt;`number`&gt;

返回查询结果数量

---

### create() \{#create\}

```ts
create(entity): Promise<RxDBBranch>;
```

Defined in: [rxio/src/system/types.remote.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L42)

创建实体

#### Parameters

| Parameter | Type                                            | Description  |
| --------- | ----------------------------------------------- | ------------ |
| `entity`  | [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md) | 要创建的实体 |

#### Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

返回创建后的实体

---

### find() \{#find\}

```ts
find(options): Promise<RxDBBranch[]>;
```

Defined in: [rxio/src/system/types.remote.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L29)

find 查询

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                                       | Description |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;_typeof_ [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md), [`RxDBBranchRuleGroup`](/api/rxio/type-aliases/RxDBBranchRuleGroup.md), [`RxDBBranchOrderByField`](/api/rxio/type-aliases/RxDBBranchOrderByField.md)&gt; | 查询选项    |

#### Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)[]&gt;

返回查询结果数组

---

### remove() \{#remove\}

```ts
remove(entity): Promise<RxDBBranch>;
```

Defined in: [rxio/src/system/types.remote.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L60)

删除实体

#### Parameters

| Parameter | Type                                            | Description  |
| --------- | ----------------------------------------------- | ------------ |
| `entity`  | [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md) | 要删除的实体 |

#### Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

返回删除的实体

---

### update() \{#update\}

```ts
update(entity, patch): Promise<RxDBBranch>;
```

Defined in: [rxio/src/system/types.remote.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/types.remote.ts#L50)

更新实体

#### Parameters

| Parameter | Type                                                                                            | Description  |
| --------- | ----------------------------------------------------------------------------------------------- | ------------ |
| `entity`  | [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)                                                 | 要更新的实体 |
| `patch`   | `Partial`&lt;`InstanceType`&lt;_typeof_ [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;&gt; | 更新数据     |

#### Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

返回更新后的实体
