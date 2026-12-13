# P2PPeerDiscovery

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L38)

mDNS/TCP 运行时可调用的发现接缝；浏览器实现改用 signaling。

## Properties

### close? \{#close\}

```ts
readonly close?: () => void | Promise<void>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L44)

释放发现资源。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### connect \{#connect\}

```ts
readonly connect: (record, signal?) => Promise<unknown>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L42)

连接（探测）一个持有者；声明已撤回或对方不可达时拒绝。

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `record`  | [`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md) |
| `signal?` | `AbortSignal`                                                             |

#### Returns

`Promise`&lt;`unknown`&gt;

---

### discover \{#discover\}

```ts
readonly discover: (contentHash, signal?) => AsyncIterable<P2PManifestRecord>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L40)

列出声明持有某内容的 peer；声明不代表对方此刻在线。

#### Parameters

| Parameter     | Type          |
| ------------- | ------------- |
| `contentHash` | `string`      |
| `signal?`     | `AbortSignal` |

#### Returns

`AsyncIterable`&lt;[`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md)&gt;
