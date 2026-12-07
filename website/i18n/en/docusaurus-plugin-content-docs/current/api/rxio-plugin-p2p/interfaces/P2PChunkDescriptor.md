# P2PChunkDescriptor

Defined in: [rxio-plugin-p2p/src/chunking.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L27)

单个文件块的字节区间。

## Properties

### hash \{#hash\}

```ts
readonly hash: string;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L35)

块的 SHA-256（小写 hex）。

---

### index \{#index\}

```ts
readonly index: number;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L29)

块序号，从 0 开始。

---

### offset \{#offset\}

```ts
readonly offset: number;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L31)

块在文件内的起始字节。

---

### size \{#size\}

```ts
readonly size: number;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L33)

块字节数。
