# TabsStoreOptions

Defined in: [tabs/tabs-store.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-store.ts#L38)

[TabsStore](/api/rxio-admin/classes/TabsStore.md) 的构造选项。

## Properties

### config \{#config\}

```ts
readonly config: ReadableStore<TabsConfig>;
```

Defined in: [tabs/tabs-store.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-store.ts#L40)

随偏好变化的配置。

---

### storageKey? \{#storagekey\}

```ts
readonly storageKey?: string;
```

Defined in: [tabs/tabs-store.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-store.ts#L44)

存储键，缺省 [TABS\_STORAGE\_KEY](/api/rxio-admin/variables/TABS_STORAGE_KEY.md)。

---

### storages \{#storages\}

```ts
readonly storages: object;
```

Defined in: [tabs/tabs-store.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-store.ts#L42)

两种持久化介质。

#### local

```ts
readonly local: StorageLike;
```

#### session

```ts
readonly session: StorageLike;
```
