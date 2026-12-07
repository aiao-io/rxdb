# ShortcutPreferences

Defined in: [shortcuts/registry.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/registry.ts#L14)

快捷键注册中心读写偏好的最小契约，`PreferencesStore` 天然满足。

## Extends

- [`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md)&lt;[`AdminPreferences`](/api/rxio-admin/interfaces/AdminPreferences.md)&gt;

## Properties

### changes$ \{#changes\}

```ts
readonly changes$: Observable<AdminPreferences>;
```

Defined in: [store.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/store.ts#L14)

回放当前值并推送后续变更的可观察对象。

#### Inherited from

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`changes$`](/api/rxio-admin/interfaces/ReadableStore.md#changes)

---

### value \{#value\}

```ts
readonly value: AdminPreferences;
```

Defined in: [store.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/store.ts#L12)

当前值的同步快照。

#### Inherited from

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`value`](/api/rxio-admin/interfaces/ReadableStore.md#value)

## Methods

### setPath() \{#setpath\}

```ts
setPath(path, value): void;
```

Defined in: [shortcuts/registry.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/registry.ts#L16)

按点分路径写入偏好。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `path`    | `string`  |
| `value`   | `unknown` |

#### Returns

`void`

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [store.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/store.ts#L20)

订阅后续变更，不回放当前值。

#### Parameters

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `listener` | (`value`) => `void` | 变更回调。  |

#### Returns

退订函数。

() => `void`

#### Inherited from

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`subscribe`](/api/rxio-admin/interfaces/ReadableStore.md#subscribe)
