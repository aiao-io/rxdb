# EventMessage

Defined in: [types.ts:136](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L136)

事件消息。

## Extends

- [`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md)&lt;[`SerializedEvent`](/api/rxio-devtools/interfaces/SerializedEvent.md)&gt;

## Properties

### direction \{#direction\}

```ts
direction: 'page-to-devtools';
```

Defined in: [types.ts:138](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L138)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`direction`](/api/rxio-devtools/interfaces/DevToolsMessage.md#direction)

---

### payload \{#payload\}

```ts
payload: SerializedEvent;
```

Defined in: [types.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L93)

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
type: 'EVENT';
```

Defined in: [types.ts:137](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L137)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`type`](/api/rxio-devtools/interfaces/DevToolsMessage.md#type)
