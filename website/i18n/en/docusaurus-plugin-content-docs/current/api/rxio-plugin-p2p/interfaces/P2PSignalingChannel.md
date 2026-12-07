# P2PSignalingChannel

Defined in: [rxio-plugin-p2p/src/discovery.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/discovery.ts#L5)

服务器信令只转发已认证的 SDP/ICE，不参与字节传输。

## Properties

### close? \{#close\}

```ts
readonly close?: () => void | Promise<void>;
```

Defined in: [rxio-plugin-p2p/src/discovery.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/discovery.ts#L11)

关闭信令通道。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### receive \{#receive\}

```ts
readonly receive: (signal?) => Promise<P2PSignalingMessage>;
```

Defined in: [rxio-plugin-p2p/src/discovery.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/discovery.ts#L9)

接收下一条信令消息。

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `signal?` | `AbortSignal` |

#### Returns

`Promise`&lt;[`P2PSignalingMessage`](/api/rxio-plugin-p2p/type-aliases/P2PSignalingMessage.md)&gt;

---

### send \{#send\}

```ts
readonly send: (message) => Promise<void>;
```

Defined in: [rxio-plugin-p2p/src/discovery.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/discovery.ts#L7)

发送一条信令消息。

#### Parameters

| Parameter | Type                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| `message` | [`P2PSignalingMessage`](/api/rxio-plugin-p2p/type-aliases/P2PSignalingMessage.md) |

#### Returns

`Promise`&lt;`void`&gt;
