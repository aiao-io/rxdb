# RemoteChange

Defined in: [rxio/src/system/system.interface.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L27)

远程更改数据接口

## Extends

- [`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md)

## Properties

### branchId? \{#branchid\}

```ts
branchId?: string;
```

Defined in: [rxio/src/system/system.interface.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L11)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`branchId`](/api/rxio/interfaces/IRxDBChange.md#branchid)

---

### clientId? \{#clientid\}

```ts
clientId?: string;
```

Defined in: [rxio/src/system/system.interface.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L17)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`clientId`](/api/rxio/interfaces/IRxDBChange.md#clientid)

---

### createdAt \{#createdat\}

```ts
createdAt: Date;
```

Defined in: [rxio/src/system/system.interface.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L19)

编辑时刻：变更在发起端写入本地的时刻。远端适配器推送时原样保留，`LWWConflictResolver` 比的就是它

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`createdAt`](/api/rxio/interfaces/IRxDBChange.md#createdat)

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/system/system.interface.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L9)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`entity`](/api/rxio/interfaces/IRxDBChange.md#entity)

---

### entityId \{#entityid\}

```ts
entityId: RxDBEntityId;
```

Defined in: [rxio/src/system/system.interface.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L10)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`entityId`](/api/rxio/interfaces/IRxDBChange.md#entityid)

---

### id \{#id\}

```ts
id: number;
```

Defined in: [rxio/src/system/system.interface.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L28)

#### Overrides

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`id`](/api/rxio/interfaces/IRxDBChange.md#id)

---

### inversePatch? \{#inversepatch\}

```ts
inversePatch?: Record<string, unknown> | null;
```

Defined in: [rxio/src/system/system.interface.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L14)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`inversePatch`](/api/rxio/interfaces/IRxDBChange.md#inversepatch)

---

### localId? \{#localid\}

```ts
localId?: number | null;
```

Defined in: [rxio/src/system/system.interface.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L16)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`localId`](/api/rxio/interfaces/IRxDBChange.md#localid)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio/src/system/system.interface.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L8)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`namespace`](/api/rxio/interfaces/IRxDBChange.md#namespace)

---

### patch? \{#patch\}

```ts
patch?: Record<string, unknown> | null;
```

Defined in: [rxio/src/system/system.interface.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L13)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`patch`](/api/rxio/interfaces/IRxDBChange.md#patch)

---

### transactionId? \{#transactionid\}

```ts
transactionId?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/src/system/system.interface.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L15)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`transactionId`](/api/rxio/interfaces/IRxDBChange.md#transactionid)

---

### type \{#type\}

```ts
type: 'INSERT' | 'UPDATE' | 'DELETE';
```

Defined in: [rxio/src/system/system.interface.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L12)

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`type`](/api/rxio/interfaces/IRxDBChange.md#type)

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [rxio/src/system/system.interface.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system.interface.ts#L21)

最后写入时刻；远端日志里是推送时刻

#### Inherited from

[`IRxDBChange`](/api/rxio/interfaces/IRxDBChange.md).[`updatedAt`](/api/rxio/interfaces/IRxDBChange.md#updatedat)
