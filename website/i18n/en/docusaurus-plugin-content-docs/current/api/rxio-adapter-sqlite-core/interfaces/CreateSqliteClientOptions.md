# CreateSqliteClientOptions

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L8)

创建支持 Worker 的 SQLite 客户端的选项。

## Properties

### sharedWorker? \{#sharedworker\}

```ts
sharedWorker?: boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L11)

---

### sharedWorkerInstance? \{#sharedworkerinstance\}

```ts
sharedWorkerInstance?: SharedWorker;
```

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L12)

---

### worker? \{#worker\}

```ts
worker?: boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L9)

---

### workerInstance? \{#workerinstance\}

```ts
workerInstance?: Worker;
```

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L10)

---

### workerOwnership? \{#workerownership\}

```ts
workerOwnership?: "caller" | "client";
```

Defined in: [rxio-adapter-sqlite-core/src/create\_sqlite\_client.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/create_sqlite_client.ts#L19)

Worker transport 的生命周期所有者。

`caller` 保留线程供后续连接复用；`client` 在释放客户端代理时终止 Worker
（SharedWorker 则关闭其根端口）。默认 `caller`，保持既有调用方所有权。
