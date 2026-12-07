# UseBoardStorage

Defined in: [rxio-plugin-board-vue/src/use-board.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-vue/src/use-board.ts#L58)

本地记录存储：记住上次打开的板（默认 localStorage，测试注入内存表）。

## Methods

### get() \{#get\}

```ts
get(key): string | null;
```

Defined in: [rxio-plugin-board-vue/src/use-board.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-vue/src/use-board.ts#L59)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`string` \| `null`

---

### set() \{#set\}

```ts
set(key, value): void;
```

Defined in: [rxio-plugin-board-vue/src/use-board.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-vue/src/use-board.ts#L60)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |
| `value`   | `string` |

#### Returns

`void`
