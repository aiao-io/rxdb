# IMutationContext

Defined in: [rxio/src/repository/query.interface.ts:167](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L167)

操作上下文

## Extends

- [`RxDBContext`](/api/rxio/interfaces/RxDBContext.md)

## Extended by

- [`InsertSqlOptions`](/api/rxio-adapter-sqlite-core/interfaces/InsertSqlOptions.md)

## Properties

### clientId? \{#clientid\}

```ts
clientId?: string;
```

Defined in: [rxio/src/rxio.interface.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio.interface.ts#L74)

客户端唯一 ID

#### Remarks

**强烈不建议业务方手动写入**：`RxDB.init()` 在 `clientId` 缺省时
自动生成 UUID 并固化为单例生命周期的一部分。手动赋值的字符串若与他
tab 冲突，pull/push 的"自己消息过滤"会失效，导致本 tab 把自己刚推送
的变更误判成他人变更再拉回来。

#### Inherited from

[`RxDBContext`](/api/rxio/interfaces/RxDBContext.md).[`clientId`](/api/rxio/interfaces/RxDBContext.md#clientid)

---

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [rxio/src/repository/query.interface.ts:178](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L178)

---

### returning? \{#returning\}

```ts
returning?: false;
```

Defined in: [rxio/src/repository/query.interface.ts:171](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L171)

是否返回数据

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [rxio/src/repository/query.interface.ts:176](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L176)

自定义更新时间

---

### userId? \{#userid\}

```ts
userId?: string;
```

Defined in: [rxio/src/rxio.interface.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio.interface.ts#L63)

当前登录用户 ID

适配器写实体行时用它填 `createdBy` / `updatedBy` 审计字段（实体声明了这两列才写）。
同步不按它做行级过滤；只同步一部分行要用 `SyncType.Filter` 的 `remote.filter()`。

#### Inherited from

[`RxDBContext`](/api/rxio/interfaces/RxDBContext.md).[`userId`](/api/rxio/interfaces/RxDBContext.md#userid)
