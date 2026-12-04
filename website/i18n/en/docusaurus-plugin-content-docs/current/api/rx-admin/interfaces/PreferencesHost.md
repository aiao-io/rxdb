# PreferencesHost

Defined in: [preferences/store.ts:36](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/store.ts#L36)

偏好存储监听的宿主事件源，`window` 天然满足。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(type, listener): void;
```

Defined in: [preferences/store.ts:38](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/store.ts#L38)

注册监听。

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `type`     | `"storage"` \| `"pagehide"` |
| `listener` | (`event`) => `void`         |

#### Returns

`void`

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener(type, listener): void;
```

Defined in: [preferences/store.ts:40](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/store.ts#L40)

移除监听。

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `type`     | `"storage"` \| `"pagehide"` |
| `listener` | (`event`) => `void`         |

#### Returns

`void`
