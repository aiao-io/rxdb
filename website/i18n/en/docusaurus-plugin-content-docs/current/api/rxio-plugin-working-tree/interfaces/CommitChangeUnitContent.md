# CommitChangeUnitContent

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L77)

进摘要的那部分单元内容——恰好是 `CommitChangeSet` 持久化的九列。

## Remarks

单列成型是为了让 computeChangeUnitFingerprint 的形参说清楚「哪些字段进摘要」。
往这个接口上加字段 = 改变全库已有指纹的口径，**必须**同时换 `UNIT_DOMAIN` 的版本号。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L85)

实体名

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L87)

实体主键

---

### inversePatch \{#inversepatch\}

```ts
readonly inversePatch: Record<string, unknown> | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L93)

反向字段变更包，用于恢复；NEW 无反向内容时为 `null`

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L83)

实体命名空间

---

### operation \{#operation\}

```ts
readonly operation: CommitChangeUnitOperation;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L89)

操作类型

---

### origin \{#origin\}

```ts
readonly origin: CommitChangeUnitOrigin;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L95)

变更来源；远端同步产生的未提交变化是 `remote_sync`

---

### patch \{#patch\}

```ts
readonly patch: Record<string, unknown> | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L91)

正向字段变更包；DELETE 无正向内容时为 `null`

---

### transactionId \{#transactionid\}

```ts
readonly transactionId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L81)

所属事务 id；非事务写入为 `null`

---

### unitId \{#unitid\}

```ts
readonly unitId: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/change-unit.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/change-unit.ts#L79)

单元 id；完整事务的多行共享同一个值——拆散它等于把原子写入拆成多笔独立变更
