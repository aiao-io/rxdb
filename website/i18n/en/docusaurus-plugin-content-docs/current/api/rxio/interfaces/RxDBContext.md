# RxDBContext

Defined in: [rxio/src/rxio.interface.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.interface.ts#L56)

RxDB 环境上下文

用于把"全局环境变量"在 RxDB 单例内共享；字段都是**可选**的——
没填的字段同步代码会以 `undefined` 跳过（典型场景：未登录状态下没有 `userId`）。

## Extended by

- [`IMutationContext`](/api/rxio/interfaces/IMutationContext.md)

## Properties

### clientId? \{#clientid\}

```ts
clientId?: string;
```

Defined in: [rxio/src/rxio.interface.ts:74](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.interface.ts#L74)

客户端唯一 ID

#### Remarks

**强烈不建议业务方手动写入**：`RxDB.init()` 在 `clientId` 缺省时
自动生成 UUID 并固化为单例生命周期的一部分。手动赋值的字符串若与他
tab 冲突，pull/push 的"自己消息过滤"会失效，导致本 tab 把自己刚推送
的变更误判成他人变更再拉回来。

---

### userId? \{#userid\}

```ts
userId?: string;
```

Defined in: [rxio/src/rxio.interface.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.interface.ts#L63)

当前登录用户 ID

适配器写实体行时用它填 `createdBy` / `updatedBy` 审计字段（实体声明了这两列才写）。
同步不按它做行级过滤；只同步一部分行要用 `SyncType.Filter` 的 `remote.filter()`。
