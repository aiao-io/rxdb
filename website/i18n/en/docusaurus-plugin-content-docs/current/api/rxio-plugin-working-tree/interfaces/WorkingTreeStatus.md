# WorkingTreeStatus

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L49)

一次 `status()` 的全部回答（contracts/core-api.md §3）。

## Remarks

三个 revision 字段（[WorkingTreeStatus.activationRevision](#activationrevision) /
[WorkingTreeStatus.headRevision](#headrevision) / [WorkingTreeStatus.workingTreeRevision](#workingtreerevision)）
缺一不可：它们恰好是 `commit()` / `discard()` 要求调用方捕获的那三个位。少给一个，
调用方就永远构造不出一次不会撞 `CommitConflict` 的提交。

## Properties

### activationRevision \{#activationrevision\}

```ts
readonly activationRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:69](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L69)

捕获位之一：分支激活 revision

---

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L51)

当前 active 分支 id

---

### byOrigin \{#byorigin\}

```ts
readonly byOrigin: WorkingTreeOriginBreakdown;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L66)

未提交条目按来源的分布；`remote_sync` **不豁免**（硬裁决 6）

---

### clean \{#clean\}

```ts
readonly clean: boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L57)

没有未提交条目

---

### conflicted \{#conflicted\}

```ts
readonly conflicted: boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L63)

有未结束的恢复会话，但它捕获的 revision 已经分叉

---

### entryCount \{#entrycount\}

```ts
readonly entryCount: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L54)

未提交条目数，取自冗余列

---

### headRevision \{#headrevision\}

```ts
readonly headRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L72)

捕获位之一：HEAD 推进 revision

---

### restoring \{#restoring\}

```ts
readonly restoring: boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L60)

有未结束的恢复会话，且它捕获的两个 revision 仍然对得上

---

### workingTreeRevision \{#workingtreerevision\}

```ts
readonly workingTreeRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L75)

捕获位之一：工作树 revision
