# DisconnectRxdbMessage

Defined in: [types.ts:155](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L155)

请求断开 RxDB 实例。

## Extends

- [`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md)&lt;\{
  `requestId`: `string`;
  \}&gt;

## Properties

### direction \{#direction\}

```ts
direction: 'devtools-to-page';
```

Defined in: [types.ts:157](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L157)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`direction`](/api/rxio-devtools/interfaces/DevToolsMessage.md#direction)

---

### payload \{#payload\}

```ts
payload: object;
```

Defined in: [types.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L93)

#### requestId

```ts
requestId: string;
```

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`payload`](/api/rxio-devtools/interfaces/DevToolsMessage.md#payload)

---

### sequence \{#sequence\}

```ts
sequence: number;
```

Defined in: [types.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L95)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`sequence`](/api/rxio-devtools/interfaces/DevToolsMessage.md#sequence)

---

### source \{#source\}

```ts
source: '@aiao/rxio-devtools';
```

Defined in: [types.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L90)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`source`](/api/rxio-devtools/interfaces/DevToolsMessage.md#source)

---

### tabId? \{#tabid\}

```ts
tabId?: number;
```

Defined in: [types.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L96)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`tabId`](/api/rxio-devtools/interfaces/DevToolsMessage.md#tabid)

---

### timestamp \{#timestamp\}

```ts
timestamp: number;
```

Defined in: [types.ts:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L94)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`timestamp`](/api/rxio-devtools/interfaces/DevToolsMessage.md#timestamp)

---

### type \{#type\}

```ts
type: 'DISCONNECT_RXDB';
```

Defined in: [types.ts:156](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L156)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`type`](/api/rxio-devtools/interfaces/DevToolsMessage.md#type)
