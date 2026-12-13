# RebindRemoteBackendResult

Defined in: [rx-plugin-sync/src/remote-backend.ts:59](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/remote-backend.ts#L59)

`SyncManager.rebindRemoteBackend()` 的结果

## Properties

### backendId \{#backendid\}

```ts
backendId: string;
```

Defined in: [rx-plugin-sync/src/remote-backend.ts:61](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/remote-backend.ts#L61)

改绑到的远端身份

---

### previousBackendIds \{#previousbackendids\}

```ts
previousBackendIds: string[];
```

Defined in: [rx-plugin-sync/src/remote-backend.ts:63](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/remote-backend.ts#L63)

被换掉的旧身份（去重）；原本未绑定的记录不计入

---

### rebound \{#rebound\}

```ts
rebound: number;
```

Defined in: [rx-plugin-sync/src/remote-backend.ts:65](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/remote-backend.ts#L65)

拉取游标被清空并改绑的同步记录数
