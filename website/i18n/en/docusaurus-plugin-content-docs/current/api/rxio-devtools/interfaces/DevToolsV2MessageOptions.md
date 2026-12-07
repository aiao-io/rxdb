# DevToolsV2MessageOptions

Defined in: [v2/wire.ts:226](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L226)

[createDevToolsV2Message](/api/rxio-devtools/functions/createDevToolsV2Message.md) 的固定字段。

## Properties

### direction? \{#direction\}

```ts
readonly direction?: DevToolsV2Direction;
```

Defined in: [v2/wire.ts:231](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L231)

仅双向消息需要且必须提供；单向消息提供了不一致的值会抛错。

---

### sequence \{#sequence\}

```ts
readonly sequence: number;
```

Defined in: [v2/wire.ts:228](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L228)

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string | null;
```

Defined in: [v2/wire.ts:227](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L227)

---

### timestamp \{#timestamp\}

```ts
readonly timestamp: number;
```

Defined in: [v2/wire.ts:229](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L229)
