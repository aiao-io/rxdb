# EntityDataMessage

Defined in: [types.ts:368](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L368)

实体查询结果。

## Extends

- [`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md)&lt;[`EntityDataPayload`](/api/rxio-devtools/interfaces/EntityDataPayload.md)&gt;

## Properties

### direction \{#direction\}

```ts
direction: 'page-to-devtools';
```

Defined in: [types.ts:370](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L370)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`direction`](/api/rxio-devtools/interfaces/DevToolsMessage.md#direction)

---

### payload \{#payload\}

```ts
payload: EntityDataPayload;
```

Defined in: [types.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L93)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`payload`](/api/rxio-devtools/interfaces/DevToolsMessage.md#payload)

---

### sequence \{#sequence\}

```ts
sequence: number;
```

Defined in: [types.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L95)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`sequence`](/api/rxio-devtools/interfaces/DevToolsMessage.md#sequence)

---

### source \{#source\}

```ts
source: '@aiao/rxio-devtools';
```

Defined in: [types.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L90)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`source`](/api/rxio-devtools/interfaces/DevToolsMessage.md#source)

---

### tabId? \{#tabid\}

```ts
tabId?: number;
```

Defined in: [types.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L96)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`tabId`](/api/rxio-devtools/interfaces/DevToolsMessage.md#tabid)

---

### timestamp \{#timestamp\}

```ts
timestamp: number;
```

Defined in: [types.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L94)

#### Inherited from

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`timestamp`](/api/rxio-devtools/interfaces/DevToolsMessage.md#timestamp)

---

### type \{#type\}

```ts
type: 'ENTITY_DATA';
```

Defined in: [types.ts:369](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L369)

#### Overrides

[`DevToolsMessage`](/api/rxio-devtools/interfaces/DevToolsMessage.md).[`type`](/api/rxio-devtools/interfaces/DevToolsMessage.md#type)
