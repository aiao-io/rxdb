# RebindRemoteBackendResult

Defined in: [rxio-plugin-sync/src/remote-backend.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/remote-backend.ts#L59)

`SyncManager.rebindRemoteBackend()` 的结果

## Properties

### backendId \{#backendid\}

```ts
backendId: string;
```

Defined in: [rxio-plugin-sync/src/remote-backend.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/remote-backend.ts#L61)

改绑到的远端身份

---

### previousBackendIds \{#previousbackendids\}

```ts
previousBackendIds: string[];
```

Defined in: [rxio-plugin-sync/src/remote-backend.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/remote-backend.ts#L63)

被换掉的旧身份（去重）；原本未绑定的记录不计入

---

### rebound \{#rebound\}

```ts
rebound: number;
```

Defined in: [rxio-plugin-sync/src/remote-backend.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/remote-backend.ts#L65)

拉取游标被清空并改绑的同步记录数
