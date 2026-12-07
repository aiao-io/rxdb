# PreferencesHost

Defined in: [preferences/store.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/store.ts#L36)

偏好存储监听的宿主事件源，`window` 天然满足。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(type, listener): void;
```

Defined in: [preferences/store.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/store.ts#L38)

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

Defined in: [preferences/store.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/store.ts#L40)

移除监听。

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `type`     | `"storage"` \| `"pagehide"` |
| `listener` | (`event`) => `void`         |

#### Returns

`void`
