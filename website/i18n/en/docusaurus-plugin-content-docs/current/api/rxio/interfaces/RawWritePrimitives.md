# RawWritePrimitives

Defined in: [rxio/src/capture/capture-interceptor.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L73)

未经拦截的五个写原语

## Remarks

安装时原样留存，供两类调用方使用：**引导期**（`bootstrapTransaction` —— 建表与迁移不属于
任何用户变更，捕获它们会在工作树里凭空长出整库的行），以及**捕获运行时自己**
（钩子要在原语外面加一层，必须能拿到不含自己的那一层，否则递归）。

这里的五个函数都**绑死在安装宿主上**。需要按调用宿主重新绑定的那一个（`mergeChanges`）由
[MergeChangesNext](/api/rxio/type-aliases/MergeChangesNext.md) 单独提供，不走这里。

## Methods

### deleteByIds() \{#deletebyids\}

```ts
deleteByIds(entityName, ids): Observable<void>;
```

Defined in: [rxio/src/capture/capture-interceptor.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L91)

未拦截的 `deleteByIds`

#### Parameters

| Parameter    | Type       |
| ------------ | ---------- |
| `entityName` | `string`   |
| `ids`        | `string`[] |

#### Returns

`Observable`&lt;`void`&gt;

---

### mergeChanges() \{#mergechanges\}

```ts
mergeChanges(
   actions,
   localChanges?,
   disableTriggers?
): Promise<number | void>;
```

Defined in: [rxio/src/capture/capture-interceptor.ts:78](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L78)

未拦截的本地 `mergeChanges` 重载

#### Parameters

| Parameter          | Type                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `actions`          | [`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)  |
| `localChanges?`    | `Omit`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `"id"`&gt;[] |
| `disableTriggers?` | `boolean`                                                               |

#### Returns

`Promise`&lt;`number` \| `void`&gt;

---

### switchBranch() \{#switchbranch\}

```ts
switchBranch(options): Promise<void>;
```

Defined in: [rxio/src/capture/capture-interceptor.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L85)

未拦截的 `switchBranch`

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `options` | [`SwitchBranchOptions`](/api/rxio/interfaces/SwitchBranchOptions.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### transaction() \{#transaction\}

```ts
transaction(fun, transactionLog?): Promise<unknown>;
```

Defined in: [rxio/src/capture/capture-interceptor.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L75)

未拦截的 [RxDBAdapterLocalBase.transaction](/api/rxio/classes/RxDBAdapterLocalBase.md#transaction)

#### Parameters

| Parameter         | Type                                                         |
| ----------------- | ------------------------------------------------------------ |
| `fun`             | [`TransactionFun`](/api/rxio/type-aliases/TransactionFun.md) |
| `transactionLog?` | `boolean`                                                    |

#### Returns

`Promise`&lt;`unknown`&gt;

---

### upsertMany() \{#upsertmany\}

```ts
upsertMany<T>(entityName, data): Observable<void>;
```

Defined in: [rxio/src/capture/capture-interceptor.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-interceptor.ts#L88)

未拦截的 `upsertMany`

#### Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

#### Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `entityName` | `string` |
| `data`       | `T`[]    |

#### Returns

`Observable`&lt;`void`&gt;
