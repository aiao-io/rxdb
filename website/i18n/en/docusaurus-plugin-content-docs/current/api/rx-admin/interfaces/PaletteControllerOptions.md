# PaletteControllerOptions

Defined in: [packages/rx-admin/src/palette/controller.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L103)

[PaletteController](/api/rx-admin/classes/PaletteController.md) 的构造选项。

## Properties

### debounceMs? \{#debouncems\}

```ts
readonly debounceMs?: number;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L109)

异步源防抖毫秒数，缺省 150。

---

### preferences \{#preferences\}

```ts
readonly preferences: ReadableStore<AdminPreferences>;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L105)

偏好：读取每组结果上限与最近使用条数。

---

### recentsKey? \{#recentskey\}

```ts
readonly recentsKey?: string;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L111)

最近使用的存储键，缺省 [PALETTE\_RECENTS\_KEY](/api/rx-admin/variables/PALETTE_RECENTS_KEY.md)。

---

### storage \{#storage\}

```ts
readonly storage: StorageLike;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:107](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L107)

最近使用的持久化介质。
