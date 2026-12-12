# P2PCall

Defined in: [rx-plugin-p2p/src/session/session.ts:19](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L19)

一次请求的调用内容。

## Properties

### method \{#method\}

```ts
readonly method: string;
```

Defined in: [rx-plugin-p2p/src/session/session.ts:21](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L21)

协议内的方法名。

***

### params? \{#params\}

```ts
readonly params?: P2PJsonValue;
```

Defined in: [rx-plugin-p2p/src/session/session.ts:23](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L23)

JSON 参数，缺省为 `null`。

***

### payload? \{#payload\}

```ts
readonly payload?: Uint8Array<ArrayBufferLike>;
```

Defined in: [rx-plugin-p2p/src/session/session.ts:25](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/session.ts#L25)

二进制负载，缺省为空。
