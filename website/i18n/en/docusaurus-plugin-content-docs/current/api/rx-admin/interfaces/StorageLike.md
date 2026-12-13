# StorageLike

Defined in: [packages/rx-admin/src/storage.ts:2](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/storage.ts#L2)

键值字符串存储的最小契约，`Storage` 天然满足。

## Methods

### getItem() \{#getitem\}

```ts
getItem(key): string | null;
```

Defined in: [packages/rx-admin/src/storage.ts:4](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/storage.ts#L4)

读取键，不存在返回 `null`。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`string` \| `null`

---

### removeItem() \{#removeitem\}

```ts
removeItem(key): void;
```

Defined in: [packages/rx-admin/src/storage.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/storage.ts#L8)

删除键。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`void`

---

### setItem() \{#setitem\}

```ts
setItem(key, value): void;
```

Defined in: [packages/rx-admin/src/storage.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/storage.ts#L6)

写入键。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |
| `value`   | `string` |

#### Returns

`void`
