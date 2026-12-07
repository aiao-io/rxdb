# PendingWrite

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L51)

剪贴板/批量写入的待提交操作

## Properties

### col \{#col\}

```ts
col: number;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L53)

目标列索引

---

### field \{#field\}

```ts
field: string;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L59)

目标列字段名

---

### record \{#record\}

```ts
record: EntityTableRecord;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L61)

目标行记录快照（写入时刻）

---

### row \{#row\}

```ts
row: number;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L55)

目标行索引

---

### value \{#value\}

```ts
value: unknown;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/interfaces.d.ts#L57)

待写入的值
