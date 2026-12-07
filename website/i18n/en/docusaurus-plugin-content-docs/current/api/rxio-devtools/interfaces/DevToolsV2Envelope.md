---
sidebar_label: 'DevToolsV2Envelope⟨TType⟩'
---

# DevToolsV2Envelope`<TType>`

Defined in: [v2/wire.ts:196](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L196)

单一消息类型的 v2 envelope。

## Type Parameters

| Type Parameter                                                                                                                          | Default type                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| <a id="type-parameter-ttype"></a> `TType` _extends_ [`DevToolsV2MessageType`](/api/rxio-devtools/type-aliases/DevToolsV2MessageType.md) | [`DevToolsV2MessageType`](/api/rxio-devtools/type-aliases/DevToolsV2MessageType.md) |

## Properties

### direction \{#direction\}

```ts
readonly direction: DevToolsV2Direction;
```

Defined in: [v2/wire.ts:199](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L199)

---

### payload \{#payload\}

```ts
readonly payload: DevToolsV2PayloadMap[TType];
```

Defined in: [v2/wire.ts:203](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L203)

---

### protocol \{#protocol\}

```ts
readonly protocol: 2;
```

Defined in: [v2/wire.ts:198](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L198)

---

### sequence \{#sequence\}

```ts
readonly sequence: number;
```

Defined in: [v2/wire.ts:205](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L205)

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string | null;
```

Defined in: [v2/wire.ts:202](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L202)

协商完成后为 UUID v4；仅 `PROTOCOL_HELLO` 为 `null`。

---

### source \{#source\}

```ts
readonly source: "@aiao/rxio-devtools";
```

Defined in: [v2/wire.ts:197](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L197)

---

### timestamp \{#timestamp\}

```ts
readonly timestamp: number;
```

Defined in: [v2/wire.ts:204](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L204)

---

### type \{#type\}

```ts
readonly type: TType;
```

Defined in: [v2/wire.ts:200](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L200)
