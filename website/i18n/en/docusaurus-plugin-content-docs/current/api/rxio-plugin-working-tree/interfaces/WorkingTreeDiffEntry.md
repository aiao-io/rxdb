# WorkingTreeDiffEntry

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L70)

一条未提交单元在 diff 里的样子。

## Remarks

九个字段与 `CommitChangeSet` 的九列逐一对齐——提交时这批单元原样变成变更集，
两边的字段集对不上就意味着「我看到的」与「我提交的」不是同一批数据。

**不带 `sourceChangeId`。** 它只诊断，且指向的 `rxdb_change` 行会被删分支级联、
压缩合并与失效清理带走；摊进 diff 等于邀请调用方拿它当重放数据来源。
也不带 `id` 与 `fingerprint`：前者是分页游标的内部载体（见 [WorkingTreeDiff.nextCursor](/api/rxio-plugin-working-tree/interfaces/WorkingTreeDiff.md#nextcursor)），
后者是折叠判定用的，两者都不是「这次改了什么」的一部分。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L81)

实体名

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L84)

实体主键

---

### inversePatch \{#inversepatch\}

```ts
readonly inversePatch: Record<string, unknown> | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L93)

逆向补丁

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L78)

实体命名空间

---

### operation \{#operation\}

```ts
readonly operation: WorkingTreeEntryOperation;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L87)

操作类型

---

### origin \{#origin\}

```ts
readonly origin: WriteEntryOrigin;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L96)

变更来源；`remote_sync` **不豁免**（硬裁决 6）

---

### patch \{#patch\}

```ts
readonly patch: Record<string, unknown> | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L90)

正向补丁

---

### transactionId \{#transactionid\}

```ts
readonly transactionId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L75)

所属事务 id；单次 `save()` 为 `null`

---

### unitId \{#unitid\}

```ts
readonly unitId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L72)

变更单元 id；完整事务的全部实体共享同一个
