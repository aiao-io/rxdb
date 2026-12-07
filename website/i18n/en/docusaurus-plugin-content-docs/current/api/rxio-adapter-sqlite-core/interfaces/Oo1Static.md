# Oo1Static

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L73)

sqlite-wasm 模块导出对象的最小契约：capi、oo1 命名空间与版本信息。

## Properties

### capi \{#capi\}

```ts
capi: Oo1Capi;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L74)

---

### config? \{#config\}

```ts
config?: object;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L75)

#### error

```ts
error: (...args) => void;
```

##### Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

##### Returns

`void`

#### warn

```ts
warn: (...args) => void;
```

##### Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

##### Returns

`void`

---

### oo1 \{#oo1\}

```ts
oo1: object;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:80](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L80)

#### DB

```ts
DB: new (filename?, flags?, vfs?) => Oo1Database;
```

##### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `filename?` | `string` |
| `flags?`    | `string` |
| `vfs?`      | `string` |

##### Returns

[`Oo1Database`](/api/rxio-adapter-sqlite-core/interfaces/Oo1Database.md)

#### OpfsDb?

```ts
OpfsDb?: new (filename?, flags?) => Oo1Database;
```

##### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `filename?` | `string` |
| `flags?`    | `string` |

##### Returns

[`Oo1Database`](/api/rxio-adapter-sqlite-core/interfaces/Oo1Database.md)

---

### opfs? \{#opfs\}

```ts
opfs?: unknown;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L79)

---

### version \{#version\}

```ts
version: object;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L84)

#### downloadVersion

```ts
downloadVersion: number;
```

#### libVersion

```ts
libVersion: string;
```

#### libVersionNumber

```ts
libVersionNumber: number;
```

#### sourceId

```ts
sourceId: string;
```
