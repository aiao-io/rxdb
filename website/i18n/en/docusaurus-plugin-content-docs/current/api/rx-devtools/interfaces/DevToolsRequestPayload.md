# DevToolsRequestPayload

Defined in: [packages/rx-devtools/src/v2/wire.ts:128](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L128)

`REQUEST` 载荷；`params` 的领域形状由 provider 层校验，wire 层只保证键存在。

## Properties

### domain \{#domain\}

```ts
readonly domain: "database" | "files" | "settings";
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:130](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L130)

---

### operation \{#operation\}

```ts
readonly operation: string;
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:131](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L131)

---

### params \{#params\}

```ts
readonly params: unknown;
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:132](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L132)

---

### requestId \{#requestid\}

```ts
readonly requestId: string;
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:129](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L129)
