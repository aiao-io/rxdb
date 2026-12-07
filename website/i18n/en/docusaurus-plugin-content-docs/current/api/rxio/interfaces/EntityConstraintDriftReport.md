# EntityConstraintDriftReport

Defined in: [rxio/src/system/constraint-drift.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L28)

一张实体表的漂移比对输入。

## Properties

### actual \{#actual\}

```ts
actual: readonly string[];
```

Defined in: [rxio/src/system/constraint-drift.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L38)

库里实际的约束名（适配器已过滤到比对范围内）

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/system/constraint-drift.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L30)

实体名（元数据里的 `name`）

---

### expected \{#expected\}

```ts
expected: readonly string[];
```

Defined in: [rxio/src/system/constraint-drift.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L36)

元数据确定性生成的约束名（`ck_` / `uq_` / `ex_`，由适配器按本方言的对象形态拼好）

---

### tableMissing \{#tablemissing\}

```ts
tableMissing: boolean;
```

Defined in: [rxio/src/system/constraint-drift.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L34)

表本身在目录里不存在（缺表）。与「有表但约束不一致」分开点名（fail-fast）。

---

### tableName \{#tablename\}

```ts
tableName: string;
```

Defined in: [rxio/src/system/constraint-drift.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L32)

表名（元数据里的 `tableName`）
