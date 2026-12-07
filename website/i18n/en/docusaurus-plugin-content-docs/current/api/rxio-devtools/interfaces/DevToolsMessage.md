---
sidebar_label: 'DevToolsMessage⟨T⟩'
---

# DevToolsMessage`<T>`

Defined in: [types.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L89)

基础消息结构。

## Extended by

- [`BranchesMessage`](/api/rxio-devtools/interfaces/BranchesMessage.md)
- [`ClearMessage`](/api/rxio-devtools/interfaces/ClearMessage.md)
- [`CreateBranchMessage`](/api/rxio-devtools/interfaces/CreateBranchMessage.md)
- [`DbInfoMessage`](/api/rxio-devtools/interfaces/DbInfoMessage.md)
- [`DbModelInfoMessage`](/api/rxio-devtools/interfaces/DbModelInfoMessage.md)
- [`DeleteBranchMessage`](/api/rxio-devtools/interfaces/DeleteBranchMessage.md)
- [`DisconnectRxdbMessage`](/api/rxio-devtools/interfaces/DisconnectRxdbMessage.md)
- [`DisconnectRxdbResultMessage`](/api/rxio-devtools/interfaces/DisconnectRxdbResultMessage.md)
- [`EntityDataMessage`](/api/rxio-devtools/interfaces/EntityDataMessage.md)
- [`EventMessage`](/api/rxio-devtools/interfaces/EventMessage.md)
- [`GetBranchesMessage`](/api/rxio-devtools/interfaces/GetBranchesMessage.md)
- [`HandshakeAckMessage`](/api/rxio-devtools/interfaces/HandshakeAckMessage.md)
- [`HandshakeMessage`](/api/rxio-devtools/interfaces/HandshakeMessage.md)
- [`InspectDbMessage`](/api/rxio-devtools/interfaces/InspectDbMessage.md)
- [`PingMessage`](/api/rxio-devtools/interfaces/PingMessage.md)
- [`QueryEntityMessage`](/api/rxio-devtools/interfaces/QueryEntityMessage.md)
- [`SwitchBranchMessage`](/api/rxio-devtools/interfaces/SwitchBranchMessage.md)

## Type Parameters

| Type Parameter                    | Default type |
| --------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T` | `unknown`    |

## Properties

### direction \{#direction\}

```ts
direction: MessageDirection;
```

Defined in: [types.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L91)

---

### payload \{#payload\}

```ts
payload: T;
```

Defined in: [types.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L93)

---

### sequence \{#sequence\}

```ts
sequence: number;
```

Defined in: [types.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L95)

---

### source \{#source\}

```ts
source: '@aiao/rxio-devtools';
```

Defined in: [types.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L90)

---

### tabId? \{#tabid\}

```ts
tabId?: number;
```

Defined in: [types.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L96)

---

### timestamp \{#timestamp\}

```ts
timestamp: number;
```

Defined in: [types.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L94)

---

### type \{#type\}

```ts
type: MessageType;
```

Defined in: [types.ts:92](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L92)
