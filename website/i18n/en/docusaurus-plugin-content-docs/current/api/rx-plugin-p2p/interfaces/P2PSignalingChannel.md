# P2PSignalingChannel

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L5)

服务器信令只转发已认证的 SDP/ICE，不参与字节传输。

## Properties

### close? \{#close\}

```ts
readonly close?: () => void | Promise<void>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L11)

关闭信令通道。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### receive \{#receive\}

```ts
readonly receive: (signal?) => Promise<P2PSignalingMessage>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L9)

接收下一条信令消息。

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `signal?` | `AbortSignal` |

#### Returns

`Promise`&lt;[`P2PSignalingMessage`](/api/rx-plugin-p2p/type-aliases/P2PSignalingMessage.md)&gt;

---

### send \{#send\}

```ts
readonly send: (message) => Promise<void>;
```

Defined in: [packages/rx-plugin-p2p/src/discovery.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/discovery.ts#L7)

发送一条信令消息。

#### Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `message` | [`P2PSignalingMessage`](/api/rx-plugin-p2p/type-aliases/P2PSignalingMessage.md) |

#### Returns

`Promise`&lt;`void`&gt;
