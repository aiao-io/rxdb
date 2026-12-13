# PGliteChangeEvent

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L38)

PGlite 变更事件
触发器通过 NOTIFY 发送的数据库变更事件

## Properties

### dbName \{#dbname\}

```ts
dbName: string;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L42)

数据库名称

---

### recordAt \{#recordat\}

```ts
recordAt: Date;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L48)

记录时间

---

### rowIds \{#rowids\}

```ts
rowIds: (string | number)[];
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L46)

受影响的行 ID 列表

---

### tableName \{#tablename\}

```ts
tableName: string;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L44)

表名称

---

### type \{#type\}

```ts
type: PGliteChangeType;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.interface.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.interface.ts#L40)

事件类型
