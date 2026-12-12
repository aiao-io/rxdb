# TabsStoreOptions

Defined in: [rx-admin/src/tabs/tabs-store.ts:38](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L38)

[TabsStore](/api/rx-admin/classes/TabsStore.md) 的构造选项。

## Properties

### config \{#config\}

```ts
readonly config: ReadableStore<TabsConfig>;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:40](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L40)

随偏好变化的配置。

---

### storageKey? \{#storagekey\}

```ts
readonly storageKey?: string;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:44](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L44)

存储键，缺省 [TABS\_STORAGE\_KEY](/api/rx-admin/variables/TABS_STORAGE_KEY.md)。

---

### storages \{#storages\}

```ts
readonly storages: object;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:42](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L42)

两种持久化介质。

#### local

```ts
readonly local: StorageLike;
```

#### session

```ts
readonly session: StorageLike;
```
