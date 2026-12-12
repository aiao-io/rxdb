# DevToolsRequestPayload

Defined in: [rx-devtools/src/v2/wire.ts:128](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L128)

`REQUEST` 载荷；`params` 的领域形状由 provider 层校验，wire 层只保证键存在。

## Properties

### domain \{#domain\}

```ts
readonly domain: "database" | "files" | "settings";
```

Defined in: [rx-devtools/src/v2/wire.ts:130](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L130)

---

### operation \{#operation\}

```ts
readonly operation: string;
```

Defined in: [rx-devtools/src/v2/wire.ts:131](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L131)

---

### params \{#params\}

```ts
readonly params: unknown;
```

Defined in: [rx-devtools/src/v2/wire.ts:132](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L132)

---

### requestId \{#requestid\}

```ts
readonly requestId: string;
```

Defined in: [rx-devtools/src/v2/wire.ts:129](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L129)
