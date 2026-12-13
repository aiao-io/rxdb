# ResolvedReplayOptions

Defined in: [rx-plugin-replay/src/options.ts:54](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L54)

补齐默认值、校验过的选项。

## Properties

### createRecordingDb \{#createrecordingdb\}

```ts
readonly createRecordingDb: ReplayRecordingDbFactory;
```

Defined in: [rx-plugin-replay/src/options.ts:55](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L55)

---

### flush \{#flush\}

```ts
readonly flush: object;
```

Defined in: [rx-plugin-replay/src/options.ts:57](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L57)

#### intervalMs

```ts
readonly intervalMs: number;
```

#### maxEvents

```ts
readonly maxEvents: number;
```

---

### limits \{#limits\}

```ts
readonly limits: object;
```

Defined in: [rx-plugin-replay/src/options.ts:56](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L56)

#### sessionBytes

```ts
readonly sessionBytes: number;
```

#### storeBytes

```ts
readonly storeBytes: number;
```

---

### record \{#record\}

```ts
readonly record: RxDBReplayRecordOptions;
```

Defined in: [rx-plugin-replay/src/options.ts:58](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L58)
