# P2PHandlerResult

Defined in: [rx-plugin-p2p/src/session/session.ts:37](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L37)

协议处理函数的返回值；缺省的结果为 `null`、负载为空。

## Properties

### payload? \{#payload\}

```ts
readonly payload?: Uint8Array<ArrayBufferLike>;
```

Defined in: [rx-plugin-p2p/src/session/session.ts:41](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L41)

二进制负载；带负载的应答按批量帧排队，让位于控制帧。

---

### result? \{#result\}

```ts
readonly result?: P2PJsonValue;
```

Defined in: [rx-plugin-p2p/src/session/session.ts:39](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L39)

JSON 结果。
