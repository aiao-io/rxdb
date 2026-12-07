# BoardStorage

Defined in: [rxio-plugin-board/src/board-storage.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L10)

键值存储接口（宿主注入：浏览器 `localStorage` / 测试内存表）。

## Methods

### get() \{#get\}

```ts
get(key): string | null;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L11)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`string` \| `null`

---

### remove() \{#remove\}

```ts
remove(key): void;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L13)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`void`

---

### set() \{#set\}

```ts
set(key, value): void;
```

Defined in: [rxio-plugin-board/src/board-storage.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/board-storage.ts#L12)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |
| `value`   | `string` |

#### Returns

`void`
