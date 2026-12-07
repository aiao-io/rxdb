# DesktopHostOpenResult

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:165](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L165)

`open` 请求的响应。

## Properties

### beginSystemMigrationTransactionSql \{#beginsystemmigrationtransactionsql\}

```ts
readonly beginSystemMigrationTransactionSql: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:187](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L187)

host 后端做系统 schema 迁移时使用的最强锁 SQL。

---

### beginTransactionSql \{#begintransactionsql\}

```ts
readonly beginTransactionSql: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:185](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L185)

host 后端开启普通事务使用的 SQL。

---

### protocolVersion \{#protocolversion\}

```ts
readonly protocolVersion: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:183](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L183)

host 所讲的线协议版本；与 [DesktopHostHandshakeResult.protocolVersion](/api/rxio-adapter-electron/interfaces/DesktopHostHandshakeResult.md#protocolversion) 同源。

#### Remarks

版本协商真正发生在 [DesktopHostHandshakeRequest](/api/rxio-adapter-electron/interfaces/DesktopHostHandshakeRequest.md) 那一步，这里保留一份是**第二道**：
中间隔着代理、或 host 在两次请求之间被换掉时，这一份仍会把不一致拦下来。
它也是老 renderer 唯一的核对点——去掉它，一个 0.0.x 的 renderer 接上新 host 就再也验不了版本。

---

### resolvedLocation \{#resolvedlocation\}

```ts
readonly resolvedLocation: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L174)

已解析的**逻辑**位置，仅供诊断与日志（AC#3）。

#### Remarks

刻意不是物理绝对路径：renderer 拿到物理根目录等于拿到了额外的文件系统情报，
而它并不需要这份情报就能工作。

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:166](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L166)
