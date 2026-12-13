# P2PByteTransport

Defined in: [packages/rx-plugin-p2p/src/session/frame.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/frame.ts#L5)

承载已编码帧的双向字节通道。

## Properties

### close \{#close\}

```ts
readonly close: () => void | Promise<void>;
```

Defined in: [packages/rx-plugin-p2p/src/session/frame.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/frame.ts#L11)

关闭通道并释放底层连接；可重复调用。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### receive \{#receive\}

```ts
readonly receive: (signal?) => Promise<Uint8Array<ArrayBufferLike>>;
```

Defined in: [packages/rx-plugin-p2p/src/session/frame.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/frame.ts#L9)

接收下一帧；通道失败或关闭后拒绝。

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `signal?` | `AbortSignal` |

#### Returns

`Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;

---

### send \{#send\}

```ts
readonly send: (frame) => Promise<void>;
```

Defined in: [packages/rx-plugin-p2p/src/session/frame.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/frame.ts#L7)

发送一帧；底层缓冲已满时等到可写再完成。

#### Parameters

| Parameter | Type         |
| --------- | ------------ |
| `frame`   | `Uint8Array` |

#### Returns

`Promise`&lt;`void`&gt;
