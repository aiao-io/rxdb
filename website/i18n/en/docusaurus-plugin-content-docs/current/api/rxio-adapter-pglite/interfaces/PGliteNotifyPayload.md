# PGliteNotifyPayload

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L23)

PGlite 通知 payload 结构
从 NOTIFY 消息中解析的数据

## Properties

### ids \{#ids\}

```ts
ids: (string | number)[];
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L29)

受影响的行 ID 数组

---

### operation \{#operation\}

```ts
operation: PGliteChangeType;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L25)

操作类型

---

### table \{#table\}

```ts
table: string;
```

Defined in: [rxio-adapter-pglite/src/pglite.interface.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.interface.ts#L27)

表名
