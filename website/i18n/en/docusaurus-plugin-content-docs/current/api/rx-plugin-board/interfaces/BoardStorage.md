# BoardStorage

Defined in: [packages/rx-plugin-board/src/board-storage.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L10)

键值存储接口（宿主注入：浏览器 `localStorage` / 测试内存表）。

## Methods

### get() \{#get\}

```ts
get(key): string | null;
```

Defined in: [packages/rx-plugin-board/src/board-storage.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L11)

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

Defined in: [packages/rx-plugin-board/src/board-storage.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L13)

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

Defined in: [packages/rx-plugin-board/src/board-storage.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-storage.ts#L12)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |
| `value`   | `string` |

#### Returns

`void`
