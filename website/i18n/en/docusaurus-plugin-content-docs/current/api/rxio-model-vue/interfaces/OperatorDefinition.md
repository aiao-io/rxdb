# OperatorDefinition

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L7)

操作符定义
包含操作符的元数据和约束

## Properties

### applicableTypes \{#applicabletypes\}

```ts
applicableTypes: PropertyType[];
```

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L30)

适用的字段类型

---

### key \{#key\}

```ts
key: OperatorName;
```

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L11)

操作符键值（使用 RxDB 的 OperatorName）

---

### label \{#label\}

```ts
label: string;
```

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L15)

显示标签（支持国际化）

---

### labelKey? \{#labelkey\}

```ts
labelKey?: string;
```

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L17)

内置标签目录键；自定义 label 保持优先。

---

### valueType \{#valuetype\}

```ts
valueType: 'array' | 'single' | 'range' | 'none' | 'subquery';
```

Defined in: [rxio-model/dist/query-builder/models/operator.interface.d.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/operator.interface.d.ts#L26)

值类型

- single: 单个值 (例如 "=")
- array: 值数组 (例如 "in")
- range: 范围值 [min, max] (例如 "between")
- none: 无需值 (例如 "null")
- subquery: 子查询条件 (例如 "exists" - 可选的嵌套规则组)
