# LockControllerOptions

Defined in: [packages/rx-admin/src/widgets/lock.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L45)

[LockController](/api/rx-admin/classes/LockController.md) 的构造选项。

## Properties

### createSalt? \{#createsalt\}

```ts
readonly createSalt?: () => string;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:55](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L55)

生成盐，缺省使用 `crypto.getRandomValues`。

#### Returns

`string`

---

### hasher? \{#hasher\}

```ts
readonly hasher?: PasswordHasher;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L53)

哈希器，缺省 [webCryptoHasher](/api/rx-admin/variables/webCryptoHasher.md)。

---

### host? \{#host\}

```ts
readonly host?: object;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:57](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L57)

宿主事件源，用于跨标签同步锁定状态。

#### addEventListener()

```ts
addEventListener(type, listener): void;
```

##### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"storage"`         |
| `listener` | (`event`) => `void` |

##### Returns

`void`

#### removeEventListener()

```ts
removeEventListener(type, listener): void;
```

##### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"storage"`         |
| `listener` | (`event`) => `void` |

##### Returns

`void`

---

### passwordKey? \{#passwordkey\}

```ts
readonly passwordKey?: string;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L51)

密码的存储键，缺省 [LOCK\_PASSWORD\_KEY](/api/rx-admin/variables/LOCK_PASSWORD_KEY.md)。

---

### stateKey? \{#statekey\}

```ts
readonly stateKey?: string;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L49)

锁定状态的存储键，缺省 [LOCK\_STATE\_KEY](/api/rx-admin/variables/LOCK_STATE_KEY.md)。

---

### storage \{#storage\}

```ts
readonly storage: StorageLike;
```

Defined in: [packages/rx-admin/src/widgets/lock.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/lock.ts#L47)

持久化介质，建议用 localStorage 使多个标签页同时锁定。
