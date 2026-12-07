# ColdReplayRow

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L43)

一行业务数据：身份 + 全部列值。

## Extends

- [`ColdReplayIdentity`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md)

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L36)

实体名

#### Inherited from

[`ColdReplayIdentity`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md).[`entity`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md#entity)

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L39)

实体主键

#### Inherited from

[`ColdReplayIdentity`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md).[`entityId`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md#entityid)

---

### fields \{#fields\}

```ts
readonly fields: Readonly<Record<string, unknown>>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L45)

列名 → 列值；缺一个键与该键为 `null` 是**两件事**

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L33)

实体所属命名空间

#### Inherited from

[`ColdReplayIdentity`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md).[`namespace`](/api/rxio-plugin-working-tree/interfaces/ColdReplayIdentity.md#namespace)
