# RawQueryResult

Defined in: [rxio/src/rxio-adapter.ts:260](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L260)

[IRxDBAdapter.rawQuery](/api/rxio/interfaces/IRxDBAdapter.md#rawquery) 的返回形态

## Remarks

行是**二维数组**而不是对象数组：裸查询的列名由 SQL 自己决定，适配器没有元数据可据以命名，
列名单独放在 `columns` 里、与每行的下标一一对应。调用方要对象形态得自己 zip。

写语句（UPDATE / DELETE）只填 `rowsAffected`，`rows` 与 `columns` 为空。

## Properties

### columns \{#columns\}

```ts
columns: string[];
```

Defined in: [rxio/src/rxio-adapter.ts:263](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L263)

---

### rows \{#rows\}

```ts
rows: unknown[][];
```

Defined in: [rxio/src/rxio-adapter.ts:262](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L262)

---

### rowsAffected \{#rowsaffected\}

```ts
rowsAffected: number;
```

Defined in: [rxio/src/rxio-adapter.ts:261](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L261)
