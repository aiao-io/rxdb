# ReplaySessionExport

Defined in: [rx-plugin-replay/src/types.ts:65](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L65)

`exportSession()` 的结果：会话概要 + 按 `seq` 排好的全部事件。

## Properties

### events \{#events\}

```ts
readonly events: readonly eventWithTime[];
```

Defined in: [rx-plugin-replay/src/types.ts:69](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L69)

---

### format \{#format\}

```ts
readonly format: "aiao-rx-replay-session";
```

Defined in: [rx-plugin-replay/src/types.ts:66](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L66)

---

### session \{#session\}

```ts
readonly session: ReplaySessionInfo;
```

Defined in: [rx-plugin-replay/src/types.ts:68](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L68)

---

### version \{#version\}

```ts
readonly version: 1;
```

Defined in: [rx-plugin-replay/src/types.ts:67](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L67)
