# UseBoardStorage

Defined in: [rxio-plugin-board-angular/src/use-board.ts:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/use-board.ts#L62)

本地记录存储：记住上次打开的板（默认 localStorage，测试注入内存表）。

## Methods

### get() \{#get\}

```ts
get(key): string | null;
```

Defined in: [rxio-plugin-board-angular/src/use-board.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/use-board.ts#L63)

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

Defined in: [rxio-plugin-board-angular/src/use-board.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/use-board.ts#L64)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |
| `value`   | `string` |

#### Returns

`void`
