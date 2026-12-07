# P2PHandlerResult

Defined in: [rxio-plugin-p2p/src/session/session.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/session/session.ts#L37)

协议处理函数的返回值；缺省的结果为 `null`、负载为空。

## Properties

### payload? \{#payload\}

```ts
readonly payload?: Uint8Array<ArrayBufferLike>;
```

Defined in: [rxio-plugin-p2p/src/session/session.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/session/session.ts#L41)

二进制负载；带负载的应答按批量帧排队，让位于控制帧。

---

### result? \{#result\}

```ts
readonly result?: P2PJsonValue;
```

Defined in: [rxio-plugin-p2p/src/session/session.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/session/session.ts#L39)

JSON 结果。
