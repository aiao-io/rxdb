# DbInfoMessage

Defined in: [types.ts:232](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L232)

数据库信息响应。

## Extends

- [`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md)&lt;[`DbInfoPayload`](/api/rx-devtools/interfaces/DbInfoPayload.md) \| `null`&gt;

## Properties

### direction \{#direction\}

```ts
direction: 'page-to-devtools';
```

Defined in: [types.ts:234](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L234)

#### Overrides

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`direction`](/api/rx-devtools/interfaces/DevToolsMessage.md#direction)

---

### payload \{#payload\}

```ts
payload: DbInfoPayload | null;
```

Defined in: [types.ts:93](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L93)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`payload`](/api/rx-devtools/interfaces/DevToolsMessage.md#payload)

---

### sequence \{#sequence\}

```ts
sequence: number;
```

Defined in: [types.ts:95](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L95)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`sequence`](/api/rx-devtools/interfaces/DevToolsMessage.md#sequence)

---

### source \{#source\}

```ts
source: '@aiao/rx-devtools';
```

Defined in: [types.ts:90](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L90)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`source`](/api/rx-devtools/interfaces/DevToolsMessage.md#source)

---

### tabId? \{#tabid\}

```ts
tabId?: number;
```

Defined in: [types.ts:96](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L96)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`tabId`](/api/rx-devtools/interfaces/DevToolsMessage.md#tabid)

---

### timestamp \{#timestamp\}

```ts
timestamp: number;
```

Defined in: [types.ts:94](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L94)

#### Inherited from

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`timestamp`](/api/rx-devtools/interfaces/DevToolsMessage.md#timestamp)

---

### type \{#type\}

```ts
type: 'DB_INFO';
```

Defined in: [types.ts:233](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L233)

#### Overrides

[`DevToolsMessage`](/api/rx-devtools/interfaces/DevToolsMessage.md).[`type`](/api/rx-devtools/interfaces/DevToolsMessage.md#type)
