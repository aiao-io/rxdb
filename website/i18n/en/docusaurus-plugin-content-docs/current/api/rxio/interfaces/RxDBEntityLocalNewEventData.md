---
sidebar_label: 'RxDBEntityLocalNewEventData⟨T⟩'
---

# RxDBEntityLocalNewEventData`<T>`

Defined in: [rxio/src/rxio-events.ts:232](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L232)

[ENTITY\_LOCAL\_NEW\_EVENT](/api/rxio/variables/ENTITY_LOCAL_NEW_EVENT.md) 的载荷

## Remarks

`patch` 是 `Partial`：`new` 出来的实体只有调用方显式赋过的字段，默认值与数据库回填都还没发生。
`inversePatch` 恒为 `null`——还没有任何已落库的状态可回退到。

## Extends

- `RxDBEntityLocalEventDataBase`&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Properties

### branchId? \{#branchid\}

```ts
branchId?: string;
```

Defined in: [rxio/src/rxio-events.ts:210](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L210)

分支 ID（远程事件）

#### Inherited from

`RxDBEntityLocalEventDataBase.branchId`

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/rxio-events.ts:204](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L204)

实体名称

#### Inherited from

`RxDBEntityLocalEventDataBase.entity`

---

### entityType? \{#entitytype\}

```ts
entityType?: T;
```

Defined in: [rxio/src/rxio-events.ts:208](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L208)

实体类型

#### Inherited from

`RxDBEntityLocalEventDataBase.entityType`

---

### id \{#id\}

```ts
id: EntityStaticType<T, 'idType'>;
```

Defined in: [rxio/src/rxio-events.ts:206](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L206)

实体唯一标识符

#### Inherited from

`RxDBEntityLocalEventDataBase.id`

---

### inversePatch \{#inversepatch\}

```ts
inversePatch: null;
```

Defined in: [rxio/src/rxio-events.ts:236](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L236)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio/src/rxio-events.ts:202](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L202)

命名空间

#### Inherited from

`RxDBEntityLocalEventDataBase.namespace`

---

### origin? \{#origin\}

```ts
origin?: "cross-tab";
```

Defined in: [rxio/src/rxio-events.ts:214](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L214)

事件来源：undefined = 本地当前 tab，'cross-tab' = 其他 tab 通过 BroadcastChannel 接收

#### Inherited from

`RxDBEntityLocalEventDataBase.origin`

---

### patch \{#patch\}

```ts
patch: Readonly<Partial<InstanceType<T>>>;
```

Defined in: [rxio/src/rxio-events.ts:235](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L235)

---

### recordAt \{#recordat\}

```ts
recordAt: Date;
```

Defined in: [rxio/src/rxio-events.ts:212](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L212)

变更记录时间

#### Inherited from

`RxDBEntityLocalEventDataBase.recordAt`

---

### tableSetSuffix? \{#tablesetsuffix\}

```ts
tableSetSuffix?: string;
```

Defined in: [rxio/src/rxio-events.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L222)

这一行写在哪套可写检出位的影子表上（US-314 B2.3）；缺省是主表集。

#### Remarks

实例按 `WorktreeTableSet.accepts` 只收自己挂着那套表读得到的事件；跨标签页网关原样转发。
主表集上的事件不带这一项，没有检出位的库事件形状与从前逐字相同。

#### Inherited from

`RxDBEntityLocalEventDataBase.tableSetSuffix`

---

### type \{#type\}

```ts
type: 'INSERT' | 'UPDATE' | 'DELETE' | 'NEW';
```

Defined in: [rxio/src/rxio-events.ts:200](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L200)

#### Inherited from

`RxDBEntityLocalEventDataBase.type`
