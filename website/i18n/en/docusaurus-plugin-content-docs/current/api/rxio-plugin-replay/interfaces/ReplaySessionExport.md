# ReplaySessionExport

Defined in: [rxio-plugin-replay/src/types.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/types.ts#L65)

`exportSession()` 的结果：会话概要 + 按 `seq` 排好的全部事件。

## Properties

### events \{#events\}

```ts
readonly events: readonly eventWithTime[];
```

Defined in: [rxio-plugin-replay/src/types.ts:69](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/types.ts#L69)

---

### format \{#format\}

```ts
readonly format: "aiao-rxio-replay-session";
```

Defined in: [rxio-plugin-replay/src/types.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/types.ts#L66)

---

### session \{#session\}

```ts
readonly session: ReplaySessionInfo;
```

Defined in: [rxio-plugin-replay/src/types.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/types.ts#L68)

---

### version \{#version\}

```ts
readonly version: 1;
```

Defined in: [rxio-plugin-replay/src/types.ts:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/types.ts#L67)
