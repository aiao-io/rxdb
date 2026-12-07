# PGliteChangeEvent

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L36)

PGlite 变更事件
触发器通过 NOTIFY 发送的数据库变更事件

## Properties

### dbName \{#dbname\}

```ts
dbName: string;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L40)

数据库名称

---

### recordAt \{#recordat\}

```ts
recordAt: Date;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L46)

记录时间

---

### rowIds \{#rowids\}

```ts
rowIds: (string | number)[];
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L44)

受影响的行 ID 列表

---

### tableName \{#tablename\}

```ts
tableName: string;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L42)

表名称

---

### type \{#type\}

```ts
type: PGliteChangeType;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L38)

事件类型
