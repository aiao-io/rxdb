# DisconnectRxdbResultMessage

Defined in: [rx-devtools/src/types.ts:180](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L180)

断开 RxDB 实例的结果。

## Extends

- [`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md)&lt;[`DisconnectRxdbResultPayload`](/api/rx-devtools/interfaces/DisconnectRxdbResultPayload.md)&gt;

## Properties

### direction \{#direction\}

```ts
direction: 'page-to-devtools';
```

Defined in: [rx-devtools/src/types.ts:182](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L182)

#### Overrides

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`direction`](/api/rx-devtools/interfaces/DevToolsMessage.md#direction)

---

### payload \{#payload\}

```ts
payload: DisconnectRxdbResultPayload;
```

Defined in: [rx-devtools/src/types.ts:93](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L93)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`payload`](/api/rx-devtools/interfaces/DevToolsMessage.md#payload)

---

### sequence \{#sequence\}

```ts
sequence: number;
```

Defined in: [rx-devtools/src/types.ts:95](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L95)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`sequence`](/api/rx-devtools/interfaces/DevToolsMessage.md#sequence)

---

### source \{#source\}

```ts
source: '@aiao/rx-devtools';
```

Defined in: [rx-devtools/src/types.ts:90](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L90)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`source`](/api/rx-devtools/interfaces/DevToolsMessage.md#source)

---

### tabId? \{#tabid\}

```ts
tabId?: number;
```

Defined in: [rx-devtools/src/types.ts:96](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L96)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`tabId`](/api/rx-devtools/interfaces/DevToolsMessage.md#tabid)

---

### timestamp \{#timestamp\}

```ts
timestamp: number;
```

Defined in: [rx-devtools/src/types.ts:94](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L94)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`timestamp`](/api/rx-devtools/interfaces/DevToolsMessage.md#timestamp)

---

### type \{#type\}

```ts
type: 'DISCONNECT_RX_RESULT';
```

Defined in: [rx-devtools/src/types.ts:181](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L181)

#### Overrides

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`type`](/api/rx-devtools/interfaces/DevToolsMessage.md#type)
