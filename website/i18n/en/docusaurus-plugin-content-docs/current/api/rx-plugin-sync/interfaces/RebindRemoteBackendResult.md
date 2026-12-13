# RebindRemoteBackendResult

Defined in: [packages/rx-plugin-sync/src/remote-backend.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/remote-backend.ts#L65)

`SyncManager.rebindRemoteBackend()` 的结果

## Properties

### backendId \{#backendid\}

```ts
backendId: string;
```

Defined in: [packages/rx-plugin-sync/src/remote-backend.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/remote-backend.ts#L67)

改绑到的远端身份

---

### previousBackendIds \{#previousbackendids\}

```ts
previousBackendIds: string[];
```

Defined in: [packages/rx-plugin-sync/src/remote-backend.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/remote-backend.ts#L69)

被换掉的旧身份（去重）；原本未绑定的记录不计入

---

### rebound \{#rebound\}

```ts
rebound: number;
```

Defined in: [packages/rx-plugin-sync/src/remote-backend.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/remote-backend.ts#L71)

拉取游标被清空并改绑的同步记录数
