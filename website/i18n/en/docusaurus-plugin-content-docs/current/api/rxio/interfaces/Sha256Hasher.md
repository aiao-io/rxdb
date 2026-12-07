# Sha256Hasher

Defined in: [rxio/src/system/sha256.ts:160](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/sha256.ts#L160)

增量 SHA-256 摘要器。

## Remarks

与 [sha256Hex](/api/rxio/functions/sha256Hex.md) 是同一个函数，只是可以分多次喂字节：备份归档（US-217）可能远大于
内存预算，摘要必须随流计算，不能先把整份归档拼进一块缓冲。

## Methods

### digestHex() \{#digesthex\}

```ts
digestHex(): string;
```

Defined in: [rxio/src/system/sha256.ts:164](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/sha256.ts#L164)

结束摘要并返回 64 位小写 hex；之后再调用任一方法都会抛错。

#### Returns

`string`

---

### update() \{#update\}

```ts
update(bytes): void;
```

Defined in: [rxio/src/system/sha256.ts:162](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/sha256.ts#L162)

追加一段字节；入参不被改动，也不被持有。

#### Parameters

| Parameter | Type         |
| --------- | ------------ |
| `bytes`   | `Uint8Array` |

#### Returns

`void`
