# ExistsSubquery

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L57)

EXISTS 子查询的 where 编译结果

## Remarks

`where` 里的关系路径（`items.productName`）需要在子查询内部再挂 JOIN，
而 JOIN 只能放在 FROM 后面，因此条件与 JOIN 必须分开返回（SQLC-010）。

## Properties

### join \{#join\}

```ts
join: string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L66)

子查询内部关系路径产生的 JOIN 子句（自带前导空格），无关系路径时为空串

---

### where \{#where\}

```ts
where: string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L61)

子查询的 WHERE 条件
